import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },

    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },

    appointmentDate: {
      type: Date,
      required: true
    },

    timeSlot: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["SCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW", "RESCHEDULED"],
      default: "SCHEDULED"
    },

    reason: {
      type: String,
      required: true
    },

    symptoms: [String],

    notes: {
      type: String,
      default: null
    },

    prescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Prescription",
      default: null
    },

    consultationMode: {
      type: String,
      enum: ["IN_PERSON", "ONLINE", "PHONE"],
      default: "IN_PERSON"
    },

    consultationNotes: {
      type: String,
      default: null
    },

    cancelReason: {
      type: String,
      default: null
    },

    cancelledBy: {
      type: String,
      enum: ["DOCTOR", "PATIENT", "ADMIN"],
      default: null
    },

    cancelledAt: {
      type: Date,
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    },

    aiDiagnosisSuggestion: {
      probable_condition: String,
      severity: String,
      recommended_tests: [String],
      suggested_medication: [String],
      explanation: String,
      aiUsed: Boolean,
      generatedAt: Date
    },

    attachments: [
      {
        fileUrl: String,
        fileName: String,
        description: String,
        uploadedAt: Date
      }
    ]
  },
  {
    timestamps: true,
  }
);

export const Appointment = mongoose.model("Appointment", appointmentSchema);
