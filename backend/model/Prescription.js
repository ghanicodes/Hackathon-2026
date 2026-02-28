import mongoose from "mongoose";

const prescriptionSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true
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

    diagnosis: {
      condition: String,
      notes: String,
      severity: String
    },

    medicines: [
      {
        name: String,
        dosage: String,
        frequency: String, // "DAILY", "TWICE_DAILY", "THRICE_DAILY", "AS_NEEDED"
        duration: String, // "7 DAYS", "14 DAYS", etc.
        notes: String
      }
    ],

    tests: [
      {
        testName: String,
        description: String,
        urgency: String // "URGENT", "ROUTINE", "OPTIONAL"
      }
    ],

    lifestyle: [String], // Dietary suggestions, exercise, etc.

    followUpDate: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED", "ARCHIVED"],
      default: "ACTIVE"
    },

    additionalNotes: String,

    attachments: [
      {
        fileUrl: String,
        fileName: String,
        description: String
      }
    ],

    pdfUrl: {
      type: String,
      default: null
    },

    issuedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
  }
);

export const Prescription = mongoose.model("Prescription", prescriptionSchema);
