# EventCraft — Multi-Tenant Event Management & Registration Platform

A full-stack SaaS Event Management, No-Code Landing Page Builder, Dynamic Registration Form Builder, and Free Ticketing Platform built with **Java 17 / Spring Boot 3.4**, **MySQL 8**, and **React (Vite + JavaScript)**.

---

## 1. Project Overview

EventCraft enables organizations to sign up, manage their own isolated event workspaces, design branded public event landing pages without writing code, build custom registration forms, manage free ticket categories with overbooking protection, and export participant lists to CSV. A separate Platform Administrator console allows moderating organizations and taking down inappropriate events.

---

## 2. Key Features

### Organization Authentication & Security
- Organization registration with BCrypt password hashing and duplicate email validation
- JWT-based stateless authentication (`Authorization: Bearer <token>`) and server-side token blacklisting on logout
- Organization profile management (name, phone, description, logo upload/URL)
- Strict backend multi-tenant ownership enforcement on every protected endpoint

### Organization Dashboard
- Real-time database metrics: Total Events, Active Published Events, Total Registrations, Upcoming Events, Past Events
- Upcoming events list & recent participant registrations feed
- Responsive sidebar navigation (`Dashboard`, `My Events`, `Create Event`, `Registrations`, `Profile`, `Logout`)

### Event Creation & Management
- Full CRUD for events (`Online`, `Offline`, `Hybrid`) with date/time, venue/meeting link, organizer details, contact info, capacity limits, banner & logo uploads
- Unique human-readable URL slugs (e.g., `/event/techfest-2027`)
- Publish, unpublish, close/reopen registrations, cancel, and delete workflows

### No-Code Event Landing Page Builder
- Multiple templates (`MODERN_SAAS`, `DARK_EXECUTIVE`, `MINIMAL_CLEAN`)
- Customize hero headings, about overview, event highlights, banner & gallery images, primary/secondary/background colors, Google Fonts typography, and button styles
- Modular page sections (`ABOUT`, `SCHEDULE`, `SPEAKERS`, `SPONSORS`, `VENUE`, `FAQS`, `CONTACT`) with add, edit, remove, visibility toggle, and Up/Down reordering persisted in MySQL
- Live split-screen preview + fullscreen preview modal

### Dynamic Registration Form Builder
- Custom fields per event supporting: `SHORT_TEXT`, `LONG_TEXT`, `EMAIL`, `PHONE`, `NUMBER`, `DROPDOWN`, `RADIO`, `CHECKBOX`, `DATE`
- Required/optional toggles, placeholders, comma-separated options, and Up/Down field reordering
- Frontend and backend validation for required fields, email format, phone format, numbers, dates, and allowed options

### Ticket Categories & Capacity Management
- 100% free ticket categories (e.g., `General Pass`, `Student Pass`, `VIP Pass`)
- Per-category total quantity, registration start/end date windows, and active status
- Automatic closure when category capacity is full, event-wide `max_capacity` is reached, or registration deadline passes
- Concurrent overbooking prevention using database transactions (`@Transactional`) and `PESSIMISTIC_WRITE` row locks (`SELECT ... FOR UPDATE`)

### Public Event Page & Participant Registration
- Unauthenticated public directory (`/`) and event landing pages (`/event/:slug`)
- Real-time remaining seat counts and dynamic registration form rendering
- Generates unique registration IDs (`REG-<eventId>-<8-char>`) and renders printable confirmation passes (`/registration/confirmation/:code`)
- Graceful email confirmation via `JavaMailSender` (safe fallback when `MAIL_ENABLED=false` in local dev)

### Participant Management & CSV Export
- Per-event stats breakdown by ticket category
- Search participants by name, email, phone, or registration ID
- Filter by ticket category and registration date range
- Inspect full participant details & custom form answers
- One-click CSV export including dynamic form answer columns

### Platform Administrator Panel
- Dedicated admin login (`/admin/login`) isolated from organization accounts
- View platform-wide statistics, all organizations, and all events
- Activate or deactivate organizations (immediately blocks deactivated org API access)
- Take down or restore events

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (JavaScript), Vite, React Router DOM, Axios, Lucide React, CSS3 |
| **Backend** | Java 17 target, Spring Boot 3.4.5, Spring Security, JJWT 0.12.6, Spring Data JPA, Hibernate, Bean Validation, JavaMailSender |
| **Database** | MySQL 8.0 (MySQL Workbench compatible), H2 (MySQL mode for automated integration tests) |
| **Build & Tools** | Maven 3.9+, npm, Git |

---

## 4. Architecture & Project Structure

