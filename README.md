# Student Management System API

RESTful backend for managing students, courses, and enrollments with JWT authentication, role-based access control (RBAC), OpenAPI documentation, and Docker support.

## Tech Stack
- Java 21 & Spring Boot 3
- Spring Security (JWT + RBAC: ROLE_ADMIN, ROLE_USER)
- Spring Data JPA & PostgreSQL 16
- Springdoc OpenAPI (Swagger UI)
- Docker & Docker Compose
- Maven

## Quick Start (Docker)

```bash
git clone [https://github.com/MallikarjunEE26/student-Management-system.git](https://github.com/MallikarjunEE26/student-Management-system.git)
cd student-Management-system
docker compose up --build
```

- Base URL: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`

## Local Setup (Without Docker)
1. Create a PostgreSQL database named `sms_db`.
2. Set `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, and `JWT_SECRET` in `src/main/resources/application.properties` or environment variables.
3. Run the application:

```bash
./mvnw spring-boot:run
```

## API Endpoints

### Auth (Public)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Authenticate and receive JWT |

### Courses (GET: USER/ADMIN, Write: ADMIN only)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/v1/courses` | Create course |
| GET | `/api/v1/courses` | List all courses |
| GET | `/api/v1/courses/{id}` | Get course by ID |
| PUT | `/api/v1/courses/{id}` | Update course |
| DELETE | `/api/v1/courses/{id}` | Delete course |

### Students (GET: USER/ADMIN, Write: ADMIN only)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/api/v1/students` | Create student |
| GET | `/api/v1/students` | List all students |
| GET | `/api/v1/students/{id}` | Get student by ID |
| PUT | `/api/v1/students/{id}` | Update student |
| DELETE | `/api/v1/students/{id}` | Delete student |
| POST | `/api/v1/students/{studentId}/courses/{courseId}` | Enroll student in course |
| DELETE | `/api/v1/students/{studentId}/courses/{courseId}` | Unenroll student from course |
