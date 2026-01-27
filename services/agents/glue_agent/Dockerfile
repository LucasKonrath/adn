FROM golang:1.24-alpine AS builder

WORKDIR /app

COPY services/agents/glue_agent/go.mod ./
RUN go mod download

COPY services/agents/glue_agent/ .
RUN CGO_ENABLED=0 GOOS=linux go build -o glue_agent .

FROM alpine:latest
RUN apk --no-cache add ca-certificates curl jq

WORKDIR /root/

# Copy the gemini CLI wrapper script
COPY gemini-cli.sh /usr/local/bin/gemini
RUN chmod +x /usr/local/bin/gemini

COPY --from=builder /app/glue_agent .

CMD ["./glue_agent"]
