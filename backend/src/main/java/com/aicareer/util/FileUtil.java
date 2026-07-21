package com.aicareer.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Component
@Slf4j
public class FileUtil {
    
    private static final String UPLOAD_DIR = "uploads";
    private static final String RESUME_DIR = "resumes";
    
    public String saveFile(MultipartFile file, String subDirectory) throws IOException {
        String uploadPath = System.getProperty("user.dir") + File.separator + UPLOAD_DIR + 
                           File.separator + subDirectory;
        
        Path uploadDir = Paths.get(uploadPath);
        if (!Files.exists(uploadDir)) {
            Files.createDirectories(uploadDir);
        }
        
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        
        String newFilename = UUID.randomUUID().toString() + extension;
        Path filePath = uploadDir.resolve(newFilename);
        
        Files.copy(file.getInputStream(), filePath);
        
        return subDirectory + File.separator + newFilename;
    }
    
    public boolean deleteFile(String filePath) {
        try {
            Path path = Paths.get(System.getProperty("user.dir") + File.separator + UPLOAD_DIR + 
                                 File.separator + filePath);
            return Files.deleteIfExists(path);
        } catch (IOException e) {
            log.error("Error deleting file: {}", e.getMessage());
            return false;
        }
    }
    
    public String getFileExtension(String filename) {
        if (filename == null) {
            return "";
        }
        int lastIndex = filename.lastIndexOf(".");
        if (lastIndex == -1) {
            return "";
        }
        return filename.substring(lastIndex + 1).toLowerCase();
    }
    
    public boolean isAllowedExtension(String filename, String[] allowedExtensions) {
        String extension = getFileExtension(filename);
        for (String allowed : allowedExtensions) {
            if (allowed.equalsIgnoreCase(extension)) {
                return true;
            }
        }
        return false;
    }
}