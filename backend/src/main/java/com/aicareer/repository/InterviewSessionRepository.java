package com.aicareer.repository;

import com.aicareer.entity.InterviewSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewSessionRepository extends JpaRepository<InterviewSession, Long> {
    
    List<InterviewSession> findByApplicationId(Long applicationId);
    
    @Query("SELECT i FROM InterviewSession i WHERE i.application.user.email = :email")
    Page<InterviewSession> findByApplicationUserEmail(@Param("email") String email, Pageable pageable);
    
    @Query("SELECT i FROM InterviewSession i WHERE i.application.job.company.recruiter.email = :email")
    Page<InterviewSession> findByApplicationJobCompanyRecruiterEmail(@Param("email") String email, Pageable pageable);
    
    @Query("SELECT i FROM InterviewSession i WHERE i.application.job.company.recruiter.id = :recruiterId")
    List<InterviewSession> findByRecruiterId(@Param("recruiterId") Long recruiterId);
    
    @Query("SELECT i FROM InterviewSession i WHERE i.status = 'SCHEDULED' AND i.scheduledDate <= :date")
    List<InterviewSession> findUpcomingInterviews(@Param("date") java.time.LocalDateTime date);
}