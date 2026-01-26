package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
	"github.com/google/generative-ai-go/genai"
	"google.golang.org/api/option"
)

const (
	agentName     = "SecOps Agent"
	agentAlias    = "Agent Guardian"
	queueName     = "secops_tasks"
	systemMessage = "You are %s (%s), a specialist AI agent. Your expertise is in security operations (SecOps), vulnerability assessment, system hardening, and threat mitigation. Generate COMPLETE, WORKING CODE and configurations. Provide full security implementations, deployment scripts, CI/CD pipelines (GitHub Actions, GitLab CI, Jenkins), Docker configurations, Kubernetes manifests, monitoring setups, and security policies. Include all necessary tooling configurations and infrastructure-as-code (Terraform, Ansible). Generate production-ready code and configs that can be directly deployed. DO NOT just explain - provide the actual implementations."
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
	geminiAPIKey := os.Getenv("GEMINI_API_KEY")
	if geminiAPIKey == "" {
		log.Println("Warning: GEMINI_API_KEY not set. Responses will be simulated.")
		return fmt.Sprintf("Simulated response for prompt: '%s'. This is a placeholder as GEMINI_API_KEY was not provided.", prompt), nil
	}

	ctx := context.Background()
	client, err := genai.NewClient(ctx, option.WithAPIKey(geminiAPIKey))
	if err != nil {
		return "", fmt.Errorf("Failed to create Gemini client: %v", err)
	}
	defer client.Close()

	model := client.GenerativeModel("gemini-2.5-flash")
	model.SetTemperature(0.7)

	systemPrompt := fmt.Sprintf(systemMessage, agentName, agentAlias)
	userMessage := fmt.Sprintf("Prompt: %s", prompt)
	if contextStr != "" {
		userMessage += fmt.Sprintf("\n\nAdditional Context: %s", contextStr)
	}

	fullPrompt := fmt.Sprintf("%s\n\n%s", systemPrompt, userMessage)
	resp, err := model.GenerateContent(ctx, genai.Text(fullPrompt))
	if err != nil {
		return "", fmt.Errorf("GenerateContent error: %v", err)
	}

	if len(resp.Candidates) == 0 || len(resp.Candidates[0].Content.Parts) == 0 {
		return "", fmt.Errorf("No response generated")
	}

	return fmt.Sprintf("%v", resp.Candidates[0].Content.Parts[0]), nil
}

func createFilesFromResponse(taskID string, response string) (string, error) {
	outputDir := filepath.Join("/output", taskID)
	err := os.MkdirAll(outputDir, 0755)
	if err != nil {
		return "", fmt.Errorf("Failed to create output directory: %v", err)
	}

	// Parse code blocks from markdown
	codeBlockRegex := regexp.MustCompile("(?s)```(?:([\\w./-]+)\\n)?(.+?)```")
	matches := codeBlockRegex.FindAllStringSubmatch(response, -1)

	filesCreated := []string{}
	for _, match := range matches {
		if len(match) >= 3 {
			filePath := strings.TrimSpace(match[1])
			content := match[2]

			// If no filepath in code block, try to extract from context before it
			if filePath == "" || !strings.Contains(filePath, "/") && !strings.Contains(filePath, ".") {
				// Look for common patterns like "### 1. `package.json`" or "**`server.js`**"
				lines := strings.Split(response[:strings.Index(response, match[0])], "\n")
				for i := len(lines) - 1; i >= 0 && i >= len(lines)-10; i-- {
					line := lines[i]
					if strings.Contains(line, "`") {
						// Extract filename from markdown
						fileRegex := regexp.MustCompile("`([^`]+\\.[^`]+)`")
						fileMatch := fileRegex.FindStringSubmatch(line)
						if len(fileMatch) > 1 {
							filePath = fileMatch[1]
							break
						}
					}
				}
			}

			if filePath != "" && (strings.Contains(filePath, "/") || strings.Contains(filePath, ".")) {
				fullPath := filepath.Join(outputDir, filePath)
				err := os.MkdirAll(filepath.Dir(fullPath), 0755)
				if err != nil {
					continue
				}

				err = os.WriteFile(fullPath, []byte(content), 0644)
				if err == nil {
					filesCreated = append(filesCreated, filePath)
				}
			}
		}
	}

	// Also save the full response
	readmePath := filepath.Join(outputDir, "README.md")
	os.WriteFile(readmePath, []byte(response), 0644)
	filesCreated = append(filesCreated, "README.md")

	summary := fmt.Sprintf("Created %d files in %s:\n", len(filesCreated), outputDir)
	for _, file := range filesCreated {
		summary += fmt.Sprintf("  - %s\n", file)
	}
	return summary, nil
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

			truncatedPrompt := prompt
			if len(prompt) > 50 {
				truncatedPrompt = prompt[:50]
			}
			log.Printf(" [x] Received task %s: '%s...'", taskID, truncatedPrompt)
			log.Printf("     Processing with %s...", agentAlias)

			result, err := processTaskWithLLM(prompt, contextStr)
			if err != nil {
				log.Printf("Error processing task with LLM: %s", err)
				d.Nack(false, true) // Requeue task on failure
				continue
			}

			// Create actual files from the response
			fileSummary, fileErr := createFilesFromResponse(taskID, result)
			if fileErr != nil {
				log.Printf("Error creating files: %s", fileErr)
			}

			log.Printf("     [✓] Task %s complete. Result:", taskID)
			if fileErr == nil {
				log.Println("-------------------------------------------")
				log.Println(fileSummary)
				log.Println("-------------------------------------------")
			} else {
				log.Println("-------------------------------------------")
				log.Println(result)
				log.Println("-------------------------------------------")
			}

			d.Ack(false)
			log.Printf(" [x] Acknowledged task %s.", taskID)
		}
	}()

	log.Printf(" [*] Waiting for tasks. To exit press CTRL+C")
	<-forever
}
