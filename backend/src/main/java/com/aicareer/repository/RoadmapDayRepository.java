package com.aicareer.repository;

import com.aicareer.entity.RoadmapDay;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoadmapDayRepository extends JpaRepository<RoadmapDay, Long> {
    List<RoadmapDay> findByRoadmapIdOrderByDayNumberAsc(Long roadmapId);
}
