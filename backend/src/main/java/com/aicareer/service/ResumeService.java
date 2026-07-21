package com.aicareer.service;

import com.aicareer.dto.response.ResumeResponse;
import com.aicareer.entity.Resume;
import com.aicareer.entity.User;
import com.aicareer.repository.ResumeRepository;
import com.aicareer.repository.UserRepository;
import com.aicareer.util.FileUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ResumeService {
    
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final FileUtil fileUtil;
    
    private static final String[] ALLOWED_EXTENSIONS = {"pdf", "doc", "docx"};
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    
    @Transactional
    public ResumeResponse uploadResume(MultipartFile file, String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        validateFile(file);
        
        try {
            // Save file
            String filePath = fileUtil.saveFile(file, "resumes");
            
            // Extract text from PDF
            String extractedText = "";
            if (file.getOriginalFilename() != null && 
                file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
                extractedText = extractTextFromPDF(file);
            }
            
            // Create resume entity
            Resume resume = new Resume();
            resume.setFileName(file.getOriginalFilename());
            resume.setFilePath(filePath);
            resume.setFileSize(file.getSize());
            resume.setFileType(file.getContentType());
            resume.setParsedData(extractedText);
            resume.setIsCurrent(false);
            resume.setUser(user);
            
            // If this is the first resume, set as current
            List<Resume> existingResumes = resumeRepository.findByUserId(user.getId());
            if (existingResumes.isEmpty()) {
                resume.setIsCurrent(true);
            }
            
            Resume saved = resumeRepository.save(resume);
            log.info("Resume uploaded: {} for user: {}", saved.getFileName(), email);
            return mapToResponse(saved);
            
        } catch (IOException e) {
            log.error("Error uploading resume: {}", e.getMessage());
            throw new RuntimeException("Failed to upload resume: " + e.getMessage());
        }
    }
    
    public List<ResumeResponse> getResumesByEmail(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return resumeRepository.findByUserId(user.getId()).stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }
    
    public ResumeResponse getResumeById(Long id) {
        Resume resume = resumeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Resume not found"));
        return mapToResponse(resume);
    }

    /**
     * Internal method to get the raw Resume entity for AI processing.
     * Use getResumeById() for API responses.
     */
    public Resume getResumeEntityById(Long id) {
        return resumeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Resume not found with id: " + id));
    }
    
    @Transactional
    public void deleteResume(Long id) {
        Resume resume = resumeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Resume not found"));
        
        // Check if it's the current resume
        if (resume.getIsCurrent()) {
            // Set another resume as current if exists
            List<Resume> userResumes = resumeRepository.findByUserId(resume.getUser().getId());
            for (Resume r : userResumes) {
                if (!r.getId().equals(id)) {
                    r.setIsCurrent(true);
                    resumeRepository.save(r);
                    break;
                }
            }
        }
        
        // Delete file
        fileUtil.deleteFile(resume.getFilePath());
        
        // Delete from database
        resumeRepository.delete(resume);
        log.info("Resume deleted: {}", resume.getFileName());
    }
    
    @Transactional
    public ResumeResponse setCurrentResume(Long id) {
        Resume resume = resumeRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Resume not found"));
        
        // Clear current flag for all resumes of this user
        resumeRepository.clearCurrentResumeFlag(resume.getUser().getId());
        
        // Set this resume as current
        resume.setIsCurrent(true);
        return mapToResponse(resumeRepository.save(resume));
    }

    @Transactional
    public void updateAtsScore(Long id, Integer atsScore) {
        resumeRepository.findById(id).ifPresent(resume -> {
            resume.setAtsScore(atsScore);
            resumeRepository.save(resume);
        });
    }
    
    public ResumeResponse mapToResponse(Resume resume) {
        return ResumeResponse.builder()
            .id(resume.getId())
            .fileName(resume.getFileName())
            .filePath(resume.getFilePath())
            .fileSize(resume.getFileSize())
            .fileType(resume.getFileType())
            .isCurrent(resume.getIsCurrent())
            .atsScore(resume.getAtsScore())
            .parsedData(resume.getParsedData())
            .userId(resume.getUser() != null ? resume.getUser().getId() : null)
            .createdAt(resume.getCreatedAt())
            .updatedAt(resume.getUpdatedAt())
            .build();
    }
    
    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }
        
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new RuntimeException("File size exceeds maximum allowed (5MB)");
        }
        
        String filename = file.getOriginalFilename();
        if (filename == null || !fileUtil.isAllowedExtension(filename, ALLOWED_EXTENSIONS)) {
            throw new RuntimeException("File type not allowed. Please upload PDF, DOC, or DOCX");
        }
    }
    
    private String extractTextFromPDF(MultipartFile file) throws IOException {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        } catch (IOException e) {
            log.error("Error extracting text from PDF: {}", e.getMessage());
            throw new IOException("Failed to extract text from PDF: " + e.getMessage(), e);
        }
    }
}
