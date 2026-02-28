import React, { useState, useEffect } from "react";
import { authService, patientService, appointmentService, doctorService } from "../services/api";
import "../styles/ReceptionistDashboard.css";

const ReceptionistDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showRegisterPatient, setShowRegisterPatient] = useState(false);
  const [showBookAppointment, setShowBookAppointment] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  // Form states
  const [newPatient, setNewPatient] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    dateOfBirth: "",
    gender: "MALE",
    contactNumber: "",
  });

  const [newAppointment, setNewAppointment] = useState({
    doctorId: "",
    patientId: "",
    appointmentDate: "",
    timeSlot: "",
    reason: "",
    symptoms: "",
    consultationMode: "IN_PERSON",
  });

  useEffect(() => {
    loadReceptionistData();
  }, []);

  const loadReceptionistData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load dashboard data
      const dashRes = await authService.getDashboard();
      if (dashRes.success) {
        setDashboardData(dashRes.data);
      }

      // Load patients
      const patRes = await patientService.getAllPatients();
      if (patRes.success) {
        setPatients(patRes.patients);
      }

      // Load doctors
      const docRes = await doctorService.getAllDoctors();
      if (docRes.success) {
        setDoctors(docRes.doctors);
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

  const handleRegisterPatient = async () => {
    try {
      const patientData = {
        ...newPatient,
        address: {},
        medicalHistory: {},
        emergencyContact: {},
        insuranceDetails: {},
      };

      const res = await patientService.registerPatient(patientData);

      if (res.success) {
        setShowRegisterPatient(false);
        setNewPatient({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          dateOfBirth: "",
          gender: "MALE",
          contactNumber: "",
        });
        await loadReceptionistData();
        alert("Patient registered successfully!");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBookAppointment = async () => {
    try {
      const appointmentData = {
        ...newAppointment,
        symptoms: newAppointment.symptoms.split(",").map((s) => s.trim()),
      };

      const res = await appointmentService.bookAppointment(appointmentData);

      if (res.success) {
        setShowBookAppointment(false);
        setNewAppointment({
          doctorId: "",
          patientId: "",
          appointmentDate: "",
          timeSlot: "",
          reason: "",
          symptoms: "",
          consultationMode: "IN_PERSON",
        });
        await loadReceptionistData();
        alert("Appointment booked successfully!");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSearchPatient = (query) => {
    if (query.trim() === "") {
      setSearchResults([]);
      return;
    }

    const results = patients.filter(
      (p) =>
        p.firstName.toLowerCase().includes(query.toLowerCase()) ||
        p.lastName.toLowerCase().includes(query.toLowerCase()) ||
        p.contactNumber.includes(query)
    );

    setSearchResults(results);
  };

  if (loading) return <div className="dashboard-loading">Loading...</div>;

  return (
    <div className="receptionist-dashboard">
      <h1>Receptionist Dashboard</h1>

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
      {activeTab === "dashboard" && dashboardData?.receptionist && (
        <div className="dashboard-content">
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Today's Appointments</h3>
              <p className="stat-number">
                {dashboardData.receptionist.totalAppointmentsToday}
              </p>
            </div>
            <div className="stat-card">
              <h3>Total Patients</h3>
              <p className="stat-number">
                {dashboardData.receptionist.totalPatients}
              </p>
            </div>
            <div className="stat-card">
              <h3>Available Doctors</h3>
              <p className="stat-number">
                {dashboardData.receptionist.totalDoctors}
              </p>
            </div>
          </div>

          <div className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button
                className="btn-primary"
                onClick={() => {
                  setShowRegisterPatient(!showRegisterPatient);
                  setShowBookAppointment(false);
                }}
              >
                Register Patient
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  setShowBookAppointment(!showBookAppointment);
                  setShowRegisterPatient(false);
                }}
              >
                Book Appointment
              </button>
            </div>
          </div>

          {/* Register Patient Form */}
          {showRegisterPatient && (
            <div className="form-section">
              <h4>Register New Patient</h4>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="First Name"
                  value={newPatient.firstName}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, firstName: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={newPatient.lastName}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, lastName: e.target.value })
                  }
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newPatient.email}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, email: e.target.value })
                  }
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newPatient.password}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, password: e.target.value })
                  }
                />
                <input
                  type="date"
                  placeholder="Date of Birth"
                  value={newPatient.dateOfBirth}
                  onChange={(e) =>
                    setNewPatient({
                      ...newPatient,
                      dateOfBirth: e.target.value,
                    })
                  }
                />
                <select
                  value={newPatient.gender}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, gender: e.target.value })
                  }
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                <input
                  type="tel"
                  placeholder="Contact Number"
                  value={newPatient.contactNumber}
                  onChange={(e) =>
                    setNewPatient({
                      ...newPatient,
                      contactNumber: e.target.value,
                    })
                  }
                />
              </div>
              <button className="btn-success" onClick={handleRegisterPatient}>
                Register Patient
              </button>
            </div>
          )}

          {/* Book Appointment Form */}
          {showBookAppointment && (
            <div className="form-section">
              <h4>Book Appointment</h4>
              <div className="form-grid">
                <div>
                  <label>Patient:</label>
                  <input
                    type="text"
                    placeholder="Search patient..."
                    onChange={(e) => handleSearchPatient(e.target.value)}
                  />
                  {searchResults.length > 0 && (
                    <select
                      onChange={(e) =>
                        setNewAppointment({
                          ...newAppointment,
                          patientId: e.target.value,
                        })
                      }
                    >
                      <option value="">Select Patient</option>
                      {searchResults.map((patient) => (
                        <option key={patient._id} value={patient._id}>
                          {patient.firstName} {patient.lastName} (
                          {patient.contactNumber})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <select
                  value={newAppointment.doctorId}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      doctorId: e.target.value,
                    })
                  }
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      Dr. {doctor.firstName} {doctor.lastName} (
                      {doctor.specialization})
                    </option>
                  ))}
                </select>

                <input
                  type="datetime-local"
                  value={newAppointment.appointmentDate}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      appointmentDate: e.target.value,
                    })
                  }
                />

                <input
                  type="time"
                  placeholder="Time Slot"
                  value={newAppointment.timeSlot}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      timeSlot: e.target.value,
                    })
                  }
                />

                <input
                  type="text"
                  placeholder="Reason for Visit"
                  value={newAppointment.reason}
                  onChange={(e) =>
                    setNewAppointment({ ...newAppointment, reason: e.target.value })
                  }
                />

                <input
                  type="text"
                  placeholder="Symptoms (comma-separated)"
                  value={newAppointment.symptoms}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      symptoms: e.target.value,
                    })
                  }
                />

                <select
                  value={newAppointment.consultationMode}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      consultationMode: e.target.value,
                    })
                  }
                >
                  <option value="IN_PERSON">In Person</option>
                  <option value="ONLINE">Online</option>
                  <option value="PHONE">Phone</option>
                </select>
              </div>
              <button className="btn-success" onClick={handleBookAppointment}>
                Book Appointment
              </button>
            </div>
          )}
        </div>
      )}

      {/* Patients Tab */}
      {activeTab === "patients" && (
        <div className="patients-section">
          <div className="section-header">
            <h3>Patient Management</h3>
            <button
              className="btn-primary"
              onClick={() => setShowRegisterPatient(!showRegisterPatient)}
            >
              {showRegisterPatient ? "Cancel" : "Register New Patient"}
            </button>
          </div>

          {showRegisterPatient && (
            <div className="form-section">
              <h4>Register New Patient</h4>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="First Name"
                  value={newPatient.firstName}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, firstName: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={newPatient.lastName}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, lastName: e.target.value })
                  }
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newPatient.email}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, email: e.target.value })
                  }
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newPatient.password}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, password: e.target.value })
                  }
                />
                <input
                  type="date"
                  placeholder="Date of Birth"
                  value={newPatient.dateOfBirth}
                  onChange={(e) =>
                    setNewPatient({
                      ...newPatient,
                      dateOfBirth: e.target.value,
                    })
                  }
                />
                <select
                  value={newPatient.gender}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, gender: e.target.value })
                  }
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
                <input
                  type="tel"
                  placeholder="Contact Number"
                  value={newPatient.contactNumber}
                  onChange={(e) =>
                    setNewPatient({
                      ...newPatient,
                      contactNumber: e.target.value,
                    })
                  }
                />
              </div>
              <button className="btn-success" onClick={handleRegisterPatient}>
                Register Patient
              </button>
            </div>
          )}

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Gender</th>
                <th>Date of Birth</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {patients.length === 0 ? (
                <tr>
                  <td colSpan="5">No patients registered</td>
                </tr>
              ) : (
                patients.map((patient) => (
                  <tr key={patient._id}>
                    <td>
                      {patient.firstName} {patient.lastName}
                    </td>
                    <td>{patient.contactNumber}</td>
                    <td>{patient.gender}</td>
                    <td>{new Date(patient.dateOfBirth).toLocaleDateString()}</td>
                    <td>{patient.userId?.email}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === "appointments" && (
        <div className="appointments-section">
          <div className="section-header">
            <h3>Appointment Management</h3>
            <button
              className="btn-primary"
              onClick={() => setShowBookAppointment(!showBookAppointment)}
            >
              {showBookAppointment ? "Cancel" : "Book Appointment"}
            </button>
          </div>

          {showBookAppointment && (
            <div className="form-section">
              <h4>Book Appointment</h4>
              <div className="form-grid">
                <div>
                  <label>Patient:</label>
                  <input
                    type="text"
                    placeholder="Search patient..."
                    onChange={(e) => handleSearchPatient(e.target.value)}
                  />
                  {searchResults.length > 0 && (
                    <select
                      onChange={(e) =>
                        setNewAppointment({
                          ...newAppointment,
                          patientId: e.target.value,
                        })
                      }
                    >
                      <option value="">Select Patient</option>
                      {searchResults.map((patient) => (
                        <option key={patient._id} value={patient._id}>
                          {patient.firstName} {patient.lastName} (
                          {patient.contactNumber})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <select
                  value={newAppointment.doctorId}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      doctorId: e.target.value,
                    })
                  }
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      Dr. {doctor.firstName} {doctor.lastName} (
                      {doctor.specialization})
                    </option>
                  ))}
                </select>
                <input
                  type="datetime-local"
                  value={newAppointment.appointmentDate}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      appointmentDate: e.target.value,
                    })
                  }
                />
                <input
                  type="time"
                  value={newAppointment.timeSlot}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      timeSlot: e.target.value,
                    })
                  }
                />
                <input
                  type="text"
                  placeholder="Reason for Visit"
                  value={newAppointment.reason}
                  onChange={(e) =>
                    setNewAppointment({ ...newAppointment, reason: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Symptoms (comma-separated)"
                  value={newAppointment.symptoms}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      symptoms: e.target.value,
                    })
                  }
                />
                <select
                  value={newAppointment.consultationMode}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      consultationMode: e.target.value,
                    })
                  }
                >
                  <option value="IN_PERSON">In Person</option>
                  <option value="ONLINE">Online</option>
                  <option value="PHONE">Phone</option>
                </select>
              </div>
              <button className="btn-success" onClick={handleBookAppointment}>
                Book Appointment
              </button>
            </div>
          )}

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
                  <td colSpan="5">No appointments scheduled</td>
                </tr>
              ) : (
                appointments.map((apt) => (
                  <tr key={apt._id}>
                    <td>
                      {apt.patientId?.firstName} {apt.patientId?.lastName}
                    </td>
                    <td>
                      Dr. {apt.doctorId?.firstName} {apt.doctorId?.lastName}
                    </td>
                    <td>{new Date(apt.appointmentDate).toLocaleString()}</td>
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
      )}
    </div>
  );
};

export default ReceptionistDashboard;
