package com.aicareer.repository;

import com.aicareer.entity.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ApprovalStatusRepository extends JpaRepository<ApprovalStatus, Long> {
    Optional<ApprovalStatus> findByName(String name);
    boolean existsByName(String name);
}
