package com.contactmanager.demo.controller;

import com.contactmanager.demo.exception.BusinessLogicException;
import com.contactmanager.demo.exception.ResourceNotFoundException;
import com.contactmanager.demo.exception.UnauthorizedAccessException;
import com.contactmanager.demo.model.User;
import com.contactmanager.demo.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class AuthController {

    @Autowired
    private UserRepository userRepo;
    
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody User user) {
        logger.info("Registration attempt for user: {}", user.getEmailOrPhone());
        
        try {
            if (userRepo.existsByEmailOrPhone(user.getEmailOrPhone())) {
                logger.warn("Registration failed - User already exists: {}", user.getEmailOrPhone());
                throw new BusinessLogicException("User already exists", 
                    "Email or phone already registered: " + user.getEmailOrPhone());
            }
            
            User savedUser = userRepo.save(user);
            logger.info("User registered successfully: {} (ID: {})", user.getEmailOrPhone(), savedUser.getId());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Registered successfully");
            response.put("user", savedUser);
            return ResponseEntity.ok(response);
            
        } catch (BusinessLogicException e) {
            throw e; // Re-throw business logic exceptions
        } catch (Exception e) {
            logger.error("Registration error for user: {}", user.getEmailOrPhone(), e);
            throw new BusinessLogicException("Registration failed", e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody User user) {
        logger.info("Login attempt for user: {}", user.getEmailOrPhone());
        
        try {
            Optional<User> validUser = userRepo.findByEmailOrPhoneAndPassword(user.getEmailOrPhone(), user.getPassword());
            
            if (validUser.isPresent()) {
                logger.info("User logged in successfully: {} (ID: {})", user.getEmailOrPhone(), validUser.get().getId());
                
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Login success");
                response.put("user", Map.of(
                    "id", validUser.get().getId(),
                    "name", validUser.get().getName(),
                    "emailOrPhone", validUser.get().getEmailOrPhone()
                ));
                return ResponseEntity.ok(response);
            } else {
                logger.warn("Login failed - Invalid credentials for user: {}", user.getEmailOrPhone());
                throw new UnauthorizedAccessException("Invalid credentials");
            }
            
        } catch (UnauthorizedAccessException e) {
            throw e; // Re-throw unauthorized access exceptions
        } catch (Exception e) {
            logger.error("Login error for user: {}", user.getEmailOrPhone(), e);
            throw new BusinessLogicException("Login failed", e.getMessage());
        }
    }
    
    // Get user profile
    @GetMapping("/profile/{userId}")
    public ResponseEntity<Map<String, Object>> getProfile(@PathVariable Long userId) {
        logger.info("Profile request for user ID: {}", userId);
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Profile not found for user ID: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }
            
            User user = userOpt.get();
            // Don't include password in response
            user.setPassword(null);
            
            logger.info("Profile retrieved successfully for user: {} (ID: {})", user.getEmailOrPhone(), userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("user", user);
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException e) {
            throw e; // Re-throw resource not found exceptions
        } catch (Exception e) {
            logger.error("Error retrieving profile for user ID: {}", userId, e);
            throw new BusinessLogicException("Failed to retrieve profile", e.getMessage());
        }
    }
    
    // Update user profile
    @PutMapping("/profile/{userId}")
    public ResponseEntity<Map<String, Object>> updateProfile(@PathVariable Long userId, @RequestBody User updatedUser) {
        logger.info("Profile update request for user ID: {}", userId);
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Profile update failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }
            
            User existingUser = userOpt.get();
            
            // Check if email/phone is being changed and if it already exists
            if (!existingUser.getEmailOrPhone().equals(updatedUser.getEmailOrPhone())) {
                if (userRepo.existsByEmailOrPhone(updatedUser.getEmailOrPhone())) {
                    logger.warn("Profile update failed - Email/phone already exists: {}", updatedUser.getEmailOrPhone());
                    throw new BusinessLogicException("Email/phone already exists", 
                        "The email or phone number is already registered by another user");
                }
            }
            
            // Update fields (don't update password here)
            existingUser.setName(updatedUser.getName());
            existingUser.setEmailOrPhone(updatedUser.getEmailOrPhone());
            
            User savedUser = userRepo.save(existingUser);
            savedUser.setPassword(null); // Don't return password
            
            logger.info("Profile updated successfully for user: {} (ID: {})", savedUser.getEmailOrPhone(), userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Profile updated successfully");
            response.put("user", savedUser);
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException | BusinessLogicException e) {
            throw e; // Re-throw these specific exceptions
        } catch (Exception e) {
            logger.error("Error updating profile for user ID: {}", userId, e);
            throw new BusinessLogicException("Failed to update profile", e.getMessage());
        }
    }
    
    // Change password
    @PutMapping("/change-password/{userId}")
    public ResponseEntity<Map<String, Object>> changePassword(
            @PathVariable Long userId,
            @RequestBody Map<String, String> passwordData) {
        logger.info("Password change request for user ID: {}", userId);
        
        try {
            String currentPassword = passwordData.get("currentPassword");
            String newPassword = passwordData.get("newPassword");
            
            if (currentPassword == null || newPassword == null) {
                throw new BusinessLogicException("Missing required fields", 
                    "Current password and new password are required");
            }
            
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Password change failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }
            
            User user = userOpt.get();
            
            // Verify current password
            if (!user.getPassword().equals(currentPassword)) {
                logger.warn("Password change failed - Invalid current password for user: {} (ID: {})", 
                           user.getEmailOrPhone(), userId);
                throw new UnauthorizedAccessException("Current password is incorrect");
            }
            
            // Update password
            user.setPassword(newPassword);
            userRepo.save(user);
            
            logger.info("Password changed successfully for user: {} (ID: {})", user.getEmailOrPhone(), userId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Password changed successfully");
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException | UnauthorizedAccessException | BusinessLogicException e) {
            throw e; // Re-throw these specific exceptions
        } catch (Exception e) {
            logger.error("Error changing password for user ID: {}", userId, e);
            throw new BusinessLogicException("Failed to change password", e.getMessage());
        }
    }
}
