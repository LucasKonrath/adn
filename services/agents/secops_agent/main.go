

package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"time"

	openai "github.com/sashabaranov/go-openai"
	amqp "github.com/rabbitmq/amqp091-go"
)

const (
	agentName    = "SecOps Agent"
	agentAlias   = "Agent Guardian"
	queueName    = "secops_tasks"
	systemMessage = "You are %s (%s), a specialist AI agent. Your expertise is in security operations (SecOps), vulnerability assessment, system hardening, and threat mitigation. Analyze the user's prompt and provide a detailed, expert-level response or solution. Focus on security best practices, identifying vulnerabilities, and recommending preventative measures."
)

func getRabbitMQConn() (*amqp.Connection, error) {
	rabbitmqHost := os.Getenv("RABBITMQ_HOST")
	if rabbitmqHost == "" {
		rabbitmqHost = "rabbitmq"
	}

	var connection *amqp.Connection
	var err error
	for i := 0; i < 10; i++ {
		connection, err = amqp.Dial("amqp://guest:guest@" + rabbitmqHost + ":5672/")
		if err == nil {
			return connection, nil
		}
		log.Printf("Connection attempt %d/10 failed. Retrying in 5 seconds...", i+1)
		time.Sleep(5 * time.Second)
	}
	return nil, err
}

func processTaskWithLLM(prompt string, contextStr string) (string, error) {
	openaiAPIKey := os.Getenv("OPENAI_API_KEY")
	if openaiAPIKey == "" {
		log.Println("Warning: OPENAI_API_KEY not set. Responses will be simulated.")
		return fmt.Sprintf("Simulated response for prompt: '%s'. This is a placeholder as OPENAI_API_KEY was not provided.", prompt), nil
	}

	client := openai.NewClient(openaiAPIKey)
	userMessage := fmt.Sprintf("Prompt: %s", prompt)
	if contextStr != "" {
		userMessage += fmt.Sprintf("\n\nAdditional Context: %s", contextStr)
	}

	resp, err := client.CreateChatCompletion(
		context.Background(),
		openai.ChatCompletionRequest{
			Model: openai.GPT4TurboPreview,
			Messages: []openai.ChatCompletionMessage{
				{
					Role:    openai.ChatMessageRoleSystem,
					Content: fmt.Sprintf(systemMessage, agentName, agentAlias),
				},
				{
					Role:    openai.ChatMessageRoleUser,
					Content: userMessage,
				},
			},
			Temperature: 0.7,
		},
	)

	if err != nil {
		return "", fmt.Errorf("ChatCompletion error: %v", err)
	}

	return resp.Choices[0].Message.Content, nil
}

func main() {
	log.Printf("--- %s (%s) ---", agentName, agentAlias)
	conn, err := getRabbitMQConn()
	if err != nil {
		log.Fatalf("Failed to connect to RabbitMQ: %s", err)
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		log.Fatalf("Failed to open a channel: %s", err)
	}
	defer ch.Close()

	q, err := ch.QueueDeclare(
		queueName, // name
		true,      // durable
		false,     // delete when unused
		false,     // exclusive
		false,     // no-wait
		nil,       // arguments
	)
	if err != nil {
		log.Fatalf("Failed to declare a queue: %s", err)
	}

	err = ch.Qos(1, 0, false)
	if err != nil {
		log.Fatalf("Failed to set QoS: %s", err)
	}

	msgs, err := ch.Consume(
		q.Name, // queue
		"",     // consumer
		false,  // auto-ack
		false,  // exclusive
		false,  // no-local
		false,  // no-wait
		nil,    // args
	)
	if err != nil {
		log.Fatalf("Failed to register a consumer: %s", err)
	}

	var forever chan struct{}

	go func() {
		for d := range msgs {
			var task map[string]interface{}
			if err := json.Unmarshal(d.Body, &task); err != nil {
				log.Printf("Error decoding JSON: %s", err)
				d.Nack(false, false)
				continue
			}

			taskID, _ := task["task_id"].(string)
			prompt, _ := task["prompt"].(string)
			contextStr, _ := task["context"].(string)

			log.Printf(" [x] Received task %s: '%s...'", taskID, prompt[:50])
			log.Printf("     Processing with %s...", agentAlias)

			result, err := processTaskWithLLM(prompt, contextStr)
			if err != nil {
				log.Printf("Error processing task with LLM: %s", err)
				d.Nack(false, true) // Requeue task on failure
				continue
			}

			log.Printf("     [✓] Task %s complete. Result:", taskID)
			log.Println("-------------------------------------------")
			log.Println(result)
			log.Println("-------------------------------------------")

			d.Ack(false)
			log.Printf(" [x] Acknowledged task %s.", taskID)
		}
	}()

	log.Printf(" [*] Waiting for tasks. To exit press CTRL+C")
	<-forever
}
