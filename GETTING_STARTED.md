# 🚀 Getting Started - Step by Step

This guide will walk you through setting up and running the E-Learning Microservices project for the first time.

## ⏱️ Time Required: ~15 minutes

## 📋 Prerequisites Checklist

Before you begin, ensure you have:

- [ ] **Node.js 16+** installed  
  Check: `node --version` and `npm --version`

- [ ] **Kafka running locally**  
  Option 1 (Docker): `docker run -d -p 9092:9092 confluentinc/cp-kafka:latest`  
  Option 2 (Local): Download from https://kafka.apache.org/downloads

- [ ] **5 Terminal windows** ready  
  (or 1 terminal with multiple tabs/panes)

## 🔧 Step 1: Install Dependencies (5 minutes)

Run these commands one after another:

```bash
# Go to each service folder and install dependencies

cd elearning-microservices/user-service
npm install

cd ../course-service
npm install

cd ../enrollment-service
npm install

cd ../notification-service
npm install

cd ../api-gateway
npm install

cd ../..
```

✅ All dependencies installed!

## 🎬 Step 2: Start All Services (10 minutes)

**Open 5 terminal windows** and run each command in a separate window:

### Terminal 1️⃣ - User Service
```bash
cd elearning-microservices/user-service
npm start
```
You should see: `✅ User Service is running on port 50051`

### Terminal 2️⃣ - Course Service
```bash
cd elearning-microservices/course-service
npm start
```
You should see: `✅ Course Service is running on port 50052`

### Terminal 3️⃣ - Enrollment Service
```bash
cd elearning-microservices/enrollment-service
npm start
```
You should see: `✅ Enrollment Service is running on port 50053`

### Terminal 4️⃣ - Notification Service
```bash
cd elearning-microservices/notification-service
npm start
```
You should see: `🎤 Starting to consume messages...`

### Terminal 5️⃣ - API Gateway
```bash
cd elearning-microservices/api-gateway
npm start
```
You should see:
```
✅ API Gateway is running!
📍 REST API endpoints: http://localhost:3000/api
📊 GraphQL endpoint: http://localhost:3000/graphql
```

## ✅ Verify Everything is Running

In a **6th terminal**, run the health check:

```bash
curl http://localhost:3000/api/health
```

You should see:
```json
{"success":true,"message":"API Gateway is running"}
```

## 🧪 Quick Test (2 minutes)

Let's create some data and see the system in action!

### 1. Create an Instructor (User)

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Prof. Alice","email":"alice@school.com","role":"instructor"}'
```

Response should be something like:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Prof. Alice",
    "email": "alice@school.com",
    "role": "instructor",
    "createdAt": 1715699200000
  }
}
```

### 2. Create a Course

```bash
curl -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js Basics","description":"Learn Node.js fundamentals","instructorId":1}'
```

### 3. Create a Student (User)

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"bob@student.com","role":"student"}'
```

Note the returned `id` (should be 2)

### 4. Enroll Student in Course

```bash
curl -X POST http://localhost:3000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":2,"courseId":1}'
```

✨ **Look at Terminal 4 (Notification Service)** - you should see:
```
📧 NEW ENROLLMENT NOTIFICATION
📧 Student ID: 2
📧 Course ID: 1
...
```

### 5. Complete the Course

```bash
curl -X POST http://localhost:3000/api/enrollments/2-1-{timestamp}/complete
```

Replace `{timestamp}` with the enrollment ID from step 4.

✨ **Look at Terminal 4 (Notification Service)** - you should see:
```
🎓 COURSE COMPLETION NOTIFICATION
🎓 Student ID: 2
🎓 Course ID: 1
...
```

## 🌐 GraphQL UI

Open your browser and visit:
```
http://localhost:3000/graphql
```

Try this GraphQL query:

```graphql
query {
  listCourses {
    id
    title
    description
    instructor {
      name
      email
    }
  }
}
```

## 📚 Understanding the Architecture

```
Your REST/GraphQL Requests
        ↓
┌──────────────────────┐
│   API Gateway :3000  │
└──────┬───┬───┬───────┘
       │   │   │ (gRPC calls)
       │   │   └→ Enrollment Service :50053
       │   └────→ Course Service :50052
       └────────→ User Service :50051
```

**Key Points**:

1. **API Gateway** is the entry point - clients talk to it via HTTP/REST or HTTP/GraphQL
2. **Microservices** communicate with each other via gRPC (fast, efficient)
3. **Kafka** carries asynchronous events between services
4. **Each service has its own database** - SQLite or RxDB
5. **Notification Service** is stateless - it just listens to Kafka events

## 🎯 Next Steps

After successfully testing, try:

1. **Explore the code**: Read the comments in each service
2. **Try GraphQL**: Create/query data using the GraphQL endpoint
3. **Modify services**: Add a new field to courses, for example
4. **Read documentation**: Open `README.md` for full API documentation
5. **Study gRPC**: Open `proto/` folder to understand service contracts

## 🆘 Troubleshooting

### "Cannot find module" errors
```bash
# Make sure you npm install in each service directory
npm install
```

### "ECONNREFUSED" errors
```bash
# Check that all 5 services are running
# Services need to run in parallel in separate terminals
```

### "KAFKA_ERROR" messages
```bash
# Make sure Kafka is running
# If using Docker: docker run -d -p 9092:9092 confluentinc/cp-kafka:latest
```

### Ports already in use
```bash
# Find and kill process on port 3000 (API Gateway)
# Linux/Mac: lsof -ti:3000 | xargs kill -9
# Windows: netstat -ano | findstr :3000
```

## 💡 Pro Tips

1. **Keep one terminal for viewing logs**: This helps you see what's happening in real-time

2. **Use GraphQL UI**: It has auto-completion and built-in documentation

3. **Read error messages carefully**: They tell you what went wrong

4. **Check the proto files**: They define the service contracts in `proto/` folder

5. **Services are stateless**: You can restart them anytime without losing much

## 🎓 Learning Goals Achieved

After completing this guide, you understand:

- ✅ How microservices communicate via gRPC
- ✅ How API Gateway routes requests
- ✅ How REST and GraphQL provide client interfaces
- ✅ How Kafka enables asynchronous events
- ✅ How each service has its own database
- ✅ How to test a microservices system

## 📖 Continue Learning

1. Read [README.md](./README.md) for full documentation
2. Study the code comments in each service
3. Try modifying a service
4. Add new endpoints
5. Explore GraphQL queries

**Congratulations! You have a working microservices platform! 🎉**
