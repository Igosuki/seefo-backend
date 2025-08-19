#!/bin/bash

echo "🚀 Starting Financial Graph Monorepo..."

# Check if .env exists
if [ ! -f packages/backend/.env ]; then
    echo "❌ .env file not found. Creating from .env.example..."
    cp packages/backend/.env.example packages/backend/.env
    echo "📝 Please edit packages/backend/.env file with your configuration"
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Build n8n custom nodes
echo "🔨 Building n8n custom nodes..."
npm run build --workspace=@financial-graph/nodes-financial

# Start Docker services
echo "🐳 Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service health
echo "🔍 Checking service health..."
docker-compose ps

# Start the backend server
echo "🚀 Starting backend server..."
npm run dev