```text
EventManagementPlatform/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/eventplatform/
│       │   │   ├── config/        # SecurityConfig, WebConfig, AdminDataInitializer
│       │   │   ├── controller/    # REST API endpoints
│       │   │   ├── dto/           # Request/Response DTOs
│       │   │   ├── entity/        # JPA entities & enums
│       │   │   ├── exception/     # GlobalExceptionHandler & custom exceptions
│       │   │   ├── repository/    # Spring Data JPA repositories
│       │   │   ├── security/      # JwtTokenProvider, Filter, TokenBlacklistService
│       │   │   ├── service/       # Business logic & transaction boundaries
│       │   │   └── validation/    # DynamicFormValidator & regex constants
│       │   └── resources/
│       │       └── application.yml
│       └── test/
│           ├── java/com/eventplatform/EventPlatformEndToEndTest.java
│           └── resources/application-test.yml
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/
│       ├── components/    # Common UI, LandingPageRenderer, DynamicRegistrationForm
│       ├── context/       # AuthContext
│       ├── hooks/         # useAsync
│       ├── layouts/       # PublicLayout, DashboardLayout
│       ├── pages/         # Auth, Org Dashboard, Builders, Public, Admin
│       ├── services/      # Axios client & domain API modules
│       └── utils/         # Formatters & client-side validators
├── .env.example
├── .gitignore
└── README.md
```

---

## 5. Database Design & ER Diagram

Hibernate JPA creates and updates all 9 normalized tables in MySQL (`ddl-auto: update`):

