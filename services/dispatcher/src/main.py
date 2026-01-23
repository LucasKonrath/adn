# services/dispatcher/src/main.py
import os
import pika
import json
import time
import subprocess
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# --- Configuration ---
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "rabbitmq")
DISPATCHER_QUEUE = "dispatcher_queue"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# A mapping from keywords to agent queues
AGENT_ROUTING_MAP = {
    "frontend": "frontend_tasks",
    "ui": "frontend_tasks",
    "gui": "frontend_tasks",
    "react": "frontend_tasks",
    "angular": "frontend_tasks",
    "vue": "frontend_tasks",
    "css": "frontend_tasks",
    "html": "frontend_tasks",
    "interface": "frontend_tasks",
    "button": "frontend_tasks",
    "form": "frontend_tasks",

    "backend": "backend_tasks",
    "server": "backend_tasks",
    "api": "backend_tasks",
    "database": "backend_tasks",
    "python": "backend_tasks",
    "node.js": "backend_tasks",
    "java": "backend_tasks",
    "database": "backend_tasks",
    "sql": "backend_tasks",
    "nosql": "backend_tasks",
    "orm": "backend_tasks",

    "architecture": "architect_tasks",
    "scalability": "architect_tasks",
    "microservices": "architect_tasks",
    "design": "architect_tasks",
    "system": "architect_tasks",
    "diagram": "architect_tasks",
    "resilience": "architect_tasks",

    "test": "qa_tasks",
    "quality": "qa_tasks",
    "bug": "qa_tasks",
    "qa": "qa_tasks",
    "automation": "qa_tasks",
    "ensure": "qa_tasks",

    "security": "secops_tasks",
    "vulnerability": "secops_tasks",
    "secops": "secops_tasks",
    "harden": "secops_tasks",
    "firewall": "secops_tasks",
    "encryption": "secops_tasks",
    "auth": "secops_tasks",
}

AGENT_QUEUES = [
    "frontend_tasks",
    "backend_tasks",
    "architect_tasks",
    "qa_tasks",
    "secops_tasks",
]

# --- Gemini CLI Configuration ---
# Make sure to set the GEMINI_API_KEY environment variable
if not GEMINI_API_KEY:
    print("Warning: GEMINI_API_KEY environment variable not set. Dispatcher will use keyword matching.")
    use_gemini = False
else:
    use_gemini = True
    print("Gemini CLI configured for LLM-based routing.")

def get_agent_llm(prompt: str) -> str:
    """
    Uses Gemini CLI to determine the best agent for a given prompt.
    Returns the name of the queue.
    """
    if not use_gemini:
        return None # Fallback to keyword matching

    try:
        # Construct the system prompt
        system_instruction = f"You are a task dispatcher. Your job is to analyze a user's prompt and decide which specialist agent is best suited to handle the task. The available agent queues are: {', '.join(AGENT_QUEUES)}. Please respond with ONLY the name of the correct queue (e.g., 'frontend_tasks', 'backend_tasks')."
        
        # Combine system instruction and user prompt
        full_prompt = f"{system_instruction}\n\nUser request: {prompt}\n\nQueue name:"
        
        # Call Gemini CLI process
        process = subprocess.Popen(
            ['gemini', 'chat', '--api-key', GEMINI_API_KEY],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        # Send prompt and get response
        stdout, stderr = process.communicate(input=full_prompt, timeout=30)
        
        if process.returncode != 0:
            print(f"Gemini CLI error: {stderr}")
            return None
        
        # Extract the decision from output
        decision = stdout.strip().split('\n')[-1].strip()
        
        # Basic validation to ensure the LLM returns a valid queue
        if decision in AGENT_QUEUES:
            return decision
        else:
            print(f"LLM returned an invalid queue name: '{decision}'. Falling back to keyword matching.")
            return None
    except subprocess.TimeoutExpired:
        print(f"Gemini CLI timeout. Falling back to keyword matching.")
        process.kill()
        return None
    except Exception as e:
        print(f"Error calling Gemini CLI: {e}. Falling back to keyword matching.")
        return None


def get_agent_keyword(prompt: str) -> str:
    """
    Determines the best agent for a given prompt based on keyword matching.
    Returns the name of the queue.
    """
    prompt_lower = prompt.lower()
    for keyword, queue in AGENT_ROUTING_MAP.items():
        if keyword in prompt_lower:
            print(f"Keyword match found: '{keyword}' -> {queue}")
            return queue
    
    # Default to backend if no specific keywords are found, as it's a general-purpose choice
    print("No specific keywords found. Defaulting to 'backend_tasks'.")
    return "backend_tasks"

def callback(ch, method, properties, body):
    """
    Callback function to process messages from the dispatcher queue.
    It analyzes the task and forwards it to the appropriate agent queue.
    """
    task = json.loads(body)
    prompt = task.get("prompt", "")
    print(f" [x] Received task: {task.get('task_id')} - '{prompt[:50]}...'")

    # Decide which agent to route to
    # Try LLM-based routing first, with a fallback to keyword-based routing
    target_queue = get_agent_llm(prompt)
    if not target_queue:
        target_queue = get_agent_keyword(prompt)

    print(f"     Routing task to: {target_queue}")

    # Publish the task to the selected agent's queue
    ch.basic_publish(
        exchange='',
        routing_key=target_queue,
        body=json.dumps(task),
        properties=pika.BasicProperties(
            delivery_mode=2,  # make message persistent
        ))
    
    # Acknowledge the message was processed
    ch.basic_ack(delivery_tag=method.delivery_tag)
    print(f" [x] Task {task.get('task_id')} routed and acknowledged.")


def main():
    """Main function to start the dispatcher service."""
    print("--- Dispatcher Service (Robert 'Control' Robertson) ---")
    print("Connecting to RabbitMQ...")

    connection = None
    # Retry connection to RabbitMQ
    for i in range(10):
        try:
            connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST))
            break
        except pika.exceptions.AMQPConnectionError:
            print(f"Connection attempt {i+1}/10 failed. Retrying in 5 seconds...")
            time.sleep(5)

    if not connection:
        print("Could not connect to RabbitMQ after several attempts. Exiting.")
        return

    channel = connection.channel()

    # Declare the dispatcher queue (source)
    channel.queue_declare(queue=DISPATCHER_QUEUE, durable=True)

    # Declare all possible agent queues (destinations)
    for queue_name in AGENT_QUEUES:
        channel.queue_declare(queue=queue_name, durable=True)

    print(f"[*] Waiting for tasks on queue '{DISPATCHER_QUEUE}'. To exit press CTRL+C")

    # Set up consumer
    channel.basic_qos(prefetch_count=1) # Process one message at a time
    channel.basic_consume(queue=DISPATCHER_QUEUE, on_message_callback=callback)

    try:
        channel.start_consuming()
    except KeyboardInterrupt:
        print("Interrupted. Closing connection.")
        connection.close()
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        if connection and connection.is_open:
            connection.close()

if __name__ == '__main__':
    main()
