package com.mallikarjun.StudentManagementSystem.mapper;

import com.mallikarjun.StudentManagementSystem.dto.request.CourseRequest;
import com.mallikarjun.StudentManagementSystem.dto.response.CourseResponse;
import com.mallikarjun.StudentManagementSystem.entity.Course;
import org.springframework.stereotype.Component;

@Component
public class CourseMapper {

    public Course toEntity(CourseRequest request) {
        Course course = new Course();
        course.setCourseCode(request.getCourseCode());
        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        return course;
    }

    public CourseResponse toResponse(Course course) {
        return CourseResponse.builder()
                .id(course.getId())
                .courseCode(course.getCourseCode())
                .title(course.getTitle())
                .description(course.getDescription())
                .createdAt(course.getCreatedAt())
                .updatedAt(course.getUpdatedAt())
                .build();
    }

    public void updateEntity(Course course, CourseRequest request) {
        course.setCourseCode(request.getCourseCode());
        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
    }
}
