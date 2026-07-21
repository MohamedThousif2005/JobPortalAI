package com.aicareer.service;

import com.aicareer.dto.request.CompanyRequest;
import com.aicareer.dto.response.CompanyResponse;
import com.aicareer.entity.Company;
import com.aicareer.entity.User;
import com.aicareer.repository.CompanyRepository;
import com.aicareer.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CompanyService {
    
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    
    @Transactional
    public CompanyResponse createCompany(CompanyRequest request, Long recruiterId) {
        User recruiter = userRepository.findById(recruiterId)
            .orElseThrow(() -> new RuntimeException("Recruiter not found"));
        
        Company company = new Company();
        company.setName(request.getName());
        company.setDescription(request.getDescription());
        company.setWebsite(request.getWebsite());
        company.setIndustry(request.getIndustry());
        company.setSize(request.getSize());
        company.setLocation(request.getLocation());
        company.setLogoUrl(request.getLogoUrl());
        company.setIsVerified(false);
        company.setRecruiter(recruiter);
        
        company = companyRepository.save(company);
        log.info("Company created: {} by recruiter: {}", company.getName(), recruiter.getEmail());
        return mapToCompanyResponse(company);
    }
    
    @Transactional
    public CompanyResponse updateCompany(Long id, CompanyRequest request) {
        Company company = companyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Company not found"));
        
        if (request.getName() != null) company.setName(request.getName());
        if (request.getDescription() != null) company.setDescription(request.getDescription());
        if (request.getWebsite() != null) company.setWebsite(request.getWebsite());
        if (request.getIndustry() != null) company.setIndustry(request.getIndustry());
        if (request.getSize() != null) company.setSize(request.getSize());
        if (request.getLocation() != null) company.setLocation(request.getLocation());
        if (request.getLogoUrl() != null) company.setLogoUrl(request.getLogoUrl());
        
        company = companyRepository.save(company);
        log.info("Company updated: {}", company.getName());
        return mapToCompanyResponse(company);
    }
    
    @Transactional
    public void deleteCompany(Long id) {
        Company company = companyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Company not found"));
        companyRepository.delete(company);
        log.info("Company deleted: {}", company.getName());
    }
    
    @Transactional
    public void verifyCompany(Long id) {
        Company company = companyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Company not found"));
        company.setIsVerified(true);
        companyRepository.save(company);
        log.info("Company verified: {}", company.getName());
    }
    
    public CompanyResponse getCompanyById(Long id) {
        Company company = companyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Company not found"));
        return mapToCompanyResponse(company);
    }
    
    public List<CompanyResponse> getCompaniesByRecruiter(Long recruiterId) {
        return companyRepository.findByRecruiterId(recruiterId)
            .stream()
            .map(this::mapToCompanyResponse)
            .collect(Collectors.toList());
    }
    
    public List<CompanyResponse> getAllCompanies() {
        return companyRepository.findAll()
            .stream()
            .map(this::mapToCompanyResponse)
            .collect(Collectors.toList());
    }
    
    public List<CompanyResponse> getVerifiedCompanies() {
        return companyRepository.findVerifiedCompanies()
            .stream()
            .map(this::mapToCompanyResponse)
            .collect(Collectors.toList());
    }
    
    public List<CompanyResponse> searchCompanies(String name) {
        return companyRepository.searchByName(name)
            .stream()
            .map(this::mapToCompanyResponse)
            .collect(Collectors.toList());
    }
    
    private CompanyResponse mapToCompanyResponse(Company company) {
        return CompanyResponse.builder()
            .id(company.getId())
            .name(company.getName())
            .description(company.getDescription())
            .website(company.getWebsite())
            .industry(company.getIndustry())
            .size(company.getSize())
            .location(company.getLocation())
            .logoUrl(company.getLogoUrl())
            .isVerified(company.getIsVerified())
            .recruiterId(company.getRecruiter() != null ? company.getRecruiter().getId() : null)
            .recruiterName(company.getRecruiter() != null ? company.getRecruiter().getFullName() : null)
            .createdAt(company.getCreatedAt())
            .updatedAt(company.getUpdatedAt())
            .build();
    }
}