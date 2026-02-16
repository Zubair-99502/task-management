# HelpDesk Pro - MERN Stack Ticket Management System

A complete, enterprise-grade helpdesk and IT service management system built with the MERN stack (MongoDB, Express.js, React.js, Node.js). Inspired by ManageEngine ServiceDesk Plus.

![HelpDesk Pro](https://img.shields.io/badge/MERN-Stack-green) ![License](https://img.shields.io/badge/License-MIT-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)

---

## Features

### Authentication & Authorization
- JWT-based authentication (login/signup)
- Role-based access control (Admin, Agent, User)
- Protected routes and API endpoints
- Session persistence with localStorage

### Ticket Management
- Create, read, update, and delete tickets
- Priority levels: Low, Medium, High, Critical
- Status tracking: Open, In Progress, Pending, Resolved, Closed
- Category classification: Hardware, Software, Network, Email, Security, Database, Account Access
- Comment/discussion threads on tickets
- Tag system for better organization
- Department-based routing

### Dashboard & Analytics
- Real-time statistics cards with trend indicators
- Interactive charts (Bar, Pie, Line, Area) using Recharts
- Ticket distribution by category, status, and priority
- Weekly trend analysis
- Agent performance metrics with resolution rates

### Admin Panel
- User management (create, edit, deactivate users)
- Role assignment (User, Agent, Admin)
- System-wide analytics and KPIs
- Department-level reporting

### UI/UX
- Modern, responsive design with Tailwind CSS
- Collapsible sidebar navigation
- Real-time search and filtering
- Sortable data tables with pagination
- Toast notifications for actions
- Dark gradient login/signup pages
- Professional color scheme

---

## Tech Stack

### Frontend
- **React.js 18** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Chart library
- **Lucide React** - Icon library
- **React Router** - Client-side routing
- **Vite** - Build tool

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-rate-limit** - API rate limiting

---

## Project Structure

```
helpdesk-system/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Auth logic (login/register)
│   │   ├── ticketController.js   # Ticket CRUD + stats
│   │   └── userController.js     # User management
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification
│   │   ├── errorMiddleware.js    # Global error handler
│   │   └── roleMiddleware.js     # Role-based access
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Ticket.js             # Ticket schema
│   │   └── Comment.js            # Comment schema
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth/*
│   │   ├── ticketRoutes.js       # /api/tickets/*
│   │   └── userRoutes.js         # /api/users/*
│   ├── .env.example              # Environment variables template
│   ├── package.json              # Backend dependencies
│   ├── seeder.js                 # Database seeder
│   └── server.js                 # Express entry point
│
├── src/                          # Frontend (React)
│   ├── components/
│   │   ├── helpdesk/
│   │   │   ├── AdminPanel.tsx    # Analytics dashboard
│   │   │   ├── CreateTicketPage.tsx
│   │   │   ├── DashboardPage.tsx # Main dashboard
│   │   │   ├── Header.tsx        # Top navigation bar
│   │   │   ├── LoginPage.tsx     # Login form
│   │   │   ├── SettingsPage.tsx  # User settings
│   │   │   ├── Sidebar.tsx       # Side navigation
│   │   │   ├── SignupPage.tsx    # Registration form
│   │   │   ├── TicketDetailPage.tsx
│   │   │   ├── TicketListPage.tsx
│   │   │   └── UserManagement.tsx
│   │   └── AppLayout.tsx         # Main layout component
│   ├── contexts/
│   │   └── AppContext.tsx         # Global state management
│   ├── lib/
│   │   └── api.ts                # API service layer
│   └── ...
│
├── README.md
└── package.json                  # Frontend dependencies
```

---

## Getting Started

### Prerequisites

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **MongoDB** v6+ ([Download](https://www.mongodb.com/try/download/community))
- **npm** or **yarn**

### 1. Clone the Repository

```bash
git clone <repository-url>
cd helpdesk-system
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your settings
# MONGO_URI=mongodb://localhost:27017/helpdesk
# JWT_SECRET=your_super_secret_key
# PORT=5000
```

### 3. Start MongoDB

```bash
# If using local MongoDB
mongod

# Or if using MongoDB Atlas, update MONGO_URI in .env
```

### 4. Seed the Database (Optional)

```bash
cd backend
npm run seed
```

This creates sample data with the following test accounts:

| Role  | Email               | Password  |
|-------|---------------------|-----------|
| Admin | admin@helpdesk.com  | admin123  |
| Agent | agent@helpdesk.com  | agent123  |
| User  | user@helpdesk.com   | user123   |

### 5. Start the Backend Server

```bash
cd backend
npm run dev    # Development with nodemon
# or
npm start      # Production
```

The API will be available at `http://localhost:5000`

### 6. Frontend Setup

```bash
# From the project root
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

---

## API Endpoints

### Authentication
| Method | Endpoint           | Description          | Access  |
|--------|--------------------|----------------------|---------|
| POST   | /api/auth/register | Register new user    | Public  |
| POST   | /api/auth/login    | Login user           | Public  |
| GET    | /api/auth/me       | Get current user     | Private |
| PUT    | /api/auth/profile  | Update profile       | Private |

### Tickets
| Method | Endpoint                  | Description          | Access        |
|--------|---------------------------|----------------------|---------------|
| GET    | /api/tickets              | Get all tickets      | Private       |
| POST   | /api/tickets              | Create ticket        | Private       |
| GET    | /api/tickets/:id          | Get single ticket    | Private       |
| PUT    | /api/tickets/:id          | Update ticket        | Private       |
| DELETE | /api/tickets/:id          | Delete ticket        | Admin         |
| POST   | /api/tickets/:id/comments | Add comment          | Private       |
| GET    | /api/tickets/stats        | Get statistics       | Admin/Agent   |

### Users (Admin Only)
| Method | Endpoint           | Description          | Access  |
|--------|--------------------|----------------------|---------|
| GET    | /api/users         | Get all users        | Admin   |
| GET    | /api/users/:id     | Get single user      | Admin   |
| PUT    | /api/users/:id     | Update user          | Admin   |
| DELETE | /api/users/:id     | Delete user          | Admin   |
| GET    | /api/users/agents  | Get agents list      | Admin/Agent |

---

## Demo Mode

The frontend includes a **demo mode** with mock data that works without the backend running. Use the quick login buttons on the login page to try different roles:

- **Admin**: Full access to analytics, user management, and all tickets
- **Agent**: Can manage assigned tickets and view analytics
- **User**: Can create and track their own tickets

---

## Environment Variables

### Backend (.env)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/helpdesk
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

---

## Key Design Decisions

1. **Pure JavaScript** - No TypeScript in the backend as requested
2. **JWT Authentication** - Stateless auth with role-based middleware
3. **Mongoose ODM** - Schema validation and middleware hooks
4. **Auto-generated Ticket IDs** - Format: HD-XXXXXX
5. **Role-based Access** - Three tiers: User, Agent, Admin
6. **Rate Limiting** - Applied to auth routes to prevent brute force
7. **Error Handling** - Global error middleware with proper HTTP status codes
8. **Demo Mode** - Frontend works standalone with mock data

---

## License

This project is licensed under the MIT License.

---

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
