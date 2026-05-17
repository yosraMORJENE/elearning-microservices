# 🎓 Plateforme de Formation en Ligne (E-Learning Microservices)

A beginner-friendly microservices architecture for an online learning platform built with Node.js, gRPC, GraphQL, REST, and Kafka.

## 🎯 Project Overview

This project demonstrates a modern microservices architecture with clear separation of concerns:

- **Architecture**: Microservices pattern
- **Language**: Node.js only
- **Communication**: gRPC between services, REST/GraphQL to clients
- **Events**: Kafka for asynchronous communication
- **Databases**: SQLite (SQL) and RxDB (NoSQL)
- **Deployment**: No Docker - runs directly on Node.js

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────┐
│   External Clients (REST/GraphQL)   │
└──────────────┬──────────────────────┘
               │
       ┌───────▼────────┐
       │  API Gateway   │ (Port 3000)
       │  (REST/GraphQL)│
       └─┬─────┬────┬───┘
         │     │    │
      gRPC  gRPC  gRPC
    ┌──────┴─┬─────┴──┬────────┐
    │         │        │        │
    ▼         ▼        ▼        ▼
┌────────┐ ┌──────┐ ┌──────────┐ ┌──────────────┐
│ User   │ │Course│ │Enrollment│ │Notification │
│Service │ │Serv. │ │Service   │ │Service       │
│        │ │      │ │          │ │ (Kafka Only) │
└────────┘ └──────┘ └──────────┘ └──────────────┘
 SQLite    SQLite    RxDB + Kafka  Kafka Consumer
           
                 │
                 │ Kafka Events
                 ▼
         (student.enrolled)
         (course.completed)
```

## 📁 Project Structure

```
elearning-microservices/
│
├── api-gateway/                    # REST + GraphQL entry point
│   ├── index.js                   # Main server
│   ├── grpcClients.js             # gRPC client initialization
│   ├── routes.js                  # REST endpoints
│   ├── graphql.js                 # GraphQL schema & resolvers
│   └── package.json
│
├── user-service/                   # User Management Service
│   ├── index.js                   # gRPC server
│   ├── userService.js             # Service implementation
│   ├── database.js                # SQLite operations
│   ├── users.db                   # SQLite database (auto-created)
│   └── package.json
│
├── course-service/                 # Course Management Service
│   ├── index.js                   # gRPC server
│   ├── courseService.js           # Service implementation
│   ├── database.js                # SQLite operations
│   ├── courses.db                 # SQLite database (auto-created)
│   └── package.json
│
├── enrollment-service/             # Student Enrollment Service
│   ├── index.js                   # gRPC server
│   ├── enrollmentService.js       # Service implementation
│   ├── database.js                # RxDB operations
│   ├── kafkaProducer.js           # Kafka producer
│   └── package.json
│
├── notification-service/           # Event Notification Service
│   ├── index.js                   # Kafka consumer
│   └── package.json
│
├── proto/                          # Protocol Buffer definitions
│   ├── user.proto                 # User Service contract
│   ├── course.proto               # Course Service contract
│   └── enrollment.proto           # Enrollment Service contract
│
└── README.md                       # This file
```

## 🚀 Quick Start

### Prerequisites

Before running the project, ensure you have:

- **Node.js** 16+ and npm installed
- **Kafka** running locally on `localhost:9092`
  - You can use Docker: `docker run -d -p 9092:9092 confluentinc/cp-kafka:latest`

### 1. Install Dependencies

Install dependencies for all services:

```bash
cd user-service && npm install && cd ..
cd course-service && npm install && cd ..
cd enrollment-service && npm install && cd ..
cd notification-service && npm install && cd ..
cd api-gateway && npm install && cd ..
```

### 2. Start Services (in separate terminals)

**Terminal 1: Start User Service**
```bash
cd user-service
npm start
# Output: ✅ User Service is running on port 50051
```

**Terminal 2: Start Course Service**
```bash
cd course-service
npm start
# Output: ✅ Course Service is running on port 50052
```

**Terminal 3: Start Enrollment Service**
```bash
cd enrollment-service
npm start
# Output: ✅ Enrollment Service is running on port 50053
```

**Terminal 4: Start Notification Service**
```bash
cd notification-service
npm start
# Output: 🎤 Starting to consume messages...
```

**Terminal 5: Start API Gateway**
```bash
cd api-gateway
npm start
# Output: ✅ API Gateway is running!
# REST: http://localhost:3000/api
# GraphQL: http://localhost:3000/graphql
```

## 📡 API Documentation

### REST Endpoints

#### Users

**Create User**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice",
    "email": "alice@example.com",
    "role": "student"
  }'
```

**Get User**
```bash
curl http://localhost:3000/api/users/1
```

#### Courses

**Create Course**
```bash
curl -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Node.js Fundamentals",
    "description": "Learn Node.js basics",
    "instructorId": 1
  }'
```

**Get Course**
```bash
curl http://localhost:3000/api/courses/1
```

**List All Courses**
```bash
curl http://localhost:3000/api/courses
```

