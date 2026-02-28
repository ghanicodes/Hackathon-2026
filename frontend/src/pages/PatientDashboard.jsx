import React, { useState, useEffect } from "react";
import { authService, patientService, appointmentService, prescriptionService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/PatientDashboard.css";

export const PatientDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {
    loadPatientData();
  }, []);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load patient profile
      const profileRes = await patientService.getMyProfile();
      if (profileRes.success) {
        setProfile(profileRes.patient);
      }

      // Load appointments
      const appointmentRes = await appointmentService.getPatientAppointments();
      if (appointmentRes.success) {
        setAppointments(appointmentRes.appointments);
      }

      // Load prescriptions
      const prescriptionRes = await prescriptionService.getPatientPrescriptions();
      if (prescriptionRes.success) {
        setPrescriptions(prescriptionRes.prescriptions);
      }
    } catch (err) {
      setError(err.message);
      console.error("Error loading patient data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPrescription = (prescriptionId) => {
    prescriptionService.downloadPrescriptionPDF(prescriptionId);
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      const res = await appointmentService.cancelAppointment(
        appointmentId,
        "Patient cancelled"
      );
      if (res.success) {
        // Refresh appointments
        loadPatientData();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="dashboard-loading">Loading...</div>;

  return (
    <div className="patient-dashboard">
      <h1>Patient Dashboard</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => setActiveTab("dashboard")}
        >
          Overview
        </button>
        <button
          className={`tab ${activeTab === "appointments" ? "active" : ""}`}
          onClick={() => setActiveTab("appointments")}
        >
          Appointments
        </button>
        <button
          className={`tab ${activeTab === "prescriptions" ? "active" : ""}`}
          onClick={() => setActiveTab("prescriptions")}
        >
          Prescriptions
        </button>
        <button
          className={`tab ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          Profile
        </button>
      </div>

      {/* Dashboard Content */}
      {activeTab === "dashboard" && (
        <div className="dashboard-content">
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Total Appointments</h3>
              <p className="stat-number">{appointments.length}</p>
            </div>
            <div className="dashboard-card">
              <h3>Prescriptions</h3>
              <p className="stat-number">{prescriptions.length}</p>
            </div>
            <div className="dashboard-card">
              <h3>Upcoming Appointments</h3>
              <p className="stat-number">
                {appointments.filter(
                  (apt) =>
                    apt.status === "SCHEDULED" &&
                    new Date(apt.appointmentDate) > new Date()
                ).length}
              </p>
            </div>
          </div>

          <div className="recent-section">
            <h3>Upcoming Appointments</h3>
            {appointments
              .filter((apt) => apt.status === "SCHEDULED")
              .slice(0, 5)
              .map((appointment) => (
                <div key={appointment._id} className="appointment-item">
                  <div>
                    <strong>
                      Dr. {appointment.doctorId.firstName}{" "}
                      {appointment.doctorId.lastName}
                    </strong>
                    <p>{new Date(appointment.appointmentDate).toLocaleString()}</p>
                    <small>{appointment.doctorId.specialization}</small>
                  </div>
                  <button
                    className="btn-sm btn-danger"
                    onClick={() => handleCancelAppointment(appointment._id)}
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === "appointments" && (
        <div className="appointment-list">
          <h3>Your Appointments</h3>
          {appointments.length === 0 ? (
            <p>No appointments found</p>
          ) : (
            <div className="appointments-grid">
              {appointments.map((appointment) => (
                <div key={appointment._id} className="appointment-card">
                  <div className="card-header">
                    <h4>
                      Dr. {appointment.doctorId.firstName}{" "}
                      {appointment.doctorId.lastName}
                    </h4>
                    <span className={`status ${appointment.status.toLowerCase()}`}>
                      {appointment.status}
                    </span>
                  </div>
                  <div className="card-body">
                    <p>
                      <strong>Date & Time:</strong>{" "}
                      {new Date(appointment.appointmentDate).toLocaleString()}
                    </p>
                    <p>
                      <strong>Time Slot:</strong> {appointment.timeSlot}
                    </p>
                    <p>
                      <strong>Reason:</strong> {appointment.reason}
                    </p>
                    <p>
                      <strong>Specialization:</strong>{" "}
                      {appointment.doctorId.specialization}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Prescriptions Tab */}
      {activeTab === "prescriptions" && (
        <div className="prescription-list">
          <h3>Your Prescriptions</h3>
          {prescriptions.length === 0 ? (
            <p>No prescriptions found</p>
          ) : (
            <div className="prescriptions-grid">
              {prescriptions.map((prescription) => (
                <div key={prescription._id} className="prescription-card">
                  <div className="card-header">
                    <h4>
                      Dr. {prescription.doctorId.firstName}{" "}
                      {prescription.doctorId.lastName}
                    </h4>
                    <span className="status-active">Active</span>
                  </div>
                  <div className="card-body">
                    <p>
                      <strong>Condition:</strong>{" "}
                      {prescription.diagnosis.condition || "N/A"}
                    </p>
                    <p>
                      <strong>Issued:</strong>{" "}
                      {new Date(prescription.issuedAt).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Medicines:</strong> {prescription.medicines.length}
                    </p>
                    <div className="medicines-list">
                      {prescription.medicines.map((med, idx) => (
                        <div key={idx} className="medicine-item">
                          <strong>{med.name}</strong> - {med.dosage}
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    className="btn-download"
                    onClick={() =>
                      handleDownloadPrescription(prescription._id)
                    }
                  >
                    Download PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <div className="profile-section">
          <h3>My Profile</h3>
          {profile && (
            <div className="profile-info">
              <div className="profile-item">
                <label>Name:</label>
                <span>
                  {profile.firstName} {profile.lastName}
                </span>
              </div>
              <div className="profile-item">
                <label>Email:</label>
                <span>{user?.email}</span>
              </div>
              <div className="profile-item">
                <label>Phone:</label>
                <span>{profile.contactNumber}</span>
              </div>
              <div className="profile-item">
                <label>Date of Birth:</label>
                <span>{new Date(profile.dateOfBirth).toLocaleDateString()}</span>
              </div>
              <div className="profile-item">
                <label>Gender:</label>
                <span>{profile.gender}</span>
              </div>
              <div className="profile-item">
                <label>Address:</label>
                <span>
                  {profile.address?.street}, {profile.address?.city},{" "}
                  {profile.address?.state}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;
