package com.aicareer.mapper;

import com.aicareer.dto.request.JobRequest;
import com.aicareer.dto.response.JobResponse;
import com.aicareer.entity.Job;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface JobMapper {
    
    @Mapping(target = "companyId", source = "company.id")
    @Mapping(target = "companyName", source = "company.name")
    @Mapping(target = "postedBy", source = "postedBy.fullName")
    JobResponse toResponse(Job job);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "company", ignore = true)
    @Mapping(target = "postedBy", ignore = true)
    @Mapping(target = "applications", ignore = true)
    @Mapping(target = "savedByUsers", ignore = true)
    @Mapping(target = "views", ignore = true)
    @Mapping(target = "viewsCount", ignore = true)
    @Mapping(target = "applicationsCount", ignore = true)
    @Mapping(target = "isActive", constant = "true")
    Job toEntity(JobRequest request);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "company", ignore = true)
    @Mapping(target = "postedBy", ignore = true)
    @Mapping(target = "applications", ignore = true)
    @Mapping(target = "savedByUsers", ignore = true)
    @Mapping(target = "views", ignore = true)
    @Mapping(target = "viewsCount", ignore = true)
    @Mapping(target = "applicationsCount", ignore = true)
    @Mapping(target = "isActive", ignore = true)
    void updateJobFromRequest(JobRequest request, @MappingTarget Job job);
}