#### Enrollments

**Enroll Student**
```bash
curl -X POST http://localhost:3000/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": 2,
    "courseId": 1
  }'
```

**Complete Course**
```bash
curl -X POST http://localhost:3000/api/enrollments/2-1-1234567890/complete
```

**Get Enrollment**
```bash
curl http://localhost:3000/api/enrollments/2-1-1234567890
```

### GraphQL Endpoint

Visit **http://localhost:3000/graphql** to access Apollo Studio Sandbox

#### Example Queries

**Create User and Course with Enrollment**
```graphql
mutation {
  createUser(name: "Bob", email: "bob@example.com", role: "instructor") {
    id
    name
    email
    role
  }
  
  createCourse(
    title: "Advanced Node.js"
    description: "Advanced patterns and techniques"
    instructorId: 1
  ) {
    id
    title
    description
  }
  
  enrollStudent(studentId: 2, courseId: 1) {
    id
    studentId
    courseId
    status
  }
}
```

**Query Course with Instructor Details**
```graphql
query {
  getCourse(id: 1) {
    id
    title
    description
    instructor {
      id
      name
      email
      role
    }
  }
}
```

**Query Enrollment with Student and Course**
```graphql
query {
  getEnrollment(id: "2-1-1234567890") {
    id
    status
    student {
      name
      email
    }
    course {
      title
      description
    }
  }
}
```

## 🔧 Service Details

### User Service (Port 50051)

**Database**: SQLite (`users.db`)

**Responsibilities**:
- Create users with name, email, and role
- Retrieve user information by ID
- Validate role is either "student" or "instructor"

**gRPC Methods**:
- `CreateUser(CreateUserRequest) → User`
- `GetUser(GetUserRequest) → User`

**Key Files**:
- `index.js` - Starts the gRPC server
- `userService.js` - Implements business logic
- `database.js` - SQLite database operations

---

### Course Service (Port 50052)

**Database**: SQLite (`courses.db`)

**Responsibilities**:
- Create courses with title, description, and instructor ID
- Retrieve course by ID
- List all courses

**gRPC Methods**:
- `CreateCourse(CreateCourseRequest) → Course`
- `GetCourse(GetCourseRequest) → Course`
- `ListCourses(ListCoursesRequest) → CourseList`

**Key Files**:
- `index.js` - Starts the gRPC server
- `courseService.js` - Implements business logic
- `database.js` - SQLite database operations

---

### Enrollment Service (Port 50053)

**Database**: RxDB (in-memory)

**Responsibilities**:
- Enroll students in courses
- Mark courses as completed
- Publish Kafka events

**Kafka Producer Events**:
- `student.enrolled` - Published when a student enrolls
- `course.completed` - Published when a course is completed

**gRPC Methods**:
- `EnrollStudent(EnrollStudentRequest) → Enrollment`
- `CompleteCourse(CompleteCourseRequest) → Enrollment`
- `GetEnrollment(GetEnrollmentRequest) → Enrollment`

**Key Files**:
- `index.js` - Starts the gRPC server
- `enrollmentService.js` - Implements business logic
- `database.js` - RxDB operations
- `kafkaProducer.js` - Kafka event publishing

---

### Notification Service

**Database**: None (stateless)

**Responsibilities**:
- Consume Kafka events
- Log notifications to console

**Kafka Consumer Topics**:
- `student.enrolled` - Logs enrollment notifications
- `course.completed` - Logs completion notifications

**Key Files**:
- `index.js` - Kafka consumer implementation

---

### API Gateway (Port 3000)

**Responsibilities**:
- Expose REST endpoints
- Expose GraphQL endpoint
- Route requests to microservices via gRPC
- Aggregate data from multiple services

**REST Endpoints**:
- `/api/health` - Health check
- `/api/users` - User operations
- `/api/courses` - Course operations
- `/api/enrollments` - Enrollment operations

**GraphQL Endpoint**:
- `/graphql` - Apollo Studio Sandbox

**Key Files**:
- `index.js` - Starts the Express server and Apollo Server
- `grpcClients.js` - gRPC client initialization
- `routes.js` - REST endpoint definitions
- `graphql.js` - GraphQL schema and resolvers

## 📊 Kafka Event Flow

### Event: student.enrolled

**Topic**: `student.enrolled`

**Published by**: Enrollment Service

**Consumed by**: Notification Service

**Payload**:
```json
{
  "studentId": 2,
  "courseId": 1,
  "enrollmentId": "2-1-1234567890",
  "timestamp": 1715699200000,
  "event": "student.enrolled"
}
```

**Flow**:
```
1. API Gateway → Enrollment Service
2. Enrollment Service creates enrollment in RxDB
3. Enrollment Service publishes to Kafka topic
4. Notification Service consumes and logs
```

---

### Event: course.completed

**Topic**: `course.completed`

**Published by**: Enrollment Service

**Consumed by**: Notification Service

**Payload**:
```json
{
  "studentId": 2,
  "courseId": 1,
  "enrollmentId": "2-1-1234567890",
  "timestamp": 1715699200000,
  "event": "course.completed"
}
```

