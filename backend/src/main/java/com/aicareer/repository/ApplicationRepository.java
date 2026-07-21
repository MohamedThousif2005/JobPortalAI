package com.aicareer.repository;

import com.aicareer.entity.Application;
import com.aicareer.entity.Application.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    Page<Application> findByUserId(Long userId, Pageable pageable);
    Page<Application> findByJobId(Long jobId, Pageable pageable);
    
    @Query("SELECT a FROM Application a WHERE a.user.id = :userId AND a.status = :status")
    Page<Application> findByUserIdAndStatus(@Param("userId") Long userId, 
                                            @Param("status") ApplicationStatus status,
                                            Pageable pageable);
    
    @Query("SELECT a FROM Application a WHERE a.job.id = :jobId AND a.status = :status")
    List<Application> findByJobIdAndStatus(@Param("jobId") Long jobId, 
                                           @Param("status") ApplicationStatus status);
    
    Optional<Application> findByJobIdAndUserId(Long jobId, Long userId);
    
    @Query("SELECT COUNT(a) FROM Application a WHERE a.job.id = :jobId AND a.status IN ('APPLIED', 'REVIEWED')")
    Long countPendingApplications(@Param("jobId") Long jobId);
    
    @Query("SELECT a FROM Application a WHERE a.job.company.recruiter.id = :recruiterId")
    Page<Application> findByRecruiterId(@Param("recruiterId") Long recruiterId, Pageable pageable);
    
    @Query("SELECT COUNT(a) FROM Application a WHERE a.user.id = :userId")
    Long countApplicationsByUser(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(a) FROM Application a WHERE a.job.company.id = :companyId")
    Long countApplicationsByCompany(@Param("companyId") Long companyId);
    
    @Query("SELECT AVG(a.matchScore) FROM Application a WHERE a.job.id = :jobId AND a.matchScore IS NOT NULL")
    Double getAverageMatchScore(@Param("jobId") Long jobId);
}