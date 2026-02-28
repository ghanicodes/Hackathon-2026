import React, { useState, useEffect } from "react";
import { authService, doctorService, patientService, appointmentService } from "../services/api";
import "../styles/AdminDashboard.css";

export const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [newDoctor, setNewDoctor] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    specialization: "GENERAL",
    licenseNumber: "",
    registrationNumber: "",
    yearsOfExperience: 0,
    contactNumber: "",
    consultationFee: 500,
  });

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load dashboard data
      const dashRes = await authService.getDashboard();
      if (dashRes.success) {
        setDashboardData(dashRes.data);
      }

      // Load doctors
      const docRes = await doctorService.getAllDoctors();
      if (docRes.success) {
        setDoctors(docRes.doctors);
      }

      // Load patients
      const patRes = await patientService.getAllPatients();
      if (patRes.success) {
        setPatients(patRes.patients);
      }

      // Load appointments
      const aptRes = await appointmentService.getAllAppointments();
      if (aptRes.success) {
        setAppointments(aptRes.appointments);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDoctor = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/doctors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
        body: JSON.stringify(newDoctor),
      });

      if (res.ok) {
        setShowAddDoctor(false);
        setNewDoctor({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          specialization: "GENERAL",
          licenseNumber: "",
          registrationNumber: "",
          yearsOfExperience: 0,
          contactNumber: "",
          consultationFee: 500,
        });
        await loadAdminData();
        alert("Doctor added successfully!");
      } else {
        const data = await res.json();
        setError(data.message);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="dashboard-loading">Loading...</div>;

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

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
          className={`tab ${activeTab === "doctors" ? "active" : ""}`}
          onClick={() => setActiveTab("doctors")}
        >
          Doctors
        </button>
        <button
          className={`tab ${activeTab === "patients" ? "active" : ""}`}
          onClick={() => setActiveTab("patients")}
        >
          Patients
        </button>
        <button
          className={`tab ${activeTab === "appointments" ? "active" : ""}`}
          onClick={() => setActiveTab("appointments")}
        >
          Appointments
        </button>
      </div>

      {/* Dashboard Content */}
      {activeTab === "dashboard" && dashboardData?.admin && (
        <div className="dashboard-content">
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Doctors</h3>
              <p className="stat-number">
                {dashboardData.admin.totalDoctors}
              </p>
            </div>
            <div className="stat-card">
              <h3>Total Patients</h3>
              <p className="stat-number">
                {dashboardData.admin.totalPatients}
              </p>
            </div>
            <div className="stat-card">
              <h3>Total Appointments</h3>
              <p className="stat-number">
                {dashboardData.admin.totalAppointments}
              </p>
            </div>
            <div className="stat-card">
              <h3>Completion Rate</h3>
              <p className="stat-number">
                {dashboardData.admin.appointmentCompletionRate}%
              </p>
            </div>
          </div>

          <div className="analytics-section">
            <h3>System Statistics</h3>
            <div className="stat-info">
              <p>
                <strong>Completed Appointments:</strong>{" "}
                {dashboardData.admin.completedAppointments}
              </p>
              <p>
                <strong>Pending Appointments:</strong>{" "}
                {dashboardData.admin.totalAppointments -
                  dashboardData.admin.completedAppointments}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Doctors Tab */}
      {activeTab === "doctors" && (
        <div className="doctors-section">
          <div className="section-header">
            <h3>Manage Doctors</h3>
            <button
              className="btn-primary"
              onClick={() => setShowAddDoctor(!showAddDoctor)}
            >
              {showAddDoctor ? "Cancel" : "Add Doctor"}
            </button>
          </div>

          {showAddDoctor && (
            <div className="form-section">
              <h4>Add New Doctor</h4>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="First Name"
                  value={newDoctor.firstName}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, firstName: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={newDoctor.lastName}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, lastName: e.target.value })
                  }
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newDoctor.email}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, email: e.target.value })
                  }
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newDoctor.password}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, password: e.target.value })
                  }
                />
                <select
                  value={newDoctor.specialization}
                  onChange={(e) =>
                    setNewDoctor({
                      ...newDoctor,
                      specialization: e.target.value,
                    })
                  }
                >
                  <option value="GENERAL">General</option>
                  <option value="CARDIOLOGY">Cardiology</option>
                  <option value="DERMATOLOGY">Dermatology</option>
                  <option value="ORTHOPEDICS">Orthopedics</option>
                  <option value="NEUROLOGY">Neurology</option>
                </select>
                <input
                  type="text"
                  placeholder="License Number"
                  value={newDoctor.licenseNumber}
                  onChange={(e) =>
                    setNewDoctor({
                      ...newDoctor,
                      licenseNumber: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="Registration Number"
                  value={newDoctor.registrationNumber}
                  onChange={(e) =>
                    setNewDoctor({
                      ...newDoctor,
                      registrationNumber: e.target.value,
                    })
                  }
                />
                <input
                  type="number"
                  placeholder="Years of Experience"
                  value={newDoctor.yearsOfExperience}
                  onChange={(e) =>
                    setNewDoctor({
                      ...newDoctor,
                      yearsOfExperience: parseInt(e.target.value),
                    })
                  }
                />
                <input
                  type="tel"
                  placeholder="Contact Number"
                  value={newDoctor.contactNumber}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, contactNumber: e.target.value })
                  }
                />
                <input
                  type="number"
                  placeholder="Consultation Fee"
                  value={newDoctor.consultationFee}
                  onChange={(e) =>
                    setNewDoctor({
                      ...newDoctor,
                      consultationFee: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <button className="btn-success" onClick={handleAddDoctor}>
                Add Doctor
              </button>
            </div>
          )}

          <div className="doctors-list">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Specialization</th>
                  <th>License</th>
                  <th>Contact</th>
                  <th>Fee</th>
                  <th>Total Patients</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td>
                      Dr. {doctor.firstName} {doctor.lastName}
                    </td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.licenseNumber}</td>
                    <td>{doctor.contactNumber}</td>
                    <td>₹{doctor.consultationFee}</td>
                    <td>{doctor.totalPatients}</td>
                    <td>⭐ {doctor.averageRating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Patients Tab */}
      {activeTab === "patients" && (
        <div className="patients-section">
          <h3>Manage Patients</h3>
          <div className="patients-list">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Contact</th>
                  <th>Gender</th>
                  <th>Date of Birth</th>
                </tr>
              </thead>
              <tbody>
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan="5">No patients found</td>
                  </tr>
                ) : (
                  patients.map((patient) => (
                    <tr key={patient._id}>
                      <td>
                        {patient.firstName} {patient.lastName}
                      </td>
                      <td>{patient.userId?.email}</td>
                      <td>{patient.contactNumber}</td>
                      <td>{patient.gender}</td>
                      <td>{new Date(patient.dateOfBirth).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === "appointments" && (
        <div className="appointments-section">
          <h3>All Appointments</h3>
          <div className="appointments-list">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan="5">No appointments found</td>
                  </tr>
                ) : (
                  appointments.map((apt) => (
                    <tr key={apt._id}>
                      <td>
                        {apt.patientId?.firstName}{" "}
                        {apt.patientId?.lastName}
                      </td>
                      <td>
                        Dr. {apt.doctorId?.firstName}{" "}
                        {apt.doctorId?.lastName}
                      </td>
                      <td>
                        {new Date(apt.appointmentDate).toLocaleString()}
                      </td>
                      <td>
                        <span className={`status ${apt.status.toLowerCase()}`}>
                          {apt.status}
                        </span>
                      </td>
                      <td>{apt.reason}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
