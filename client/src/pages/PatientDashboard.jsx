import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    reason: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  // Add state to track if appointment was recently updated
  const [showUpdateNotification, setShowUpdateNotification] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  // When fetching appointments, compare with previous state to detect changes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAppointments();
    }, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/appointments');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await axios.post('/api/appointments', formData);
      setAppointments([...appointments, response.data]);
      setSuccess('Appointment reserved successfully!');
      setShowModal(false);
      setFormData({ date: '', time: '', reason: '' });
      fetchAppointments();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to reserve appointment');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      confirmed: 'badge-confirmed',
      cancelled: 'badge-cancelled'
    };
    return badges[status] || 'badge-pending';
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1>Patient Dashboard</h1>
          <div className="header-actions">
            <span className="user-info">Welcome, {user?.name}</span>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>My Appointments</h2>
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              + Reserve Appointment
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {loading ? (
            <div className="empty-state">Loading appointments...</div>
          ) : appointments.length === 0 ? (
            <div className="empty-state">
              <h3>No appointments yet</h3>
              <p>Click "Reserve Appointment" to book your first appointment</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{new Date(appointment.date).toLocaleDateString()}</td>
                    <td>{appointment.time}</td>
                    <td>{appointment.reason || 'General checkup'}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Reserve Appointment</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  min={today}
                />
              </div>
              <div className="form-group">
                <label>Time</label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Reason</label>
                <select
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a reason</option>
                  <option value="Routine Dental Check-up">Routine Dental Check-up</option>
                  <option value="Tooth Cleaning (Oral Prophylaxis)">Tooth Cleaning (Oral Prophylaxis)</option>
                  <option value="Toothache / Dental Pain">Toothache / Dental Pain</option>
                  <option value="Dental Filling">Dental Filling</option>
                  <option value="Tooth Extraction">Tooth Extraction</option>
                  <option value="Gum Treatment">Gum Treatment</option>
                  <option value="Wisdom Tooth Consultation">Wisdom Tooth Consultation</option>
                  <option value="Braces / Orthodontic Consultation">Braces / Orthodontic Consultation</option>
                  <option value="Dental X-ray">Dental X-ray</option>
                  <option value="Broken or Chipped Tooth">Broken or Chipped Tooth</option>
                  <option value="Tooth Sensitivity">Tooth Sensitivity</option>
                  <option value="Crown or Bridge Consultation">Crown or Bridge Consultation</option>
                  <option value="Dentures (Fitting / Adjustment)">Dentures (Fitting / Adjustment)</option>
                  <option value="Follow-up Visit">Follow-up Visit</option>
                  <option value="Emergency Dental Care">Emergency Dental Care</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              {error && <div className="error-message">{error}</div>}
              <button type="submit" className="btn btn-primary">
                Reserve
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Show notification banner if appointments changed */}
      {showUpdateNotification && (
        <div className="card" style={{ background: '#d1ecf1', border: '1px solid #bee5eb' }}>
          <strong>📢 Your appointment has been updated by the administrator!</strong>
          <button onClick={() => setShowUpdateNotification(false)}>Dismiss</button>
        </div>
      )}
    </div>
  );
};

export default PatientDashboard;

