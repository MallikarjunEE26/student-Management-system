package com.mallikarjun.StudentManagementSystem.dto.response;

import com.mallikarjun.StudentManagementSystem.entity.StudentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private Set<CourseResponse> courses;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private StudentStatus status;
}
