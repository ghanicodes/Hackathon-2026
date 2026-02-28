import { Prescription } from "../model/Prescription.js";
import { Appointment } from "../model/Appointment.js";
import { generatePrescriptionPDF } from "../services/pdfService.js";
import { Doctor } from "../model/Doctor.js";
import { Patient } from "../model/Patient.js";
import path from "path";
import fs from "fs";

// Create prescription for appointment
export const createPrescription = async (req, res) => {
  try {
    const userId = req.userId;
    const { appointmentId, diagnosis, medicines, tests, lifestyle, followUpDate, additionalNotes } = req.body;

    // Get appointment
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

    // Verify doctor is authorized
    const doctor = await Doctor.findOne({ userId });
    if (!doctor || appointment.doctorId._id.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to create prescription for this appointment",
      });
    }

    // Create prescription
    const newPrescription = new Prescription({
      appointmentId,
      doctorId: appointment.doctorId._id,
      patientId: appointment.patientId._id,
      diagnosis: diagnosis || {},
      medicines: medicines || [],
      tests: tests || [],
      lifestyle: lifestyle || [],
      followUpDate: followUpDate || null,
      additionalNotes: additionalNotes || null,
    });

    await newPrescription.save();

    // Link prescription to appointment
    appointment.prescriptionId = newPrescription._id;
    await appointment.save();

    res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      prescription: newPrescription,
    });
  } catch (error) {
    console.error("Create Prescription Error:", error);
    res.status(500).json({
      success: false,
      message: "Error creating prescription",
      error: error.message,
    });
  }
};

// Update prescription
export const updatePrescription = async (req, res) => {
  try {
    const userId = req.userId;
    const { prescriptionId } = req.params;
    const { diagnosis, medicines, tests, lifestyle, followUpDate, additionalNotes } = req.body;

    const prescription = await Prescription.findById(prescriptionId);

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    // Verify doctor is authorized
    const doctor = await Doctor.findOne({ userId });
    if (!doctor || prescription.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this prescription",
      });
    }

    // Update fields
    if (diagnosis) prescription.diagnosis = diagnosis;
    if (medicines) prescription.medicines = medicines;
    if (tests) prescription.tests = tests;
    if (lifestyle) prescription.lifestyle = lifestyle;
    if (followUpDate) prescription.followUpDate = followUpDate;
    if (additionalNotes) prescription.additionalNotes = additionalNotes;

    await prescription.save();

    res.status(200).json({
      success: true,
      message: "Prescription updated successfully",
      prescription,
    });
  } catch (error) {
    console.error("Update Prescription Error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating prescription",
      error: error.message,
    });
  }
};

// Get prescription by ID
export const getPrescriptionById = async (req, res) => {
  try {
    const { prescriptionId } = req.params;

    const prescription = await Prescription.findById(prescriptionId)
      .populate([
        { path: "doctorId", select: "firstName lastName specialization licenseNumber contactNumber" },
        { path: "patientId", select: "firstName lastName dateOfBirth gender contactNumber" },
        { path: "appointmentId", select: "appointmentDate consultationNotes aiDiagnosisSuggestion" }
      ]);

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    res.status(200).json({
      success: true,
      prescription,
    });
  } catch (error) {
    console.error("Get Prescription Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching prescription",
      error: error.message,
    });
  }
};

// Get prescriptions for patient
export const getPatientPrescriptions = async (req, res) => {
  try {
    const userId = req.userId;
    const patient = await Patient.findOne({ userId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    const prescriptions = await Prescription.find({ patientId: patient._id })
      .populate({
        path: "doctorId",
        select: "firstName lastName specialization"
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      prescriptions,
    });
  } catch (error) {
    console.error("Get Patient Prescriptions Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching prescriptions",
      error: error.message,
    });
  }
};

// Get prescriptions for doctor
export const getDoctorPrescriptions = async (req, res) => {
  try {
    const userId = req.userId;
    const doctor = await Doctor.findOne({ userId });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    const prescriptions = await Prescription.find({ doctorId: doctor._id })
      .populate({
        path: "patientId",
        select: "firstName lastName contactNumber"
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      prescriptions,
    });
  } catch (error) {
    console.error("Get Doctor Prescriptions Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching prescriptions",
      error: error.message,
    });
  }
};

// Generate prescription PDF
export const generatePrescriptionPDFFile = async (req, res) => {
  try {
    const { prescriptionId } = req.params;

    const prescription = await Prescription.findById(prescriptionId)
      .populate([
        { path: "doctorId", select: "firstName lastName specialization licenseNumber contactNumber" },
        { path: "patientId", select: "firstName lastName dateOfBirth gender" }
      ]);

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    // Prepare data for PDF
    const pdfData = {
      clinicName: "AI Clinic Management System",
      clinicAddress: "123 Medical Street, Health City",
      clinicPhone: "+1-800-CLINIC",
      doctorName: `${prescription.doctorId.firstName} ${prescription.doctorId.lastName}`,
      specialization: prescription.doctorId.specialization,
      licenseNumber: prescription.doctorId.licenseNumber,
      patientName: `${prescription.patientId.firstName} ${prescription.patientId.lastName}`,
      patientAge: new Date().getFullYear() - new Date(prescription.patientId.dateOfBirth).getFullYear(),
      patientGender: prescription.patientId.gender,
      patientContact: prescription.patientId.contactNumber || "N/A",
      condition: prescription.diagnosis.condition || "N/A",
      severity: prescription.diagnosis.severity || "N/A",
      diagnosisNotes: prescription.diagnosis.notes || "N/A",
      medicines: prescription.medicines,
      tests: prescription.tests,
      lifestyle: prescription.lifestyle,
      followUpDate: prescription.followUpDate,
      additionalNotes: prescription.additionalNotes,
    };

    // Create PDF
    const fileName = `prescription_${prescriptionId}.pdf`;
    const filePath = path.join(process.cwd(), "temp", fileName);

    // Create temp directory if not exists
    const tempDir = path.join(process.cwd(), "temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Generate PDF
    await generatePrescriptionPDF(pdfData, filePath);

    // Return file
    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error("Download Error:", err);
      }
      // Clean up temp file
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) console.error("Unlink Error:", unlinkErr);
      });
    });

  } catch (error) {
    console.error("Generate PDF Error:", error);
    res.status(500).json({
      success: false,
      message: "Error generating prescription PDF",
      error: error.message,
    });
  }
};

// Get prescription history
export const getPrescriptionHistory = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { limit = 10, page = 1 } = req.query;

    const skip = (page - 1) * limit;

    const prescriptions = await Prescription.find({ patientId })
      .populate({
        path: "doctorId",
        select: "firstName lastName specialization"
      })
      .sort({ issuedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Prescription.countDocuments({ patientId });

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      prescriptions,
    });
  } catch (error) {
    console.error("Get Prescription History Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching prescription history",
      error: error.message,
    });
  }
};
