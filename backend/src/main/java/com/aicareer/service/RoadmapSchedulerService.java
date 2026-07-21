package com.aicareer.service;

import com.aicareer.entity.CareerRoadmap;
import com.aicareer.entity.RoadmapDay;
import com.aicareer.entity.User;
import com.aicareer.repository.CareerRoadmapRepository;
import com.aicareer.repository.RoadmapDayRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoadmapSchedulerService {

    private final CareerRoadmapRepository careerRoadmapRepository;
    private final RoadmapDayRepository roadmapDayRepository;
    private final EmailService emailService;
    private final NotificationService notificationService;

    /**
     * Daily job at 9:00 AM to send reminders, encouragement, and inactivity warnings.
     * Cron expression: "0 0 9 * * *"
     */
    @Scheduled(cron = "0 0 9 * * *")
    @Transactional
    public void executeDailyRoadmapChecks() {
        log.info("Starting daily roadmap scheduling checks...");
        List<CareerRoadmap> activeRoadmaps = careerRoadmapRepository.findByActiveTrue();

        for (CareerRoadmap roadmap : activeRoadmaps) {
            try {
                User user = roadmap.getUser();
                LocalDate today = LocalDate.now();
                long currentDayNumber = ChronoUnit.DAYS.between(roadmap.getStartDate(), today) + 1;

                if (currentDayNumber < 1 || roadmap.getCompleted()) {
                    continue;
                }

                List<RoadmapDay> days = roadmapDayRepository.findByRoadmapIdOrderByDayNumberAsc(roadmap.getId());
                
                // 1. Daily Reminder for the current day's task
                if (currentDayNumber <= roadmap.getDuration()) {
                    final long finalDayNum = currentDayNumber;
                    RoadmapDay todayTask = days.stream()
                        .filter(d -> d.getDayNumber() == (int) finalDayNum)
                        .findFirst()
                        .orElse(null);

                    if (todayTask != null && !todayTask.getCompleted()) {
                        // Send Reminder
                        emailService.sendRoadmapDailyReminder(
                            user, 
                            todayTask.getDayNumber(), 
                            todayTask.getTopic(), 
                            todayTask.getEstimatedTime()
                        );
                        notificationService.createNotification(
                            user,
                            "Today's Task: Day " + todayTask.getDayNumber() + " 📚",
                            "Today's topic: " + todayTask.getTopic() + ". Estimated Time: " + todayTask.getEstimatedTime() + " Hours.",
                            "REMINDER"
                        );
                    }
                }

                // 2. Consecutive Missed Days Encouragement
                // Check if last 3 days (e.g., currentDayNumber-1, currentDayNumber-2, currentDayNumber-3) are all incomplete
                if (currentDayNumber >= 4) {
                    final long d1 = currentDayNumber - 1;
                    final long d2 = currentDayNumber - 2;
                    final long d3 = currentDayNumber - 3;
                    
                    boolean missedLastThree = days.stream()
                        .filter(d -> d.getDayNumber() == (int) d1 || d.getDayNumber() == (int) d2 || d.getDayNumber() == (int) d3)
                        .allMatch(d -> !d.getCompleted());

                    if (missedLastThree) {
                        emailService.sendRoadmapEncouragement(user);
                        notificationService.createNotification(
                            user,
                            "You can do it! 🚀",
                            "We noticed you missed your last 3 days of tasks. Consistency is key! Even 15 minutes today makes a difference.",
                            "REMINDER"
                        );
                    }
                }

                // 3. Inactivity suggestion (7+ days inactive)
                LocalDateTime lastActive = roadmap.getLastActiveDate();
                if (lastActive != null && ChronoUnit.DAYS.between(lastActive, LocalDateTime.now()) >= 7) {
                    emailService.sendRoadmapInactivitySuggestion(user);
                    notificationService.createNotification(
                        user,
                        "Need a fresh start? 📈",
                        "You have been inactive for more than 7 days. Would you like to regenerate a new customized roadmap?",
                        "SYSTEM"
                    );
                }

            } catch (Exception e) {
                log.error("Error executing daily check for roadmap ID: {}", roadmap.getId(), e);
            }
        }
    }

    /**
     * Weekly report job sent on Sundays at 6:00 PM.
     * Cron expression: "0 0 18 * * SUN"
     */
    @Scheduled(cron = "0 0 18 * * SUN")
    @Transactional
    public void executeWeeklyRoadmapReports() {
        log.info("Starting weekly roadmap report generation...");
        List<CareerRoadmap> activeRoadmaps = careerRoadmapRepository.findByActiveTrue();

        for (CareerRoadmap roadmap : activeRoadmaps) {
            try {
                User user = roadmap.getUser();
                List<RoadmapDay> days = roadmapDayRepository.findByRoadmapIdOrderByDayNumberAsc(roadmap.getId());
                LocalDate today = LocalDate.now();

                // Find tasks completed in the last 7 days
                LocalDateTime sevenDaysAgo = LocalDateTime.now().minusDays(7);
                
                List<RoadmapDay> completedThisWeek = days.stream()
                    .filter(d -> d.getCompleted() && d.getCompletionDate() != null && d.getCompletionDate().isAfter(sevenDaysAgo))
                    .collect(Collectors.toList());

                // Find tasks missed this week (day number elapsed, but not completed)
                long currentDayNumber = ChronoUnit.DAYS.between(roadmap.getStartDate(), today) + 1;
                List<RoadmapDay> missedThisWeek = days.stream()
                    .filter(d -> d.getDayNumber() <= (int) currentDayNumber && !d.getCompleted())
                    .filter(d -> {
                        // Estimated date of this day is within the last 7 days
                        LocalDate dayDate = roadmap.getStartDate().plusDays(d.getDayNumber() - 1);
                        return dayDate.isAfter(today.minusDays(7)) || dayDate.isEqual(today.minusDays(7));
                    })
                    .collect(Collectors.toList());

                List<String> topicsCovered = completedThisWeek.stream()
                    .map(RoadmapDay::getTopic)
                    .collect(Collectors.toList());

                // Next week preview (upcoming 7 days)
                final long startPreview = currentDayNumber + 1;
                final long endPreview = currentDayNumber + 7;
                List<String> nextWeekPreview = days.stream()
                    .filter(d -> d.getDayNumber() >= (int) startPreview && d.getDayNumber() <= (int) endPreview)
                    .map(RoadmapDay::getTopic)
                    .collect(Collectors.toList());

                Map<String, Object> report = new HashMap<>();
                report.put("completedDays", completedThisWeek.size());
                report.put("missedDays", missedThisWeek.size());
                report.put("progress", roadmap.getProgress());
                report.put("currentStreak", roadmap.getCurrentStreak());
                report.put("topicsCovered", topicsCovered);
                report.put("nextWeekPreview", nextWeekPreview);

                // Send Weekly Report
                emailService.sendRoadmapWeeklyReport(user, report);
                notificationService.createNotification(
                    user,
                    "Weekly Progress Report Available 📊",
                    "You completed " + completedThisWeek.size() + " tasks this week. Keep up the momentum!",
                    "REPORT"
                );

            } catch (Exception e) {
                log.error("Error generating weekly report for roadmap ID: {}", roadmap.getId(), e);
            }
        }
    }
}
