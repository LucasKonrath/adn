
package main

import (
	"encoding/json"
	"log"
	"os"
	"strings"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

const (
	dispatcherQueue = "dispatcher_queue"
)

var agentRoutingMap = map[string]string{
	"frontend":    "frontend_tasks",
	"ui":          "frontend_tasks",
	"gui":         "frontend_tasks",
	"react":       "frontend_tasks",
	"angular":     "frontend_tasks",
	"vue":         "frontend_tasks",
	"css":         "frontend_tasks",
	"html":        "frontend_tasks",
	"interface":   "frontend_tasks",
	"button":      "frontend_tasks",
	"form":        "frontend_tasks",
	"backend":     "backend_tasks",
	"server":      "backend_tasks",
	"api":         "backend_tasks",
	"database":    "backend_tasks",
	"python":      "backend_tasks",
	"node.js":     "backend_tasks",
	"java":        "backend_tasks",
	"sql":         "backend_tasks",
	"nosql":       "backend_tasks",
	"orm":         "backend_tasks",
	"architecture": "architect_tasks",
	"scalability": "architect_tasks",
	"microservices": "architect_tasks",
	"design":      "architect_tasks",
	"system":      "architect_tasks",
	"diagram":     "architect_tasks",
	"resilience":  "architect_tasks",
	"test":        "qa_tasks",
	"quality":     "qa_tasks",
	"bug":         "qa_tasks",
	"qa":          "qa_tasks",
	"automation":  "qa_tasks",
	"ensure":      "qa_tasks",
	"security":    "secops_tasks",
	"vulnerability": "secops_tasks",
	"secops":      "secops_tasks",
	"harden":      "secops_tasks",
	"firewall":    "secops_tasks",
	"encryption":  "secops_tasks",
	"auth":        "secops_tasks",
}

var agentQueues = []string{
	"frontend_tasks",
	"backend_tasks",
	"architect_tasks",
	"qa_tasks",
	"secops_tasks",
}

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

func getAgentKeyword(prompt string) string {
	promptLower := strings.ToLower(prompt)
	for keyword, queue := range agentRoutingMap {
		if strings.Contains(promptLower, keyword) {
			log.Printf("Keyword match found: '%s' -> %s", keyword, queue)
			return queue
		}
	}
	log.Println("No specific keywords found. Defaulting to 'backend_tasks'.")
	return "backend_tasks"
}

func main() {
	log.Println("--- Dispatcher Service ---")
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

	_, err = ch.QueueDeclare(
		dispatcherQueue, // name
		true,            // durable
		false,           // delete when unused
		false,           // exclusive
		false,           // no-wait
		nil,             // arguments
	)
	if err != nil {
		log.Fatalf("Failed to declare dispatcher queue: %s", err)
	}

	for _, queueName := range agentQueues {
		_, err = ch.QueueDeclare(
			queueName, // name
			true,      // durable
			false,     // delete when unused
			false,     // exclusive
			false,     // no-wait
			nil,       // arguments
		)
		if err != nil {
			log.Fatalf("Failed to declare agent queue %s: %s", queueName, err)
		}
	}

	msgs, err := ch.Consume(
		dispatcherQueue, // queue
		"",              // consumer
		false,           // auto-ack
		false,           // exclusive
		false,           // no-local
		false,           // no-wait
		nil,             // args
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
				d.Nack(false, false) // Nack without requeueing
				continue
			}

			prompt, ok := task["prompt"].(string)
			if !ok {
				log.Printf("Task has no prompt")
				d.Nack(false, false)
				continue
			}

			log.Printf("Received task: %s - '%s...'", task["task_id"], prompt[:50])

			targetQueue := getAgentKeyword(prompt)
			log.Printf("Routing task to: %s", targetQueue)

			err = ch.Publish(
				"",          // exchange
				targetQueue, // routing key
				false,       // mandatory
				false,       // immediate
				amqp.Publishing{
					DeliveryMode: amqp.Persistent,
					ContentType:  "application/json",
					Body:         d.Body,
				})
			if err != nil {
				log.Printf("Failed to publish a message: %s", err)
				d.Nack(false, true) // Nack with requeueing
				continue
			}
			d.Ack(false)
			log.Printf("Task %s routed and acknowledged.", task["task_id"])
		}
	}()

	log.Printf(" [*] Waiting for messages. To exit press CTRL+C")
	<-forever
}
