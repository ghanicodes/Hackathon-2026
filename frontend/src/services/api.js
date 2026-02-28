// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const AUTH_BASE_URL = import.meta.env.VITE_AUTH_URL || "http://localhost:8000/user";

// Get auth token from localStorage
export const getAuthToken = () => {
  return localStorage.getItem("accessToken");
};

// Get headers with auth token
const getHeaders = (includeAuth = true) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
};

// Handle API errors
const handleError = (error) => {
  if (error.response?.status === 401) {
    // Clear auth data and redirect to login
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
  throw error;
};

// ===========================
// AUTH SERVICES
// ===========================

export const authService = {
  signup: async (userData) => {
    const response = await fetch(`${AUTH_BASE_URL}/signup`, {
      method: "POST",
      headers: getHeaders(false),
      body: JSON.stringify(userData),
    });
    return response.json();
  },

  login: async (credentials) => {
    const response = await fetch(`${AUTH_BASE_URL}/login`, {
      method: "POST",
      headers: getHeaders(false),
      body: JSON.stringify(credentials),
    });
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));
    }
    
    return data;
  },

  logout: async () => {
    try {
      const response = await fetch(`${AUTH_BASE_URL}/logout`, {
        method: "POST",
        headers: getHeaders(true),
      });
      
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      
      return response.json();
    } catch (error) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      throw error;
    }
  },

  getDashboard: async () => {
    try {
      const response = await fetch(`${AUTH_BASE_URL}/dashboard`, {
        method: "GET",
        headers: getHeaders(true),
      });
      const data = await response.json();
      if (!response.ok) handleError({ response });
      return data;
    } catch (error) {
      return handleError(error);
    }
  },
};

// ===========================
// DOCTOR SERVICES
// ===========================

export const doctorService = {
  getAllDoctors: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/doctors?${params}`, {
      headers: getHeaders(false),
    });
    return response.json();
  },

  getDoctorById: async (doctorId) => {
    const response = await fetch(`${API_BASE_URL}/doctors/${doctorId}`, {
      headers: getHeaders(false),
    });
    return response.json();
  },

  searchDoctors: async (query, specialization) => {
    const params = new URLSearchParams({ query, specialization }).toString().slice(1);
    const response = await fetch(`${API_BASE_URL}/doctors/search?${params}`, {
      headers: getHeaders(false),
    });
    return response.json();
  },

  getDoctorsBySpecialization: async (specialization) => {
    const response = await fetch(
      `${API_BASE_URL}/doctors/specialization/${specialization}`,
      { headers: getHeaders(false) }
    );
    return response.json();
  },

  getMyProfile: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/doctor/profile`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  updateProfile: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/doctor/profile`, {
        method: "PUT",
        headers: getHeaders(true),
        body: JSON.stringify(data),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  updateAvailability: async (isAvailable) => {
    try {
      const response = await fetch(`${API_BASE_URL}/doctor/availability`, {
        method: "PUT",
        headers: getHeaders(true),
        body: JSON.stringify({ isAvailable }),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },
};

// ===========================
// PATIENT SERVICES
// ===========================

export const patientService = {
  getAllPatients: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getPatientById: async (patientId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients/${patientId}`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  registerPatient: async (patientData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients`, {
        method: "POST",
        headers: getHeaders(true),
        body: JSON.stringify(patientData),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  searchPatients: async (query) => {
    try {
      const response = await fetch(`${API_BASE_URL}/patients/search?query=${query}`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getMyProfile: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient/profile`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  updateProfile: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient/profile`, {
        method: "PUT",
        headers: getHeaders(true),
        body: JSON.stringify(data),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },
};

// ===========================
// APPOINTMENT SERVICES
// ===========================

export const appointmentService = {
  bookAppointment: async (appointmentData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: "POST",
        headers: getHeaders(true),
        body: JSON.stringify(appointmentData),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getAllAppointments: async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters);
      const response = await fetch(`${API_BASE_URL}/appointments?${params}`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getPatientAppointments: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient/appointments`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getDoctorAppointments: async (status) => {
    try {
      const params = status ? `?status=${status}` : "";
      const response = await fetch(`${API_BASE_URL}/doctor/appointments${params}`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  rescheduleAppointment: async (appointmentId, newDate, newTimeSlot) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/appointments/${appointmentId}/reschedule`,
        {
          method: "PUT",
          headers: getHeaders(true),
          body: JSON.stringify({ newDate, newTimeSlot }),
        }
      );
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  cancelAppointment: async (appointmentId, cancelReason) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/appointments/${appointmentId}/cancel`,
        {
          method: "PUT",
          headers: getHeaders(true),
          body: JSON.stringify({ cancelReason }),
        }
      );
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getAIDiagnosis: async (appointmentId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/appointments/${appointmentId}/ai-diagnosis`,
        {
          headers: getHeaders(true),
        }
      );
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },
};

// ===========================
// PRESCRIPTION SERVICES
// ===========================

export const prescriptionService = {
  createPrescription: async (prescriptionData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/prescriptions`, {
        method: "POST",
        headers: getHeaders(true),
        body: JSON.stringify(prescriptionData),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getPrescriptionById: async (prescriptionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/prescriptions/${prescriptionId}`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getPatientPrescriptions: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/patient/prescriptions`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  getDoctorPrescriptions: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/doctor/prescriptions`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      return response.json();
    } catch (error) {
      return handleError(error);
    }
  },

  downloadPrescriptionPDF: async (prescriptionId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/prescriptions/${prescriptionId}/pdf`, {
        headers: getHeaders(true),
      });
      if (!response.ok) handleError({ response });
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `prescription_${prescriptionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      return handleError(error);
    }
  },
};
