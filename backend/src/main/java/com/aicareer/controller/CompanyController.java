package com.aicareer.controller;

import com.aicareer.dto.request.CompanyRequest;
import com.aicareer.dto.response.CompanyResponse;
import com.aicareer.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/companies")
@RequiredArgsConstructor
public class CompanyController {
    
    private final CompanyService companyService;
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<CompanyResponse> createCompany(
        @Valid @RequestBody CompanyRequest request,
        @AuthenticationPrincipal com.aicareer.security.UserPrincipal userPrincipal
    ) {
        Long recruiterId = userPrincipal.getUser().getId();
        return ResponseEntity.ok(companyService.createCompany(request, recruiterId));
    }
    
    @GetMapping
    public ResponseEntity<List<CompanyResponse>> getAllCompanies() {
        return ResponseEntity.ok(companyService.getAllCompanies());
    }
    
    @GetMapping("/verified")
    public ResponseEntity<List<CompanyResponse>> getVerifiedCompanies() {
        return ResponseEntity.ok(companyService.getVerifiedCompanies());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<CompanyResponse> getCompanyById(@PathVariable Long id) {
        return ResponseEntity.ok(companyService.getCompanyById(id));
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<CompanyResponse>> searchCompanies(@RequestParam String name) {
        return ResponseEntity.ok(companyService.searchCompanies(name));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('RECRUITER') and @userSecurity.isApprovedRecruiter())")
    public ResponseEntity<CompanyResponse> updateCompany(
        @PathVariable Long id,
        @Valid @RequestBody CompanyRequest request
    ) {
        return ResponseEntity.ok(companyService.updateCompany(id, request));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCompany(@PathVariable Long id) {
        companyService.deleteCompany(id);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> verifyCompany(@PathVariable Long id) {
        companyService.verifyCompany(id);
        return ResponseEntity.ok().build();
    }
}