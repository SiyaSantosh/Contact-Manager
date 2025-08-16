package com.contactmanager.demo.repository;

import com.contactmanager.demo.model.Contact;
import com.contactmanager.demo.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ContactRepository extends JpaRepository<Contact, Long> {
    
    // Find all contacts for a specific user
    Page<Contact> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    
    // Find contacts by user with search
    @Query("SELECT c FROM Contact c WHERE c.user = :user AND " +
           "(LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> findByUserAndSearch(@Param("user") User user, 
                                     @Param("search") String search, 
                                     Pageable pageable);
    
    // Find contact by email and user (for uniqueness check)
    Optional<Contact> findByEmailAndUser(String email, User user);
    
    // Check if email exists for a user
    boolean existsByEmailAndUser(String email, User user);
    
    // Find contact by ID and user (for security)
    Optional<Contact> findByIdAndUser(Long id, User user);
    
    // Delete contact by ID and user (for security)
    @Query("DELETE FROM Contact c WHERE c.id = :id AND c.user = :user")
    void deleteByIdAndUser(@Param("id") Long id, @Param("user") User user);
    
    // Count contacts for a user
    long countByUser(User user);
    
    // Find contacts by user with date range filter (inclusive start, exclusive end)
    @Query("SELECT c FROM Contact c WHERE c.user = :user AND " +
           "c.createdAt >= :fromDateTime AND c.createdAt < :toDateTime " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> findByUserAndDateRange(@Param("user") User user,
                                        @Param("fromDateTime") LocalDateTime fromDateTime,
                                        @Param("toDateTime") LocalDateTime toDateTime,
                                        Pageable pageable);
    
    // Find contacts by user with search and date range filter (inclusive start, exclusive end)
    @Query("SELECT c FROM Contact c WHERE c.user = :user AND " +
           "(LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "c.createdAt >= :fromDateTime AND c.createdAt < :toDateTime " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> findByUserAndSearchAndDateRange(@Param("user") User user,
                                                 @Param("search") String search,
                                                 @Param("fromDateTime") LocalDateTime fromDateTime,
                                                 @Param("toDateTime") LocalDateTime toDateTime,
                                                 Pageable pageable);
    
    // Find contacts by user with name search only
    @Query("SELECT c FROM Contact c WHERE c.user = :user AND " +
           "(LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> findByUserAndNameSearch(@Param("user") User user,
                                         @Param("search") String search,
                                         Pageable pageable);
    
    // Find contacts by user with email search only
    @Query("SELECT c FROM Contact c WHERE c.user = :user AND " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> findByUserAndEmailSearch(@Param("user") User user,
                                          @Param("search") String search,
                                          Pageable pageable);
    
    // Find contacts by user with phone search only
    @Query("SELECT c FROM Contact c WHERE c.user = :user AND " +
           "LOWER(c.phone) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "ORDER BY c.createdAt DESC")
    Page<Contact> findByUserAndPhoneSearch(@Param("user") User user,
                                          @Param("search") String search,
                                          Pageable pageable);
    
    // Find contacts by user ordered by createdAt ASC (oldest first)
    Page<Contact> findByUserOrderByCreatedAtAsc(User user, Pageable pageable);
    
    // Find contacts by user with search ordered by createdAt ASC
    @Query("SELECT c FROM Contact c WHERE c.user = :user AND " +
           "(LOWER(c.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY c.createdAt ASC")
    Page<Contact> findByUserAndSearchOrderByCreatedAtAsc(@Param("user") User user,
                                                        @Param("search") String search,
                                                        Pageable pageable);
}
