package com.aicareer.mapper;

import com.aicareer.dto.request.ApplicationRequest;
import com.aicareer.dto.response.ApplicationResponse;
import com.aicareer.entity.Application;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface ApplicationMapper {
    
    @Mapping(target = "jobId", source = "job.id")
    @Mapping(target = "jobTitle", source = "job.title")
    @Mapping(target = "companyName", source = "job.company.name")
    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "userName", expression = "java(application.getUser().getFullName())")
    @Mapping(target = "resumeId", source = "resume.id")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "matchScore", source = "matchScore")
    ApplicationResponse toResponse(Application application);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "job", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "resume", ignore = true)
    @Mapping(target = "interviewSession", ignore = true)
    @Mapping(target = "matchScore", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "appliedAt", expression = "java(java.time.LocalDateTime.now())")
    Application toEntity(ApplicationRequest request);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "job", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "resume", ignore = true)
    @Mapping(target = "interviewSession", ignore = true)
    @Mapping(target = "appliedAt", ignore = true)
    @Mapping(target = "matchScore", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "notes", ignore = true)
    void updateApplicationFromRequest(ApplicationRequest request, @MappingTarget Application application);
}