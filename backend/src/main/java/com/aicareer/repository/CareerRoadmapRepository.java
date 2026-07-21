package com.aicareer.repository;

import com.aicareer.entity.CareerRoadmap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CareerRoadmapRepository extends JpaRepository<CareerRoadmap, Long> {
    List<CareerRoadmap> findByUserId(Long userId);
    List<CareerRoadmap> findByUserIdAndActiveTrue(Long userId);
    List<CareerRoadmap> findByActiveTrue();
}