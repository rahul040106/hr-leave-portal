# HR Leave Application Portal

A production-style MERN stack leave management portal with role-based signup, JWT login, employee leave submission, and HR approval workflows.

## Features

- Role selection during signup: HR or Employee
- Login with email and password
- User profile details are fetched automatically after login
- Employee dashboard for submitting and tracking leave requests
- HR dashboard for viewing all applications
- HR can approve, reject, edit dates/days, or cancel approved leave
- HR note/reason is required for every HR action
- MongoDB Atlas storage with Mongoose models
- JWT protected APIs

## Run Locally

```bash
npm run install-all
npm run dev
```

- Frontend: http://localhost:5174
- Backend: http://localhost:5100

## API Routes

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Leaves:

- `GET /api/leaves`
- `POST /api/leaves`
- `PUT /api/leaves/:id`
- `PATCH /api/leaves/:id/decision`
- `PATCH /api/leaves/:id/hr-update`
