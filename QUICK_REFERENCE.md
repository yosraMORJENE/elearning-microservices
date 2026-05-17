# 🎯 Quick Reference Guide

## 🚀 Start Services (Copy & Paste Ready)

### Terminal 1 - User Service
```bash
cd elearning-microservices/user-service && npm start
```

### Terminal 2 - Course Service
```bash
cd elearning-microservices/course-service && npm start
```

### Terminal 3 - Enrollment Service
```bash
cd elearning-microservices/enrollment-service && npm start
```

### Terminal 4 - Notification Service
```bash
cd elearning-microservices/notification-service && npm start
```

### Terminal 5 - API Gateway
```bash
cd elearning-microservices/api-gateway && npm start
```

---

## 📡 API Quick Reference

### REST - Create User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","role":"student"}'
```

### REST - Get User
```bash
curl http://localhost:3000/api/users/1
```

### REST - Create Course
```bash
curl -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js","description":"Learn Node.js","instructorId":1}'
```

### REST - List Courses
```bash
curl http://localhost:3000/api/courses
```

### REST - Enroll Student
```bash
curl -X POST http://localhost:3000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":2,"courseId":1}'
```

### REST - Complete Course
```bash
curl -X POST http://localhost:3000/api/enrollments/{enrollment_id}/complete
```

### GraphQL - Query Courses with Instructor
```graphql
query {
  listCourses {
    title
    description
    instructor {
      name
      email
    }
  }
}
```

### GraphQL - Create User and Course
```graphql
mutation {
  createUser(name: "Alice", email: "alice@example.com", role: "instructor") {
    id
    name
  }
  createCourse(title: "Python", description: "Learn Python", instructorId: 1) {
    id
    title
  }
}
```

---

## 🗂️ Project Structure Summary

```
📁 elearning-microservices/
│
├── 📄 README.md                    ← Start here! Full documentation
├── 📄 GETTING_STARTED.md           ← Quick setup guide
├── 📄 CONCEPTS.md                  ← Tech explanations
├── 📄 PROJECT_COMPLETION.md        ← Verification checklist
│
├── 📁 proto/                       ← gRPC contracts
│   ├── user.proto
│   ├── course.proto
│   └── enrollment.proto
│
├── 📁 api-gateway/ (port 3000)
│   ├── index.js                    ← Start server
│   ├── grpcClients.js              ← Connect to services
│   ├── routes.js                   ← REST endpoints
│   ├── graphql.js                  ← GraphQL schema
│   └── package.json
│
├── 📁 user-service/ (port 50051)
│   ├── index.js                    ← gRPC server
│   ├── userService.js              ← Business logic
│   ├── database.js                 ← SQLite operations
│   ├── users.db                    ← Created auto
│   └── package.json
│
├── 📁 course-service/ (port 50052)
│   ├── index.js                    ← gRPC server
│   ├── courseService.js            ← Business logic
│   ├── database.js                 ← SQLite operations
│   ├── courses.db                  ← Created auto
│   └── package.json
│
├── 📁 enrollment-service/ (port 50053)
│   ├── index.js                    ← gRPC server + Kafka
│   ├── enrollmentService.js        ← Business logic
│   ├── database.js                 ← RxDB operations
│   ├── kafkaProducer.js            ← Event publishing
│   └── package.json
│
└── 📁 notification-service/
    ├── index.js                    ← Kafka consumer
    └── package.json
```

---

## 🔌 Ports Overview

| Service | Port | Type | Purpose |
|---------|------|------|---------|
| API Gateway | 3000 | HTTP | REST + GraphQL entry point |
| User Service | 50051 | gRPC | User management |
| Course Service | 50052 | gRPC | Course management |
| Enrollment Service | 50053 | gRPC | Enrollment + Kafka |
| Notification Service | N/A | Kafka | Event consumer |
| Kafka | 9092 | Message Broker | Event streaming |

---

## 🔄 Communication Patterns

### Synchronous (gRPC)
```
API Gateway → gRPC → User/Course/Enrollment Services
(Fast, efficient, real-time responses)
```

### Asynchronous (Kafka)
```
Enrollment Service → Kafka Topic → Notification Service
(Decoupled, event-driven, non-blocking)
```

---

## 📊 Database Schemas

### Users Table (SQLite)
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  role TEXT CHECK(role IN ('student', 'instructor')),
  createdAt INTEGER
)
```

