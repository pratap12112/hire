# VeriFiHireAI - Complete Workflow Documentation

## Project Overview

**VeriFiHireAI** is a comprehensive online recruitment assessment platform designed to ensure integrity in remote hiring processes. The platform focuses on eliminating proxy interviews and monitoring candidate activity to help organizations recruit authentic talent with confidence.

### Mission Statement
At VeriFiHireAI, we believe true talent deserves a fair chance. In a world of remote work, ensuring candidate authenticity is the biggest challenge for growing organizations. Our mission is to bridge this gap, providing a secure, reliable platform that empowers companies to identify and recruit the best minds, fostering growth and innovation built on a foundation of trust.

---

## Technology Stack

### Frontend
- **React 19.2.0** - Modern UI library
- **React Router DOM 7.10.0** - Client-side routing
- **Axios 1.13.2** - HTTP client for API communication
- **AOS (Animate On Scroll)** - Scroll animations
- **Particle.js** - Interactive particle effects
- **CSS3** - Styling and responsive design

### Backend
- **Django 4.2.7** - Python web framework
- **Django REST Framework 3.14.0** - API development
- **Django Channels** - WebSocket support for live interviews
- **PostgreSQL 16** - Relational database
- **Redis 7** - Pub/Sub and channel layer for WebSockets
- **django-cors-headers 4.3.1** - CORS management
- **python-decouple 3.8** - Environment variable management

### Live Interview & Real-Time Communication
- **WebRTC** - Peer-to-peer video/audio communication
- **WebSockets (WSS)** - Real-time signaling and event broadcasting
- **Django Channels** - WebSocket backend using Redis as channel layer
- **coturn (STUN/TURN Server)** - NAT traversal for WebRTC connections

### Infrastructure & DevOps
- **Docker & Docker Compose** - Containerization and orchestration
- **Nginx** - Reverse proxy and API gateway
- **Gunicorn** - WSGI HTTP server for Django
- **Daphne** - ASGI server for Django Channels

---

## System Architecture

### High-Level Architecture Overview

VeriFiHireAI is built as a **microservices-based, containerized architecture** using Docker Compose for orchestration. All services are defined in a single central `docker-compose.yml` file, ensuring easy deployment, scaling, and maintenance.

### Service Components

#### 1. Frontend Service (React)
- **Purpose**: Candidate and HR dashboards, interview UI
- **Technology**: React 19.2.0 with React Router
- **Features**:
  - Responsive web application
  - Live interview interface (video, chat, code editor)
  - Real-time WebRTC video/audio communication
  - Assessment taking interface
  - Dashboard for managing assessments and interviews

#### 2. Backend API Service (Django REST)
- **Purpose**: Core business logic and RESTful APIs
- **Technology**: Django 4.2.7 with Django REST Framework
- **Responsibilities**:
  - User authentication and authorization
  - Job posting and management
  - Assessment creation and management
  - Interview scheduling
  - Report generation and analytics
  - Data persistence in PostgreSQL

#### 3. Live Interview & Signaling Service (Django Channels)
- **Purpose**: Real-time WebRTC signaling and WebSocket communication
- **Technology**: Django Channels with Redis channel layer
- **Responsibilities**:
  - WebSocket endpoint management (`wss://live.verifihireai.com`)
  - WebRTC signaling (offer/answer/ICE candidate exchange)
  - Interview room management and presence tracking
  - Real-time event broadcasting (mute/unmute, screen share, join/leave)
  - Proctoring event collection and forwarding

#### 4. Proctoring Service (Optional Async Processor)
- **Purpose**: Background processing of proctoring events and AI analysis
- **Technology**: Python-based service
- **Responsibilities**:
  - Consumes events from Redis streams/queues
  - AI/ML analysis of candidate behavior
  - Rule engine processing for fraud detection
  - Trust score calculation
  - Writes processed results back to PostgreSQL
  - Sends notifications and alerts

#### 5. Redis Service
- **Purpose**: Message broker and pub/sub system
- **Technology**: Redis 7
- **Use Cases**:
  - Django Channels channel layer backend
  - Pub/Sub for interview room events
  - Buffer for proctoring events
  - Session management
  - Real-time event streaming

#### 6. PostgreSQL Database
- **Purpose**: Primary data store
- **Technology**: PostgreSQL 16
- **Stores**:
  - User profiles and authentication data
  - Job postings and descriptions
  - Assessments and questions
  - Interview sessions and records
  - Candidate responses and scores
  - Proctoring flags and trust scores
  - Reports and analytics

#### 7. STUN/TURN Server (coturn)
- **Purpose**: WebRTC NAT traversal
- **Technology**: coturn server
- **Functionality**:
  - STUN server for network discovery
  - TURN server for relay when P2P fails
  - Handles firewall and NAT traversal issues
  - Ensures reliable WebRTC connections

#### 8. Nginx Reverse Proxy
- **Purpose**: API gateway and load balancer
- **Technology**: Nginx
- **Routing Configuration**:
  - `https://app.verifihireai.com` → Frontend (React)
  - `https://api.verifihireai.com` → Backend API (Django REST)
  - `wss://live.verifihireai.com` → Live Interview Service (Django Channels)
- **Features**:
  - SSL/TLS termination
  - Load balancing
  - Request routing
  - Static file serving

### Architecture Diagram Flow

```
┌─────────────┐
│   Client    │
│  (Browser)  │
└──────┬──────┘
       │
       │ HTTPS/WSS
       │
┌──────▼─────────────────────────────────────┐
│           Nginx Gateway                     │
│  (app/api/live.verifihireai.com)           │
└──┬──────────────┬──────────────┬───────────┘
   │              │              │
   │              │              │
┌──▼──┐    ┌──────▼─────┐   ┌───▼──────────┐
│     │    │            │   │              │
│React│    │  Django    │   │  Django      │
│     │    │  REST API  │   │  Channels    │
│App  │    │            │   │  (Signaling) │
└─────┘    └──────┬─────┘   └───┬──────────┘
                  │              │
                  │              │
         ┌────────▼──────────────▼────────┐
         │         Redis                   │
         │    (Pub/Sub & Channel Layer)    │
         └────────┬────────────────────────┘
                  │
         ┌────────▼────────┐
         │   PostgreSQL    │
         │   (Database)    │
         └─────────────────┘
                  │
         ┌────────▼────────┐
         │  Proctoring     │
         │  Service        │
         │  (Background)   │
         └─────────────────┘
```

