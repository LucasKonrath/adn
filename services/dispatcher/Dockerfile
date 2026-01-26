# Dockerfile for dispatcher service - Python with Gemini

FROM python:3.11-slim

WORKDIR /app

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
