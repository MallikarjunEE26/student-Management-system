package com.mallikarjun.StudentManagementSystem.repository;

import com.mallikarjun.StudentManagementSystem.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {

    boolean existsByCourseCode(String courseCode);

    Optional<Course> findByCourseCode(String courseCode);

    Page<Course> findByTitleContainingIgnoreCase(String title, Pageable pageable);
}