### Network Architecture

All services communicate through a **Docker bridge network** (`verifi_network`), allowing:
- Service-to-service communication using service names
- Isolated network environment
- Secure internal communication
- Easy scaling and container replacement

### Data Flow Architecture

#### Assessment Flow
1. HR creates assessment via Frontend
2. Frontend → Backend API (REST)
3. Backend API → PostgreSQL (save)
4. Candidate receives invitation
5. Candidate takes assessment via Frontend
6. Frontend → Backend API (submit responses)
7. Proctoring events → Redis → Proctoring Service
8. Results → PostgreSQL → Backend API → Frontend

#### Live Interview Flow
1. HR schedules interview → Backend API creates session
2. Both parties join Frontend interview page
3. Frontend → Live Interview Service (WebSocket connection)
4. WebRTC signaling via WebSocket (offer/answer/ICE)
5. Media stream established (P2P or via TURN)
6. Proctoring events → Redis → Proctoring Service
7. Session data → PostgreSQL
8. Analytics → Backend API → Frontend

---

## Repository Structure (Monorepo)

VeriFiHireAI follows a **monorepo structure** with all services and infrastructure defined in a single repository:

```
VeriFiHireAI/
├── docker-compose.yml          # Global orchestration (main Docker configuration)
├── .env                        # Global environment variables
├── .gitignore                  # Git ignore rules
├── README.md                   # Project overview
├── newreadme.md               # Complete workflow documentation
│
├── frontend/                   # React web application
│   ├── Dockerfile             # Frontend container build
│   ├── package.json           # Node.js dependencies
│   ├── public/                # Static assets
│   └── src/                   # React source code
│       ├── components/        # Reusable React components
│       ├── pages/             # Page components
│       ├── App.js             # Main application component
│       └── index.js           # Entry point
│
├── backend-api/                # Django REST API
│   ├── Dockerfile             # Backend API container build
│   ├── manage.py              # Django management script
│   ├── requirements.txt       # Python dependencies
│   └── verifihire_backend/    # Django project
│       ├── settings.py        # Django settings
│       ├── urls.py            # URL routing
│       ├── wsgi.py            # WSGI configuration
│       └── api/               # API application
│           ├── models.py      # Database models
│           ├── views.py       # API views
│           └── urls.py        # API URLs
│
├── live-interview/             # WebRTC + WebSockets signaling service
│   ├── Dockerfile             # Live interview container build
│   ├── requirements.txt       # Python dependencies
│   ├── manage.py              # Django management script
│   └── live_interview_app/    # Django Channels application
│       ├── routing.py         # WebSocket routing
│       ├── consumers.py       # WebSocket consumers
│       └── asgi.py            # ASGI configuration
│
├── proctoring-service/         # Background proctoring processor
│   ├── Dockerfile             # Proctoring service container build
│   ├── requirements.txt       # Python dependencies
│   └── src/                   # Proctoring service source
│       ├── processors/        # Event processors
│       ├── ai_models/         # AI/ML models
│       └── rule_engine/       # Proctoring rules
│
├── nginx/                      # Nginx reverse proxy
│   ├── Dockerfile             # Nginx container build
│   └── nginx.conf             # Nginx configuration
│
└── infra/                      # Infrastructure components
    ├── turn/                   # STUN/TURN server
    │   ├── Dockerfile         # coturn container build
    │   └── turnserver.conf    # TURN server configuration
    └── db/                     # Database initialization
        └── init.sql           # Optional DB initialization scripts
```

### Docker Compose Structure

All services are orchestrated through a **single `docker-compose.yml`** file located at the project root. This central configuration:

- Defines all services (frontend, backend-api, live-interview, proctoring, redis, postgres, nginx, turn)
- Manages networking between services
- Handles volumes and persistent data
- Sets up dependencies and startup order
- Configures environment variables from `.env` file

### Service Communication

Services communicate using Docker service names:
- `backend-api` - Accessible at `http://backend-api:8000` within Docker network
- `live_interview` - Accessible at `http://live_interview:8001` within Docker network
- `redis` - Accessible at `redis://redis:6379`
- `postgres` - Accessible at `postgresql://postgres:5432`

---

## Live Interview - Technical Architecture

### WebRTC + WebSockets + Redis Integration

#### Components Involved

**Frontend (React)**
- Uses WebRTC APIs (`RTCPeerConnection`, `getUserMedia`, `MediaStream`)
- Connects to WebSocket endpoint: `wss://live.verifihireai.com/ws/interview/{room_id}/`
- Handles video/audio capture and display
- Manages WebRTC peer connection lifecycle

**Signaling Service (Django Channels)**
- Built with Django Channels using Redis as channel layer
- WebSocket consumer handling interview rooms
- Responsibilities:
  - Notify participants when joining/leaving rooms
  - Exchange WebRTC signaling messages (offer, answer, ICE candidates)
  - Broadcast room events (mute/unmute, screen share, chat messages)
  - Route proctoring events to Redis for processing

**Redis Channel Layer**
- Acts as backend for Django Channels
- Pub/Sub system for room events
- Stream/queue buffer for proctoring events
- Ensures scalable WebSocket connections

**STUN/TURN Server**
- WebRTC configuration uses:
  - STUN servers for network discovery
  - TURN servers for relay when P2P fails
- Hosted as Docker container or external service
- Handles NAT traversal and firewall issues

#### Live Interview Lifecycle

1. **Interview Scheduling**
   - HR schedules interview via Dashboard
   - Backend API creates `InterviewSession` record with unique `room_id`
   - Database stores session metadata

2. **Participant Joining**
   - HR and candidate receive interview link: `https://app.verifihireai.com/interview/{room_id}`
   - Both parties open the link in browser
   - Frontend React application loads interview interface

