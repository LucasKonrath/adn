# ADN - Autonomous Development Network

A sophisticated multi-agent system powered by Google Gemini AI that intelligently routes development tasks to specialized agents, each capable of generating production-ready code and complete project structures.

## 🌟 Overview

ADN is an intelligent code generation system that uses AI to understand your requirements and automatically creates complete, working applications. Simply describe what you want to build, and the system will:

1. **Analyze** your request using Gemini AI
2. **Route** it to the appropriate specialist agent
3. **Generate** complete, production-ready code with all necessary files
4. **Save** everything to the filesystem, ready to use

## 🏗️ Architecture

```
┌─────────────────┐
│   API Gateway   │  ← Your requests enter here (HTTP)
│   Port 8000     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Dispatcher    │  ← Gemini AI analyzes & routes tasks
│  (Gemini 2.5)   │
└────────┬────────┘
         │
         ▼
    ┌────────┐
    │RabbitMQ│  ← Message queue for task distribution
    └───┬────┘
        │
        ├──────────┬──────────┬──────────┬──────────┐
        ▼          ▼          ▼          ▼          ▼
    ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐
    │Front │  │Back  │  │Archi │  │  QA  │  │SecOps│
    │ end  │  │ end  │  │ tect │  │      │  │      │
    │Agent │  │Agent │  │Agent │  │Agent │  │Agent │
    └──┬───┘  └──┬───┘  └──┬───┘  └──┬───┘  └──┬───┘
       │         │         │         │         │
       └─────────┴─────────┴─────────┴─────────┘
                         │
                         ▼
                   📁 ./output/
```

## 🤖 Specialized Agents

### 1. **Frontend Agent** (Agent Pixel)
**Expertise:** React, Vue, Angular, HTML/CSS, UI/UX

**Generates:**
- Complete React/Vue/Angular applications
- Component structures with styling
- Package configurations with all dependencies
- Ready-to-run frontend projects

**Example Output:**
```
output/task-xxx/
├── package.json
├── public/
│   └── index.html
├── src/
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── README.md
```

### 2. **Backend Agent** (Agent CodeCrafter)
**Expertise:** Node.js, Express, Python, APIs, Databases

**Generates:**
- RESTful APIs with complete routing
- Database models and schemas
- Controllers and middleware
- Authentication and validation logic

**Example Output:**
```
output/task-xxx/
├── package.json
├── app.js
├── models/
│   └── bookModel.js
├── controllers/
│   └── bookController.js
├── routes/
│   └── books.js
├── middleware/
│   └── errorHandler.js
└── README.md
```

### 3. **Architect Agent** (Agent Blueprint)
**Expertise:** System architecture, design patterns, project structure

**Generates:**
- Complete project scaffolding
- Architecture documentation
- Configuration files
- Deployment structures

### 4. **QA Agent** (Agent Tester)
**Expertise:** Testing, quality assurance, test automation

**Generates:**
- Unit test suites
- Integration tests
- Test configurations (Jest, Mocha, pytest)
- Testing documentation

### 5. **SecOps Agent** (Agent Guardian)
**Expertise:** Security, DevOps, CI/CD, infrastructure

**Generates:**
- CI/CD pipeline configurations
- Docker and Kubernetes configs
- Security configurations
- Infrastructure-as-code (Terraform, CloudFormation)

## 🚀 Getting Started

### Prerequisites

- Docker & Docker Compose
- Gemini API Key (free tier available)
- 8GB RAM recommended

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd adn
```

2. **Create environment configuration**
```bash
# Create .env file with your Gemini API key
echo "GEMINI_API_KEY=your_api_key_here" > .env
echo "RABBITMQ_HOST=rabbitmq" >> .env
```

3. **Start the system**
```bash
docker-compose up -d --build
```

4. **Verify all services are running**
```bash
docker-compose ps
```

You should see:
- ✅ rabbitmq (ports 5672, 15672)
- ✅ api_gateway (port 8000)
- ✅ dispatcher
- ✅ frontend_agent
- ✅ backend_agent
- ✅ architect_agent
- ✅ qa_agent
- ✅ secops_agent

### Getting Your Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add it to your `.env` file

**Free Tier includes:**
- 15 requests per minute
- 1 million tokens per day
- Perfect for development and testing

## 📖 Usage

### Basic Usage

Send a POST request to the API Gateway with your prompt:

```bash
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a React todo app with localStorage"}'
```

**Response:**
```json
{
  "status": "Task dispatched successfully",
  "task_id": "task-7372425412794598619"
}
```

### Finding Your Generated Code

All generated code is saved to the `./output/` directory:

```bash
cd output/task-7372425412794598619/
ls -la
# You'll see your complete project with all files!
```

### Usage Examples

#### Frontend Examples
```bash
# React counter app
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a simple React counter app with increment and decrement buttons"}'

