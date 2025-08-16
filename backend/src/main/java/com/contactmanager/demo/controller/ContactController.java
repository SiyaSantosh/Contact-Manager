package com.contactmanager.demo.controller;

import com.contactmanager.demo.exception.BusinessLogicException;
import com.contactmanager.demo.exception.ResourceNotFoundException;
import com.contactmanager.demo.exception.UnauthorizedAccessException;
import com.contactmanager.demo.model.Contact;
import com.contactmanager.demo.model.User;
import com.contactmanager.demo.repository.ContactRepository;
import com.contactmanager.demo.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/contacts")
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
public class ContactController {

    @Autowired
    private ContactRepository contactRepo;

    @Autowired
    private UserRepository userRepo;
    
    private static final Logger logger = LoggerFactory.getLogger(ContactController.class);

    // Get all contacts for a user with pagination and search
    @GetMapping
    public ResponseEntity<Map<String, Object>> getContacts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search,
            @RequestParam Long userId,
            @RequestParam(defaultValue = "all") String filterType,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate) {
        
        logger.info("Contact list request - User: {}, Page: {}, Size: {}, Search: {}, Filter: {}", 
                   userId, page, size, search, filterType);
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Contact list request failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }

            User user = userOpt.get();
            Pageable pageable = PageRequest.of(page, size);
            Page<Contact> contactsPage;

            // Handle different filter types
            switch (filterType) {
                case "date-added":
                    // Handle date filtering (accepts fromDate only, toDate only, or both)
                    boolean hasAnyDate = (fromDate != null && !fromDate.isEmpty()) || (toDate != null && !toDate.isEmpty());
                    if (hasAnyDate) {
                        try {
                            LocalDate from = (fromDate != null && !fromDate.isEmpty()) ? LocalDate.parse(fromDate) : LocalDate.of(1970, 1, 1);
                            LocalDate to = (toDate != null && !toDate.isEmpty()) ? LocalDate.parse(toDate) : LocalDate.now();

                            // Normalize if user entered reversed range
                            if (from.isAfter(to)) {
                                LocalDate tmp = from;
                                from = to;
                                to = tmp;
                            }

                            // Convert to LocalDateTime bounds: start of from day, start of next day after 'to'
                            LocalDateTime fromDateTime = from.atStartOfDay();
                            LocalDateTime toDateTime = to.plusDays(1).atStartOfDay();

                            if (search.trim().isEmpty()) {
                                contactsPage = contactRepo.findByUserAndDateRange(user, fromDateTime, toDateTime, pageable);
                            } else {
                                contactsPage = contactRepo.findByUserAndSearchAndDateRange(user, search.trim(), fromDateTime, toDateTime, pageable);
                            }
                        } catch (Exception e) {
                            throw new BusinessLogicException("Invalid date format", "Please use the format YYYY-MM-DD for dates");
                        }
                    } else {
                        // No date filter, use default search
                        if (search.trim().isEmpty()) {
                            contactsPage = contactRepo.findByUserOrderByCreatedAtDesc(user, pageable);
                        } else {
                            contactsPage = contactRepo.findByUserAndSearch(user, search.trim(), pageable);
                        }
                    }
                    break;
                    
                case "name":
                    // Filter by name only
                    if (search.trim().isEmpty()) {
                        contactsPage = contactRepo.findByUserOrderByCreatedAtDesc(user, pageable);
                    } else {
                        contactsPage = contactRepo.findByUserAndNameSearch(user, search.trim(), pageable);
                    }
                    break;
                    
                case "email":
                    // Filter by email only
                    if (search.trim().isEmpty()) {
                        contactsPage = contactRepo.findByUserOrderByCreatedAtDesc(user, pageable);
                    } else {
                        contactsPage = contactRepo.findByUserAndEmailSearch(user, search.trim(), pageable);
                    }
                    break;
                    
                case "phone":
                    // Filter by phone only
                    if (search.trim().isEmpty()) {
                        contactsPage = contactRepo.findByUserOrderByCreatedAtDesc(user, pageable);
                    } else {
                        contactsPage = contactRepo.findByUserAndPhoneSearch(user, search.trim(), pageable);
                    }
                    break;
                    
                case "recent":
                    // Recently added (already sorted by createdAt DESC)
                    if (search.trim().isEmpty()) {
                        contactsPage = contactRepo.findByUserOrderByCreatedAtDesc(user, pageable);
                    } else {
                        contactsPage = contactRepo.findByUserAndSearch(user, search.trim(), pageable);
                    }
                    break;
                    
                case "oldest":
                    // Oldest first
                    if (search.trim().isEmpty()) {
                        contactsPage = contactRepo.findByUserOrderByCreatedAtAsc(user, pageable);
                    } else {
                        contactsPage = contactRepo.findByUserAndSearchOrderByCreatedAtAsc(user, search.trim(), pageable);
                    }
                    break;
                    
                default:
                    // All contacts (default behavior)
                    if (search.trim().isEmpty()) {
                        contactsPage = contactRepo.findByUserOrderByCreatedAtDesc(user, pageable);
                    } else {
                        contactsPage = contactRepo.findByUserAndSearch(user, search.trim(), pageable);
                    }
                    break;
            }

            logger.info("Contact list retrieved successfully - User: {}, Count: {}", userId, contactsPage.getTotalElements());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("contacts", contactsPage.getContent());
            response.put("totalPages", contactsPage.getTotalPages());
            response.put("totalElements", contactsPage.getTotalElements());
            response.put("currentPage", page);
            response.put("size", size);
            
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException | BusinessLogicException e) {
            throw e; // Re-throw these specific exceptions
        } catch (Exception e) {
            logger.error("Error retrieving contacts for user: {}", userId, e);
            throw new BusinessLogicException("Failed to retrieve contacts", e.getMessage());
        }
    }

    // Get a single contact by ID
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getContact(@PathVariable Long id, @RequestParam Long userId) {
        logger.info("Contact detail request - Contact: {}, User: {}", id, userId);
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Contact detail request failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }

            Optional<Contact> contactOpt = contactRepo.findByIdAndUser(id, userOpt.get());
            if (!contactOpt.isPresent()) {
                logger.warn("Contact not found - Contact: {}, User: {}", id, userId);
                throw new ResourceNotFoundException("Contact not found with ID: " + id);
            }

            logger.info("Contact retrieved successfully - Contact: {}, User: {}", id, userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("contact", contactOpt.get());
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException e) {
            throw e; // Re-throw resource not found exceptions
        } catch (Exception e) {
            logger.error("Error retrieving contact: {}", id, e);
            throw new BusinessLogicException("Failed to retrieve contact", e.getMessage());
        }
    }

    // Create a new contact
    @PostMapping
    public ResponseEntity<Map<String, Object>> createContact(@RequestBody Contact contact, @RequestParam Long userId) {
        logger.info("Contact creation request - User: {}, Contact: {} {}", 
                   userId, contact.getFirstName(), contact.getLastName());
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Contact creation failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }

            User user = userOpt.get();
            
            // Check if email already exists for this user
            if (contactRepo.existsByEmailAndUser(contact.getEmail(), user)) {
                logger.warn("Contact creation failed - Email already exists: {}", contact.getEmail());
                throw new BusinessLogicException("Email already exists", 
                    "A contact with this email already exists for this user");
            }

            contact.setUser(user);
            Contact savedContact = contactRepo.save(contact);
            
            logger.info("Contact created successfully - Contact: {}, User: {}", savedContact.getId(), userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Contact created successfully");
            response.put("contact", savedContact);
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException | BusinessLogicException e) {
            throw e; // Re-throw these specific exceptions
        } catch (Exception e) {
            logger.error("Error creating contact for user: {}", userId, e);
            throw new BusinessLogicException("Failed to create contact", e.getMessage());
        }
    }

    // Update an existing contact
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateContact(@PathVariable Long id, @RequestBody Contact contact, @RequestParam Long userId) {
        logger.info("Contact update request - Contact: {}, User: {}", id, userId);
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Contact update failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }

            User user = userOpt.get();
            Optional<Contact> existingContactOpt = contactRepo.findByIdAndUser(id, user);
            if (!existingContactOpt.isPresent()) {
                logger.warn("Contact update failed - Contact not found: {}, User: {}", id, userId);
                throw new ResourceNotFoundException("Contact not found with ID: " + id);
            }

            Contact existingContact = existingContactOpt.get();
            
            // Check if email already exists for another contact of this user
            Optional<Contact> emailExistsOpt = contactRepo.findByEmailAndUser(contact.getEmail(), user);
            if (emailExistsOpt.isPresent() && !emailExistsOpt.get().getId().equals(id)) {
                logger.warn("Contact update failed - Email already exists: {}", contact.getEmail());
                throw new BusinessLogicException("Email already exists", 
                    "A contact with this email already exists for this user");
            }

            // Update fields
            existingContact.setFirstName(contact.getFirstName());
            existingContact.setLastName(contact.getLastName());
            existingContact.setEmail(contact.getEmail());
            existingContact.setPhone(contact.getPhone());
            existingContact.setTitle(contact.getTitle());
            existingContact.setWorkEmail(contact.getWorkEmail());
            existingContact.setPersonalEmail(contact.getPersonalEmail());
            existingContact.setWorkPhone(contact.getWorkPhone());
            existingContact.setHomePhone(contact.getHomePhone());
            existingContact.setMobilePhone(contact.getMobilePhone());
            
            Contact updatedContact = contactRepo.save(existingContact);
            
            logger.info("Contact updated successfully - Contact: {}, User: {}", id, userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Contact updated successfully");
            response.put("contact", updatedContact);
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException | BusinessLogicException e) {
            throw e; // Re-throw these specific exceptions
        } catch (Exception e) {
            logger.error("Error updating contact: {}", id, e);
            throw new BusinessLogicException("Failed to update contact", e.getMessage());
        }
    }

    // Delete a contact
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteContact(@PathVariable Long id, @RequestParam Long userId) {
        logger.info("Contact deletion request - Contact: {}, User: {}", id, userId);
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Contact deletion failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }

            User user = userOpt.get();
            Optional<Contact> contactOpt = contactRepo.findByIdAndUser(id, user);
            if (!contactOpt.isPresent()) {
                logger.warn("Contact deletion failed - Contact not found: {}, User: {}", id, userId);
                throw new ResourceNotFoundException("Contact not found with ID: " + id);
            }

            // Delete the contact using the found contact
            contactRepo.delete(contactOpt.get());
            
            logger.info("Contact deleted successfully - Contact: {}, User: {}", id, userId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Contact deleted successfully");
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException e) {
            throw e; // Re-throw resource not found exceptions
        } catch (Exception e) {
            logger.error("Error deleting contact: {}", id, e);
            throw new BusinessLogicException("Failed to delete contact", e.getMessage());
        }
    }

    // Get contact count for a user
    @GetMapping("/count")
    public ResponseEntity<Map<String, Object>> getContactCount(@RequestParam Long userId) {
        logger.info("Contact count request - User: {}", userId);
        
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                logger.warn("Contact count failed - User not found: {}", userId);
                throw new ResourceNotFoundException("User not found with ID: " + userId);
            }

            long count = contactRepo.countByUser(userOpt.get());
            
            logger.info("Contact count retrieved - User: {}, Count: {}", userId, count);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("count", count);
            return ResponseEntity.ok(response);
            
        } catch (ResourceNotFoundException e) {
            throw e; // Re-throw resource not found exceptions
        } catch (Exception e) {
            logger.error("Error getting contact count for user: {}", userId, e);
            throw new BusinessLogicException("Failed to get contact count", e.getMessage());
        }
    }
}