**Flow**:
```
1. API Gateway → Enrollment Service
2. Enrollment Service marks enrollment as COMPLETED
3. Enrollment Service publishes to Kafka topic
4. Notification Service consumes and logs
```

## 🔐 Protocol Buffer (gRPC) Contracts

All gRPC service definitions are in the `proto/` folder.

### user.proto

```protobuf
service UserService {
  rpc CreateUser(CreateUserRequest) returns (User);
  rpc GetUser(GetUserRequest) returns (User);
}
```

### course.proto

```protobuf
service CourseService {
  rpc CreateCourse(CreateCourseRequest) returns (Course);
  rpc GetCourse(GetCourseRequest) returns (Course);
  rpc ListCourses(ListCoursesRequest) returns (CourseList);
}
```

### enrollment.proto

```protobuf
service EnrollmentService {
  rpc EnrollStudent(EnrollStudentRequest) returns (Enrollment);
  rpc CompleteCourse(CompleteCourseRequest) returns (Enrollment);
  rpc GetEnrollment(GetEnrollmentRequest) returns (Enrollment);
}
```

## 🧪 Testing the System

### Full End-to-End Flow

1. **Create a User (Instructor)**
   ```bash
   curl -X POST http://localhost:3000/api/users \
     -H "Content-Type: application/json" \
     -d '{"name":"Dr. Smith","email":"smith@example.com","role":"instructor"}'
   ```
   Response: `{"id": 1, ...}`

2. **Create a Course**
   ```bash
   curl -X POST http://localhost:3000/api/courses \
     -H "Content-Type: application/json" \
     -d '{"title":"Node.js 101","description":"Learn Node.js","instructorId":1}'
   ```
   Response: `{"id": 1, ...}`

3. **Create a Student**
   ```bash
   curl -X POST http://localhost:3000/api/users \
     -H "Content-Type: application/json" \
     -d '{"name":"John","email":"john@example.com","role":"student"}'
   ```
   Response: `{"id": 2, ...}`

4. **Enroll Student**
   ```bash
   curl -X POST http://localhost:3000/api/enrollments \
     -H "Content-Type: application/json" \
     -d '{"studentId":2,"courseId":1}'
   ```
   ✅ Watch the **Notification Service** terminal - it will log the enrollment event!

5. **Complete Course**
   ```bash
   curl -X POST http://localhost:3000/api/enrollments/{enrollmentId}/complete
   ```
   ✅ Watch the **Notification Service** terminal - it will log the completion event!

## 📚 Learning Resources

### Key Concepts Explained

**gRPC**: A high-performance RPC framework using Protocol Buffers for efficient communication between services.

**Microservices**: An architecture pattern where an application is composed of loosely coupled, independently deployable services.

**Kafka**: A distributed event streaming platform for asynchronous communication between services.

**GraphQL**: A query language that allows clients to request exactly the data they need.

**REST**: A standard API architectural pattern using HTTP methods (GET, POST, PUT, DELETE).

**SQLite**: A lightweight, file-based SQL database perfect for learning and small-scale applications.

**RxDB**: A NoSQL database library that works well in Node.js for document-based storage.

## 🚨 Troubleshooting

### Services can't connect to gRPC ports
- Ensure all services are running in separate terminals
- Check that ports 50051, 50052, 50053 are not in use
- Try restarting all services

### Kafka connection errors
- Ensure Kafka is running on `localhost:9092`
- Check Kafka logs for errors
- If using Docker, verify container is running: `docker ps`

### GraphQL/REST not working
- Ensure API Gateway is running on port 3000
- Check that all backend services are running
- Try accessing http://localhost:3000/api/health first

### Database errors
- SQLite databases are created automatically in each service directory
- RxDB is in-memory and doesn't persist between restarts
- Check file permissions if using SQLite on Windows

## 📋 Next Steps for Learning

1. **Extend User Service**: Add roles management, user listing
2. **Add Authentication**: Implement JWT tokens (optional)
3. **Enhance Notifications**: Send real emails/SMS instead of logging
4. **Add Persistence**: Make RxDB persistent or use MongoDB
5. **Implement CI/CD**: Docker containers and Kubernetes
6. **Add Testing**: Unit tests and integration tests
7. **Performance Optimization**: Caching, rate limiting

## 📝 Code Comments

Every file includes detailed comments explaining:
- Why the file exists
- What each function does
- How data flows through the system
- Error handling patterns

Read the comments first when exploring each service!

## 🎓 Academic Evaluation Checklist

- ✅ Clean, well-commented code
- ✅ Clear separation of concerns
- ✅ gRPC communication working
- ✅ REST + GraphQL endpoints
- ✅ Kafka event publishing
- ✅ Multiple database types (SQLite + RxDB)
- ✅ Error handling
- ✅ Microservices architecture
- ✅ No Docker needed
- ✅ Beginner-friendly explanations

## 📄 License

This project is open source and available for educational purposes.

---

**Happy Learning! 🚀**

For questions, refer to the inline comments in each service file.