- `organizations` (1) ─── (N) `events`
- `admins` (standalone platform administrators)
- `events` (1) ─── (1) `landing_pages`
- `landing_pages` (1) ─── (N) `page_sections`
- `events` (1) ─── (N) `registration_fields`
- `events` (1) ─── (N) `ticket_categories`
- `events` (1) ─── (N) `registrations`
- `ticket_categories` (1) ─── (N) `registrations`
- `registrations` (1) ─── (N) `registration_answers`
- `registration_fields` (1) ─── (N) `registration_answers` (`nullable` FK with label/type snapshots so historical answers survive field deletion)

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ EVENTS : hosts
    EVENTS ||--|| LANDING_PAGES : has
    LANDING_PAGES ||--o{ PAGE_SECTIONS : contains
    EVENTS ||--o{ REGISTRATION_FIELDS : defines
    EVENTS ||--o{ TICKET_CATEGORIES : offers
    EVENTS ||--o{ REGISTRATIONS : receives
    TICKET_CATEGORIES ||--o{ REGISTRATIONS : classifies
    REGISTRATIONS ||--o{ REGISTRATION_ANSWERS : stores
    REGISTRATION_FIELDS |o--o{ REGISTRATION_ANSWERS : answers

    ORGANIZATIONS {
        bigint id PK
        varchar name
        varchar email UK
        varchar phone
        varchar password_hash
        varchar logo_url
        text description
        boolean active
        datetime created_at
        datetime updated_at
    }

    ADMINS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash
        boolean active
    }

    EVENTS {
        bigint id PK
        bigint organization_id FK
        varchar title
        varchar slug UK
        text description
        varchar category
        date event_date
        time start_time
        time end_time
        enum event_type
        varchar venue
        int max_capacity
        enum status
        boolean registration_closed
    }

    LANDING_PAGES {
        bigint id PK
        bigint event_id FK
        varchar template_name
        varchar hero_heading
        varchar primary_color
        varchar secondary_color
        varchar font_family
    }

    PAGE_SECTIONS {
        bigint id PK
        bigint landing_page_id FK
        enum section_type
        varchar title
        longtext content_json
        int display_order
        boolean visible
    }

    REGISTRATION_FIELDS {
        bigint id PK
        bigint event_id FK
        varchar field_key
        varchar label
        enum field_type
        boolean required
        text options_json
        int display_order
    }

    TICKET_CATEGORIES {
        bigint id PK
        bigint event_id FK
        varchar name
        int total_quantity
        int booked_quantity
        datetime registration_start_date
        datetime registration_end_date
        boolean active
        bigint version
    }

    REGISTRATIONS {
        bigint id PK
        varchar registration_code UK
        bigint event_id FK
        bigint ticket_category_id FK
        varchar participant_name
        varchar participant_email
        varchar participant_phone
        enum status
        datetime registered_at
    }

    REGISTRATION_ANSWERS {
        bigint id PK
        bigint registration_id FK
        bigint registration_field_id FK
        varchar field_label_snapshot
        varchar field_type_snapshot
        text answer_value
    }
```

---

## 6. Setup Instructions

### Prerequisites
- Java 17+ (verified with JDK 25 compiling with `--release 17`)
- Maven 3.9+
- Node.js 18+ and npm
- MySQL Server 8.0+ (and MySQL Workbench)

### MySQL Setup
1. Start the MySQL Server service (`MySQL80`).
2. Create the database (or allow Hibernate to auto-create it via `createDatabaseIfNotExist=true`):
   ```sql
   CREATE DATABASE IF NOT EXISTS event_platform_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

### Environment Variables
Copy `.env.example` to `.env` (never commit `.env` to Git):
- Set `DB_USERNAME` and `DB_PASSWORD` to your local MySQL credentials.
- Set a strong `JWT_SECRET` (at least 32 characters).
- Optionally set `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` to auto-seed an initial platform administrator on startup.
- Set `MAIL_ENABLED=true` and SMTP credentials if you want live confirmation emails sent via `JavaMailSender`.

### Backend Setup & Run
```powershell
cd backend
# Set environment variables in your shell (or IDE run configuration), e.g.:
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="replace-with-a-secure-32-plus-char-secret"
$env:ADMIN_SEED_EMAIL="admin@eventplatform.local"
$env:ADMIN_SEED_PASSWORD="ChangeMeAdmin123!"

mvn spring-boot:run
```
Backend runs on `http://localhost:8080`.

### Frontend Setup & Run
```powershell
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

### Running Automated Tests
```powershell
cd backend
mvn test
```

---

## 7. API Documentation Summary

### Authentication & Profile
- `POST /api/auth/signup` — Register organization (returns JWT + profile)
- `POST /api/auth/login` — Organization login
- `POST /api/auth/logout` — Blacklist current JWT
- `GET /api/auth/me` — Current organization profile
- `PUT /api/auth/profile` — Update organization profile
- `POST /api/uploads/image` — Upload image file (PNG/JPG/WEBP/GIF, max 5MB)

### Dashboard & Events (Organization Protected)
- `GET /api/dashboard/summary` — Organization stats, upcoming events, recent registrations
- `POST /api/events` — Create event
- `GET /api/events` — List organization's events
- `GET /api/events/{eventId}` — Get owned event
- `PUT /api/events/{eventId}` — Update owned event
- `DELETE /api/events/{eventId}` — Delete owned event
- `POST /api/events/{eventId}/publish` | `/unpublish` | `/cancel` | `/close-registrations` | `/open-registrations`
- `GET /api/events/{eventId}/stats` — Event capacity & category breakdown

### Landing Page Builder (Organization Protected)
- `GET /api/events/{eventId}/landing-page`
- `PUT /api/events/{eventId}/landing-page`
- `GET /api/events/{eventId}/landing-page/preview`
- `POST /api/events/{eventId}/landing-page/sections`
- `PUT /api/events/{eventId}/landing-page/sections/{sectionId}`
- `DELETE /api/events/{eventId}/landing-page/sections/{sectionId}`
- `PUT /api/events/{eventId}/landing-page/sections/reorder`

### Dynamic Form Builder & Tickets (Organization Protected)
- `GET|POST /api/events/{eventId}/form-fields`
- `PUT|DELETE /api/events/{eventId}/form-fields/{fieldId}`
- `PUT /api/events/{eventId}/form-fields/reorder`
- `GET|POST /api/events/{eventId}/tickets`
- `PUT|DELETE /api/events/{eventId}/tickets/{categoryId}`

### Participants & CSV Export (Organization Protected)
- `GET /api/events/{eventId}/participants?search=&ticketCategoryId=&fromDate=&toDate=`
- `GET /api/events/{eventId}/participants/export`

### Public Endpoints (No Auth Required)
- `GET /api/public/events` — List published events
- `GET /api/public/events/{slug}` — Public event landing page, form, & tickets
- `POST /api/public/events/{slug}/register` — Submit free participant registration
- `GET /api/public/registrations/{registrationCode}` — Lookup registration confirmation

### Platform Admin Endpoints (`ROLE_ADMIN` Required)
- `POST /api/admin/auth/login`
- `GET /api/admin/dashboard`
- `GET /api/admin/organizations`
- `PATCH /api/admin/organizations/{orgId}/activate` | `/deactivate`
- `GET /api/admin/events`
- `PATCH /api/admin/events/{eventId}/take-down` | `/restore`

---

## 8. Test Credentials & Verification

### Organization Account
- Register a new organization using the `/signup` page.
- Login using the registered organization email and password.

### Platform Admin Account
- Admin credentials are configured using `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` environment variables.
- Refer to `.env.example` for configuration instructions. Do not use production credentials in development.

## 9. Project Status Notes

- **Completed Features**: All Priority 1–5 modules (Org Auth, Dashboard, Event CRUD, Landing Page Builder with live preview & section reordering, Dynamic Registration Form Builder with 9 field types, Free Ticket Categories with pessimistic-locking overbooking prevention, Public Event Pages by slug, Participant Registration & Confirmation, Search/Filter/CSV Export, Graceful Email Notifications, and Platform Admin Panel).
- **Skipped Features**: None of the core requirements were skipped.
- **Known Issues & Assumptions**:
  - Local file uploads are stored in `UPLOAD_DIR` (`./uploads`); in multi-instance cloud deployments, replace `FileUploadService` with S3/cloud object storage.
  - Token blacklisting uses an in-memory `ConcurrentHashMap`; for horizontally scaled backends, back `TokenBlacklistService` with Redis.
  - Automated backend integration tests (`mvn test`) use H2 in `MODE=MySQL` so tests run cleanly in CI without requiring local MySQL root credentials; run `mvn spring-boot:run` with your `.env` MySQL credentials to verify against local MySQL 8.0.
