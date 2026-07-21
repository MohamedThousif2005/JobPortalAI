package com.aicareer.repository;

import com.aicareer.entity.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    Page<Job> findByCompanyId(Long companyId, Pageable pageable);
    
    @Query("SELECT j FROM Job j WHERE j.isActive = true AND j.expiryDate >= :currentDate")
    Page<Job> findActiveJobs(@Param("currentDate") LocalDate currentDate, Pageable pageable);
    
    @Query("SELECT j FROM Job j WHERE j.isActive = true AND j.expiryDate >= :currentDate " +
           "AND (:keyword IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Job> searchJobs(@Param("keyword") String keyword, 
                         @Param("currentDate") LocalDate currentDate,
                         Pageable pageable);
    
    @Query("SELECT j FROM Job j WHERE j.isActive = true AND j.expiryDate >= :currentDate " +
           "AND (:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:experience IS NULL OR j.experienceRequired = :experience) " +
           "AND (:employmentType IS NULL OR j.employmentType = :employmentType)")
    Page<Job> filterJobs(@Param("location") String location,
                         @Param("experience") String experience,
                         @Param("employmentType") String employmentType,
                         @Param("currentDate") LocalDate currentDate,
                         Pageable pageable);
    
    @Query("SELECT j FROM Job j WHERE j.isFeatured = true AND j.isActive = true ORDER BY j.createdAt DESC")
    List<Job> findFeaturedJobs(Pageable pageable);
    
    @Query("SELECT COUNT(j) FROM Job j WHERE j.company.id = :companyId AND j.isActive = true")
    Long countActiveJobsByCompany(@Param("companyId") Long companyId);
    
    @Query("SELECT j FROM Job j WHERE j.isActive = true AND j.expiryDate < :currentDate")
    List<Job> findExpiredJobs(@Param("currentDate") LocalDate currentDate);
    
    @Query("SELECT j FROM Job j WHERE j.postedBy.id = :recruiterId")
    List<Job> findByRecruiterId(@Param("recruiterId") Long recruiterId);
}