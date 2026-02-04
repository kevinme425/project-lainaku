# Examination Committee System - Project Brief

## 1. Project Overview
A secure examination management web application where schools log in to access authorized examination materials (papers, timetables, results). The Examination Committee (Admin) manages all schools and files.

## 2. System Architecture
- **Frontend**: Single Page Application (SPA) using HTML5, Tailwind CSS, JavaScript (Vite).
- **Backend**: Node.js (Express.js) REST API.
- **Database**: Relational Database (PostgreSQL/MySQL).
- **Security**: JWT Authentication, Bcrypt Hashing, RBAC (Role-Based Access Control).

## 3. Database Schema

```sql
CREATE TABLE schools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) CHECK (category IN ('exam_paper', 'timetable', 'result_general', 'result_school')),
    file_path TEXT NOT NULL,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    release_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- When it becomes visible
    target_school_id UUID REFERENCES schools(id) -- NULL if public/general
);
```

## 4. API Endpoints (Draft)

### Auth
- `POST /api/auth/login` (Admin & School)
- `POST /api/auth/signup` (School - optional, might be admin-only creation)

### Documents
- `GET /api/documents` (List available documents based on role)
- `POST /api/documents` (Admin: Upload)
- `GET /api/documents/:id/download` (Secure stream)
- `DELETE /api/documents/:id` (Admin only)

### Schools
- `GET /api/schools` (Admin: List all)
- `POST /api/schools` (Admin: Create/Approve)

## 5. How to Run Locally

### Prerequisites
- Node.js installed.
- **No database installation needed** (uses SQLite).

### Step 1: Start the Backend (Server)
1. Open a terminal.
2. Navigate to the server folder:
   ```bash
   cd server
   ```
3. Start the server:
   ```bash
   node index.js
   ```
   *You should see: "Server running on port 5000"*

### Step 2: Start the Frontend (Client)
1. Open a **new** terminal (keep the first one running).
2. Navigate to the client folder:
   ```bash
   cd client
   ```
3. Start the UI:
   ```bash
   npm run dev
   ```
   *You should see: "Local: http://localhost:5173"*

### Step 3: Use the App
1. Open your browser and go to **http://localhost:5173**.
2. **Login Credentials**:
   - **Type**: Admin (Committee)
   - **Email**: `admin@committee.com`
   - **Password**: `admin123`

