package com.mallikarjun.StudentManagementSystem.service;

import com.mallikarjun.StudentManagementSystem.dto.request.CourseRequest;
import com.mallikarjun.StudentManagementSystem.dto.response.CourseResponse;
import com.mallikarjun.StudentManagementSystem.entity.Course;
import com.mallikarjun.StudentManagementSystem.exception.DuplicateResourceException;
import com.mallikarjun.StudentManagementSystem.exception.ResourceNotFoundException;
import com.mallikarjun.StudentManagementSystem.mapper.CourseMapper;
import com.mallikarjun.StudentManagementSystem.repository.CourseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CourseService {

    private final CourseRepository courseRepository;
    private final CourseMapper courseMapper;

    @Transactional
    public CourseResponse createCourse(CourseRequest request) {
        if (courseRepository.existsByCourseCode(request.getCourseCode())) {
            throw new DuplicateResourceException("Course already exists with code: " + request.getCourseCode());
        }
        Course course = courseMapper.toEntity(request);
        return courseMapper.toResponse(courseRepository.save(course));
    }

    public CourseResponse getCourseById(Long id) {
        Course course = findCourseOrThrow(id);
        return courseMapper.toResponse(course);
    }

    public Page<CourseResponse> getAllCourses(String title, Pageable pageable) {
        Page<Course> courses = (title != null && !title.isBlank())
                ? courseRepository.findByTitleContainingIgnoreCase(title.trim(), pageable)
                : courseRepository.findAll(pageable);
        return courses.map(courseMapper::toResponse);
    }

    @Transactional
    public CourseResponse updateCourse(Long id, CourseRequest request) {
        Course course = findCourseOrThrow(id);
        if (!course.getCourseCode().equals(request.getCourseCode())
                && courseRepository.existsByCourseCode(request.getCourseCode())) {
            throw new DuplicateResourceException("Course already exists with code: " + request.getCourseCode());
        }
        courseMapper.updateEntity(course, request);
        return courseMapper.toResponse(courseRepository.save(course));
    }

    @Transactional
    public void deleteCourse(Long id) {
        Course course = findCourseOrThrow(id);
        course.getStudents().forEach(student -> student.getCourses().remove(course));
        courseRepository.delete(course);
    }

    private Course findCourseOrThrow(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
    }
}