### Courses Table (SQLite)
```sql
CREATE TABLE courses (
  id INTEGER PRIMARY KEY,
  title TEXT,
  description TEXT,
  instructorId INTEGER,
  createdAt INTEGER
)
```

### Enrollments Collection (RxDB)
```javascript
{
  _id: "2-1-1234567890",
  studentId: 2,
  courseId: 1,
  status: "ENROLLED",        // or "COMPLETED"
  enrolledAt: 1234567890,
  completedAt: null
}
```

---

## 🎯 Typical Workflow

1. **Setup** (5 min)
   - npm install in each service

2. **Start Services** (in separate terminals)
   - Terminal 1-4: microservices
   - Terminal 5: API Gateway

3. **Test APIs**
   - REST: curl commands
   - GraphQL: Apollo Studio at localhost:3000/graphql

4. **Monitor Events**
   - Watch Terminal 4 (Notification Service) for Kafka events

5. **Verify End-to-End**
   - Create user → Create course → Enroll → See event logged

---

## 🧪 One-Minute Test

```bash
# 1. Health check
curl http://localhost:3000/api/health

# 2. Create user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","role":"student"}'

# 3. Create course
curl -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test","instructorId":1}'

# 4. Enroll
curl -X POST http://localhost:3000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1}'

# Watch Notification Service terminal for event! ✅
```

---

## 💡 Key Files to Read First

1. **README.md** - Full documentation
2. **user-service/userService.js** - See how services work
3. **proto/user.proto** - Understand gRPC contracts
4. **api-gateway/graphql.js** - See GraphQL implementation
5. **enrollment-service/kafkaProducer.js** - See event publishing

---

## 🆘 Common Issues & Fixes

### Services won't connect
```bash
# Check Kafka is running
docker run -d -p 9092:9092 confluentinc/cp-kafka:latest

# Restart services
```

### Port already in use
```bash
# Kill process on port (example: 3000)
# Linux/Mac: lsof -ti:3000 | xargs kill -9
# Windows: netstat -ano | findstr :3000
```

### npm install fails
```bash
# Clear cache and retry
npm cache clean --force
npm install
```

### Kafka events not showing
```bash
# Ensure Notification Service is running in Terminal 4
# Check console output for "Starting to consume messages..."
```

---

## 📈 Learning Path

```
Beginner → Understanding Microservices
   ↓
Read CONCEPTS.md to learn technologies
   ↓
Run GETTING_STARTED.md for hands-on
   ↓
Read service code and comments
   ↓
Try modifying a service
   ↓
Add new endpoints
   ↓
Intermediate → Build your own service
```

---

## ✨ What Makes This Special

✅ **No Docker needed** - Run directly on Node.js  
✅ **Complete documentation** - Perfect for learning  
✅ **Real microservices** - Not a toy example  
✅ **Multiple communication** - REST, GraphQL, gRPC, Kafka  
✅ **Multiple databases** - SQL and NoSQL  
✅ **Event-driven** - Kafka integration  
✅ **Clean code** - Well-commented throughout  
✅ **Academic ready** - Perfect for projects/presentations  

---

## 🎓 Exam/Interview Tips

### Explain the architecture
"We have 5 independent microservices, each with specific responsibilities. They communicate synchronously via gRPC for efficiency and asynchronously via Kafka for loose coupling."

### Explain data flow
"REST request comes to API Gateway, which calls services via gRPC, and services respond. For events, Enrollment Service publishes to Kafka, and Notification Service consumes them independently."

### Explain technology choices
- **gRPC**: Fast, efficient, typed contracts
- **Kafka**: Decouples services, handles failures
- **Multiple DBs**: Different needs (SQL for structured, NoSQL for flexibility)
- **REST+GraphQL**: Flexibility for different clients

### Explain why microservices
- Independent scaling
- Technology diversity
- Team autonomy
- Fault isolation
- Continuous deployment

---

## 📞 Quick Contacts for Each Service

### Add a new user endpoint
File: `user-service/userService.js`

### Add course filtering
File: `course-service/courseService.js`

### Add enrollment history
File: `enrollment-service/enrollmentService.js`

### Add notifications logic
File: `notification-service/index.js`

### Add new REST endpoint
File: `api-gateway/routes.js`

### Add new GraphQL query
File: `api-gateway/graphql.js`

---

**Ready to code? Start with GETTING_STARTED.md! 🚀**
