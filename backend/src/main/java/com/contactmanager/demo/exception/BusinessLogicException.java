package com.contactmanager.demo.exception;

/**
 * Exception thrown when business logic rules are violated.
 */
public class BusinessLogicException extends RuntimeException {
    
    private final String details;
    
    public BusinessLogicException(String message) {
        super(message);
        this.details = message;
    }
    
    public BusinessLogicException(String message, String details) {
        super(message);
        this.details = details;
    }
    
    public BusinessLogicException(String message, String details, Throwable cause) {
        super(message, cause);
        this.details = details;
    }
    
    public String getDetails() {
        return details;
    }
}
