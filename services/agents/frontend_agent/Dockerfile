# Dockerfile for frontend_agent service

# --- Build Stage ---
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Copy go.mod and go.sum to download dependencies first
COPY services/agents/frontend_agent/go.mod services/agents/frontend_agent/go.sum ./
RUN go mod download

# Copy the rest of the source code
COPY services/agents/frontend_agent/ .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o frontend_agent .

# --- Final Stage ---
FROM alpine:latest

RUN apk --no-cache add ca-certificates curl jq

WORKDIR /root/

# Copy the gemini CLI wrapper script
COPY gemini-cli.sh /usr/local/bin/gemini
RUN chmod +x /usr/local/bin/gemini

# Copy the pre-built binary from the build stage
COPY --from=builder /app/frontend_agent .

# Command to run the executable
CMD ["./frontend_agent"]
