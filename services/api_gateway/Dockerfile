# Dockerfile for api_gateway service

# --- Build Stage ---
FROM golang:1.24-alpine AS builder

WORKDIR /app

# Copy go.mod and go.sum to download dependencies first
COPY services/api_gateway/go.mod services/api_gateway/go.sum ./
RUN go mod download

# Copy the rest of the source code
COPY services/api_gateway/ .

# Build the application
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o api_gateway .

# --- Final Stage ---
FROM alpine:latest

RUN apk --no-cache add ca-certificates

WORKDIR /root/

# Copy the pre-built binary from the build stage
COPY --from=builder /app/api_gateway .

# Expose port 8000
EXPOSE 8000

# Command to run the executable
CMD ["./api_gateway"]
