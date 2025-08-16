#!/bin/bash

# SonarQube Setup Script for Contact Manager Application
# This script helps set up SonarQube for both backend and frontend analysis

echo "🚀 Setting up SonarQube for Contact Manager Application"
echo "=================================================="

# Check if SonarQube is running
echo "📋 Checking SonarQube server status..."
if curl -s http://localhost:9000/api/system/status > /dev/null; then
    echo "✅ SonarQube server is running at http://localhost:9000"
else
    echo "❌ SonarQube server is not running"
    echo "Please start SonarQube server first:"
    echo "1. Download SonarQube from https://www.sonarqube.org/downloads/"
    echo "2. Extract and start: ./sonar.sh start"
    echo "3. Access at http://localhost:9000 (admin/admin)"
    exit 1
fi

# Backend setup
echo ""
echo "🔧 Setting up Backend (Java/Spring Boot)..."
cd demo

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven is not installed. Please install Maven first."
    exit 1
fi

echo "✅ Maven is installed"

# Run backend tests and generate coverage
echo "🧪 Running backend tests with coverage..."
mvn clean test jacoco:report

if [ $? -eq 0 ]; then
    echo "✅ Backend tests completed successfully"
else
    echo "❌ Backend tests failed"
    exit 1
fi

# Run SonarQube analysis for backend
echo "🔍 Running SonarQube analysis for backend..."
mvn sonar:sonar

if [ $? -eq 0 ]; then
    echo "✅ Backend SonarQube analysis completed"
else
    echo "❌ Backend SonarQube analysis failed"
    exit 1
fi

cd ..

# Frontend setup
echo ""
echo "🔧 Setting up Frontend (React.js)..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js is installed"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm is installed"

# Install dependencies
echo "📦 Installing frontend dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "❌ Frontend dependencies installation failed"
    exit 1
fi

# Run frontend tests
echo "🧪 Running frontend tests with coverage..."
npm test -- --coverage --watchAll=false

if [ $? -eq 0 ]; then
    echo "✅ Frontend tests completed successfully"
else
    echo "❌ Frontend tests failed"
    exit 1
fi

# Run linting
echo "🔍 Running frontend linting..."
npm run lint

if [ $? -eq 0 ]; then
    echo "✅ Frontend linting completed"
else
    echo "⚠️  Frontend linting found issues (check output above)"
fi

# Run SonarQube analysis for frontend
echo "🔍 Running SonarQube analysis for frontend..."
npm run sonar

if [ $? -eq 0 ]; then
    echo "✅ Frontend SonarQube analysis completed"
else
    echo "❌ Frontend SonarQube analysis failed"
    exit 1
fi

echo ""
echo "🎉 SonarQube setup completed successfully!"
echo "=================================================="
echo "📊 View your analysis results at:"
echo "   Backend: http://localhost:9000/dashboard?id=contact-manager-backend"
echo "   Frontend: http://localhost:9000/dashboard?id=contact-manager-frontend"
echo ""
echo "📋 Next steps:"
echo "1. Review the quality gates in SonarQube dashboard"
echo "2. Address any issues found in the analysis"
echo "3. Set up quality gates for your project"
echo "4. Configure CI/CD pipeline with GitHub Actions"
echo ""
echo "📚 For more information, see SONARQUBE_INTEGRATION.md"
