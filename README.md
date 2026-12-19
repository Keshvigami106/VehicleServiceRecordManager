# Vehicle Service Record Manager
A practical-exam-ready MERN application for managing vehicle service records.

## Technology
- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- Axios

## Features
- Add service records with all five required fields
- View records in a responsive table
- Update service status: Pending, In Progress, Completed
- Delete individual records with confirmation
- Frontend and backend validation
- Success/error notifications
- MongoDB persistence

## Requirements
- Node.js (LTS recommended)
- npm
- MongoDB Community Server running locally, or a MongoDB connection string
- MongoDB Compass (optional, for viewing database records)

## 1. Configure the backend
Open a terminal:

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and edit it:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/vehicle_service_db
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 2. Configure the frontend
Open a second terminal:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/services` | Create a service record |
| GET | `/api/services` | Get all service records |
| GET | `/api/services/:id` | Get one service record |
| PUT | `/api/services/:id` | Update a record/status |
| DELETE | `/api/services/:id` | Delete a record |

## MongoDB Compass
Connect Compass to:

`mongodb://127.0.0.1:27017`

Open database `vehicle_service_db`, then collection `services`.
The database and collection are created automatically when the first record is saved.

## Important notes
- Do not upload `.env` files or database passwords to GitHub.
- For deployment, use a hosted MongoDB connection string and configure environment variables on Render and Vercel.
- This ZIP contains source code and a practical guide. Deployment still requires your own accounts and environment configuration.
