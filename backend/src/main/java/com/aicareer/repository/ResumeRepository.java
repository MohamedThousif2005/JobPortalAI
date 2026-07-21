package com.aicareer.repository;

import com.aicareer.entity.Resume;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByUserId(Long userId);
    
    @Query("SELECT r FROM Resume r WHERE r.user.id = :userId AND r.isCurrent = true")
    Optional<Resume> findCurrentResumeByUserId(@Param("userId") Long userId);
    
    @Modifying
    @Transactional
    @Query("UPDATE Resume r SET r.isCurrent = false WHERE r.user.id = :userId")
    void clearCurrentResumeFlag(@Param("userId") Long userId);
    
    @Query("SELECT r FROM Resume r WHERE r.user.id = :userId ORDER BY r.createdAt DESC")
    List<Resume> findLatestByUserId(@Param("userId") Long userId, Pageable pageable);
    
    @Query("SELECT AVG(r.atsScore) FROM Resume r WHERE r.user.id = :userId AND r.atsScore IS NOT NULL")
    Double getAverageATSScore(@Param("userId") Long userId);
}