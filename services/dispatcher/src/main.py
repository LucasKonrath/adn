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

# Workflow state tracking
workflow_state = {}  # {task_id: {"stage": "...", "root_task_id": "...", "completed_agents": []}}
workflow_stages = {
    "architecture": {"next": ["frontend", "backend"]},
    "implementation": {"next": ["qa", "secops"]},
    "testing": {"next": ["glue"]},
    "complete": {"next": []}
}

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
    "glue_tasks",
]

# --- Gemini Configuration ---
# Make sure to set the GEMINI_API_KEY environment variable
if not GEMINI_API_KEY:
    print("Warning: GEMINI_API_KEY environment variable not set. Dispatcher will use keyword matching.")
    use_gemini = False
else:
    use_gemini = True
    print("Gemini API configured for LLM-based routing.")

def should_use_workflow(prompt: str) -> bool:
    """
    Determines if a task should trigger the full workflow (architect -> frontend/backend -> qa/secops).
    Returns True if the task requires full architecture and implementation.
    """
    workflow_keywords = [
        "full", "complete", "entire", "whole", "build", "create", "develop",
        "application", "app", "system", "project", "platform", "solution"
    ]
    prompt_lower = prompt.lower()
    return any(keyword in prompt_lower for keyword in workflow_keywords)

def get_agent_llm(prompt: str) -> str:
    """
    Uses Gemini API to determine the best agent for a given prompt.
    Returns the name of the queue.
    For complete projects, routes to architect to trigger workflow.
    """
    if not use_gemini:
        return None # Fallback to keyword matching

    try:
        # Check if this should trigger a full workflow
        if should_use_workflow(prompt):
            print("Detected full project request - routing to architect for workflow delegation")
            return "architect_tasks"
        
        # Construct the prompt
        system_instruction = f"You are a task dispatcher. Your job is to analyze a user's prompt and decide which specialist agent is best suited to handle the task. The available agent queues are: {', '.join(AGENT_QUEUES)}. Please respond with ONLY the name of the correct queue (e.g., 'frontend_tasks', 'backend_tasks')."
        
        full_prompt = f"{system_instruction}\n\nUser request: {prompt}\n\nQueue name:"
        
        # Call Gemini CLI process
        env = os.environ.copy()
        env["GEMINI_API_KEY"] = GEMINI_API_KEY
        result = subprocess.run(
            ["gemini", full_prompt],
            capture_output=True,
            text=True,
            env=env
        )
        
        if result.returncode != 0:
            raise Exception(f"gemini CLI failed: {result.stderr}")
        
        decision = result.stdout.strip()
        
        # Basic validation to ensure the LLM returns a valid queue
        if decision in AGENT_QUEUES:
            print(f"Gemini selected queue: {decision}")
            return decision
        else:
            print(f"LLM returned an invalid queue name: '{decision}'. Falling back to keyword matching.")
            return None
    except Exception as e:
        print(f"Error calling Gemini API: {e}. Falling back to keyword matching.")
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
    task_id = task.get("task_id")
    print(f" [x] Received task: {task_id} - '{prompt[:50]}...'")

    # Decide which agent to route to
    # Try LLM-based routing first, with a fallback to keyword-based routing
    target_queue = get_agent_llm(prompt)
    if not target_queue:
        target_queue = get_agent_keyword(prompt)

    # Initialize workflow state for new tasks
    if task_id not in workflow_state:
        workflow_state[task_id] = {
            "stage": "architecture" if target_queue == "architect_tasks" else "direct",
            "root_task_id": task_id,
            "completed_agents": [],
            "prompt": prompt
        }
        task["root_task_id"] = task_id
        task["workflow_enabled"] = target_queue == "architect_tasks"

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
    print(f" [x] Task {task_id} routed and acknowledged.")