# Vue dashboard
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a Vue.js admin dashboard with charts and tables"}'

# Landing page
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a modern landing page with hero section and pricing cards"}'
```

#### Backend Examples
```bash
# REST API
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create an Express.js REST API for a blog with posts and comments"}'

# Authentication API
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a Node.js authentication API with JWT and bcrypt"}'

# GraphQL API
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a GraphQL API for an e-commerce store"}'
```

#### Architecture Examples
```bash
# Microservices architecture
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Design a microservices architecture for a food delivery app"}'

# System design
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a scalable architecture for a real-time chat application"}'
```

#### Testing Examples
```bash
# Unit tests
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create Jest unit tests for a React shopping cart component"}'

# E2E tests
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create Cypress E2E tests for a login flow"}'
```

#### DevOps Examples
```bash
# CI/CD pipeline
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a GitHub Actions CI/CD pipeline for a Node.js app"}'

# Docker setup
curl -X POST http://localhost:8000/dispatch \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create Docker and docker-compose setup for a MERN stack app"}'
```

## 🛠️ How It Works

### 1. Request Submission
You send a natural language prompt to the API Gateway describing what you want to build.

### 2. Intelligent Routing
The **Dispatcher** uses Gemini AI to analyze your prompt and determine which specialist agent should handle it:

```python
# Dispatcher analyzes the prompt
system_instruction = """
Analyze the task and determine the most appropriate queue:
- frontend_tasks: UI, React, Vue, Angular, HTML/CSS
- backend_tasks: APIs, servers, databases, Node.js, Python
- architect_tasks: System design, architecture, project structure
- qa_tasks: Testing, test automation, quality assurance
- secops_tasks: CI/CD, security, DevOps, infrastructure
"""
```

### 3. Task Processing
The selected agent receives the task via RabbitMQ and:
1. Uses Gemini AI to generate complete, production-ready code
2. Parses the response to extract all code blocks
3. Creates the proper directory structure
4. Writes all files to disk

### 4. File Creation
Each agent uses intelligent parsing to:
- Extract code blocks from markdown responses
- Detect filenames and paths from context
- Create nested directory structures
- Generate package.json, configs, and documentation
- Save everything to `./output/<task_id>/`

## 📂 Project Structure

```
adn/
├── docker-compose.yml          # Orchestrates all services
├── .env                         # Environment variables (API keys)
├── .gitignore                   # Git ignore rules
├── output/                      # Generated code appears here
│   └── task-xxx/               # Each task gets its own folder
├── services/
│   ├── api_gateway/            # HTTP entry point (Go)
│   │   ├── Dockerfile
│   │   ├── go.mod
│   │   └── main.go
│   ├── dispatcher/             # AI-powered router (Python)
│   │   ├── Dockerfile
│   │   ├── requirements.txt
│   │   └── src/
│   │       └── main.py
│   └── agents/                 # Specialized code generators (Go)
│       ├── frontend_agent/
│       │   ├── Dockerfile
│       │   ├── go.mod
│       │   └── main.go
│       ├── backend_agent/
│       │   ├── Dockerfile
│       │   ├── go.mod
│       │   └── main.go
│       ├── architect_agent/
│       │   ├── Dockerfile
│       │   ├── go.mod
│       │   └── main.go
│       ├── qa_agent/
│       │   ├── Dockerfile
│       │   ├── go.mod
│       │   └── main.go
│       └── secops_agent/
│           ├── Dockerfile
│           ├── go.mod
│           └── main.go
└── README.md                    # This file
```

## 🔧 Configuration

### Environment Variables

**Required:**
- `GEMINI_API_KEY` - Your Google Gemini API key
- `RABBITMQ_HOST` - RabbitMQ hostname (default: rabbitmq)

### Docker Compose Services

All services are defined in `docker-compose.yml`:

- **rabbitmq** - Message broker for task distribution
- **api_gateway** - HTTP API (port 8000)
- **dispatcher** - Routes tasks using Gemini AI
- **frontend_agent** - Generates frontend code
- **backend_agent** - Generates backend code
- **architect_agent** - Generates architecture
- **qa_agent** - Generates tests
- **secops_agent** - Generates DevOps configs

## 🐛 Troubleshooting

### Services won't start
```bash
# Check service status
docker-compose ps

