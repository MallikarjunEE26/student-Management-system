package com.mallikarjun.StudentManagementSystem.controller;

import com.mallikarjun.StudentManagementSystem.dto.ApiResponse;
import com.mallikarjun.StudentManagementSystem.dto.request.StudentRequest;
import com.mallikarjun.StudentManagementSystem.dto.response.StudentResponse;
import com.mallikarjun.StudentManagementSystem.entity.StudentStatus;
import com.mallikarjun.StudentManagementSystem.service.StudentService;
import org.springframework.security.core.Authentication;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @PostMapping
    public ResponseEntity<ApiResponse<StudentResponse>> createStudent(@Valid @RequestBody StudentRequest request) {
        StudentResponse response = studentService.createStudent(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Student created successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentResponse>> getStudentById(@PathVariable Long id) {
        StudentResponse response = studentService.getStudentById(id);
        return ResponseEntity.ok(ApiResponse.success("Student retrieved successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<StudentResponse>>> getAllStudents(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long courseId,
            @PageableDefault(size = 10, sort = "id") Pageable pageable) {
        Page<StudentResponse> response = studentService.getAllStudents(keyword, courseId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Students retrieved successfully", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentResponse>> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentRequest request) {
        StudentResponse response = studentService.updateStudent(id, request);
        return ResponseEntity.ok(ApiResponse.success("Student updated successfully", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.ok(ApiResponse.success("Student deleted successfully", null));
    }

    @PostMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<ApiResponse<StudentResponse>> enrollCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        StudentResponse response = studentService.enrollCourse(studentId, courseId);
        return ResponseEntity.ok(ApiResponse.success("Student enrolled in course successfully", response));
    }

    @DeleteMapping("/{studentId}/courses/{courseId}")
    public ResponseEntity<ApiResponse<StudentResponse>> unenrollCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        StudentResponse response = studentService.unenrollCourse(studentId, courseId);
        return ResponseEntity.ok(ApiResponse.success("Student unenrolled from course successfully", response));
    }

    @GetMapping("/me")
    public ResponseEntity<StudentResponse> getMyProfile(Authentication authentication) {
        return ResponseEntity.ok(studentService.getMyProfile(authentication.getName()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<StudentResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam StudentStatus status) {
        return ResponseEntity.ok(studentService.updateStatus(id, status));
    }
}
