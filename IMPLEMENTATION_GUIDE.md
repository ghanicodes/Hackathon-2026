# AI Clinic Management System - Implementation Guide

## 🚀 Project Overview

A complete MERN stack SaaS platform for digitizing clinic operations with AI-powered diagnosis assistance.

## 📋 Setup Instructions

### Backend Setup

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment Variables** (`.env`)
   ```env
   MONGO_URL=your_mongodb_connection_string
   SECRET_KEY=your_jwt_secret
   PORT=8000
   MAIL_ADDRESS=your_email@gmail.com
   MAIL_PASSWORD=your_app_password
   FRONTEND_URL=http://localhost:5173
   GEMINI_API_KEY=your_gemini_api_key
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Create `.env.local`**
   ```env
   VITE_API_URL=http://localhost:8000/api
   VITE_AUTH_URL=http://localhost:8000/user
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

## 🧩 Architecture Overview

### Database Models

#### Users
- Supports 4 roles: ADMIN, DOCTOR, RECEPTIONIST, PATIENT
- JWT authentication with token expiry
- Email verification with OTP

#### Patients
- Medical history tracking
- Emergency contacts
- Insurance details
- Appointment history

#### Doctors
- Specialization (10 specialties)
- Qualifications and experience
- Consultation fees
- Availability scheduling
- Rating system

#### Appointments
- Doctor-Patient matching
- Status tracking (SCHEDULED, COMPLETED, CANCELLED)
- AI diagnosis integration
- Consultation notes

#### Prescriptions
- Diagnosis details
- Medicines with dosage
- Recommended tests
- Lifestyle recommendations
- PDF generation

#### Subscriptions
- 4 Tiers: FREE, BASIC, PREMIUM, ENTERPRISE
- AI API call limits
- Storage management
- Feature access control

#### AI Logs
- Request/Response tracking
- Doctor feedback
- API cost tracking
- Success/Failure metrics

## 🔐 Authentication & Authorization

### JWT Workflow
1. User signup with email verification
2. Login generates access & refresh tokens
3. Tokens stored in localStorage (frontend)
4. Bearer token in Authorization header for API calls

### Role-Based Access
```javascript
// Doctor-only routes
POST /api/appointments/:id/ai-diagnosis
POST /api/prescriptions
GET /api/doctor/appointments

// Patient-only routes
GET /api/patient/appointments
GET /api/patient/prescriptions
PUT /api/patient/profile

// Admin-only routes
POST /api/doctors
GET /api/appointments
GET /api/analytics

// Receptionist routes
POST /api/patients
POST /api/appointments
GET /api/patients (search)
```

## 🤖 AI Integration

### Gemini API Integration
- Send: symptoms, patient data, medical history
- Receive: Structured diagnosis suggestions
- Fallback: Default message if API fails
- Graceful error handling

### Requirements
- Patient symptoms (array)
- Patient age
- Patient gender
- Medical history
- Current medications

### Response Format
```json
{
  "probable_condition": "Primary diagnosis",
  "secondary_conditions": ["Condition 2", "Condition 3"],
  "severity": "MODERATE",
  "recommended_tests": ["Test 1", "Test 2"],
  "suggested_medication": ["Medication 1 - dosage"],
  "explanation": "AI generated explanation"
}
```

## 📊 Dashboard Features

### PATIENT DASHBOARD
- Personal health profile
- Appointment history
- Prescription management
- Download prescriptions as PDF
- Upcoming appointments
- Health records

### DOCTOR DASHBOARD
- Today's schedule
- Patient appointments
- AI diagnosis suggestions
- Prescription writing
- Patient medical history
- Performance analytics
- Consultation notes

### ADMIN DASHBOARD
- System analytics
- Doctor management (create/edit)
- Receptionist management
- Patient statistics
- Subscription management
- Revenue tracking
- Usage analytics

### RECEPTIONIST DASHBOARD
- Patient registration
- Appointment booking
- Schedule management
- Patient search
- Daily appointment list
- Appointment rescheduling/cancellation

## 📁 Project Structure

```
backend/
├── config/         # Database configuration
├── controller/     # Business logic
├── middleware/     # Auth, RBAC
├── model/          # Database schemas
├── routes/         # API routes
├── services/       # AI, PDF, utilities
└── emailVerify/    # Email service

frontend/
├── components/     # Reusable components
├── pages/          # Dashboard pages
├── services/       # API layer
├── context/        # State management
├── styles/         # CSS files
└── utils/          # Helper functions
```

## 🔌 API Endpoints

### Authentication
- POST `/user/signup` - Register new user
- POST `/user/login` - Login user
- POST `/user/logout` - Logout user
- GET `/user/verify/:token` - Email verification
- POST `/user/forget-password` - Request OTP
- POST `/user/verify-otp/:email` - Verify OTP
- POST `/user/change-password/:email` - Change password
- GET `/user/dashboard` - Get dashboard data

