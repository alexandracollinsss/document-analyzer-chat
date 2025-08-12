#!/bin/bash

echo "🚀 Starting Document Analyzer with ChatGPT Integration..."
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  Warning: .env file not found!"
    echo "   Please create a .env file with your OpenAI API key:"
    echo "   cp env.example .env"
    echo "   Then edit .env and add your OPENAI_API_KEY"
    echo ""
    echo "   Example:"
    echo "   OPENAI_API_KEY=your_actual_api_key_here"
    echo "   PORT=3001"
    echo ""
    read -p "Press Enter to continue anyway (will likely fail without API key)..."
fi

echo "📦 Installing dependencies..."
npm install

echo "🔨 Building client..."
npm run build:client

echo "🌐 Starting server..."
echo "   The application will be available at: http://localhost:3001"
echo "   Press Ctrl+C to stop the server"
echo ""

npm start 