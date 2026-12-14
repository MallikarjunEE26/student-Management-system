# Student Management System

[![CI Build & Test](https://github.com/MallikarjunEE26/student-Management-system/actions/workflows/ci.yml/badge.svg)](https://github.com/MallikarjunEE26/student-Management-system/actions/workflows/ci.yml)

Full-stack Student & Course Management System built with **Spring Boot 4 (Java 21)**, **PostgreSQL 16**, **Spring Security (JWT + RBAC)**, and a **React + Vite + Tailwind CSS** frontend.

---

## Features

- **Authentication & Authorization:** JWT-based stateless auth with Role-Based Access Control (`ROLE_ADMIN` for full CRUD, `ROLE_USER` for read-only access).
- **Student Management:** Paginated listing, keyword search (name/email), course filtering, and full CRUD.
- **Course Management:** Paginated listing, title search, and full CRUD.
- **Enrollments:** Enroll and unenroll students in courses with live UI updates.
- **API Documentation:** Interactive Swagger / OpenAPI UI.
- **CI/CD:** Automated Maven build and test pipeline on GitHub Actions with a PostgreSQL 16 service container.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 21, Spring Boot 4.2.0, Spring Security, Spring Data JPA, Springdoc OpenAPI, Maven |
| **Database** | PostgreSQL 16 |
| **Frontend** | React, Vite, Tailwind CSS v4, React Router, Axios, Lucide React |
| **DevOps** | Docker, GitHub Actions |

---

## Project Structure

```text
student-Management-system/
├── .github/workflows/ci.yml   # GitHub Actions CI pipeline
├── src/                       # Spring Boot backend
├── frontend/                  # React + Vite + Tailwind frontend
├── pom.xml
└── README.md
```

---

## Getting Started

### Prerequisites
- Java 21+
- Node.js 18+
- PostgreSQL 16 (running locally with database `STUDENT_MANAGEMENT_DB`)

### 1. Run the Backend
```bash
./mvnw spring-boot:run
```
- API Base URL: `http://localhost:8080/api/v1`
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```
- App URL: `http://localhost:5173`

### 3. Run Tests
```bash
./mvnw test
```

---

## Core API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a new user |
| `POST` | `/api/v1/auth/login` | Public | Authenticate & receive JWT |
| `GET` | `/api/v1/students` | `USER`, `ADMIN` | List/search/filter students (paginated) |
| `POST` | `/api/v1/students` | `ADMIN` | Create student |
| `PUT` | `/api/v1/students/{id}` | `ADMIN` | Update student |
| `DELETE` | `/api/v1/students/{id}` | `ADMIN` | Delete student |
| `POST` | `/api/v1/students/{sId}/courses/{cId}` | `ADMIN` | Enroll student in course |
| `DELETE` | `/api/v1/students/{sId}/courses/{cId}` | `ADMIN` | Unenroll student from course |
| `GET` | `/api/v1/courses` | `USER`, `ADMIN` | List/search courses (paginated) |
| `POST` | `/api/v1/courses` | `ADMIN` | Create course |
| `PUT` | `/api/v1/courses/{id}` | `ADMIN` | Update course |
| `DELETE` | `/api/v1/courses/{id}` | `ADMIN` | Delete course |

---

## Screenshots

<<<<<<< HEAD
### Register Page
![Register Page](docs/screenshots/register-page.png)
=======
### Register page
![Register Page](docs/screenshots/Register%20page.png)
>>>>>>> dd4943a (docs: fix screenshot filenames and README image links)

### Sign In Page
![Sign In Page](docs/screenshots/sign-in-page.png)

### Students Page (Admin)
![Students Page](docs/screenshots/students-page.png)

### My Profile Page (Student)
![My Profile Page](docs/screenshots/my-profile-page.png)

### Courses Page
![Courses Page](docs/screenshots/courses-page.png)
