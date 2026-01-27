#!/bin/sh
# Simple Gemini CLI wrapper script

PROMPT="$1"
API_KEY="${GEMINI_API_KEY}"

if [ -z "$API_KEY" ]; then
    echo "Error: GEMINI_API_KEY not set" >&2
    exit 1
fi

# Create JSON payload
PAYLOAD=$(cat <<EOF
{
  "contents": [{
    "parts": [{"text": $(echo "$PROMPT" | jq -Rs .)}]
  }],
  "generationConfig": {
    "temperature": 0.7
  }
}
EOF
)

# Call Gemini API
RESPONSE=$(curl -s -X POST \
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}" \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD")

# Extract and print the text response
echo "$RESPONSE" | jq -r '.candidates[0].content.parts[0].text' 2>/dev/null || echo "$RESPONSE"
