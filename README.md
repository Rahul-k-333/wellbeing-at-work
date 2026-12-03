# Wellbeing at Work – People First

A full-stack employee wellbeing platform designed to help employees monitor their workplace wellbeing, identify potential burnout risks, and build healthier daily work habits through personalized recommendations and analytics.

## Overview

**Wellbeing at Work** is an intelligent workplace wellbeing management application that combines wellbeing check-ins, rule-based burnout risk screening, personalized daily action plans, and data-driven insights.

The platform provides employees with a centralized dashboard to track their wellbeing, manage daily tasks, receive recommendations, and generate detailed wellbeing reports.

## Key Features

### 1. User Authentication
- Secure user registration and login.
- Password hashing and JWT-based authentication.
- Protected API routes and user-specific data.

### 2. Wellbeing Check-ins
- Record daily stress, energy, workload and mood levels.
- Track working hours, meeting count, breaks and sleep duration.
- Calculate an overall wellbeing score.
- View historical check-in records.

### 3. Burnout Risk Screening
- Rule-based screening using workplace wellbeing indicators.
- Categorizes screening results into Low, Moderate and High risk.
- Identifies contributing factors.
- Provides actionable recommendations.
- Includes screening history and review tracking.

### 4. Personalized Recommendations
- Generates recommendations based on wellbeing indicators.
- Save recommendations for later.
- Mark recommendations as completed.
- Track recommendation history and analytics.

### 5. Daily Action Plan
- Generates personalized daily actions.
- Tracks planned and completed activities.
- Displays daily progress.
- Provides weekly action completion analytics.

### 6. Analytics Dashboard
- Weekly wellbeing trends.
- Wellbeing score analysis.
- Burnout screening statistics.
- Contributing factor analysis.
- Recommendation completion analytics.
- Daily action plan performance.

### 7. Reports and Email
- Download wellbeing reports in CSV format.
- Generate detailed PDF reports.
- Select report date ranges.
- Email PDF reports.
- View email delivery history.

### 8. Daily Check-in Reminders
- Configure preferred daily reminder time.
- Enable or disable reminders.
- In-app reminder when a check-in is pending.
- Optional browser notifications with user permission.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| ML Service | Python, FastAPI |
| Data Visualization | Recharts |
| HTTP Client | Axios |
| PDF Reports | PDFKit |

## System Architecture

The application follows a three-layer architecture with a separate Python screening service.

```text
             Employee
                |
                v
       React + TypeScript
          (Frontend)
                |
                v
        Node.js + Express
          (Backend API)
           /         \
          v           v
      MongoDB      Python FastAPI
      Database     Screening Service
```

## Project Structure

```text
wellbeing-at-work/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── pages/
│       ├── services/
│       ├── App.tsx
│       └── main.tsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── ml/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── .env.example
│   └── server.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js and npm
- Python 3
- MongoDB Community Server
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd wellbeing-at-work
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a template.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/wellbeing_at_work
JWT_SECRET=your_secure_secret
ML_SERVICE_URL=http://127.0.0.1:8000
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

### 4. Python Screening Service

Open another terminal:

```bash
cd server/ml
pip install fastapi uvicorn
```

Start the Python service:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### 5. Access the Application

| Service | Local URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Python API Documentation | http://127.0.0.1:8000/docs |

Ensure MongoDB is running before starting the application.

## Security and Privacy

- Passwords are stored using secure hashing.
- JWT authentication protects private API endpoints.
- User records are associated with authenticated accounts.
- Environment variables are used for sensitive configuration.
- Personal wellbeing information should be handled responsibly.

## Important Disclaimer

The burnout risk screening module is a transparent, rule-based prototype intended for general workplace wellbeing awareness. It is not a clinically validated burnout prediction model and does not provide medical diagnosis or treatment.

## Future Enhancements

- Organization-level wellbeing analytics.
- HR and administrator dashboards.
- Advanced employee engagement insights.
- Push notifications for reminders.
- Additional reporting and visualization capabilities.

## Project Status

**Development:** Core features implemented. Local application testing completed for the current feature set.

**Deployment:** Live demo URL will be added after hosting.

## Author

**Muthuvel Rajan**

GitHub: https://github.com/Rahul-k-333

LinkedIn: https://www.linkedin.com/in/rahul-k333/

---

If you find this project useful, consider giving the repository a ⭐ on GitHub.