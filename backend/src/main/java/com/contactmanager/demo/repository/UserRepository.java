package com.contactmanager.demo.repository;

import com.contactmanager.demo.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    
    @Query("SELECT u FROM User u WHERE u.emailOrPhone = :emailOrPhone AND u.password = :password")
    Optional<User> findByEmailOrPhoneAndPassword(@Param("emailOrPhone") String emailOrPhone, @Param("password") String password);
    
    @Query("SELECT COUNT(u) > 0 FROM User u WHERE u.emailOrPhone = :emailOrPhone")
    boolean existsByEmailOrPhone(@Param("emailOrPhone") String emailOrPhone);
}