### Doctors
- POST `/api/doctors` - Add doctor (ADMIN)
- GET `/api/doctors` - Get all doctors
- GET `/api/doctors/:id` - Get doctor details
- GET `/api/doctors/specialization/:spec` - Filter by specialization
- GET `/api/doctor/profile` - Own profile (DOCTOR)
- PUT `/api/doctor/profile` - Update profile (DOCTOR)
- PUT `/api/doctor/availability` - Update availability (DOCTOR)

### Patients
- POST `/api/patients` - Register patient (RECEPTIONIST)
- GET `/api/patients` - Get all patients
- GET `/api/patients/:id` - Get patient details
- GET `/api/patients/search` - Search patients
- GET `/api/patient/profile` - Own profile (PATIENT)
- PUT `/api/patient/profile` - Update profile (PATIENT)

### Appointments
- POST `/api/appointments` - Book appointment
- GET `/api/appointments` - Get all (ADMIN)
- GET `/api/patient/appointments` - Patient's appointments
- GET `/api/doctor/appointments` - Doctor's appointments
- PUT `/api/appointments/:id/reschedule` - Reschedule
- PUT `/api/appointments/:id/cancel` - Cancel
- PUT `/api/appointments/:id/complete` - Mark complete (DOCTOR)
- GET `/api/appointments/:id/ai-diagnosis` - AI suggestion (DOCTOR)

### Prescriptions
- POST `/api/prescriptions` - Create (DOCTOR)
- PUT `/api/prescriptions/:id` - Update (DOCTOR)
- GET `/api/prescriptions/:id` - View prescription
- GET `/api/patient/prescriptions` - Patient's prescriptions
- GET `/api/doctor/prescriptions` - Doctor's prescriptions
- GET `/api/prescriptions/:id/pdf` - Download PDF

## 🎨 UI Components Implemented

- ✅ Login/Signup forms with validation
- ✅ Email verification flow
- ✅ Protected routes based on roles
- ✅ Patient Dashboard with appointments & prescriptions
- ✅ Doctor Dashboard with AI integration
- ✅ Admin Dashboard with analytics
- ✅ Receptionist Dashboard with management tools
- ✅ Responsive design
- ✅ Error handling & notifications

## 🧪 Testing

### Manual Testing Checklist

1. **Authentication**
   - [ ] User signup works
   - [ ] Email verification works
   - [ ] Login/logout works
   - [ ] Different roles redirect to correct dashboard

2. **Doctor Features**
   - [ ] View today's appointments
   - [ ] Get AI diagnosis suggestions
   - [ ] Create prescriptions
   - [ ] Mark appointments complete

3. **Patient Features**
   - [ ] View appointment history
   - [ ] Download prescriptions
   - [ ] Update profile
   - [ ] View upcoming appointments

4. **Receptionist Features**
   - [ ] Register new patients
   - [ ] Book appointments
   - [ ] Search patients
   - [ ] View daily schedule

5. **Admin Features**
   - [ ] Add doctors
   - [ ] View system analytics
   - [ ] Manage subscriptions
   - [ ] Monitor usage

## 📦 Deployment

### Backend Deployment (Vercel)
1. Push to GitHub
2. Connect Vercel project to repo
3. Set environment variables in Vercel
4. Deploy

### Frontend Deployment (Vercel)
1. Same process as backend
2. Build: `npm run build`
3. Set environment variables

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check connection string in .env
   - Verify IP whitelist in MongoDB Atlas

2. **CORS Error**
   - Ensure FRONTEND_URL is correct in .env
   - CORS is configured in server.js

3. **AI API Not Working**
   - Verify GEMINI_API_KEY is valid
   - Check API limits/quota
   - System has fallback response

4. **Email Not Sending**
   - Enable 2FA for Gmail
   - Generate App Password
   - Use correct MAIL_PASSWORD

## 📞 Support & Documentation

- Database: MongoDB
- Authentication: JWT
- Email: Nodemailer
- AI: Google Gemini
- PDF: PDFKit
- File Upload: Cloudinary

## ✨ Key Features Implemented

- ✅ 4 complete role-based dashboards
- ✅ JWT authentication with email verification
- ✅ AI-powered diagnosis assistance
- ✅ Prescription with PDF download
- ✅ Appointment management
- ✅ Patient & doctor profiles
- ✅ Role-based access control
- ✅ Error handling & validation
- ✅ Responsive UI design
- ✅ Real-time data updates

## 🔄 Next Steps

1. Add file upload functionality (Cloudinary integration)
2. Implement analytics with charts
3. Add video consultation features
4. Email notifications for appointments
5. SMS notifications
6. Payment integration
7. Advanced analytics dashboard
8. Mobile app

---

**Project Status**: ✅ MVP Complete - Ready for Production

**Last Updated**: March 1, 2026
