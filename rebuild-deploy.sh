#!/bin/bash

# Rebuild and redeploy script for cloud deployment

echo "Stopping containers..."
docker-compose down

echo "Removing old frontend image..."
docker rmi mycamp-frontend:latest

echo "Rebuilding frontend with correct API URL..."
docker-compose build frontend

echo "Starting all containers..."
docker-compose up -d

echo "Deployment complete!"
echo "Frontend will now use: http://13.234.168.116:5000/api"