3. **WebSocket Connection**
   - Frontend connects to: `wss://live.verifihireai.com/ws/interview/{room_id}/`
   - Django Channels consumer joins participants to Redis-backed room group
   - Connection established and acknowledged

4. **Media Capture**
   - Frontend requests camera/mic permissions via `getUserMedia()`
   - Media streams captured and prepared for WebRTC
   - Local preview displayed to user

5. **WebRTC Signaling**
   - One participant creates WebRTC offer
   - Offer sent via WebSocket to signaling service
   - Signaling service broadcasts to other participant(s)
   - Answer generated and exchanged
   - ICE candidates exchanged through WebSocket

6. **Media Stream Establishment**
   - WebRTC peer connection established (P2P or via TURN)
   - Video/audio streams flow between participants
   - Media takes optimal path (direct or relayed)

7. **Proctoring Event Collection**
   - Frontend periodically sends telemetry:
     - Tab switch events
     - Browser visibility changes
     - Clipboard events
     - Keyboard/mouse activity
   - Events sent to signaling service via WebSocket
   - Signaling service publishes to Redis streams
   - Optional: Face detection snapshots and audio analysis

8. **Background Processing**
   - Proctoring service consumes events from Redis
   - AI/ML analysis performed
   - Rule engine evaluates behavior
   - Trust score calculated
   - Results written to PostgreSQL

9. **Session Management**
   - All events logged to database
   - Session recording stored (if enabled)
   - Analytics aggregated
   - Report generated for HR review

### Proctoring Event Flow

```
Frontend (Browser)
    │
    │ WebSocket Event
    │ (tab switch, visibility, etc.)
    ▼
Signaling Service (Django Channels)
    │
    │ Publish to Redis Stream
    ▼
Redis Pub/Sub / Streams
    │
    │ Consume Events
    ▼
Proctoring Service
    │
    │ AI Analysis + Rule Engine
    ▼
PostgreSQL
    │
    │ Query Results
    ▼
Backend API
    │
    │ REST Response
    ▼
Frontend Dashboard (HR View)
```

---

## Docker Architecture

### Centralized Docker Compose Configuration

All infrastructure is defined in a **single `docker-compose.yml`** at the project root, providing:

- **Unified orchestration** - All services start/stop together
- **Centralized networking** - Single Docker network for all services
- **Shared environment variables** - Single `.env` file for configuration
- **Volume management** - Persistent data handling
- **Service dependencies** - Automatic startup ordering
- **Easy deployment** - Single command to start entire stack

### Service Definitions

**Nginx Service**
- Exposes ports 80 (HTTP) and 443 (HTTPS)
- Routes traffic to appropriate backend services
- Terminates SSL/TLS
- Serves static files
- Depends on: frontend, backend-api, live_interview

**Frontend Service**
- React application containerized
- Serves static assets
- Connects to backend APIs
- Uses environment variables for API endpoints

**Backend API Service**
- Django REST API with Gunicorn
- Runs database migrations on startup
- Connects to PostgreSQL
- Exposes port 8000 internally

**Live Interview Service**
- Django Channels with Daphne ASGI server
- Handles WebSocket connections
- Connects to Redis for channel layer
- Exposes port 8001 internally

**Proctoring Service**
- Background processing service
- Consumes from Redis streams
- Writes results to PostgreSQL
- Optional service (can be enabled/disabled)

**Redis Service**
- Message broker and pub/sub
- Channel layer backend
- Exposes port 6379 internally
- Persistent volumes for data

**PostgreSQL Service**
- Primary database
- Persistent volume for data
- Initialization scripts support
- Exposes port 5432 internally

**TURN Service**
- coturn STUN/TURN server
- Handles WebRTC NAT traversal
- Exposes ports 3478 (UDP/TCP)
- Optional service (can use external TURN)

### Network Architecture

All services are connected through a **Docker bridge network** (`verifi_network`):

- **Service discovery** - Services communicate using service names
- **Isolation** - Internal network not exposed to host
- **Security** - Only Nginx exposed to external traffic
- **Scalability** - Easy to add more instances of services

### Volume Management

**Persistent Volumes:**
- `postgres_data` - PostgreSQL database files
- Redis data (optional persistence)
- Static files and media (if served from containers)

**Bind Mounts:**
- Nginx configuration
- SSL certificates
- Development code (for hot-reload in development)

### Environment Configuration

All services read configuration from a **central `.env` file**:

- Database credentials (PostgreSQL)
- Redis connection URL
- Django settings (SECRET_KEY, DEBUG, ALLOWED_HOSTS)
- TURN server credentials
- API endpoints for frontend
- Service-specific settings

This ensures:
- **No hardcoding** of configuration
- **Easy environment switching** (dev/staging/prod)
- **Security** - Secrets managed externally
- **Consistency** - Same configuration source for all services

---

## Service Boundaries & Responsibilities

### Clear Separation of Concerns

Each service has well-defined responsibilities to ensure maintainability and scalability:

**Backend API (Django REST)**
- ✅ All REST API endpoints
- ✅ Business logic and data validation
- ✅ Database operations (CRUD)
- ✅ Authentication and authorization
- ✅ Report generation
- ❌ No WebSocket/WebRTC logic (except notifications)

**Live Interview Service (Django Channels)**
- ✅ All WebSocket connections
- ✅ WebRTC signaling coordination
- ✅ Room management and presence tracking
- ✅ Real-time event broadcasting
- ✅ Event collection and forwarding to Redis
- ❌ No business logic (delegates to Backend API)

**Proctoring Service**
- ✅ Background task processing
- ✅ AI/ML model inference
- ✅ Rule engine execution
- ✅ Trust score calculation
- ✅ Event aggregation
- ❌ No direct API endpoints (writes to database)

**Frontend (React)**
- ✅ User interface rendering
- ✅ User interaction handling
- ✅ WebRTC peer connection management
- ✅ WebSocket client connection
- ✅ REST API client calls
- ❌ No business logic (delegates to APIs)

### Inter-Service Communication

