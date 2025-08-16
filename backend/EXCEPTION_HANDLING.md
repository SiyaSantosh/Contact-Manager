# Exception Handling Documentation

## Overview

This document describes the comprehensive exception handling implementation for the Contact Manager application. The system provides graceful error handling, meaningful error messages, and proper logging using SLF4J.

## Architecture

### 1. Global Exception Handler
- **Class**: `GlobalExceptionHandler`
- **Annotation**: `@ControllerAdvice`
- **Purpose**: Centralized exception handling for all controllers

### 2. Custom Exception Classes
- **ResourceNotFoundException**: For missing resources
- **UnauthorizedAccessException**: For access control violations
- **BusinessLogicException**: For business rule violations

### 3. Exception Categories

#### Validation Exceptions
- **MethodArgumentNotValidException**: Bean validation failures
- **ConstraintViolationException**: Constraint violations
- **HttpMessageNotReadableException**: Malformed request bodies

#### Data Access Exceptions
- **DataIntegrityViolationException**: Database constraint violations
- **SQLException**: Database operation failures

#### Business Logic Exceptions
- **ResourceNotFoundException**: Requested resource not found
- **UnauthorizedAccessException**: Insufficient permissions
- **BusinessLogicException**: Business rule violations

#### System Exceptions
- **DateTimeParseException**: Date format errors
- **MethodArgumentTypeMismatchException**: Parameter type mismatches
- **NoHandlerFoundException**: 404 errors
- **Exception**: Generic catch-all

## Custom Exception Classes

### ResourceNotFoundException
```java
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message);
    public ResourceNotFoundException(String message, Throwable cause);
}
```
**Usage**: When a requested resource (user, contact, etc.) is not found.

### UnauthorizedAccessException
```java
public class UnauthorizedAccessException extends RuntimeException {
    public UnauthorizedAccessException(String message);
    public UnauthorizedAccessException(String message, Throwable cause);
}
```
**Usage**: When a user attempts to access a resource without proper authorization.

### BusinessLogicException
```java
public class BusinessLogicException extends RuntimeException {
    private final String details;
    
    public BusinessLogicException(String message);
    public BusinessLogicException(String message, String details);
    public BusinessLogicException(String message, String details, Throwable cause);
    public String getDetails();
}
```
**Usage**: When business rules are violated (e.g., duplicate emails, invalid data).

## Error Response Format

All exceptions return a consistent JSON response format:

```json
{
    "success": false,
    "message": "Human-readable error message",
    "error": "Detailed error information",
    "timestamp": 1640995200000,
    "errors": {
        "fieldName": "Field-specific error message"
    }
}
```

### Response Fields
- **success**: Always `false` for error responses
- **message**: User-friendly error message
- **error**: Technical error details (when applicable)
- **timestamp**: Unix timestamp of the error
- **errors**: Field-specific validation errors (for validation exceptions)

## Exception Handling Examples

### 1. Resource Not Found
```java
// In controller
if (!userOpt.isPresent()) {
    throw new ResourceNotFoundException("User not found with ID: " + userId);
}
```

**Response**:
```json
{
    "success": false,
    "message": "Resource not found",
    "error": "User not found with ID: 123",
    "timestamp": 1640995200000
}
```

### 2. Business Logic Violation
```java
// In controller
if (userRepo.existsByEmailOrPhone(email)) {
    throw new BusinessLogicException("User already exists", 
        "Email or phone already registered: " + email);
}
```

**Response**:
```json
{
    "success": false,
    "message": "User already exists",
    "error": "Email or phone already registered: john@example.com",
    "timestamp": 1640995200000
}
```

### 3. Validation Error
```java
// Automatic handling of @Valid annotations
@PostMapping("/register")
public ResponseEntity<?> register(@Valid @RequestBody User user) {
    // Method body
}
```

**Response**:
```json
{
    "success": false,
    "message": "Validation failed",
    "errors": {
        "emailOrPhone": "Email or phone is required",
        "password": "Password must be at least 6 characters"
    },
    "timestamp": 1640995200000
}
```

