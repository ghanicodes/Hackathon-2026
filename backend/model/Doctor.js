import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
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

    specialization: {
      type: String,
      required: true,
      enum: [
        "CARDIOLOGY",
        "DERMATOLOGY",
        "ORTHOPEDICS",
        "NEUROLOGY",
        "PEDIATRICS",
        "PSYCHIATRY",
        "GENERAL",
        "ENT",
        "OPHTHALMOLOGY",
        "GYNECOLOGY"
      ]
    },

    licenseNumber: {
      type: String,
      required: true,
      unique: true
    },

    registrationNumber: {
      type: String,
      required: true
    },

    yearsOfExperience: {
      type: Number,
      required: true,
      min: 0
    },

    contactNumber: {
      type: String,
      required: true
    },

    consultationFee: {
      type: Number,
      default: 500,
      min: 0
    },

    qualifications: [
      {
        degree: String,
        institution: String,
        year: Number
      }
    ],

    clinicAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },

    consultationHours: {
      startTime: String, // "09:00"
      endTime: String,   // "17:00"
      daysOfWeek: [String] // ["MON", "TUE", "WED", "THU", "FRI"]
    },

    profileImage: {
      type: String,
      default: null
    },

    bio: {
      type: String,
      default: null
    },

    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },

    totalPatients: {
      type: Number,
      default: 0
    },

    isAvailable: {
      type: Boolean,
      default: true
    },

    isVerified: {
      type: Boolean,
      default: false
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

export const Doctor = mongoose.model("Doctor", doctorSchema);
