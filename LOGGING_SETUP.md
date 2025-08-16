# Application Logging Setup with SLF4J/Logback

## Overview

This document describes the comprehensive logging implementation using SLF4J and Logback for the Contact Manager application.

## Logging Implementation Status

### ✅ **1. Controllers (Most Critical)**
- **AuthController**: Complete logging for all authentication operations
  - User registration attempts and results
  - Login attempts and authentication status
  - Profile management operations
  - Password change operations
  - Error logging with context

- **ContactController**: Comprehensive logging for all CRUD operations
  - Contact list requests with pagination and search parameters
  - Contact creation, update, and deletion operations
  - Contact retrieval operations
  - Error logging with user context

### ✅ **2. Global Exception Handler (Most Critical)**
- **GlobalExceptionHandler**: Complete error logging for all exception types
  - Validation errors
  - Data integrity violations
  - SQL errors
  - Resource not found errors
  - Unauthorized access errors
  - Business logic errors
  - Unexpected errors with stack traces

### ✅ **3. Application Configuration (Most Critical)**
- **CorsConfig**: Configuration logging for CORS setup
  - CORS initialization logging
  - Configuration source creation logging
  - Debug logging for configuration steps

## Logback Configuration

### Log Files
- **contactmanager.log**: Main application logs
- **error.log**: Error-level logs only
- **auth.log**: Authentication-specific logs
- **Console**: Real-time logging during development

### Log Levels
- **INFO**: General application events
- **WARN**: Warning conditions
- **ERROR**: Error conditions
- **DEBUG**: Detailed debugging information (development only)

### Log Rotation
- **File Size**: 10MB maximum per log file
- **Retention**: 30 days of log history
- **Compression**: Automatic compression of old logs

## Logging Patterns

### Standard Pattern
```
%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n
```

### Example Log Entries
```
2024-01-15 10:30:45.123 [http-nio-8080-exec-1] INFO  c.c.d.c.AuthController - Registration attempt for user: john@example.com
2024-01-15 10:30:45.456 [http-nio-8080-exec-1] INFO  c.c.d.c.AuthController - User registered successfully: john@example.com (ID: 1)
2024-01-15 10:30:46.789 [http-nio-8080-exec-2] WARN  c.c.d.c.ContactController - Contact creation failed - Email already exists: jane@example.com
2024-01-15 10:30:47.012 [http-nio-8080-exec-3] ERROR c.c.d.e.GlobalExceptionHandler - Unexpected error occurred: Database connection failed
```

## Environment-Specific Configuration

### Development Profile
- **Console**: Enabled with DEBUG level
- **File**: Enabled with DEBUG level
- **Verbose**: Detailed logging for debugging

### Production Profile
- **Console**: Disabled
- **File**: Enabled with WARN level
- **Error File**: Separate error log file
- **Performance**: Optimized for production use

## Security Considerations

### Sensitive Data Logging
- **Passwords**: Never logged in any form
- **Personal Information**: Logged with appropriate masking
- **User IDs**: Logged for audit purposes
- **Email/Phone**: Logged for user identification

### Audit Trail
- **User Actions**: All user actions are logged
- **System Events**: Configuration changes and system events
- **Error Tracking**: Complete error context for debugging
- **Performance Monitoring**: Request timing and performance metrics

## Monitoring and Maintenance

### Log Monitoring
- **Error Alerts**: Monitor error.log for critical issues
- **Authentication Monitoring**: Track auth.log for security events
- **Performance Monitoring**: Monitor application performance through logs

### Log Maintenance
- **Automatic Rotation**: Logs rotate automatically based on size and time
- **Cleanup**: Old logs are automatically cleaned up after 30 days
- **Storage**: Monitor log directory size and disk usage

## Usage Examples

### Adding Logging to New Components
```java
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
public class NewController {
    private static final Logger logger = LoggerFactory.getLogger(NewController.class);
    
    @GetMapping("/example")
    public ResponseEntity<?> example() {
        logger.info("Example request received");
        try {
            // Business logic
            logger.info("Example request processed successfully");
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error processing example request", e);
            throw e;
        }
    }
}
```

### Logging Best Practices
1. **Use appropriate log levels**
   - INFO: Normal application flow
   - WARN: Potential issues
   - ERROR: Actual errors
   - DEBUG: Detailed debugging

2. **Include context in log messages**
   - User IDs for user-related operations
   - Request parameters for debugging
   - Error context for troubleshooting

3. **Avoid logging sensitive information**
   - Never log passwords or tokens
   - Mask personal information when necessary
   - Use appropriate log levels for sensitive data

4. **Use structured logging**
   - Include relevant IDs and parameters
   - Use consistent message formats
   - Provide enough context for debugging

## Conclusion

The logging implementation provides comprehensive coverage of all critical application operations, ensuring proper monitoring, debugging, and audit capabilities. The configuration is optimized for both development and production environments, with appropriate security considerations in place.
