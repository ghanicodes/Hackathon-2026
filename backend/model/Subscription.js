import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    plan: {
      type: String,
      enum: ["FREE", "BASIC", "PREMIUM", "ENTERPRISE"],
      default: "FREE",
      required: true
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "EXPIRED", "CANCELLED"],
      default: "ACTIVE"
    },

    maxDoctors: {
      type: Number,
      default: 1
    },

    maxReceptionists: {
      type: Number,
      default: 0
    },

    maxPatients: {
      type: Number,
      default: 100
    },

    aiApiCallLimit: {
      type: Number,
      default: 10
    },

    aiApiCallsUsed: {
      type: Number,
      default: 0
    },

    storageLimit: {
      type: Number,
      default: 5368709120 // 5GB in bytes
    },

    storageUsed: {
      type: Number,
      default: 0
    },

    customBranding: {
      type: Boolean,
      default: false
    },

    advancedAnalytics: {
      type: Boolean,
      default: false
    },

    supportTier: {
      type: String,
      enum: ["EMAIL", "PRIORITY", "DEDICATED"],
      default: "EMAIL"
    },

    startDate: {
      type: Date,
      default: Date.now
    },

    renewalDate: {
      type: Date,
      required: true
    },

    price: {
      type: Number,
      default: 0
    },

    paymentMethod: String,

    transactionId: String,

    autoRenew: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
  }
);

export const Subscription = mongoose.model("Subscription", subscriptionSchema);
