# StudyTrackr - Smart Study Planner

StudyTrackr is a full-stack MEAN application that helps students organize every assignment, quiz, and study session across multiple courses. It combines a secure Node/Express API backed by MongoDB with an Angular 21 frontend that features dashboards, analytics, and full CRUD workflows for courses and tasks.

## Tech Stack

- **Frontend:** Angular 21, Angular Material, RxJS, Chart.js
- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt
- **Database:** MongoDB Atlas or local MongoDB instance

## Prerequisites

- Node.js 20+ and npm 10+
- Angular CLI 21 `npm install -g @angular/cli@21`
- MongoDB Atlas account or a running MongoDB instance

## Backend Setup (`backend/`)

1. Install dependencies:
    ```
    cd backend
    npm install
    ```
2. Copy `.env.example` to `.env` and update the values:
    ```
    PORT=4000
    MONGO_URI=<your Mongo connection string>
    JWT_SECRET=<random-long-string>
    ```
3. Start the API:
    ```
    npm start
    ```
    The Express server will listen on `http://localhost:4000` and expose routes under `/api`.

## Frontend Setup (`frontend/`)

1. Install dependencies:
    ```
    cd frontend
    npm install
    ```
2. Environment configuration:
    - Development uses `src/environments/environment.development.ts` with `apiUrl: 'http://localhost:4000/api'`.
3. Run the Angular dev server:
    ```
    npm start
    ```
    Visit `http://localhost:4200` to use StudyTrackr.

## Core Features

- Email/password authentication with JWT session persistence
- Course CRUD with color-coding and validation
- Task CRUD with advanced filtering (course, status, priority, date ranges, search)
- Dedicated `GET /api/tasks/:id` endpoint plus backend-side payload validation to keep task detail pages in sync
- Dashboard with KPI cards, status distribution chart, and upcoming-task list
- Accessible UI built on Angular Material, responsive layouts, keyboard-friendly focus handling

## Running Tests

- **Backend:** Add unit/integration tests as needed and run with `npm test` inside `backend/`.
- **Frontend:** Generate tests with Angular/Vitest as required and run `npm test` inside `frontend/`.

## Documentation

- `docs/user-guide.md`: End-user quick-start guide (can be exported to PDF for submission).
- `docs/final-report.md`: Architecture overview, implementation notes, challenges, and future work.
