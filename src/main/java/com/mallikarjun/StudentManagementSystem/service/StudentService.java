package com.mallikarjun.StudentManagementSystem.service;

import com.mallikarjun.StudentManagementSystem.dto.request.StudentRequest;
import com.mallikarjun.StudentManagementSystem.dto.response.StudentResponse;
import com.mallikarjun.StudentManagementSystem.entity.Course;
import com.mallikarjun.StudentManagementSystem.entity.Student;
import com.mallikarjun.StudentManagementSystem.entity.StudentStatus;
import com.mallikarjun.StudentManagementSystem.exception.DuplicateResourceException;
import com.mallikarjun.StudentManagementSystem.exception.ResourceNotFoundException;
import com.mallikarjun.StudentManagementSystem.mapper.StudentMapper;
import com.mallikarjun.StudentManagementSystem.repository.CourseRepository;
import com.mallikarjun.StudentManagementSystem.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StudentService {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final StudentMapper studentMapper;

    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Student already exists with email: " + request.getEmail());
        }
        Student student = studentMapper.toEntity(request);
        student.setStatus(StudentStatus.APPROVED);
        return studentMapper.toResponse(studentRepository.save(student));
    }

    public StudentResponse getStudentById(Long id) {
        Student student = findStudentOrThrow(id);
        return studentMapper.toResponse(student);
    }

    public Page<StudentResponse> getAllStudents(String keyword, Long courseId, Pageable pageable) {
        Page<Student> students;
        if (keyword != null && !keyword.isBlank()) {
            students = studentRepository.searchStudents(keyword.trim(), pageable);
        } else if (courseId != null) {
            students = studentRepository.findByCourses_Id(courseId, pageable);
        } else {
            students = studentRepository.findAll(pageable);
        }
        return students.map(studentMapper::toResponse);
    }

    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = findStudentOrThrow(id);
        if (!student.getEmail().equalsIgnoreCase(request.getEmail())
                && studentRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Student already exists with email: " + request.getEmail());
        }
        studentMapper.updateEntity(student, request);
        return studentMapper.toResponse(studentRepository.save(student));
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = findStudentOrThrow(id);
        studentRepository.delete(student);
    }

    @Transactional
    public StudentResponse enrollCourse(Long studentId, Long courseId) {
        Student student = findStudentOrThrow(studentId);
        Course course = findCourseOrThrow(courseId);
        student.getCourses().add(course);
        return studentMapper.toResponse(studentRepository.save(student));
    }

    @Transactional
    public StudentResponse unenrollCourse(Long studentId, Long courseId) {
        Student student = findStudentOrThrow(studentId);
        Course course = findCourseOrThrow(courseId);
        student.getCourses().remove(course);
        return studentMapper.toResponse(studentRepository.save(student));
    }

    private Student findStudentOrThrow(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
    }

    private Course findCourseOrThrow(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }



    public StudentResponse getMyProfile(String username) {
        Student student = studentRepository.findByUser_Username(username)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + username));
        return studentMapper.toResponse(student);
    }

    @Transactional
    public StudentResponse updateStatus(Long id, StudentStatus status) {
        Student student = findStudentOrThrow(id);
        student.setStatus(status);
        return studentMapper.toResponse(studentRepository.save(student));
    }

}
