package com.aicareer.service;

import com.aicareer.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Async
    public void sendEmailVerification(User user, String token) {
        try {
            String verificationLink = "http://localhost:5173/verify-email?token=" + token;
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Verify Your Email - AI Career Platform ✉️");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Welcome to AI Career Platform! 🎉\n\n" +
                "To complete your registration and activate your account, please verify your email address by clicking the link below:\n\n" +
                "%s\n\n" +
                "This link will expire in 24 hours.\n\n" +
                "If you did not create an account, please ignore this email.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                verificationLink
            ));
            mailSender.send(message);
            log.info("Email verification link sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send email verification to: {}", user.getEmail(), e);
        }
    }

    @Async
    public void sendWelcomeEmail(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Welcome to AI Career Platform! 🚀");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Welcome to AI Career Guidance and Recruitment Platform!\n\n" +
                "We're excited to help you with your career journey. Here's what you can do:\n" +
                "• Get AI-powered resume analysis\n" +
                "• Generate interview questions\n" +
                "• Practice with mock interviews\n" +
                "• Get personalized career roadmaps\n" +
                "• And much more!\n\n" +
                "Get started by exploring our AI tools in your dashboard.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName()
            ));
            mailSender.send(message);
            log.info("Welcome email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send welcome email to: {}", user.getEmail(), e);
        }
    }
    
    @Async
    public void sendPasswordResetEmail(User user, String resetToken) {
        try {
            String resetLink = "http://localhost:5173/reset-password?token=" + resetToken;
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Password Reset Request - AI Career Platform");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "We received a request to reset your password.\n\n" +
                "Click the link below to reset your password:\n" +
                "%s\n\n" +
                "This link will expire in 24 hours.\n\n" +
                "If you didn't request this, please ignore this email.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                resetLink
            ));
            mailSender.send(message);
            log.info("Password reset email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", user.getEmail(), e);
        }
    }
    
    @Async
    public void sendPasswordChangedEmail(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Password Changed - AI Career Platform");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Your password has been successfully changed.\n\n" +
                "If you didn't make this change, please contact support immediately.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName()
            ));
            mailSender.send(message);
            log.info("Password changed email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send password changed email to: {}", user.getEmail(), e);
        }
    }
    
    @Async
    public void sendApplicationStatusEmail(User user, String jobTitle, String status) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Application Status Update - " + jobTitle);
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Your application for '%s' has been updated.\n\n" +
                "New Status: %s\n\n" +
                "Log in to your dashboard for more details.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                jobTitle,
                status
            ));
            mailSender.send(message);
            log.info("Application status email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send application status email to: {}", user.getEmail(), e);
        }
    }
    
    @Async
    public void sendInterviewScheduledEmail(User user, String jobTitle, String dateTime, String meetingLink) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Interview Scheduled - " + jobTitle);
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Your interview for '%s' has been scheduled.\n\n" +
                "Date & Time: %s\n" +
                "Meeting Link: %s\n\n" +
                "Please join on time and prepare accordingly.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                jobTitle,
                dateTime,
                meetingLink
            ));
            mailSender.send(message);
            log.info("Interview scheduled email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send interview scheduled email to: {}", user.getEmail(), e);
        }
    }
    
    @Async
    public void sendInterviewRescheduledEmail(User user, String jobTitle, String dateTime) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Interview Rescheduled - " + jobTitle);
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Your interview for '%s' has been rescheduled.\n\n" +
                "New Date & Time: %s\n\n" +
                "Please check your dashboard for more details.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                jobTitle,
                dateTime
            ));
            mailSender.send(message);
            log.info("Interview rescheduled email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send interview rescheduled email to: {}", user.getEmail(), e);
        }
    }
    
    @Async
    public void sendApplicationConfirmationEmail(User user, com.aicareer.entity.Job job) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Application Submitted - " + job.getTitle());
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Your application for '%s' at %s has been submitted successfully!\n\n" +
                "You will be notified of any updates to your application status.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                job.getTitle(),
                job.getCompany().getName()
            ));
            mailSender.send(message);
            log.info("Application confirmation email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send application confirmation email to: {}", user.getEmail(), e);
        }
    }

    @Async
    public void sendRecruiterRegistrationReceivedEmail(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Recruiter Registration Received - AI Career Platform");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Your recruiter account has been submitted for verification. " +
                "You will receive access after admin approval.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName()
            ));
            mailSender.send(message);
            log.info("Recruiter registration received email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send recruiter registration received email to: {}", user.getEmail(), e);
        }
    }

    @Async
    public void sendRecruiterApprovalEmail(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Recruiter Account Approved - AI Career Platform 🚀");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "We are pleased to inform you that your recruiter account has been approved!\n" +
                "You can now login and start posting jobs and viewing candidates on our platform.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName()
            ));
            mailSender.send(message);
            log.info("Recruiter approval email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send recruiter approval email to: {}", user.getEmail(), e);
        }
    }

    @Async
    public void sendRecruiterRejectionEmail(User user, String reason) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Recruiter Account Verification Update - AI Career Platform");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Thank you for your interest in AI Career Platform.\n" +
                "Unfortunately, your recruiter registration has been rejected for the following reason:\n\n" +
                "\"%s\"\n\n" +
                "If you have any questions or feel this was in error, please contact support.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                reason
            ));
            mailSender.send(message);
            log.info("Recruiter rejection email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send recruiter rejection email to: {}", user.getEmail(), e);
        }
    }

    @Async
    public void sendRoadmapDailyReminder(User user, int dayNumber, String topic, int estimatedTime) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Your Daily Learning Task - Day " + dayNumber + "! 📚");
            message.setText(String.format(
                "Good Morning %s!\n\n" +
                "Today is Day %d of your Learning Roadmap.\n\n" +
                "• Today's Topic: %s\n" +
                "• Estimated Study Time: %d Hours\n\n" +
                "Maintain your streak and click here to continue learning: http://localhost:5173/ai/career-roadmap\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                dayNumber,
                topic,
                estimatedTime
            ));
            mailSender.send(message);
            log.info("Roadmap daily reminder sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send roadmap daily reminder: {}", e.getMessage(), e);
        }
    }

    @Async
    public void sendRoadmapEncouragement(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Keep Going! Consistency is Key 🚀");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "We noticed you haven't completed your last few learning tasks.\n" +
                "Don't lose your momentum! Learning a new skill requires steady steps. " +
                "Even spending 15 minutes today will help keep your streak alive.\n\n" +
                "Resume your learning here: http://localhost:5173/ai/career-roadmap\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName()
            ));
            mailSender.send(message);
            log.info("Roadmap encouragement email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send roadmap encouragement email: {}", e.getMessage(), e);
        }
    }

    @Async
    public void sendRoadmapInactivitySuggestion(User user) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Ready for a Fresh Start? 📈");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "It looks like you've been inactive on your learning roadmap for more than 7 days.\n" +
                "If your schedule has changed or your goals have shifted, that's completely okay! " +
                "You can regenerate a new customized roadmap that fits your current pace and timeline.\n\n" +
                "Create a new roadmap here: http://localhost:5173/ai/career-roadmap\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName()
            ));
            mailSender.send(message);
            log.info("Roadmap inactivity email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send roadmap inactivity email: {}", e.getMessage(), e);
        }
    }

    @Async
    @SuppressWarnings("unchecked")
    public void sendRoadmapWeeklyReport(User user, java.util.Map<String, Object> report) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Your Weekly Learning Report 📊");
            
            java.util.List<String> covered = (java.util.List<String>) report.get("topicsCovered");
            java.util.List<String> preview = (java.util.List<String>) report.get("nextWeekPreview");
            
            StringBuilder text = new StringBuilder();
            text.append(String.format("Hi %s,\n\nHere is your weekly progress report:\n\n", user.getFirstName()));
            text.append(String.format("• Completed Days: %d\n", report.get("completedDays")));
            text.append(String.format("• Missed Days: %d\n", report.get("missedDays")));
            text.append(String.format("• Overall Progress: %.1f%%\n", (Double) report.get("progress")));
            text.append(String.format("• Current Streak: %d days\n\n", report.get("currentStreak")));
            
            text.append("Topics Covered This Week:\n");
            if (covered == null || covered.isEmpty()) {
                text.append(" - None yet. Let's make progress next week!\n");
            } else {
                for (String t : covered) {
                    text.append(String.format(" - %s\n", t));
                }
            }
            
            text.append("\nPreview of Next Week's Topics:\n");
            if (preview == null || preview.isEmpty()) {
                text.append(" - No upcoming tasks or roadmap completed!\n");
            } else {
                for (String p : preview) {
                    text.append(String.format(" - %s\n", p));
                }
            }
            
            text.append("\nKeep up the great work!\n\nBest regards,\nAI Career Platform Team");
            
            message.setText(text.toString());
            mailSender.send(message);
            log.info("Weekly roadmap report sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send weekly roadmap report email: {}", e.getMessage(), e);
        }
    }

    @Async
    public void sendOtpEmail(User user, String otp) {
        try {
            String verificationLink = "http://localhost:8090/api/v1/auth/verify-email?token=" + otp;
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Verify Your Email - AI Career Platform 🔑");
            message.setText(String.format(
                "Hi %s,\n\n" +
                "Welcome to AI Career Platform! 🎉\n\n" +
                "To complete your registration and activate your account, please verify your email address by clicking the link below:\n\n" +
                "%s\n\n" +
                "Alternatively, you can use your verification code (OTP): %s\n\n" +
                "This link/OTP will expire in 10 minutes.\n\n" +
                "If you did not request this verification, please ignore this email.\n\n" +
                "Best regards,\n" +
                "AI Career Platform Team",
                user.getFirstName(),
                verificationLink,
                otp
            ));
            mailSender.send(message);
            log.info("OTP/Verification email sent to: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send OTP/verification email to: {}", user.getEmail(), e);
        }
    }
}