**Synchronous Communication (REST)**
- Frontend ↔ Backend API (HTTPS)
- Service-to-service API calls (HTTP within Docker network)

**Asynchronous Communication (WebSockets)**
- Frontend ↔ Live Interview Service (WSS)
- Real-time bidirectional messaging

**Event-Driven Communication (Redis)**
- Live Interview Service → Redis → Proctoring Service
- Pub/Sub for room events
- Streams/Queues for proctoring processing

**Database Access**
- Backend API → PostgreSQL (primary access)
- Proctoring Service → PostgreSQL (write results)
- Live Interview Service → PostgreSQL (read session data)

---

## Project Structure

```
VeriFiHireAI/
├── frontend/                 # React frontend application
│   ├── public/              # Static assets
│   │   ├── index.html       # HTML template
│   │   └── ...
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── Header.js    # Navigation header
│   │   │   └── Footer.js    # Footer component
│   │   ├── pages/           # Page components
│   │   │   ├── Home.js      # Landing page
│   │   │   ├── Login.js     # Login page
│   │   │   └── Signup.js    # Registration page
│   │   ├── App.js           # Main application component
│   │   ├── App.css          # Global styles
│   │   └── index.js         # Application entry point
│   └── package.json         # Frontend dependencies
│
└── backend/                  # Django backend application
    ├── api/                  # API application
    │   ├── models.py        # Database models (UserProfile)
    │   ├── views.py         # API endpoints logic
    │   ├── urls.py          # API URL routing
    │   └── migrations/      # Database migrations
    ├── facedinterview_backend/  # Django project settings
    │   ├── settings.py      # Project configuration
    │   ├── urls.py          # Root URL configuration
    │   └── wsgi.py          # WSGI configuration
    ├── manage.py            # Django management script
    ├── requirements.txt     # Python dependencies
    └── db.sqlite3          # SQLite database (development)
```

---

## Complete Workflow

### 1. Application Startup Flow

#### Frontend Initialization
1. **React App Bootstrap** (`frontend/src/index.js`)
   - React application mounts
   - Routes are configured using React Router

2. **App Component** (`frontend/src/App.js`)
   - Cookie consent banner initialization
   - Checks localStorage for cookie consent
   - Displays cookie banner after 2 seconds if no consent found
   - Sets up routing:
     - `/` → Home page
     - `/login` → Login page
     - `/signup` → Signup page

3. **Home Page Load** (`frontend/src/pages/Home.js`)
   - Initializes AOS (Animate On Scroll) library
   - Initializes Particle.js for hero section animations
   - Renders landing page with:
     - Hero section with particles background
     - Features section
     - How It Works section
     - About section

#### Backend Initialization
1. **Django Server Startup**
   - Loads settings from `backend/facedinterview_backend/settings.py`
   - Configures PostgreSQL database connection
   - Sets up CORS to allow requests from `http://localhost:3000`
   - Initializes REST Framework with JSON renderer
   - Loads API routes from `backend/api/urls.py`

2. **API Root** (`backend/api/views.py - api_root`)
   - Accessible at `http://127.0.0.1:8000/`
   - Returns API documentation and available endpoints

---

### 2. User Registration Workflow

#### Frontend Flow (Signup Page)

1. **User Navigation** (`frontend/src/pages/Signup.js`)
   - User clicks "Sign up" or navigates to `/signup`
   - Signup page loads with form fields:
     - First Name (required)
     - Last Name (optional)
     - Business Email (required)
     - Role (required - dropdown: recruiter, hr_manager, hiring_manager, admin, other)
     - Organization Name (required)
     - Password (required, min 6 characters)
     - Confirm Password (required)

2. **Form Validation**
   - Client-side validation:
     - Checks if passwords match
     - Validates required fields
     - Shows error messages for validation failures

3. **API Request**
   - On form submission, sends POST request to `http://127.0.0.1:8000/api/register/`
   - Request payload:
     ```json
     {
       "first_name": "John",
       "last_name": "Doe",
       "email": "john@company.com",
       "role": "recruiter",
       "organization_name": "ABC Company",
       "password": "password123"
     }
     ```

#### Backend Flow (Registration Endpoint)

1. **Request Reception** (`backend/api/views.py - register_view`)
   - Endpoint: `POST /api/register/`
   - Decorators: `@csrf_exempt`, `@api_view(['POST'])`, `@permission_classes([AllowAny])`

2. **Data Validation**
   - Validates all required fields (first_name, email, role, organization_name, password)
   - Checks password length (minimum 6 characters)
   - Validates role against UserProfile.ROLE_CHOICES
   - Checks if email already exists in UserProfile model

3. **Database Operations**
   - Creates new UserProfile record with:
     - first_name, last_name, email
     - password (stored as plain text - note: should be hashed in production)
     - role, organization_name
     - registration_timestamp (auto-generated)
   - Optionally creates Django User model for authentication
   - Links UserProfile to User model (OneToOne relationship)

4. **Response**
   - Success (201 Created):
     ```json
     {
       "message": "Account created successfully!",
       "user": {
         "id": 1,
         "first_name": "John",
         "last_name": "Doe",
         "email": "john@company.com",
         "role": "recruiter",
         "organization_name": "ABC Company",
         "registration_timestamp": "2025-01-XX..."
       }
     }
     ```
   - Error (400 Bad Request):
     ```json
     {
       "error": "Error message",
       "field_name": ["Field-specific error"]
     }
     ```

5. **Frontend Response Handling**
   - On success: Shows success message, clears form, redirects to `/login` after 2 seconds
   - On error: Displays error message in the form

---

### 3. User Login Workflow

#### Frontend Flow (Login Page)

1. **User Navigation** (`frontend/src/pages/Login.js`)
   - User clicks "Login" or navigates to `/login`
   - Login page loads with form fields:
     - Email (required)
     - Password (required)

2. **Form Submission**
   - Sends POST request to `http://127.0.0.1:8000/api/login/`
   - Request payload:
     ```json
     {
       "email": "john@company.com",
       "password": "password123"
     }
     ```

#### Backend Flow (Login Endpoint)

