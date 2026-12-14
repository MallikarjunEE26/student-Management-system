package com.mallikarjun.StudentManagementSystem.service;

import com.mallikarjun.StudentManagementSystem.dto.response.CourseResponse;
import com.mallikarjun.StudentManagementSystem.entity.Course;
import com.mallikarjun.StudentManagementSystem.mapper.CourseMapper;
import com.mallikarjun.StudentManagementSystem.repository.CourseRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private CourseMapper courseMapper;

    @InjectMocks
    private CourseService courseService;

    @Test
    void getCourseById_WhenExists_ReturnsCourse() {
        Course course = new Course();
        course.setId(1L);
        course.setCourseCode("CS101");
        course.setTitle("Java 21");

        CourseResponse expected = CourseResponse.builder()
                .id(1L)
                .courseCode("CS101")
                .title("Java 21")
                .build();

        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(courseMapper.toResponse(course)).thenReturn(expected);

        var result = courseService.getCourseById(1L);

        assertNotNull(result);
        assertEquals("CS101", result.getCourseCode());
        verify(courseRepository, times(1)).findById(1L);
        verify(courseMapper, times(1)).toResponse(course);
    }

    @Test
    void getCourseById_WhenNotFound_ThrowsException() {
        when(courseRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> courseService.getCourseById(99L));
    }
}
