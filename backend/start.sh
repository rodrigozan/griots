#!/bin/bash
# Griots Backend Startup Script
echo "🔮 Starting Griots API..."

cd "$(dirname "$0")"

# Install dependencies
pip install -r requirements.txt --break-system-packages -q

# Start server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
