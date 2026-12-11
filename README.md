# TaskFlow – MERN Task Management Application

TaskFlow is a task management web application built using the MERN stack. It helps users create, view, update, delete, search, and organize tasks through a dashboard.

## Application Screenshots

The screenshot below shows the TaskFlow application dashboard and its user interface.

![TaskFlow Dashboard](screenshots/Taskflow.png)

### Task Management

This section shows the task list with different priorities and statuses.

![TaskFlow Tasks](screenshots/Taskflow-Tasks.png)

## Features

- Create new tasks.
- View all tasks.
- Edit task details.
- Delete tasks.
- Set task status: Pending, In Progress, Completed.
- Set task priority: Low, Medium, High.
- Add optional due dates and descriptions.
- Search tasks by title.
- Filter tasks by status and priority.
- Responsive dashboard interface.
- MongoDB database integration.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Visual Studio Code
- Git and GitHub
- Code0 AI development assistant

## Project Structure

```text
Taskflow/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── taskController.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Anish2817/TaskFlow.git
cd TaskFlow
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the placeholder with your own MongoDB connection string. Never upload your actual `.env` file or database password to GitHub.

### 4. Start the backend

From the `server` directory:

```bash
npm start
```

The backend runs at:

`http://localhost:5000`

### 5. Install frontend dependencies

Open another terminal:

```bash
cd TaskFlow/client
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the local Vite URL shown in your terminal, usually:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |
| GET | `/api/tasks/` | Get all tasks |
| GET | `/api/tasks/:id` | Get a task by ID |
| POST | `/api/tasks/` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task listing also supports status, priority, and title-search filters.

## Code0 AI Development Experience

Code0 was used as an AI-assisted development tool during the project.

### Development Activity 1: Task Model

- Used Code0 to develop the Mongoose Task model.
- Defined task fields, status options, priority options, and timestamps.
- Independently checked the model using Node.js syntax validation.

### Development Activity 2: Backend REST API

- Used Code0 to develop the task controller and API routes.
- Implemented task creation, retrieval, updating, deletion, and filtering.
- Independently tested API operations using PowerShell and verified database changes.

### Development Activity 3: React Dashboard

- Used Code0 to develop the React dashboard and interface styling.
- Implemented task management, search, filters, loading, and empty states.
- Independently checked the frontend build and lint results and tested the application in the browser.

AI-generated code was reviewed and tested as part of the development process.

## Testing

The following checks were performed:

- Backend health endpoint verification.
- Task creation and retrieval.
- Task update and deletion.
- MongoDB persistence verification.
- Frontend build and lint checks.
- Browser testing of task management features.

## Future Improvements

- User authentication and authorization.
- Task reminders and notifications.
- Dashboard analytics.
- Deployment to a cloud hosting platform.
- Automated unit and integration tests.

## Author

**Anish2817**

GitHub: https://github.com/Anish2817

## License

No license has currently been specified for this project.