1. **Request Reception** (`backend/api/views.py - login_view`)
   - Endpoint: `POST /api/login/`
   - Decorators: `@csrf_exempt`, `@api_view(['POST'])`, `@permission_classes([AllowAny])`

2. **Authentication**
   - Validates email and password fields
   - Searches for UserProfile by email
   - Compares provided password with stored password
   - Note: Currently uses plain text password comparison (should implement hashing in production)

3. **Response**
   - Success (200 OK):
     ```json
     {
       "message": "Login successful!",
       "token": "dummy-token-for-now",
       "user": {
         "id": 1,
         "first_name": "John",
         "last_name": "Doe",
         "email": "john@company.com",
         "role": "recruiter",
         "organization_name": "ABC Company",
         "registration_timestamp": "2025-01-XX..."
       }
     }
     ```
   - Error (401 Unauthorized):
     ```json
     {
       "error": "Invalid email or password."
     }
     ```

4. **Frontend Response Handling**
   - Stores token in localStorage (if provided)
   - Shows success alert
   - Redirects to home page (`/`)

---

### 4. Data Models

#### UserProfile Model (`backend/api/models.py`)

```python
Fields:
- first_name: CharField(max_length=50) - Required
- last_name: CharField(max_length=50) - Optional
- email: EmailField(unique=True) - Required, unique
- password: CharField(max_length=50) - Required
- role: CharField(max_length=100) - Required
  Choices: recruiter, hr_manager, hiring_manager, admin, other
- organization_name: CharField(max_length=50) - Required
- registration_timestamp: DateTimeField(auto_now_add=True)
- updated_at: DateTimeField(auto_now=True)
- user: OneToOneField(User) - Optional, links to Django User model
```

---

## 5. Dashboard & Core Feature Workflow

After successful login, users are redirected to the **VeriFiHireAI Dashboard**.

From here, authorized roles (recruiter, HR manager, hiring manager, admin) can access the following core modules:

* **AI-Powered Assessment** - Automated assessment generation from job descriptions and resumes
* **Custom Assessment** - Manually designed assessments with AI assistance
* **AI-Powered Interview** - AI-conducted interviews (one-way or interactive)
* **Standard Interview** - Traditional interview scheduling and management
* **Coding Assessment** - Programming challenges with code evaluation
* **Support** - Technical support and query resolution

Each card on the dashboard represents a complete, end-to-end workflow designed to simplify and secure the hiring process.

---

### 5.1 AI-Powered Assessment Workflow

*(Resume + Job Description → Automatic Assessment)*

#### Step 1: Input Collection

1. HR navigates to **AI-Powered Assessment** from the dashboard.

2. HR uploads or pastes:
   * **Job Description (JD)**
   * **Sample Resume(s)** or candidate resume templates

3. HR optionally configures:
   * Role level (Intern / Junior / Mid / Senior)
   * Required skills (technical + behavioral)
   * Duration of assessment
   * Number of questions per section

#### Step 2: AI Analysis & Blueprint Generation

1. The system sends JD + resume data to integrated AI models (e.g., ChatGPT, Gemini, etc.).

2. AI extracts:
   * Key skills and tech stack
   * Responsibilities and expected outcomes
   * Seniority level and difficulty expectations

3. AI generates a **Structured Assessment Blueprint**:
   * Sections (MCQs, scenario-based, coding, subjective, case-study)
   * Topic-wise weightage (e.g., 40% backend, 30% system design, 20% soft skills, 10% aptitude)
   * Difficulty distribution (easy/medium/hard)

#### Step 3: Question Bank Generation

1. Based on the blueprint, AI generates a **dynamic question set**:
   * Technical MCQs
   * Scenario-based questions
   * Short-answer or descriptive questions
   * Role-specific behavioral questions

2. System tags each question with:
   * Skill area
   * Difficulty level
   * Max score
   * Recommended time

#### Step 4: HR Review & Customization

1. HR sees a **preview of the full assessment**:
   * Sections
   * Questions
   * Marks & time distribution

2. HR can:
   * Edit questions
   * Remove / add questions
   * Lock certain questions as mandatory

3. Once satisfied, HR clicks **"Publish Assessment"**.

#### Step 5: Candidate Invitation

1. HR selects the published AI-generated assessment.

2. Adds candidate emails or uploads a CSV file.

3. System generates **unique, secure links** for each candidate.

4. Candidates receive an email with:
   * Assessment link
   * Validity window (start/end time)
   * Instructions and system requirements

#### Step 6: Candidate Test Experience

1. Candidate clicks the invite link and logs in or verifies identity.

2. System performs **pre-checks** (camera, mic, network, environment – see section 5.4).

3. Assessment starts with:
   * Timer
   * Sections navigation (controlled, if required)

4. Questions may be **adaptive**:
   * Performance on early questions influences difficulty of later questions (optional feature).

#### Step 7: AI-Based Evaluation & Scoring

1. Objective questions (MCQ, coding, structured answers) are auto-evaluated.

2. Descriptive answers are sent to AI models for:
   * Content relevance
   * Depth of knowledge
   * Communication skills

3. System aggregates:
   * Section-wise scores
   * Overall score
   * AI confidence score (optional)

4. Proctoring signals (see 5.4) are combined with scores to generate a **Trust Score**.

#### Step 8: Final Report for HR

HR can view a **detailed report** per candidate:

* Overall score & section-wise breakdown
* Skill-wise strength/weakness
* Trust score (low/medium/high) based on proctoring
* Flags raised during assessment
* Recommendation (e.g., "Shortlist", "Borderline", "Reject – high risk of proxy")

---

### 5.2 Custom Assessment Workflow

*(HR manually designs assessment)*

#### Step 1: Create Custom Assessment

1. HR navigates to **Custom Assessment** from the dashboard.

2. Enters basic details:
   * Assessment name (e.g., "Python Backend Round 1")
   * Role / job code
   * Duration and total marks
   * Number of sections (MCQ, coding, case-study, etc.)

#### Step 2: Question Creation / Selection

HR has two options:

**Option A: Create from Scratch**
* Manually writes questions
* Sets options, correct answers, marks, difficulty

