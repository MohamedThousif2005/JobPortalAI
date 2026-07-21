package com.aicareer.repository;

import com.aicareer.entity.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    List<Company> findByRecruiterId(Long recruiterId);
    
    @Query("SELECT c FROM Company c WHERE c.isVerified = true")
    List<Company> findVerifiedCompanies();
    
    @Query("SELECT c FROM Company c WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Company> searchByName(@Param("name") String name);
    
    @Query("SELECT c FROM Company c JOIN c.jobs j WHERE j.isActive = true GROUP BY c HAVING COUNT(j) > 0")
    List<Company> findCompaniesWithActiveJobs();
    
    @Query("SELECT COUNT(c) FROM Company c WHERE c.createdAt >= :startDate")
    Long countCompaniesCreatedAfter(@Param("startDate") java.time.LocalDateTime startDate);
}