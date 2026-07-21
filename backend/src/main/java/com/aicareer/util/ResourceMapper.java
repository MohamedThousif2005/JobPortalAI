package com.aicareer.util;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class ResourceMapper {
    private static final Map<String, List<Map<String, String>>> RESOURCES = Map.of(
        "java", List.of(
            Map.of("name", "Oracle Documentation", "url", "https://docs.oracle.com/en/java/"),
            Map.of("name", "Bro Code Java Playlist", "url", "https://www.youtube.com/@BroCodez/search?query=java"),
            Map.of("name", "Amigoscode Java Tutorials", "url", "https://amigoscode.com/"),
            Map.of("name", "Telusko Java Playlist", "url", "https://www.youtube.com/playlist?list=PLsyeobzWxl7oA8QOlDpGdd4Iyj174PDyY"),
            Map.of("name", "GeeksforGeeks Java Guide", "url", "https://www.geeksforgeeks.org/java/"),
            Map.of("name", "HackerRank Java Practice", "url", "https://www.hackerrank.com/domains/java"),
            Map.of("name", "LeetCode Coding Problems", "url", "https://leetcode.com/")
        ),
        "react", List.of(
            Map.of("name", "React Official Docs", "url", "https://react.dev/"),
            Map.of("name", "Net Ninja React Tutorial", "url", "https://www.youtube.com/playlist?list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d"),
            Map.of("name", "Traversy Media React Crash Course", "url", "https://www.youtube.com/watch?v=w7ejDZ8SWv8")
        ),
        "spring boot", List.of(
            Map.of("name", "Spring Official Docs", "url", "https://spring.io/projects/spring-boot"),
            Map.of("name", "Amigoscode Spring Boot Class", "url", "https://amigoscode.com/"),
            Map.of("name", "Java Guides Spring Boot Tutorials", "url", "https://www.javaguides.net/p/spring-boot-tutorial.html")
        ),
        "sql", List.of(
            Map.of("name", "W3Schools SQL Tutorial", "url", "https://www.w3schools.com/sql/"),
            Map.of("name", "GeeksforGeeks SQL Guide", "url", "https://www.geeksforgeeks.org/sql-tutorial/"),
            Map.of("name", "HackerRank SQL Practice", "url", "https://www.hackerrank.com/domains/sql")
        )
    );

    public static List<Map<String, String>> getResourcesForSkill(String skill) {
        if (skill == null) return getGenericResources("general");
        String norm = skill.toLowerCase().trim();
        for (Map.Entry<String, List<Map<String, String>>> entry : RESOURCES.entrySet()) {
            if (norm.contains(entry.getKey())) {
                return entry.getValue();
            }
        }
        return getGenericResources(skill);
    }

    private static List<Map<String, String>> getGenericResources(String skill) {
        return List.of(
            Map.of("name", "GeeksforGeeks Search", "url", "https://www.geeksforgeeks.org/"),
            Map.of("name", "W3Schools Tutorial", "url", "https://www.w3schools.com/"),
            Map.of("name", "freeCodeCamp learning platform", "url", "https://www.freecodecamp.org/"),
            Map.of("name", "YouTube Search for " + skill, "url", "https://www.youtube.com/results?search_query=" + skill.replace(" ", "+"))
        );
    }
}