**Option B: AI-Assisted Question Generation**
* HR inputs topics/skills (e.g., "Django, REST APIs, PostgreSQL")
* AI suggests questions
* HR edits/approves selected questions

Questions are stored in a **central question bank** tagged by:
* Skill
* Difficulty
* Question type
* Role

#### Step 3: Configuration & Publishing

1. HR configures:
   * Negative marking (yes/no)
   * Shuffling of questions/options
   * Proctoring level (strict / moderate / basic)

2. HR publishes the assessment.

3. System generates an **Assessment ID** and makes it available for invitations.

#### Step 4: Candidate Invite, Proctoring & Evaluation

* Follows the same pipeline as **AI-Powered Assessment** (Sections 5.1.5 – 5.1.8)
* Key difference: **assessment content is HR-defined**, not fully AI-generated.

---

### 5.3 Coding Assessment Workflow

#### Step 1: Coding Assessment Setup

1. HR clicks **Coding Assessment** from the dashboard.

2. Defines:
   * Programming language(s) allowed (Python, Java, C++, JavaScript, etc.)
   * Difficulty level and duration
   * Number of coding questions

#### Step 2: Problem Creation

Options:

**Option A: Use Predefined Problems**
* Selected from internal coding question bank

**Option B: AI-Generated Coding Problems**
* HR provides topic (e.g., "Dynamic Programming", "API integration", "Data structures")
* AI generates a coding question, constraints, and example I/O

**Option C: Custom Problems**
* HR writes a custom coding challenge and test cases.

#### Step 3: Execution Environment

During candidate attempt:

* Candidate writes code in a **browser-based editor**.
* Code is run against:
  * Sample test cases (shown to candidate)
  * Hidden test cases (for final scoring)

#### Step 4: Evaluation

System automatically evaluates:

* Correctness (pass/fail on test cases)
* Time & space constraints (if implemented)
* Code quality signals (optionally via AI):
  * Readability
  * Use of best practices
  * Handling edge cases

Results are summarized with:

* Test case pass percentage
* Execution stats
* AI-driven code review summary (optional)

---

### 5.4 AI Proctoring & Anti-Proxy Monitoring Workflow

*(Face, Voice, Typing Rhythm, Screen/Behavior)*

This layer runs across **AI-Powered Assessments, Custom Assessments, Coding Assessments, and AI-Powered Interviews.**

#### Step 1: Pre-Exam Identity & Environment Check

1. Candidate grants permission for:
   * Camera
   * Microphone
   * Screen recording / tab monitoring (where supported)

2. System:
   * Captures candidate face snapshot
   * Performs basic ID verification (optional)
   * Validates lighting and background noise levels

3. Candidate must pass these checks before the assessment starts.

#### Step 2: Continuous Monitoring During Assessment

**a) Face Recognition & Presence**
* Periodic snapshots or continuous video stream
* Detects:
  * Face mismatch (someone else appears instead of registered candidate)
  * Multiple faces in frame
  * Frequent absence from camera

**b) Voice & Audio Analysis**
* Detects:
  * Multiple voices
  * Background coaching
  * Use of phone or verbal prompts

**c) Typing Rhythm (Keystroke Dynamics)**
* Collects typing speed and pattern over time
* Compares against baseline typing profile (if available)
* Flags significant deviations suggesting a different person typing

**d) Screen & Behavior Monitoring (where supported)**
* Tracks:
  * Tab switches
  * Window changes
  * Suspicious clipboard activity
  * Long periods of inactivity

#### Step 3: Proctoring Rule Engine & Alerts

* All events (face mismatch, extra faces, tab switches, etc.) are logged.
* AI evaluates severity and frequency to generate:
  * **Low-level alerts** (e.g., "minor distraction")
  * **High-level alerts** (e.g., "possible proxy" or "high likelihood of cheating")
* HR sees a **Proctoring Summary** at the candidate level.

#### Step 4: Proctoring Report

For each candidate, system generates:

* Timeline of key events
* Screenshots or short clips (if enabled)
* Alert count by category
* Overall **Trust Score** (e.g., 92% genuine / 45% high risk)

This Trust Score is surfaced alongside assessment scores to support fair, data-backed decisions.

---

### 5.5 AI-Powered Interview Workflow

#### Step 1: Interview Template Setup

1. HR navigates to **AI-Powered Interview**.

2. Chooses setup mode:
   * **JD/Resume-Based Interview**
   * **Role-Based Template** (e.g., "Frontend React Developer")

3. Configures:
   * Interview type: One-way (asynchronous) / Interactive (AI-led)
   * Duration and number of questions
   * Focus areas: technical, behavioral, cultural fit, problem-solving

#### Step 2: Question & Flow Generation

* AI generates:
  * Opening questions
  * Deep-dive technical/behavioral questions
  * Follow-up question logic based on candidate responses
* HR can review and modify the interview script.

#### Step 3: Candidate Experience

**For One-Way Interview:**

1. Candidate opens the interview link.
2. System performs pre-checks (camera, mic, identity).
3. Candidate:
   * Sees each question (text + optional audio/video)
   * Records video/audio answers within a time limit per question
4. Responses are uploaded and stored securely.

**For Interactive AI-Led Interview:**

1. AI acts like a virtual interviewer:
   * Asks questions via text or speech
   * Listens to candidate responses
   * Adapts follow-up questions based on answers
2. Entire session is recorded.

#### Step 4: AI Evaluation

For each response, AI analyzes:

* Content relevance and correctness
* Communication skills (clarity, confidence, structure)
* Behavioral traits (problem-solving, ownership, collaboration mindset)
* Language proficiency (if applicable)

Outputs:

* Score per question
* Competency-wise rating (technical, communication, cultural fit)
* AI-generated summary of candidate performance.

#### Step 5: HR Review & Decision

HR can:

* Watch recorded responses (video/audio)
* Read AI-generated transcripts
* View competency matrix and scores
* Check Trust Score from proctoring layer
* Add their own notes and final decision.

---

### 5.6 Support Workflow

