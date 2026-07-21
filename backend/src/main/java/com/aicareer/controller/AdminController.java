package com.aicareer.controller;

import com.aicareer.dto.response.UserResponse;
import com.aicareer.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('SUPER_ADMIN') or hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/registrations/pending")
    public ResponseEntity<List<UserResponse>> getPendingRegistrations() {
        return ResponseEntity.ok(adminService.getPendingRegistrations());
    }

    @PutMapping("/registrations/{id}/approve")
    public ResponseEntity<Void> approveRegistration(@PathVariable Long id) {
        adminService.approveRegistration(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/registrations/{id}/reject")
    public ResponseEntity<Void> rejectRegistration(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String reason = body.getOrDefault("reason", "No reason provided");
        adminService.rejectRegistration(id, reason);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getAdminStats() {
        return ResponseEntity.ok(adminService.getAdminStats());
    }
}
