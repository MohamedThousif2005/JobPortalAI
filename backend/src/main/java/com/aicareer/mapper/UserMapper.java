package com.aicareer.mapper;

import com.aicareer.dto.request.UserUpdateRequest;
import com.aicareer.dto.response.UserResponse;
import com.aicareer.entity.Role;
import com.aicareer.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.Set;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface UserMapper {
    
    @Mapping(target = "fullName", expression = "java(user.getFullName())")
    @Mapping(target = "roles", expression = "java(mapRoles(user))")
    @Mapping(target = "isActive", ignore = true)
    @Mapping(target = "isBlocked", ignore = true)
    @Mapping(target = "lastLogin", ignore = true)
    @Mapping(target = "profileCompletion", ignore = true)
    @Mapping(target = "status", expression = "java(user.getStatus() != null ? user.getStatus().getName() : null)")
    @Mapping(target = "companyName", expression = "java(user.getRecruiterProfile() != null ? user.getRecruiterProfile().getCompanyName() : null)")
    @Mapping(target = "companyWebsite", expression = "java(user.getRecruiterProfile() != null ? user.getRecruiterProfile().getCompanyWebsite() : null)")
    @Mapping(target = "industry", expression = "java(user.getRecruiterProfile() != null ? user.getRecruiterProfile().getIndustry() : null)")
    UserResponse toResponse(User user);
    
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "email", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "educationList", ignore = true)
    @Mapping(target = "experienceList", ignore = true)
    @Mapping(target = "projectList", ignore = true)
    @Mapping(target = "skillList", ignore = true)
    @Mapping(target = "certificationList", ignore = true)
    @Mapping(target = "resumes", ignore = true)
    @Mapping(target = "applications", ignore = true)
    @Mapping(target = "savedJobs", ignore = true)
    @Mapping(target = "mockInterviews", ignore = true)
    @Mapping(target = "careerRoadmaps", ignore = true)
    @Mapping(target = "companies", ignore = true)
    @Mapping(target = "postedJobs", ignore = true)
    @Mapping(target = "isActive", ignore = true)
    @Mapping(target = "isBlocked", ignore = true)
    @Mapping(target = "lastLogin", ignore = true)
    @Mapping(target = "profileCompletion", ignore = true)
    @Mapping(target = "authorities", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "approved", ignore = true)
    @Mapping(target = "enabled", ignore = true)
    @Mapping(target = "rejectionReason", ignore = true)
    @Mapping(target = "recruiterProfile", ignore = true)
    @Mapping(target = "jobSeekerProfile", ignore = true)
    @Mapping(target = "approvedAt", ignore = true)
    @Mapping(target = "approvedBy", ignore = true)
    void updateUserFromRequest(UserUpdateRequest request, @MappingTarget User user);
    
    default Set<String> mapRoles(User user) {
        return user.getRoles().stream()
            .map(Role::getName)
            .collect(Collectors.toSet());
    }
}