1. HR or candidates click **Support** from the dashboard.

2. They can:
   * Log technical issues
   * Raise queries about assessments/interviews
   * Request manual review or dispute proctoring flags (optional)

3. Support tickets are routed to the internal team or auto-responded using AI-based FAQs.

---

## API Endpoints

### Base URL
- Development: `http://127.0.0.1:8000`

### Available Endpoints

1. **API Root**
   - **GET** `/`
   - Returns API information and available endpoints

2. **User Registration**
   - **POST** `/api/register/`
   - Creates a new user account
   - Required fields: first_name, email, role, organization_name, password
   - Returns: User profile data with 201 status on success

3. **User Login**
   - **POST** `/api/login/`
   - Authenticates user credentials
   - Required fields: email, password
   - Returns: User profile data and token with 200 status on success

4. **Django Admin**
   - **GET** `/admin/`
   - Django admin interface for database management

---

## Frontend-Backend Communication Flow

```
┌─────────────────┐                    ┌─────────────────┐
│   React App     │                    │  Django Server  │
│  (Port 3000)    │                    │  (Port 8000)    │
└────────┬────────┘                    └────────┬────────┘
         │                                      │
         │ 1. POST /api/register/              │
         │─────────────────────────────────────>│
         │    {email, password, ...}            │
         │                                      │
         │                                      │ 2. Validate Data
         │                                      │ 3. Create UserProfile
         │                                      │ 4. Create Django User
         │                                      │
         │ 5. Response: 201 Created            │
         │<─────────────────────────────────────│
         │    {user: {...}, message: "..."}     │
         │                                      │
         │ 6. POST /api/login/                 │
         │─────────────────────────────────────>│
         │    {email, password}                 │
         │                                      │
         │                                      │ 7. Authenticate User
         │                                      │ 8. Verify Password
         │                                      │
         │ 9. Response: 200 OK                 │
         │<─────────────────────────────────────│
         │    {token: "...", user: {...}}       │
         │                                      │
```

---

## Platform Features Overview

The VeriFiHireAI platform provides comprehensive recruitment assessment solutions through the following core modules. Detailed workflows for each feature are documented in **Section 5**.

### Core Modules

#### 1. AI-Powered Assessment
- **Status**: Planned/To be implemented
- **Description**: Automated assessment generation from job descriptions and resumes
- **Key Features**:
  * AI analysis of JD and resume to generate assessment blueprint
  * Dynamic question bank generation
  * Adaptive questioning based on candidate performance
  * AI-based evaluation of descriptive answers
  * Comprehensive scoring and reporting
- **Detailed Workflow**: See Section 5.1

#### 2. Custom Assessment
- **Status**: Planned/To be implemented
- **Description**: Manually designed assessments with optional AI assistance
- **Key Features**:
  * Question creation from scratch or AI-assisted generation
  * Central question bank with tagging system
  * Configurable settings (negative marking, shuffling, proctoring levels)
  * Full control over assessment structure
- **Detailed Workflow**: See Section 5.2

#### 3. Coding Assessment
- **Status**: Planned/To be implemented
- **Description**: Programming challenges with automated code evaluation
- **Key Features**:
  * Browser-based code editor
  * Support for multiple programming languages
  * Automated test case evaluation
  * AI-powered code quality analysis
  * Execution statistics and code review
- **Detailed Workflow**: See Section 5.3

#### 4. AI Proctoring & Anti-Proxy Monitoring
- **Status**: Planned/To be implemented
- **Description**: Comprehensive monitoring system to ensure assessment integrity
- **Key Features**:
  * Face recognition and presence detection
  * Voice and audio analysis
  * Typing rhythm (keystroke dynamics) analysis
  * Screen and behavior monitoring
  * Real-time alert generation and Trust Score calculation
- **Detailed Workflow**: See Section 5.4

#### 5. AI-Powered Interview
- **Status**: Planned/To be implemented
- **Description**: AI-conducted interviews (one-way asynchronous or interactive)
- **Key Features**:
  * JD/Resume-based interview generation
  * One-way or interactive AI-led interviews
  * Adaptive follow-up questions
  * AI evaluation of responses (content, communication, behavioral traits)
  * Comprehensive interview reports and transcripts
- **Detailed Workflow**: See Section 5.5

#### 6. Support System
- **Status**: Planned/To be implemented
- **Description**: Technical support and query resolution
- **Key Features**:
  * Ticket-based support system
  * AI-based FAQ auto-responses
  * Manual review request handling
  * Proctoring flag dispute resolution
- **Detailed Workflow**: See Section 5.6

---

## Setup Instructions

### Prerequisites
- Python 3.8+ installed
- Node.js 16+ and npm installed
- PostgreSQL database server running
- Git (for cloning repository)

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment** (if not already created)
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment**
   - Windows:
     ```bash
     venv\Scripts\activate
     ```
   - Linux/Mac:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure PostgreSQL database**
   - Update `backend/facedinterview_backend/settings.py`:
     ```python
     DATABASES = {
         'default': {
             'ENGINE': 'django.db.backends.postgresql',
             'NAME': 'your_database_name',
             'USER': 'your_postgres_user',
             'PASSWORD': 'your_password',
             'HOST': 'localhost',
             'PORT': '5432',
         }
     }
     ```

6. **Run migrations**
   ```bash
   python manage.py migrate
   ```

7. **Create superuser** (optional, for admin access)
   ```bash
   python manage.py createsuperuser
   ```

8. **Start Django development server**
   ```bash
   python manage.py runserver
   ```
   - Server will run on `http://127.0.0.1:8000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start React development server**
   ```bash
   npm start
   ```
   - Application will run on `http://localhost:3000`
   - Browser will automatically open

### Verify Setup

1. **Backend**: Visit `http://127.0.0.1:8000/` to see API root
2. **Frontend**: Visit `http://localhost:3000` to see the application
3. **Test Registration**: Navigate to Signup page and create an account
4. **Test Login**: Use registered credentials to login

---

## Security Considerations

