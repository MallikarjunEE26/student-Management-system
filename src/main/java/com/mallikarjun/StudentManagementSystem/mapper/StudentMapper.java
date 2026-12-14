package com.mallikarjun.StudentManagementSystem.mapper;

import com.mallikarjun.StudentManagementSystem.dto.request.StudentRequest;
import com.mallikarjun.StudentManagementSystem.dto.response.CourseResponse;
import com.mallikarjun.StudentManagementSystem.dto.response.StudentResponse;
import com.mallikarjun.StudentManagementSystem.entity.Student;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Set;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class StudentMapper {

    private final CourseMapper courseMapper;

    public Student toEntity(StudentRequest request) {
        Student student = new Student();
        student.setFirstName(request.getFirstName());
        student.setLastName(request.getLastName());
        student.setEmail(request.getEmail());
        student.setPhone(request.getPhone());
        student.setDateOfBirth(request.getDateOfBirth());
        return student;
    }

    public StudentResponse toResponse(Student student) {
        Set<CourseResponse> courseResponses = student.getCourses() == null
                ? Collections.emptySet()
                : student.getCourses().stream()
                .map(courseMapper::toResponse)
                .collect(Collectors.toSet());

        return StudentResponse.builder()
                .id(student.getId())
                .firstName(student.getFirstName())
                .lastName(student.getLastName())
                .email(student.getEmail())
                .phone(student.getPhone())
                .dateOfBirth(student.getDateOfBirth())
                .courses(courseResponses)
                .createdAt(student.getCreatedAt())
                .updatedAt(student.getUpdatedAt())
                .status(student.getStatus())
                .build();
    }

    public void updateEntity(Student student, StudentRequest request) {
        student.setFirstName(request.getFirstName());
        student.setLastName(request.getLastName());
        student.setEmail(request.getEmail());
        student.setPhone(request.getPhone());
        student.setDateOfBirth(request.getDateOfBirth());
    }
}
