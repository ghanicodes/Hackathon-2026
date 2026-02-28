import mongoose from "mongoose";

const aiLogsSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null
    },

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

    aiProvider: {
      type: String,
      enum: ["GEMINI", "OPENAI", "CLAUDE"],
      required: true
    },

    inputPrompt: {
      symptoms: [String],
      patientAge: Number,
      patientGender: String,
      medicalHistory: [String],
      medications: [String]
    },

    aiResponse: {
      probable_condition: String,
      severity: String,
      recommended_tests: [String],
      suggested_medication: [String],
      explanation: String
    },

    doctorFeedback: {
      wasUseful: Boolean,
      doctorModifications: String,
      accuracy: Number, // 1-5 scale
      notes: String
    },

    status: {
      type: String,
      enum: ["SUCCESS", "FAILED", "FALLBACK"],
      default: "SUCCESS"
    },

    errorMessage: {
      type: String,
      default: null
    },

    responseTime: {
      type: Number,
      default: 0 // in milliseconds
    },

    cost: {
      type: Number,
      default: 0 // API call cost
    },

    apiUsed: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
  }
);

export const AILogs = mongoose.model("AILogs", aiLogsSchema);
