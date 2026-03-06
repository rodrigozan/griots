#!/bin/bash
# Griots — Full Stack Startup
echo ""
echo "🔮 GRIOTS — Where Stories Are Forged"
echo "======================================"
echo ""

if [ -z "$ANTHROPIC_API_KEY" ]; then
  echo "⚠️  ERROR: ANTHROPIC_API_KEY is not set."
  echo "   Export it first: export ANTHROPIC_API_KEY=sk-ant-..."
  exit 1
fi

echo "✅ API key found"
echo ""
echo "📦 Installing backend dependencies..."
cd backend
pip install -r requirements.txt --break-system-packages -q
echo ""
echo "🚀 Starting backend on http://localhost:8000"
uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install --silent
echo ""
echo "🌐 Starting frontend on http://localhost:3000"
npm start &

echo ""
echo "======================================"
echo "✅ Griots is running!"
echo "   Frontend: http://localhost:3000"
echo "   API Docs:  http://localhost:8000/docs"
echo "======================================"

wait
