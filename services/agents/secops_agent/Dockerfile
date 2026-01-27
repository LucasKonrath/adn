# Dockerfile for secops_agent service

# --- Build Stage ---
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Copy go.mod and go.sum to download dependencies first
COPY services/agents/secops_agent/go.mod services/agents/secops_agent/go.sum ./
RUN go mod download

# Copy the rest of the source code
COPY services/agents/secops_agent/ .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o secops_agent .

# --- Final Stage ---
FROM alpine:latest

RUN apk --no-cache add ca-certificates curl jq

WORKDIR /root/

# Copy the gemini CLI wrapper script
COPY gemini-cli.sh /usr/local/bin/gemini
RUN chmod +x /usr/local/bin/gemini

# Copy the pre-built binary from the build stage
COPY --from=builder /app/secops_agent .

# Command to run the executable
CMD ["./secops_agent"]
