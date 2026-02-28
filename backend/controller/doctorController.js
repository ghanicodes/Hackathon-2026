import { Doctor } from "../model/Doctor.js";
import User from "../model/User.js";

// Add doctor (by admin)
export const addDoctor = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      specialization,
      licenseNumber,
      registrationNumber,
      yearsOfExperience,
      contactNumber,
      consultationFee,
      qualifications,
      clinicAddress,
      bio,
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !licenseNumber || !specialization) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    // Check if doctor already exists
    const existingDoctor = await Doctor.findOne({ licenseNumber });
    if (existingDoctor) {
      return res.status(400).json({
        success: false,
        message: "Doctor with this license number already exists",
      });
    }

    // Check if user with email exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Create user account with DOCTOR role
    const newUser = new User({
      userName: `dr_${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
      email: email.toLowerCase(),
      password, // Should be hashed before saving
      role: "DOCTOR",
      specialization,
      licenseNumber,
      contactNumber,
      isverified: false,
    });

    await newUser.save();

    // Create doctor profile
    const newDoctor = new Doctor({
      userId: newUser._id,
      firstName,
      lastName,
      specialization,
      licenseNumber,
      registrationNumber: registrationNumber || "",
      yearsOfExperience: yearsOfExperience || 0,
      contactNumber,
      consultationFee: consultationFee || 500,
      qualifications: qualifications || [],
      clinicAddress: clinicAddress || {},
      bio: bio || null,
    });

    await newDoctor.save();

    res.status(201).json({
      success: true,
      message: "Doctor added successfully",
      doctor: newDoctor,
    });
  } catch (error) {
    console.error("Add Doctor Error:", error);
    res.status(500).json({
      success: false,
      message: "Error adding doctor",
      error: error.message,
    });
  }
};

// Get all doctors
export const getAllDoctors = async (req, res) => {
  try {
    const { specialization, isAvailable } = req.query;

    let filter = { isActive: true };

    if (specialization) {
      filter.specialization = specialization;
    }

    if (isAvailable !== undefined) {
      filter.isAvailable = isAvailable === "true";
    }

    const doctors = await Doctor.find(filter)
      .populate("userId", "userName email contactNumber isverified")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error("Get All Doctors Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching doctors",
      error: error.message,
    });
  }
};

// Get doctor by ID
export const getDoctorById = async (req, res) => {
  try {
    const { doctorId } = req.params;

    const doctor = await Doctor.findById(doctorId)
      .populate("userId", "userName email contactNumber");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    console.error("Get Doctor By ID Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching doctor details",
      error: error.message,
    });
  }
};

// Get doctor's profile (for doctor dashboard)
export const getMyProfile = async (req, res) => {
  try {
    const userId = req.userId;

    console.log("UserID from token:", userId);

    const doctor = await Doctor.findOne({ userId })
      .populate("userId", "userName email contactNumber specialization");
console.log("Doctor found:", doctor);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    console.log("UserID:", req.userId);
console.log("Searching Doctor for:", req.userId);

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    console.error("Get Doctor Profile Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    });
  }
};

// Update doctor profile
export const updateMyProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      firstName,
      lastName,
      bio,
      consultationFee,
      contactNumber,
      clinicAddress,
      consultationHours,
      qualifications,
    } = req.body;

    const doctor = await Doctor.findOne({ userId });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    // Update fields
    if (firstName) doctor.firstName = firstName;
    if (lastName) doctor.lastName = lastName;
    if (bio) doctor.bio = bio;
    if (consultationFee) doctor.consultationFee = consultationFee;
    if (contactNumber) doctor.contactNumber = contactNumber;
    if (clinicAddress) doctor.clinicAddress = { ...doctor.clinicAddress, ...clinicAddress };
    if (consultationHours) doctor.consultationHours = { ...doctor.consultationHours, ...consultationHours };
    if (qualifications) doctor.qualifications = qualifications;

    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      doctor,
    });
  } catch (error) {
    console.error("Update Doctor Profile Error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};

// Update doctor availability
export const updateAvailability = async (req, res) => {
  try {
    const userId = req.userId;
    const { isAvailable } = req.body;

    const doctor = await Doctor.findOneAndUpdate(
      { userId },
      { isAvailable },
      { new: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Availability updated",
      doctor,
    });
  } catch (error) {
    console.error("Update Availability Error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating availability",
      error: error.message,
    });
  }
};

// Search doctors
export const searchDoctors = async (req, res) => {
  try {
    const { query, specialization } = req.query;

    let filter = { isActive: true, isAvailable: true };

    if (query) {
      filter.$or = [
        { firstName: { $regex: query, $options: "i" } },
        { lastName: { $regex: query, $options: "i" } },
      ];
    }

    if (specialization) {
      filter.specialization = specialization;
    }

    const doctors = await Doctor.find(filter)
      .populate("userId", "email contactNumber")
      .select("-qualifications -clinicAddress");

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error("Search Doctors Error:", error);
    res.status(500).json({
      success: false,
      message: "Error searching doctors",
      error: error.message,
    });
  }
};

// Get doctors by specialization
export const getDoctorsBySpecialization = async (req, res) => {
  try {
    const { specialization } = req.params;

    const doctors = await Doctor.find({
      specialization,
      isActive: true,
      isAvailable: true,
    })
      .populate("userId", "email contactNumber")
      .sort({ averageRating: -1 });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error("Get Doctors By Specialization Error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching doctors",
      error: error.message,
    });
  }
};