### Current Implementation
- **CORS**: Configured to allow requests from `localhost:3000`
- **CSRF**: Exempt for API endpoints (using `@csrf_exempt` decorator)
- **Password Storage**: Currently stored as plain text (⚠️ **Security Risk**)

### Recommended Security Enhancements
1. **Password Hashing**: Implement password hashing using Django's `make_password()` and `check_password()`
2. **JWT Authentication**: Replace dummy token with proper JWT token implementation
3. **HTTPS**: Use HTTPS in production
4. **Rate Limiting**: Implement rate limiting for login/registration endpoints
5. **Email Verification**: Add email verification for user registration
6. **Password Strength**: Enforce strong password requirements
7. **Session Management**: Implement proper session management
8. **API Authentication**: Add token-based authentication for protected endpoints

---

## CORS Configuration

The backend is configured to accept requests from the React frontend:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

---

## Database Schema

### UserProfile Table
```
- id (Primary Key, Auto-increment)
- first_name (VARCHAR 50, NOT NULL)
- last_name (VARCHAR 50, NULLABLE)
- email (VARCHAR, UNIQUE, NOT NULL)
- password (VARCHAR 50, NOT NULL)
- role (VARCHAR 100, NOT NULL)
- organization_name (VARCHAR 50, NOT NULL)
- registration_timestamp (DATETIME, AUTO)
- updated_at (DATETIME, AUTO)
- user_id (FOREIGN KEY to Django User, NULLABLE)
```

---

## Key Features

### Implemented Features
- **User Registration System** - Complete registration flow with role-based user profiles
- **User Authentication/Login** - Secure authentication with session management
- **Responsive Landing Page** - Modern, mobile-friendly landing page
- **Cookie Consent Banner** - GDPR-compliant cookie consent management
- **Smooth Scroll Navigation** - Enhanced user experience with smooth scrolling
- **Animated UI Elements** - AOS animations and Particle.js interactive background

### Planned Features (Core Platform)

All planned features are documented with detailed workflows in **Section 5: Dashboard & Core Feature Workflow**.

**Assessment Modules:**
- **AI-Powered Assessment** - Automated assessment generation from JD and resumes (See Section 5.1)
- **Custom Assessment** - Manual assessment builder with AI assistance (See Section 5.2)
- **Coding Assessment** - Programming challenges with automated evaluation (See Section 5.3)
- **AI-Powered Interview** - AI-conducted interviews, one-way or interactive (See Section 5.5)

**Monitoring & Security:**
- **AI Proctoring & Anti-Proxy Monitoring** - Comprehensive monitoring system (See Section 5.4)
- **Session Recording & Monitoring** - Complete session capture and analysis
- **Activity Reports & Analytics** - Detailed candidate performance and activity reports

**Platform Infrastructure:**
- **Dashboard for Organizations** - Centralized dashboard for managing all assessments
- **Candidate Portal** - Candidate-facing interface for taking assessments
- **Support System** - Ticket-based support and query resolution (See Section 5.6)

---

## Development Workflow

### Adding New Features

1. **Backend**:
   - Create models in `backend/api/models.py`
   - Create migrations: `python manage.py makemigrations`
   - Apply migrations: `python manage.py migrate`
   - Add views in `backend/api/views.py`
   - Add URLs in `backend/api/urls.py`

2. **Frontend**:
   - Create components in `frontend/src/components/`
   - Create pages in `frontend/src/pages/`
   - Add routes in `frontend/src/App.js`
   - Update styles in `frontend/src/App.css`

### Testing API Endpoints

Use tools like:
- **Postman**
- **curl**
- **Thunder Client** (VS Code extension)
- **Browser DevTools** Network tab

Example curl commands:
```bash
# Register user
curl -X POST http://127.0.0.1:8000/api/register/ \
  -H "Content-Type: application/json" \
  -d '{"first_name":"John","email":"john@test.com","role":"recruiter","organization_name":"Test Co","password":"test123"}'

# Login
curl -X POST http://127.0.0.1:8000/api/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"test123"}'
```

---

## Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend CORS settings include frontend URL
   - Check that backend server is running

2. **Database Connection Errors**
   - Verify PostgreSQL is running
   - Check database credentials in settings.py
   - Ensure database exists

3. **Port Already in Use**
   - Backend: Change port in `runserver` command: `python manage.py runserver 8001`
   - Frontend: Change port by setting PORT environment variable

4. **Module Not Found Errors**
   - Backend: Ensure virtual environment is activated
   - Frontend: Run `npm install` to install dependencies

---

## Project Status

### Current Phase: Foundation
- **Project structure established** - Complete frontend and backend architecture in place
- **User authentication system implemented** - Registration and login functionality operational
- **Frontend UI/UX designed** - Responsive landing page with modern design
- **API endpoints for registration and login** - RESTful API for user management
- **Core assessment features** - Detailed workflows documented (See Section 5), implementation in progress

### Next Steps

All planned features have detailed workflow documentation in **Section 5: Dashboard & Core Feature Workflow**. Development priorities:

1. **Implement Dashboard** - Create the main dashboard with access to all assessment modules
2. **AI-Powered Assessment Module** - Build automated assessment generation system (Section 5.1)
3. **Custom Assessment Builder** - Develop manual assessment creation tools (Section 5.2)
4. **Coding Assessment Module** - Implement programming challenge system (Section 5.3)
5. **AI Proctoring System** - Develop comprehensive monitoring and anti-proxy system (Section 5.4)
6. **AI-Powered Interview Module** - Build AI-conducted interview system (Section 5.5)
7. **Candidate Invitation & Management** - Implement invitation workflow and candidate portal
8. **Reporting & Analytics Dashboard** - Create comprehensive reporting system for HR review
9. **Support System** - Build ticket-based support system (Section 5.6)
10. **Security Enhancements** - Implement password hashing, JWT tokens, and enhanced authentication
11. **Email Notification System** - Add email notifications for invitations, results, and alerts

---

## Contact & Support

For support, visit the Support section in the application header or contact the development team.

---

## License

Copyright © 2025 VeriFiHireAI. All Rights Reserved.

---

**Last Updated**: January 2025
**Version**: 1.0.0

