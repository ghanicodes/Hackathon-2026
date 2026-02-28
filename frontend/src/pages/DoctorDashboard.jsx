import React, { useState, useEffect } from "react";
import { doctorService, appointmentService, prescriptionService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/DoctorDashboard.css";

export const DoctorDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [aiDiagnosis, setAiDiagnosis] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({
    diagnosis: { condition: "", severity: "", notes: "" },
    medicines: [],
    tests: [],
    lifestyle: [],
    additionalNotes: "",
  });

  useEffect(() => {
    loadDoctorData();
  }, []);

  const loadDoctorData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load doctor profile
      const profileRes = await doctorService.getMyProfile();
      if (profileRes.success) {
        setProfile(profileRes.doctor);
      }

      // Load appointments
      const appointmentRes = await appointmentService.getDoctorAppointments();
      if (appointmentRes.success) {
        setAppointments(appointmentRes.appointments);
      }

      // Load prescriptions
      const prescriptionRes = await prescriptionService.getDoctorPrescriptions();
      if (prescriptionRes.success) {
        setPrescriptions(prescriptionRes.prescriptions);
      }
    } catch (err) {
      setError(err.message);
      console.error("Error loading doctor data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getAIDiagnosis = async (appointmentId) => {
    try {
      const res = await appointmentService.getAIDiagnosis(appointmentId);
      if (res.success) {
        setAiDiagnosis(res.diagnosis);
      } else {
        setAiDiagnosis(res.diagnosis || null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreatePrescription = async () => {
    if (!selectedAppointment) return;

    try {
      const res = await prescriptionService.createPrescription({
        appointmentId: selectedAppointment._id,
        ...prescriptionForm,
      });

      if (res.success) {
        // Reset form and reload
        setPrescriptionForm({
          diagnosis: { condition: "", severity: "", notes: "" },
          medicines: [],
          tests: [],
          lifestyle: [],
          additionalNotes: "",
        });
        setSelectedAppointment(null);
        setAiDiagnosis(null);
        await loadDoctorData();
        alert("Prescription created successfully!");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCompleteAppointment = async (appointmentId) => {
    try {
      const res = await appointmentService.completeAppointment(appointmentId, {});
      if (res.success) {
        await loadDoctorData();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="dashboard-loading">Loading...</div>;

  return (
    <div className="doctor-dashboard">
      <h1>Doctor Dashboard</h1>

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
          Appointments ({appointments.length})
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
              <h3>Today's Appointments</h3>
              <p className="stat-number">
                {appointments.filter((apt) => {
                  const apptDate = new Date(apt.appointmentDate);
                  const today = new Date();
                  return (
                    apptDate.toDateString() === today.toDateString() &&
                    apt.status === "SCHEDULED"
                  );
                }).length}
              </p>
            </div>
            <div className="dashboard-card">
              <h3>Total Appointments</h3>
              <p className="stat-number">{appointments.length}</p>
            </div>
            <div className="dashboard-card">
              <h3>Prescriptions Issued</h3>
              <p className="stat-number">{prescriptions.length}</p>
            </div>
            <div className="dashboard-card">
              <h3>Total Patients</h3>
              <p className="stat-number">{profile?.totalPatients || 0}</p>
            </div>
          </div>

          <div className="recent-section">
            <h3>Today's Schedule</h3>
            {appointments
              .filter((apt) => {
                const apptDate = new Date(apt.appointmentDate);
                const today = new Date();
                return (
                  apptDate.toDateString() === today.toDateString() &&
                  apt.status === "SCHEDULED"
                );
              })
              .map((appointment) => (
                <div key={appointment._id} className="appointment-item">
                  <div>
                    <strong>
                      {appointment.patientId.firstName}{" "}
                      {appointment.patientId.lastName}
                    </strong>
                    <p>{appointment.timeSlot}</p>
                    <small>{appointment.reason}</small>
                  </div>
                  <button
                    className="btn-sm btn-primary"
                    onClick={() => {
                      setSelectedAppointment(appointment);
                      setActiveTab("appointments");
                    }}
                  >
                    View Details
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === "appointments" && (
        <div className="appointment-section">
          <h3>Your Appointments</h3>

          {selectedAppointment && (
            <div className="appointment-detail-modal">
              <div className="modal-content">
                <button
                  className="close-btn"
                  onClick={() => setSelectedAppointment(null)}
                >
                  ×
                </button>

                <h4>Appointment Details</h4>
                <div className="detail-group">
                  <label>Patient:</label>
                  <span>
                    {selectedAppointment.patientId.firstName}{" "}
                    {selectedAppointment.patientId.lastName}
                  </span>
                </div>
                <div className="detail-group">
                  <label>Date & Time:</label>
                  <span>
                    {new Date(selectedAppointment.appointmentDate).toLocaleString()}
                  </span>
                </div>
                <div className="detail-group">
                  <label>Reason:</label>
                  <span>{selectedAppointment.reason}</span>
                </div>
                <div className="detail-group">
                  <label>Symptoms:</label>
                  <span>{selectedAppointment.symptoms.join(", ") || "None"}</span>
                </div>

                <div className="ai-diagnosis-section">
                  <h5>AI Diagnosis Assistance</h5>
                  <button
                    className="btn-primary"
                    onClick={() => getAIDiagnosis(selectedAppointment._id)}
                  >
                    Get AI Suggestion
                  </button>

                  {aiDiagnosis && (
                    <div className="diagnosis-result">
                      <p>
                        <strong>Probable Condition:</strong>{" "}
                        {aiDiagnosis.probable_condition}
                      </p>
                      <p>
                        <strong>Severity:</strong> {aiDiagnosis.severity}
                      </p>
                      <p>
                        <strong>Recommended Tests:</strong>{" "}
                        {aiDiagnosis.recommended_tests?.join(", ")}
                      </p>
                      <p>
                        <strong>Suggested Medications:</strong>{" "}
                        {aiDiagnosis.suggested_medication?.join(", ")}
                      </p>
                      <p className="disclaimer">
                        <em>{aiDiagnosis.disclaimer}</em>
                      </p>
                    </div>
                  )}
                </div>

                <div className="prescription-form">
                  <h5>Write Prescription</h5>

                  <div className="form-group">
                    <label>Condition:</label>
                    <input
                      type="text"
                      value={prescriptionForm.diagnosis.condition}
                      onChange={(e) =>
                        setPrescriptionForm({
                          ...prescriptionForm,
                          diagnosis: {
                            ...prescriptionForm.diagnosis,
                            condition: e.target.value,
                          },
                        })
                      }
                      placeholder="Enter condition"
                    />
                  </div>

                  <div className="form-group">
                    <label>Severity:</label>
                    <select
                      value={prescriptionForm.diagnosis.severity}
                      onChange={(e) =>
                        setPrescriptionForm({
                          ...prescriptionForm,
                          diagnosis: {
                            ...prescriptionForm.diagnosis,
                            severity: e.target.value,
                          },
                        })
                      }
                    >
                      <option value="">Select Severity</option>
                      <option value="MILD">Mild</option>
                      <option value="MODERATE">Moderate</option>
                      <option value="SEVERE">Severe</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Notes:</label>
                    <textarea
                      value={prescriptionForm.diagnosis.notes}
                      onChange={(e) =>
                        setPrescriptionForm({
                          ...prescriptionForm,
                          diagnosis: {
                            ...prescriptionForm.diagnosis,
                            notes: e.target.value,
                          },
                        })
                      }
                      placeholder="Additional notes"
                      rows="3"
                    />
                  </div>

                  <button
                    className="btn-success"
                    onClick={handleCreatePrescription}
                  >
                    Create Prescription
                  </button>
                  <button
                    className="btn-info"
                    onClick={() => handleCompleteAppointment(selectedAppointment._id)}
                  >
                    Mark as Completed
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="appointments-grid">
            {appointments.map((appointment) => (
              <div key={appointment._id} className="appointment-card">
                <div className="card-header">
                  <h4>
                    {appointment.patientId.firstName}{" "}
                    {appointment.patientId.lastName}
                  </h4>
                  <span className={`status ${appointment.status.toLowerCase()}`}>
                    {appointment.status}
                  </span>
                </div>
                <div className="card-body">
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(appointment.appointmentDate).toLocaleString()}
                  </p>
                  <p>
                    <strong>Reason:</strong> {appointment.reason}
                  </p>
                  <p>
                    <strong>Symptoms:</strong>{" "}
                    {appointment.symptoms.join(", ") || "None"}
                  </p>
                </div>
                <button
                  className="btn-view"
                  onClick={() => setSelectedAppointment(appointment)}
                >
                  View & Treat
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Prescriptions Tab */}
      {activeTab === "prescriptions" && (
        <div className="prescription-list">
          <h3>Prescriptions Issued</h3>
          {prescriptions.length === 0 ? (
            <p>No prescriptions issued yet</p>
          ) : (
            <div className="prescriptions-grid">
              {prescriptions.map((prescription) => (
                <div key={prescription._id} className="prescription-card">
                  <h4>{prescription.patientId.firstName} {prescription.patientId.lastName}</h4>
                  <p>
                    <strong>Condition:</strong>{" "}
                    {prescription.diagnosis.condition}
                  </p>
                  <p>
                    <strong>Issued:</strong>{" "}
                    {new Date(prescription.issuedAt).toLocaleDateString()}
                  </p>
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
                  Dr. {profile.firstName} {profile.lastName}
                </span>
              </div>
              <div className="profile-item">
                <label>Specialization:</label>
                <span>{profile.specialization}</span>
              </div>
              <div className="profile-item">
                <label>License Number:</label>
                <span>{profile.licenseNumber}</span>
              </div>
              <div className="profile-item">
                <label>Years of Experience:</label>
                <span>{profile.yearsOfExperience}</span>
              </div>
              <div className="profile-item">
                <label>Consultation Fee:</label>
                <span>₹{profile.consultationFee}</span>
              </div>
              <div className="profile-item">
                <label>Rating:</label>
                <span>★ {profile.averageRating}/5</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