# View logs for a specific service
docker logs adn-dispatcher-1
docker logs adn-backend_agent-1

# Restart all services
docker-compose restart
```

### API Gateway returns 404
The endpoint is `/dispatch`, not `/api/dispatch`:
```bash
# ✅ Correct
curl -X POST http://localhost:8000/dispatch ...

# ❌ Incorrect
curl -X POST http://localhost:8000/api/dispatch ...
```

### No files generated
Check agent logs to see if the task was processed:
```bash
docker logs adn-frontend_agent-1 --tail 50
docker logs adn-backend_agent-1 --tail 50
```

### Gemini API quota exceeded
Free tier limits:
- Switch from `gemini-2.5-pro` to `gemini-2.5-flash` (already configured)
- Wait for quota to reset (daily limit)
- Upgrade to paid tier for higher limits

### RabbitMQ connection issues
```bash
# Check RabbitMQ is running
docker-compose ps rabbitmq

# Access RabbitMQ management UI
open http://localhost:15672
# Username: guest, Password: guest
```

## 📊 Monitoring

### RabbitMQ Management UI
Access at http://localhost:15672
- Username: `guest`
- Password: `guest`

View:
- Queue depths
- Message rates
- Active consumers
- Task routing

### Service Logs
```bash
# Follow all logs
docker-compose logs -f

# Follow specific service
docker-compose logs -f backend_agent

# View recent logs
docker logs adn-frontend_agent-1 --tail 100
```

### Output Directory
```bash
# Monitor new task outputs
watch -n 1 'ls -lt output/ | head -10'

# Count files in latest task
find output/$(ls -t output/ | head -1) -type f | wc -l
```

## 🔒 Security

### API Key Protection
- Never commit `.env` file to git
- Rotate API keys regularly
- Use environment-specific keys for prod/dev

### Network Security
- API Gateway is the only exposed service
- All internal communication via Docker network
- RabbitMQ uses default credentials (change in production)

### Production Recommendations
1. Add authentication to API Gateway
2. Use HTTPS/TLS
3. Change RabbitMQ credentials
4. Implement rate limiting
5. Add request validation
6. Set up logging and monitoring

## 🎯 Use Cases

### Rapid Prototyping
Generate complete project structures in seconds for quick MVPs and demos.

### Learning & Education
See production-quality code examples for any technology stack.

### Boilerplate Generation
Skip repetitive setup and focus on business logic.

### Architecture Exploration
Generate multiple architecture options to compare approaches.

### Test Generation
Automatically create comprehensive test suites for your code.

### DevOps Automation
Generate CI/CD pipelines, Docker configs, and deployment scripts.

## 🚦 System Requirements

### Minimum
- 4GB RAM
- 2 CPU cores
- 10GB disk space
- Docker 20.10+
- Docker Compose 2.0+

### Recommended
- 8GB RAM
- 4 CPU cores
- 20GB disk space
- Fast internet connection

## 📈 Scaling

### Horizontal Scaling
Add more agent instances:
```yaml
# docker-compose.yml
backend_agent:
  # ... config
  deploy:
    replicas: 3  # Run 3 backend agents
```

### Queue Management
Configure RabbitMQ for high availability:
- Set up clustering
- Enable message persistence
- Configure queue mirroring

### Performance Tuning
- Increase Gemini API rate limits (paid tier)
- Use SSD storage for output directory
- Optimize Docker resource allocation

## 🤝 Contributing

This is a proof-of-concept system. Potential improvements:

1. **Web UI** - Build a dashboard for submitting tasks and viewing results
2. **Streaming Responses** - Show code generation in real-time
3. **Version Control** - Auto-commit generated code to Git
4. **Templates** - Add project templates for common patterns
5. **Context Awareness** - Allow agents to reference existing code
6. **Multi-language Support** - Add Python, Go, Rust agents
7. **Quality Metrics** - Analyze generated code quality
8. **Auto-testing** - Run generated tests automatically

## 📝 License

This project is a proof-of-concept for educational purposes.

## 🙏 Acknowledgments

- **Google Gemini** - Powering the AI code generation
- **RabbitMQ** - Reliable message queueing
- **Docker** - Containerization and orchestration
- **Go** - High-performance agent implementation
- **Python** - Flexible dispatcher logic

## 📞 Support

### Common Issues
See [Troubleshooting](#-troubleshooting) section above.

### Logs Location
All services log to stdout. View with:
```bash
docker-compose logs [service_name]
```

### Output Location
Generated code: `./output/task-<id>/`

---

**Built with ❤️ using Google Gemini AI**

*Last Updated: January 26, 2026*