def workflow_completion_callback(ch, method, properties, body):
    """
    Handle workflow completion notifications from agents.
    This allows the dispatcher to orchestrate the next stage.
    """
    notification = json.loads(body)
    task_id = notification.get("task_id")
    agent = notification.get("agent")
    status = notification.get("status")
    
    print(f" [←] Received completion from {agent}: {task_id} ({status})")
    
    if status != "completed" or task_id not in workflow_state:
        ch.basic_ack(delivery_tag=method.delivery_tag)
        return
    
    state = workflow_state[task_id]
    root_task_id = state["root_task_id"]
    
    # Track completion
    state["completed_agents"].append(agent)
    
    # Determine next stage
    current_stage = state.get("stage")
    print(f"     Current stage: {current_stage}, Completed: {state['completed_agents']}")
    
    # Check if we should proceed to next stage
    if current_stage == "architecture":
        # Architect done, dispatch to frontend and backend
        print(f"     [→] Dispatching to implementation stage...")
        for agent_type in ["frontend", "backend"]:
            subtask = {
                "task_id": f"{root_task_id}-{agent_type}",
                "parent_task_id": task_id,
                "root_task_id": root_task_id,
                "prompt": state["prompt"],
                "context": f"Implement the {agent_type} based on architecture. Root task: {root_task_id}",
                "workflow_enabled": True
            }
            workflow_state[subtask["task_id"]] = {
                "stage": "implementation",
                "root_task_id": root_task_id,
                "completed_agents": [],
                "prompt": state["prompt"]
            }
            ch.basic_publish(
                exchange='',
                routing_key=f'{agent_type}_tasks',
                body=json.dumps(subtask),
                properties=pika.BasicProperties(delivery_mode=2))
            print(f"     [✓] Dispatched to {agent_type}_tasks")
    
    elif current_stage == "implementation":
        # Check if both frontend and backend are done
        frontend_id = f"{root_task_id}-frontend"
        backend_id = f"{root_task_id}-backend"
        
        frontend_done = frontend_id in workflow_state and "Frontend Agent" in workflow_state[frontend_id]["completed_agents"]
        backend_done = backend_id in workflow_state and "Backend Agent" in workflow_state[backend_id]["completed_agents"]
        
        if frontend_done and backend_done:
            print(f"     [→] Both frontend and backend complete, dispatching to testing stage...")
            # Dispatch to QA and SecOps for both
            for impl_type in ["frontend", "backend"]:
                for test_type in ["qa", "secops"]:
                    subtask = {
                        "task_id": f"{root_task_id}-{impl_type}-{test_type}",
                        "parent_task_id": f"{root_task_id}-{impl_type}",
                        "root_task_id": root_task_id,
                        "prompt": state["prompt"],
                        "context": f"Test and secure the {impl_type}. Root task: {root_task_id}",
                        "workflow_enabled": True
                    }
                    workflow_state[subtask["task_id"]] = {
                        "stage": "testing",
                        "root_task_id": root_task_id,
                        "completed_agents": [],
                        "prompt": state["prompt"]
                    }
                    ch.basic_publish(
                        exchange='',
                        routing_key=f'{test_type}_tasks',
                        body=json.dumps(subtask),
                        properties=pika.BasicProperties(delivery_mode=2))
                    print(f"     [✓] Dispatched to {test_type}_tasks for {impl_type}")
    
    elif current_stage == "testing":
        # Check if all testing is done (4 tasks: frontend-qa, frontend-secops, backend-qa, backend-secops)
        testing_tasks = [
            f"{root_task_id}-frontend-qa",
            f"{root_task_id}-frontend-secops",
            f"{root_task_id}-backend-qa",
            f"{root_task_id}-backend-secops"
        ]
        
        all_done = all(
            tid in workflow_state and len(workflow_state[tid]["completed_agents"]) > 0
            for tid in testing_tasks
        )
        
        if all_done:
            print(f"     [→] All testing complete, dispatching to glue agent...")
            merge_task = {
                "task_id": f"{root_task_id}-merged",
                "root_task_id": root_task_id,
                "prompt": state["prompt"],
                "context": "Merge all task outputs into unified structure"
            }
            workflow_state[merge_task["task_id"]] = {
                "stage": "complete",
                "root_task_id": root_task_id,
                "completed_agents": [],
                "prompt": state["prompt"]
            }
            ch.basic_publish(
                exchange='',
                routing_key='glue_tasks',
                body=json.dumps(merge_task),
                properties=pika.BasicProperties(delivery_mode=2))
            print(f"     [✓] Dispatched to glue_tasks")
    
    ch.basic_ack(delivery_tag=method.delivery_tag)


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
    
    # Declare workflow completions queue
    channel.queue_declare(queue="workflow_completions", durable=True)

    # Declare all possible agent queues (destinations)
    for queue_name in AGENT_QUEUES:
        channel.queue_declare(queue=queue_name, durable=True)

    print(f"[*] Waiting for tasks on queue '{DISPATCHER_QUEUE}'. To exit press CTRL+C")

    # Set up consumers
    channel.basic_qos(prefetch_count=1) # Process one message at a time
    channel.basic_consume(queue=DISPATCHER_QUEUE, on_message_callback=callback)
    channel.basic_consume(queue="workflow_completions", on_message_callback=workflow_completion_callback)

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
