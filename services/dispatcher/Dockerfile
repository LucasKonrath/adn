# Dockerfile for dispatcher service - Python with Gemini

FROM python:3.11-slim

WORKDIR /app

# Install curl and jq for gemini CLI
RUN apt-get update && apt-get install -y curl jq && rm -rf /var/lib/apt/lists/*

# Copy the gemini CLI wrapper script
COPY gemini-cli.sh /usr/local/bin/gemini
RUN chmod +x /usr/local/bin/gemini

# Copy requirements first for better caching
COPY services/dispatcher/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy the Python source code
COPY services/dispatcher/src/ ./

# Copy environment file
COPY .env ./

# Set Python to run unbuffered for Docker logs
ENV PYTHONUNBUFFERED=1

# Command to run the Python dispatcher
CMD ["python", "main.py"]
