FROM golang:1.24-alpine AS builder

WORKDIR /app

COPY services/agents/glue_agent/go.mod ./
RUN go mod download

COPY services/agents/glue_agent/ .
RUN CGO_ENABLED=0 GOOS=linux go build -o glue_agent .

FROM alpine:latest
RUN apk --no-cache add ca-certificates

WORKDIR /root/
COPY --from=builder /app/glue_agent .

CMD ["./glue_agent"]
