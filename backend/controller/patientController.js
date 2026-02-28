import { Patient } from "../model/Patient.js";
import User from "../model/User.js";

// Register new patient (by receptionist)
export const registerPatient = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      dateOfBirth,
      gender,
      contactNumber,
      address,
      medicalHistory,
      emergencyContact,
      insuranceDetails,
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !dateOfBirth || !gender || !contactNumber) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Create user account with PATIENT role
    const newUser = new User({
      userName: `${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
      email: email.toLowerCase(),
      password, // Should be hashed before saving
      role: "PATIENT",
      isverified: true, // Receptionist verification
    });

    await newUser.save();

    // Create patient profile
    const newPatient = new Patient({
      userId: newUser._id,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      contactNumber,
      address: address || {},
      medicalHistory: medicalHistory || {},
      emergencyContact: emergencyContact || {},
      insuranceDetails: insuranceDetails || {},
    });

    await newPatient.save();

    res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      patient: newPatient,
    });
  } catch (error) {
    console.error("Register Patient Error:", error);
    res.status(500).json({
      success: false,
      message: "Error registering patient",
      error: error.message,
    });
  }
};

// Get all patients (admin/receptionist)
export const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate("userId", "userName email contactNumber")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: patients.length,
      patients,
    });
  } catch (error) {
    console.error("Get All Patients Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching patients",
      error: error.message,
    });
  }
};

// Get patient by ID
export const getPatientById = async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await Patient.findById(patientId)
      .populate("userId", "userName email contactNumber");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    console.error("Get Patient By ID Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching patient details",
      error: error.message,
    });
  }
};

// Search patients by name or email
export const searchPatients = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const patients = await Patient.find({
      $or: [
        { firstName: { $regex: query, $options: "i" } },
        { lastName: { $regex: query, $options: "i" } },
        { contactNumber: { $regex: query, $options: "i" } },
      ],
    }).populate("userId", "email");

    res.status(200).json({
      success: true,
      count: patients.length,
      patients,
    });
  } catch (error) {
    console.error("Search Patients Error:", error);
    res.status(500).json({
      success: false,
      message: "Error searching patients",
      error: error.message,
    });
  }
};

// Update patient information
export const updatePatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    const updates = req.body;

    // Don't allow userId modification
    delete updates.userId;

    const updatedPatient = await Patient.findByIdAndUpdate(
      patientId,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient information updated successfully",
      patient: updatedPatient,
    });
  } catch (error) {
    console.error("Update Patient Error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating patient",
      error: error.message,
    });
  }
};

// Get patient profile (for patient dashboard)
export const getMyProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const patient = await Patient.findOne({ userId })
      .populate("userId", "userName email contactNumber");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    res.status(200).json({
      success: true,
      patient,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    });
  }
};

// Update own profile
export const updateMyProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { firstName, lastName, dateOfBirth, gender, contactNumber, address, medicalHistory, emergencyContact, insuranceDetails } = req.body;

    const patient = await Patient.findOne({ userId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    // Update fields
    if (firstName) patient.firstName = firstName;
    if (lastName) patient.lastName = lastName;
    if (dateOfBirth) patient.dateOfBirth = dateOfBirth;
    if (gender) patient.gender = gender;
    if (contactNumber) patient.contactNumber = contactNumber;
    if (address) patient.address = { ...patient.address, ...address };
    if (medicalHistory) patient.medicalHistory = { ...patient.medicalHistory, ...medicalHistory };
    if (emergencyContact) patient.emergencyContact = { ...patient.emergencyContact, ...emergencyContact };
    if (insuranceDetails) patient.insuranceDetails = { ...patient.insuranceDetails, ...insuranceDetails };

    await patient.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      patient,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};
