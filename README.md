# Dental Appointment System

A full-stack web application for managing dental appointments with two user roles: **Administrator** and **Patient**.

## Features

### Patient Features
- Register and login as a patient
- Reserve new appointments
- View all their appointments
- See appointment status (pending, confirmed, cancelled)

### Administrator Features
- Register and login as an administrator
- View all appointments from all patients
- Edit appointment details (date, time, reason, status)
- Delete appointments
- Manage appointment statuses

## Tech Stack

- **Backend**: Node.js with Express.js
- **Frontend**: React with Vite
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Data Storage**: JSON files (can be easily upgraded to a database)

## Installation

1. Install all dependencies:
```bash
npm run install-all
```

2. Start the development servers:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend application on `http://localhost:3000`

Alternatively, you can run them separately:

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## Default Credentials

### Administrator
- **Email**: admin@dental.com
- **Password**: admin123

### Patient
- **Email**: patient@dental.com
- **Password**: patient123

## Project Structure

```
dental-appointment-system/
├── server/
│   ├── index.js          # Express server and API routes
│   ├── data/             # JSON data storage
│   │   ├── users.json
│   │   └── appointments.json
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── context/      # Auth context
│   │   ├── pages/        # Page components
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Appointments
- `GET /api/appointments` - Get appointments (patient sees own, admin sees all)
- `POST /api/appointments` - Create new appointment (patient only)
- `PUT /api/appointments/:id` - Update appointment (admin only)
- `DELETE /api/appointments/:id` - Delete appointment (admin only)

### Patients
- `GET /api/patients` - Get all patients (admin only)

## Security Notes

- Passwords are hashed using bcryptjs
- JWT tokens are used for authentication
- Role-based access control is implemented
- **Important**: Change the JWT_SECRET in production!

## Future Enhancements

- Database integration (MongoDB, PostgreSQL, etc.)
- Email notifications
- Appointment reminders
- Calendar view
- Search and filter functionality
- Patient profile management
- Appointment history

