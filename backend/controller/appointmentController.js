import { Appointment } from "../model/Appointment.js";
import { Patient } from "../model/Patient.js";
import { Doctor } from "../model/Doctor.js";
import { Prescription } from "../model/Prescription.js";
import { AILogs } from "../model/AILogs.js";
import { getAIDiagnosis, validateDiagnosisInput } from "../services/aiService.js";

// Book appointment (by receptionist or patient)
export const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId,
      patientId,
      appointmentDate,
      timeSlot,
      reason,
      symptoms,
      consultationMode,
    } = req.body;

    // Validate required fields
    if (!doctorId || !patientId || !appointmentDate || !timeSlot || !reason) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    // Check if doctor exists and is available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Check if patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Check for duplicate appointment
    const existingAppointment = await Appointment.findOne({
      doctorId,
      patientId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      status: { $in: ["SCHEDULED", "RESCHEDULED"] },
    });

    if (existingAppointment) {
      return res.status(400).json({
        success: false,
        message: "Appointment already exists for this time slot",
      });
    }

    // Create appointment
    const newAppointment = new Appointment({
      doctorId,
      patientId,
      appointmentDate: new Date(appointmentDate),
      timeSlot,
      reason,
      symptoms: symptoms || [],
      consultationMode: consultationMode || "IN_PERSON",
    });

    await newAppointment.save();

    // Populate data before sending response
    await newAppointment.populate([
      { path: "doctorId", select: "firstName lastName specialization" },
      { path: "patientId", select: "firstName lastName" },
    ]);

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment: newAppointment,
    });
  } catch (error) {
    console.error("Book Appointment Error:", error);
    res.status(500).json({
      success: false,
      message: "Error booking appointment",
      error: error.message,
    });
  }
};

// Get all appointments
export const getAllAppointments = async (req, res) => {
  try {
    const { status, doctorId, patientId, date } = req.query;

    let filter = {};

    if (status) filter.status = status;
    if (doctorId) filter.doctorId = doctorId;
    if (patientId) filter.patientId = patientId;
    if (date) {
      const startOfDay = new Date(date);
      const endOfDay = new Date(date);
      endOfDay.setDate(endOfDay.getDate() + 1);
      filter.appointmentDate = { $gte: startOfDay, $lt: endOfDay };
    }

    const appointments = await Appointment.find(filter)
      .populate([
        { path: "doctorId", select: "firstName lastName specialization" },
        { path: "patientId", select: "firstName lastName contactNumber" },
        { path: "prescriptionId" },
      ])
      .sort({ appointmentDate: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error("Get All Appointments Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching appointments",
      error: error.message,
    });
  }
};

// Get appointments for patient
export const getPatientAppointments = async (req, res) => {
  try {
    const userId = req.userId;
    const patient = await Patient.findOne({ userId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    const appointments = await Appointment.find({ patientId: patient._id })
      .populate([
        { path: "doctorId", select: "firstName lastName specialization contactNumber" },
        { path: "prescriptionId" },
      ])
      .sort({ appointmentDate: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error("Get Patient Appointments Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching appointments",
      error: error.message,
    });
  }
};

// Get appointments for doctor
export const getDoctorAppointments = async (req, res) => {
  try {
    const userId = req.userId;
    const { status } = req.query;

    const doctor = await Doctor.findOne({ userId });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    let filter = { doctorId: doctor._id };
    if (status) filter.status = status;

    const appointments = await Appointment.find(filter)
      .populate([
        { path: "patientId", select: "firstName lastName contactNumber medicalHistory" },
        { path: "prescriptionId" },
      ])
      .sort({ appointmentDate: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error("Get Doctor Appointments Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching appointments",
      error: error.message,
    });
  }
};

// Reschedule appointment
export const rescheduleAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { newDate, newTimeSlot } = req.body;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.status !== "SCHEDULED") {
      return res.status(400).json({
        success: false,
        message: "Only scheduled appointments can be rescheduled",
      });
    }

    appointment.appointmentDate = new Date(newDate);
    appointment.timeSlot = newTimeSlot;
    appointment.status = "RESCHEDULED";

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment rescheduled successfully",
      appointment,
    });
  } catch (error) {
    console.error("Reschedule Appointment Error:", error);
    res.status(500).json({
      success: false,
      message: "Error rescheduling appointment",
      error: error.message,
    });
  }
};

// Cancel appointment
export const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { cancelReason, cancelledBy } = req.body;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (!["SCHEDULED", "RESCHEDULED"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "Only scheduled appointments can be cancelled",
      });
    }

    appointment.status = "CANCELLED";
    appointment.cancelReason = cancelReason || null;
    appointment.cancelledBy = cancelledBy || "PATIENT";
    appointment.cancelledAt = Date.now();

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    console.error("Cancel Appointment Error:", error);
    res.status(500).json({
      success: false,
      message: "Error cancelling appointment",
      error: error.message,
    });
  }
};

// Mark appointment as completed
export const completeAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { consultationNotes } = req.body;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    appointment.status = "COMPLETED";
    appointment.completedAt = Date.now();
    if (consultationNotes) appointment.consultationNotes = consultationNotes;

    await appointment.save();

    res.status(200).json({
      success: true,
      message: "Appointment marked as completed",
      appointment,
    });
  } catch (error) {
    console.error("Complete Appointment Error:", error);
    res.status(500).json({
      success: false,
      message: "Error completing appointment",
      error: error.message,
    });
  }
};

// Get AI diagnosis suggestion for appointment
export const getAIDiagnosisSuggestion = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findById(appointmentId)
      .populate([
        { path: "doctorId" },
        { path: "patientId" }
      ]);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Get patient details
    const patient = appointment.patientId;

    // Validate diagnosis input
    const validation = validateDiagnosisInput(
      appointment.symptoms,
      new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear(),
      patient.gender
    );

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid input for AI diagnosis",
        errors: validation.errors,
      });
    }

    // Get AI diagnosis
    const diagnosis = await getAIDiagnosis(
      appointment.symptoms,
      patient.medicalHistory.chronicDiseases || [],
      new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear(),
      patient.gender
    );

    // Log AI call
    if (diagnosis.success) {
      const aiLog = new AILogs({
        appointmentId: appointmentId,
        doctorId: appointment.doctorId._id,
        patientId: patient._id,
        aiProvider: "GEMINI",
        inputPrompt: {
          symptoms: appointment.symptoms,
          patientAge: new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear(),
          patientGender: patient.gender,
          medicalHistory: patient.medicalHistory.chronicDiseases || [],
        },
        aiResponse: diagnosis.data,
        status: diagnosis.success ? "SUCCESS" : "FAILED",
        responseTime: diagnosis.responseTime || 0,
        apiUsed: diagnosis.aiUsed || false,
      });
      await aiLog.save();
    }

    res.status(200).json({
      success: true,
      diagnosis: diagnosis.success ? diagnosis.data : diagnosis.fallbackResponse,
      aiUsed: diagnosis.aiUsed || false,
      message: diagnosis.message,
    });
  } catch (error) {
    console.error("Get AI Diagnosis Error:", error);
    res.status(500).json({
      success: false,
      message: "Error getting AI diagnosis",
      error: error.message,
    });
  }
};
