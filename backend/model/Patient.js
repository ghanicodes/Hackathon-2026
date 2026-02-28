import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    dateOfBirth: {
      type: Date,
      required: true
    },

    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "OTHER"],
      required: true
    },

    contactNumber: {
      type: String,
      required: true
    },

    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },

    medicalHistory: {
      allergies: [String],
      chronicDiseases: [String],
      pastSurgeries: [String],
      medications: [String]
    },

    emergencyContact: {
      name: String,
      relationship: String,
      phone: String
    },

    insuranceDetails: {
      provider: String,
      policyNumber: String,
      coverageDetails: String
    },

    profileImage: {
      type: String,
      default: null
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
  }
);

export const Patient = mongoose.model("Patient", patientSchema);
