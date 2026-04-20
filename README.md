# Issue Tracker Application

A full-stack issue tracker application with React/Vite frontend and Express.js backend.

## Features

- **Issue Management**: Create, read, update, and delete issues
- **Issue Properties**: Title, description, status (Open/In Progress/Resolved/Closed), priority (Low/Medium/High/Critical), severity
- **Dashboard**: View all issues with status counts
- **Search & Filter**: Search by title/description, filter by status and priority
- **Pagination**: Handle large issue lists with pagination
- **Authentication**: User registration and login with JWT
- **Export**: Export issues to JSON or CSV format

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Zustand (state management)
- **Backend**: Express.js, Node.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)

## Prerequisites

- Node.js 18+
- MySQL 8.0+

## Setup Instructions

### 1. Database Setup

Create a MySQL database named `issue_tracker`. The application will automatically create the required tables on first run.

```sql
CREATE DATABASE issue_tracker;
```

Update the `.env` file in the Server directory with your database credentials.

### 2. Backend Setup

```bash
cd Server
npm install
npm start
```

The server will start on http://localhost:5000

### 3. Frontend Setup

```bash
cd Client
npm install
npm run dev
```

The frontend will start on http://localhost:3000

## Environment Variables

### Server (.env)
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=issue_tracker
JWT_SECRET=your-secret-key
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Issues
- `GET /api/issues` - Get all issues (with pagination, search, filter)
- `GET /api/issues/stats` - Get issue counts by status
- `GET /api/issues/:id` - Get single issue
- `POST /api/issues` - Create new issue
- `PUT /api/issues/:id` - Update issue
- `DELETE /api/issues/:id` - Delete issue
- `GET /api/issues/export/json` - Export to JSON
- `GET /api/issues/export/csv` - Export to CSV

## Project Structure

```
issue-tracker/
├── Server/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── issues.js
│   │   └── index.js
│   ├── .env
│   └── package.json
├── Client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── IssueForm.tsx
│   │   │   ├── IssueList.tsx
│   │   │   ├── Layout.tsx
│   │   │   └── Stats.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── store/
│   │   │   └── index.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── api.ts
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
└── README.md
```

## Usage

1. Start the backend server
2. Start the frontend development server
3. Open http://localhost:3000 in your browser
4. Register a new account or login
5. Create and manage your issues

## License

MIT
"# issue-tracker" 
