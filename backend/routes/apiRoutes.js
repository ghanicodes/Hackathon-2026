import express from "express";
import { isAuthenticated, authorize } from "../middleware/isAuthenticated.js";

// Import controllers
import {
  changePassword,
  dashboard,
  forgetPassword,
  loginUser,
  logoutUser,
  registerUser,
  verification,
  verifyOtp,
} from "../controller/userController.js";

import {
  addDoctor,
  getAllDoctors,
  getDoctorById,
  getMyProfile as getDoctorProfile,
  updateMyProfile as updateDoctorProfile,
  updateAvailability,
  searchDoctors,
  getDoctorsBySpecialization,
} from "../controller/doctorController.js";

import {
  registerPatient,
  getAllPatients,
  getPatientById,
  searchPatients,
  updatePatient,
  getMyProfile as getPatientProfile,
  updateMyProfile as updatePatientProfile,
} from "../controller/patientController.js";

import {
  bookAppointment,
  getAllAppointments,
  getPatientAppointments,
  getDoctorAppointments,
  rescheduleAppointment,
  cancelAppointment,
  completeAppointment,
  getAIDiagnosisSuggestion,
} from "../controller/appointmentController.js";

import {
  createPrescription,
  updatePrescription,
  getPrescriptionById,
  getPatientPrescriptions,
  getDoctorPrescriptions,
  generatePrescriptionPDFFile,
  getPrescriptionHistory,
} from "../controller/prescriptionController.js";

const router = express.Router();

// ===========================
// AUTH ROUTES
// ===========================

router.post("/signup", registerUser);
router.get("/verify/:token", verification);
router.post("/login", loginUser);
router.post("/logout", isAuthenticated, logoutUser);
router.post("/forget-password", forgetPassword);
router.post("/verify-otp/:email", verifyOtp);
router.post("/change-password/:email", changePassword);
router.get("/dashboard", isAuthenticated, dashboard);

// ===========================
// DOCTOR ROUTES
// ===========================

// Admin: Add doctor
router.post(
  "/doctors",
  isAuthenticated,
  authorize(["ADMIN"]),
  addDoctor
);

// Get all doctors (public)
router.get("/doctors", getAllDoctors);

// Get doctor by ID (public)
router.get("/doctors/:doctorId", getDoctorById);

// Get doctors by specialization
router.get("/doctors/specialization/:specialization", getDoctorsBySpecialization);

// Search doctors
router.get("/doctors/search", searchDoctors);

// Doctor: Get own profile
router.get(
  "/doctor/profile",
  isAuthenticated,
  authorize(["DOCTOR"]),
  getDoctorProfile
);

// Doctor: Update own profile
router.put(
  "/doctor/profile",
  isAuthenticated,
  authorize(["DOCTOR"]),
  updateDoctorProfile
);

// Doctor: Update availability
router.put(
  "/doctor/availability",
  isAuthenticated,
  authorize(["DOCTOR"]),
  updateAvailability
);

// ===========================
// PATIENT ROUTES
// ===========================

// Register patient (by receptionist)
router.post(
  "/patients",
  isAuthenticated,
  authorize(["RECEPTIONIST", "ADMIN"]),
  registerPatient
);

// Get all patients (admin/receptionist)
router.get(
  "/patients",
  isAuthenticated,
  authorize(["ADMIN", "RECEPTIONIST"]),
  getAllPatients
);

// Search patients
router.get(
  "/patients/search",
  isAuthenticated,
  authorize(["RECEPTIONIST", "ADMIN"]),
  searchPatients
);

// Get patient by ID
router.get(
  "/patients/:patientId",
  isAuthenticated,
  authorize(["PATIENT", "DOCTOR", "RECEPTIONIST", "ADMIN"]),
  getPatientById
);

// Update patient (by receptionist/admin/patient)
router.put(
  "/patients/:patientId",
  isAuthenticated,
  authorize(["PATIENT", "RECEPTIONIST", "ADMIN"]),
  updatePatient
);

// Patient: Get own profile
router.get(
  "/patient/profile",
  isAuthenticated,
  authorize(["PATIENT"]),
  getPatientProfile
);

// Patient: Update own profile
router.put(
  "/patient/profile",
  isAuthenticated,
  authorize(["PATIENT"]),
  updatePatientProfile
);

// ===========================
// APPOINTMENT ROUTES
// ===========================

// Book appointment (receptionist/patient)
router.post(
  "/appointments",
  isAuthenticated,
  authorize(["RECEPTIONIST", "PATIENT"]),
  bookAppointment
);

// Get all appointments (admin)
router.get(
  "/appointments",
  isAuthenticated,
  authorize(["ADMIN"]),
  getAllAppointments
);

// Get patient's appointments
router.get(
  "/patient/appointments",
  isAuthenticated,
  authorize(["PATIENT"]),
  getPatientAppointments
);

// Get doctor's appointments
router.get(
  "/doctor/appointments",
  isAuthenticated,
  authorize(["DOCTOR"]),
  getDoctorAppointments
);

// Reschedule appointment
router.put(
  "/appointments/:appointmentId/reschedule",
  isAuthenticated,
  authorize(["PATIENT", "RECEPTIONIST", "DOCTOR"]),
  rescheduleAppointment
);

// Cancel appointment
router.put(
  "/appointments/:appointmentId/cancel",
  isAuthenticated,
  authorize(["PATIENT", "RECEPTIONIST", "DOCTOR"]),
  cancelAppointment
);

// Mark appointment as completed (doctor)
router.put(
  "/appointments/:appointmentId/complete",
  isAuthenticated,
  authorize(["DOCTOR"]),
  completeAppointment
);

// Get AI diagnosis suggestion
router.get(
  "/appointments/:appointmentId/ai-diagnosis",
  isAuthenticated,
  authorize(["DOCTOR"]),
  getAIDiagnosisSuggestion
);

// ===========================
// PRESCRIPTION ROUTES
// ===========================

// Create prescription (doctor)
router.post(
  "/prescriptions",
  isAuthenticated,
  authorize(["DOCTOR"]),
  createPrescription
);

// Update prescription (doctor)
router.put(
  "/prescriptions/:prescriptionId",
  isAuthenticated,
  authorize(["DOCTOR"]),
  updatePrescription
);

// Get prescription by ID
router.get(
  "/prescriptions/:prescriptionId",
  isAuthenticated,
  getPrescriptionById
);

// Get patient's prescriptions
router.get(
  "/patient/prescriptions",
  isAuthenticated,
  authorize(["PATIENT"]),
  getPatientPrescriptions
);

// Get doctor's prescriptions
router.get(
  "/doctor/prescriptions",
  isAuthenticated,
  authorize(["DOCTOR"]),
  getDoctorPrescriptions
);

// Get prescription history
router.get(
  "/prescriptions/history/:patientId",
  isAuthenticated,
  getPrescriptionHistory
);

// Generate prescription PDF
router.get(
  "/prescriptions/:prescriptionId/pdf",
  isAuthenticated,
  generatePrescriptionPDFFile
);

export default router;
