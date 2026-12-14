package com.mallikarjun.StudentManagementSystem.service;

import com.mallikarjun.StudentManagementSystem.dto.request.LoginRequest;
import com.mallikarjun.StudentManagementSystem.dto.request.RegisterRequest;
import com.mallikarjun.StudentManagementSystem.dto.response.AuthResponse;
import com.mallikarjun.StudentManagementSystem.entity.Role;
import com.mallikarjun.StudentManagementSystem.entity.Student;
import com.mallikarjun.StudentManagementSystem.entity.StudentStatus;
import com.mallikarjun.StudentManagementSystem.entity.User;
import com.mallikarjun.StudentManagementSystem.exception.DuplicateResourceException;
import com.mallikarjun.StudentManagementSystem.repository.StudentRepository;
import com.mallikarjun.StudentManagementSystem.repository.UserRepository;
import com.mallikarjun.StudentManagementSystem.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new DuplicateResourceException("Username already exists: " + request.getUsername());
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already exists: " + request.getEmail());
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_USER)
                .build();

        userRepository.save(user);

        Student student = Student.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .dateOfBirth(request.getDateOfBirth())
                .user(user)
                .status(StudentStatus.PENDING)
                .build();

        studentRepository.save(student);

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .role(user.getRole().name())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow();
        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .role(user.getRole().name())
                .build();
    }
}
