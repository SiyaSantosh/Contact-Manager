# Contact Manager Backend

A Spring Boot backend application for contact management with comprehensive features including authentication, contact CRUD operations, and robust error handling.

## Project Structure

```
├── backend/                 # Spring Boot Backend Application
│   ├── src/main/java/
│   │   └── com/contactmanager/demo/
│   │       ├── controller/          # REST API Controllers
│   │       │   ├── AuthController.java
│   │       │   └── ContactController.java
│   │       ├── model/               # JPA Entities
│   │       │   ├── User.java
│   │       │   └── Contact.java
│   │       ├── repository/          # Data Access Layer
│   │       │   ├── UserRepository.java
│   │       │   └── ContactRepository.java
│   │       ├── config/              # Configuration
│   │       │   └── CorsConfig.java
│   │       ├── exception/           # Custom Exceptions
│   │       │   ├── BusinessLogicException.java
│   │       │   ├── ResourceNotFoundException.java
│   │       │   ├── UnauthorizedAccessException.java
│   │       │   └── GlobalExceptionHandler.java
│   │       └── ContactmanagerApplication.java
│   ├── src/main/resources/
│   │   ├── application.properties   # Application Configuration
│   │   └── logback-spring.xml       # Logging Configuration
│   ├── pom.xml                      # Maven Dependencies
│   ├── sonar-project.properties     # SonarQube Configuration
│   └── EXCEPTION_HANDLING.md        # Exception Handling Documentation
└── README.md                        # Project Documentation
```

## Setup Instructions

### Prerequisites

1. **Java 17** or higher
2. **Maven** 3.6+ 
3. **SQL Server** running with database `contactdb` created

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Update database credentials** in `src/main/resources/application.properties` if needed

3. **Run the backend:**
   ```bash
   mvn spring-boot:run
   ```

4. **Backend will start on:** `http://localhost:8080`

## Features

- ✅ **Authentication**: User registration, login, and profile management
- ✅ **Contact Management**: Full CRUD operations for contacts
- ✅ **Search & Filtering**: Advanced search with multiple filter types
- ✅ **Pagination**: Efficient data pagination
- ✅ **Exception Handling**: Comprehensive error handling with custom exceptions
- ✅ **Logging**: SLF4J/Logback logging with file rotation
- ✅ **CORS Configuration**: Cross-origin resource sharing setup
- ✅ **Database Integration**: SQL Server with JPA/Hibernate
- ✅ **Code Quality**: SonarQube integration with quality gates

## API Endpoints

### Authentication
- **POST** `/api/auth/register` - Register a new user
- **POST** `/api/auth/login` - Login user
- **GET** `/api/auth/profile/{userId}` - Get user profile
- **PUT** `/api/auth/profile/{userId}` - Update user profile
- **PUT** `/api/auth/change-password/{userId}` - Change password

### Contact Management
- **GET** `/api/contacts` - Get contacts with pagination and search
- **GET** `/api/contacts/{id}` - Get specific contact
- **POST** `/api/contacts` - Create new contact
- **PUT** `/api/contacts/{id}` - Update contact
- **DELETE** `/api/contacts/{id}` - Delete contact
- **GET** `/api/contacts/count` - Get contact count

### Request/Response Format

#### Register
```json
POST /api/auth/register
{
  "name": "John Doe",
  "emailOrPhone": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "Registered successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "emailOrPhone": "john@example.com"
  }
}
```

#### Login
```json
POST /api/auth/login
{
  "emailOrPhone": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "message": "Login success",
  "user": {
    "id": 1,
    "name": "John Doe",
    "emailOrPhone": "john@example.com"
  }
}
```

## Troubleshooting

### Common Issues

1. **Database Connection**: Verify SQL Server is running and credentials are correct
2. **Port Conflicts**: Ensure port 8080 is available
3. **Logging**: Check logs in `backend/logs/` directory for detailed error information

### Backend Logs
- **Application Logs**: `backend/logs/contactmanager.log`
- **Error Logs**: `backend/logs/error.log`
- **Authentication Logs**: `backend/logs/auth.log`
- **Console**: Real-time logging during development

### Development Tools
- **SonarQube Analysis**: Run `mvn sonar:sonar` for code quality analysis
- **Test Coverage**: Run `mvn test jacoco:report` for coverage reports
