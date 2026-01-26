
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"os"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

const (
	dispatcherQueue = "dispatcher_queue"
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

func dispatchHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Only POST method is allowed", http.StatusMethodNotAllowed)
		return
	}

	var task map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&task); err != nil {
		http.Error(w, "Invalid JSON body", http.StatusBadRequest)
		return
	}

	// Generate task_id if not provided
	if _, ok := task["task_id"]; !ok {
		task["task_id"] = fmt.Sprintf("task-%d", rand.Int63())
	}

	conn, err := getRabbitMQConn()
	if err != nil {
		log.Printf("Failed to connect to RabbitMQ: %s", err)
		http.Error(w, "Could not connect to the message broker", http.StatusServiceUnavailable)
		return
	}
	defer conn.Close()

	ch, err := conn.Channel()
	if err != nil {
		log.Printf("Failed to open a channel: %s", err)
		http.Error(w, "Failed to open a channel", http.StatusInternalServerError)
		return
	}
	defer ch.Close()

	q, err := ch.QueueDeclare(
		dispatcherQueue, // name
		true,            // durable
		false,           // delete when unused
		false,           // exclusive
		false,           // no-wait
		nil,             // arguments
	)
	if err != nil {
		log.Printf("Failed to declare a queue: %s", err)
		http.Error(w, "Failed to declare a queue", http.StatusInternalServerError)
		return
	}

	body, err := json.Marshal(task)
	if err != nil {
		http.Error(w, "Failed to marshal task", http.StatusInternalServerError)
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	err = ch.PublishWithContext(ctx,
		"",     // exchange
		q.Name, // routing key
		false,  // mandatory
		false,  // immediate
		amqp.Publishing{
			DeliveryMode: amqp.Persistent,
			ContentType:  "application/json",
			Body:         body,
		})
	if err != nil {
		log.Printf("Failed to publish a message: %s", err)
		http.Error(w, "Failed to publish a message", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"status":  "Task dispatched successfully",
		"task_id": task["task_id"].(string),
	})
	log.Printf("Dispatched task %s", task["task_id"])
}

func healthCheckHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "API Gateway is running"})
}

func main() {
	http.HandleFunc("/dispatch", dispatchHandler)
	http.HandleFunc("/health", healthCheckHandler)

	log.Println("API Gateway is running on port 8000")
	if err := http.ListenAndServe(":8000", nil); err != nil {
		log.Fatalf("Failed to start server: %s", err)
	}
}