### 4. Unauthorized Access
```java
// In controller
if (!user.getPassword().equals(currentPassword)) {
    throw new UnauthorizedAccessException("Current password is incorrect");
}
```

**Response**:
```json
{
    "success": false,
    "message": "Unauthorized access",
    "error": "Current password is incorrect",
    "timestamp": 1640995200000
}
```

## Logging Integration

### Log Levels
- **WARN**: Business logic violations, validation errors, resource not found
- **ERROR**: System errors, database failures, unexpected exceptions
- **DEBUG**: Detailed exception information for troubleshooting

### Log Messages
```java
logger.warn("Resource not found: {}", ex.getMessage());
logger.error("Unexpected error occurred: {}", ex.getMessage(), ex);
logger.debug("Validation exception details", ex);
```

### Log Format
```
2024-01-15 10:30:45 [http-nio-8080-exec-1] WARN  c.c.d.e.GlobalExceptionHandler - Resource not found: User not found with ID: 123
```

## HTTP Status Codes

| Exception Type | HTTP Status | Description |
|----------------|-------------|-------------|
| ResourceNotFoundException | 404 | Resource not found |
| UnauthorizedAccessException | 401 | Unauthorized access |
| BusinessLogicException | 400 | Bad request (business rule violation) |
| MethodArgumentNotValidException | 400 | Validation failed |
| DataIntegrityViolationException | 400 | Data constraint violation |
| DateTimeParseException | 400 | Invalid date format |
| MethodArgumentTypeMismatchException | 400 | Invalid parameter type |
| HttpMessageNotReadableException | 400 | Invalid request format |
| NoHandlerFoundException | 404 | Endpoint not found |
| SQLException | 500 | Database error |
| Exception | 500 | Generic server error |

## Best Practices

### 1. Exception Throwing
- Use specific exception types for different scenarios
- Provide meaningful error messages
- Include relevant context in exception messages
- Re-throw specific exceptions from controllers

### 2. Exception Handling
- Let the global handler manage all exceptions
- Use appropriate HTTP status codes
- Provide consistent error response format
- Log exceptions with appropriate levels

### 3. Validation
- Use `@Valid` annotations for request validation
- Define custom validation rules when needed
- Provide clear validation error messages

### 4. Security
- Don't expose sensitive information in error messages
- Log security-related exceptions appropriately
- Use generic messages for system errors

## Testing Exception Handling

### Unit Tests
```java
@Test
public void testResourceNotFound() {
    when(userRepo.findById(1L)).thenReturn(Optional.empty());
    
    assertThrows(ResourceNotFoundException.class, () -> {
        authController.getProfile(1L);
    });
}
```

### Integration Tests
```java
@Test
public void testGlobalExceptionHandler() {
    mockMvc.perform(get("/api/auth/profile/999"))
           .andExpect(status().isNotFound())
           .andExpect(jsonPath("$.success").value(false))
           .andExpect(jsonPath("$.message").value("Resource not found"));
}
```

## Monitoring and Debugging

### Key Metrics to Monitor
- Exception frequency by type
- Response times for error scenarios
- Client error rates (4xx vs 5xx)
- Database constraint violations

### Debugging Commands
```bash
# Find all exceptions in logs
grep "ERROR\|WARN" logs/contactmanager.log

# Find specific exception types
grep "ResourceNotFoundException" logs/contactmanager.log

# Monitor real-time exceptions
tail -f logs/error.log
```

## Error Recovery

### Automatic Recovery
- Most exceptions are transient and can be retried
- Database connection issues are automatically handled
- Validation errors can be corrected by the client

### Manual Recovery
- Check application logs for detailed error information
- Verify database connectivity and constraints
- Review client request format and validation rules

## Conclusion

This exception handling implementation provides:
- **Consistency**: Uniform error response format
- **Clarity**: Meaningful error messages for users
- **Security**: Appropriate information disclosure
- **Maintainability**: Centralized error handling logic
- **Observability**: Comprehensive logging and monitoring

The system gracefully handles errors while providing developers and users with the information they need to understand and resolve issues.
