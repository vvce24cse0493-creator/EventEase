# EventEase – Full Stack Event Management Website

A student-friendly full-stack mini project built with React, Node.js, Express and MongoDB.

## Features
- Responsive modern home page and event catalogue
- User registration and login (bcrypt password hashing + JWT)
- Event details and online event registration
- My Registrations page
- Admin dashboard to create, edit and delete events
- Admin view of registrations
- Demo seed script for sample events and an admin account

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## 1. Configure the backend
Open `server/.env.example`, copy it to `server/.env`, and update values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventease
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

For Windows PowerShell:
```powershell
Copy-Item server/.env.example server/.env
```
For macOS/Linux:
```bash
cp server/.env.example server/.env
```

## 2. Install dependencies
From the project root:
```bash
npm install
npm install --prefix server
npm install --prefix client
```

## 3. Add demo data (optional)
Make sure MongoDB is running, then:
```bash
npm run seed --prefix server
```
Demo admin:
- Email: `admin@eventease.com`
- Password: `Admin123!`

Change the demo password before using this project beyond a local classroom demo.

## 4. Run the website
From the project root:
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## How to use
1. Register a normal user account.
2. Browse events and register for an event.
3. Open **My registrations** to see your bookings.
4. Sign in using the demo admin credentials to open the Admin page.
5. Admin can create, edit, delete events and view attendee lists.

## Important notes
- This is an educational starter project, not a production ticketing platform.
- It does not process payments or issue real tickets.
- Protect the admin account, use a strong JWT secret, and add validation/rate limiting before deployment.
