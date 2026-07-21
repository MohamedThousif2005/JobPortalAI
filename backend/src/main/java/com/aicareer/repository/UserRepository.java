package com.aicareer.repository;

import com.aicareer.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByStatus(com.aicareer.entity.ApprovalStatus status);
    long countByStatus(com.aicareer.entity.ApprovalStatus status);
    
    @Query("SELECT u FROM User u WHERE u.isActive = true AND u.isBlocked = false")
    List<User> findActiveUsers();
    
    @Query("SELECT u FROM User u JOIN u.roles r WHERE r.name = :roleName")
    List<User> findByRole(@Param("roleName") String roleName);
    
    @Query("SELECT COUNT(u) FROM User u WHERE u.createdAt >= :startDate")
    Long countUsersCreatedAfter(@Param("startDate") java.time.LocalDateTime startDate);

    Optional<User> findByEmailVerificationToken(String emailVerificationToken);
}