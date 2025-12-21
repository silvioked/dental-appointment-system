import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments', 'verification', or 'users'
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [formData, setFormData] = useState({
    status: '',
    date: '',
    time: '',
    reason: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appointmentsRes, patientsRes, usersRes] = await Promise.all([
        axios.get('/api/appointments'),
        axios.get('/api/patients'),
        axios.get('/api/users')
      ]);
      setAppointments(appointmentsRes.data);
      setPatients(patientsRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (appointment) => {
    setSelectedAppointment(appointment);
    setFormData({
      status: appointment.status,
      date: appointment.date,
      time: appointment.time,
      reason: appointment.reason || ''
    });
    setShowEditModal(true);
    setError('');
    setSuccess('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const { reason, ...updateData } = formData; // Exclude reason from update
      const response = await axios.put(
        `/api/appointments/${selectedAppointment.id}`,
        updateData
      );
      setAppointments(
        appointments.map((a) => (a.id === response.data.id ? response.data : a))
      );
      setSuccess('Appointment updated successfully!');
      setShowEditModal(false);
      setSelectedAppointment(null);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to update appointment');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) {
      return;
    }

    try {
      await axios.delete(`/api/appointments/${id}`);
      setAppointments(appointments.filter((a) => a.id !== id));
      setSuccess('Appointment deleted successfully!');
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to delete appointment');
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

  const getPatientName = (patientId) => {
    const patient = patients.find((p) => p.id === patientId);
    return patient ? patient.name : 'Unknown';
  };

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      await axios.put(`/api/users/${userId}/status`, { accountStatus: newStatus });
      setUsers(users.map(u => u.id === userId ? { ...u, accountStatus: newStatus } : u));
      setSuccess(`User account ${newStatus} successfully!`);
      fetchData(); // Refresh data
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`/api/users/${userId}`);
      setUsers(users.filter(u => u.id !== userId));
      setSuccess('User deleted successfully!');
      fetchData(); // Refresh data
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to delete user');
    }
  };

  const getAccountStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      approved: 'badge-confirmed',
      rejected: 'badge-cancelled'
    };
    return badges[status] || 'badge-pending';
  };

  const pendingPatients = users.filter(u => u.role === 'patient' && u.accountStatus === 'pending');
  const rejectedPatients = users.filter(u => u.role === 'patient' && u.accountStatus === 'rejected');
  const patientsToVerify = [...pendingPatients, ...rejectedPatients];
  const pendingPatientsCount = pendingPatients.length;

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1>Administrator Dashboard</h1>
          <div className="header-actions">
            <span className="user-info">Welcome, {user?.name}</span>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        {error && (
          <div className="card">
            <div className="error-message">{error}</div>
          </div>
        )}
        {success && (
          <div className="card">
            <div className="success-message">{success}</div>
          </div>
        )}

        {/* Tabs */}
        <div className="card" style={{ padding: '10px 30px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('appointments')}
              className={`btn ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '10px 20px' }}
            >
              Appointments
            </button>
            <button
              onClick={() => setActiveTab('verification')}
              className={`btn ${activeTab === 'verification' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '10px 20px', position: 'relative' }}
            >
              Patient Verification
              {patientsToVerify.length > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  background: '#dc3545',
                  color: 'white',
                  borderRadius: '0.3rem',
                  width: '22px',
                  height: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {patientsToVerify.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '10px 20px' }}
            >
              User Management
            </button>
          </div>
        </div>

        {/* Appointments Tab */}
        {activeTab === 'appointments' && (
          <div className="card">
            <h2>All Appointments</h2>

          {loading ? (
            <div className="empty-state">Loading appointments...</div>
          ) : appointments.length === 0 ? (
            <div className="empty-state">
              <h3>No appointments found</h3>
              <p>Appointments will appear here once patients make reservations</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{getPatientName(appointment.patientId)}</td>
                    <td>{new Date(appointment.date).toLocaleDateString()}</td>
                    <td>{appointment.time}</td>
                    <td>{appointment.reason || 'General checkup'}</td>
                    <td>
                      <span className={`badge ${getStatusBadge(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => handleEdit(appointment)}
                        className="btn btn-success"
                        style={{ marginRight: '10px', padding: '6px 12px', fontSize: '14px' }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(appointment.id)}
                        className="btn btn-danger"
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          </div>
        )}

        {/* Patient Verification Tab */}
        {activeTab === 'verification' && (
          <div className="card">
            <h2>Patient Account Verification</h2>
            <p style={{ color: '#666', marginBottom: '20px' }}>
              Review and verify patient account registrations. Approve or reject patient accounts to grant or deny access to the system.
            </p>

            {loading ? (
              <div className="empty-state">Loading patients...</div>
            ) : patientsToVerify.length === 0 ? (
              <div className="empty-state">
                <h3>No patients requiring verification</h3>
                <p>All patient accounts have been reviewed. New patient registrations will appear here for verification.</p>
              </div>
            ) : (
              <>
                {pendingPatientsCount > 0 && (
                  <div style={{ 
                    background: '#fff3cd', 
                    border: '1px solid #ffc107', 
                    borderRadius: '0.3rem', 
                    padding: '15px', 
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <span style={{ fontSize: '20px' }}>⚠️</span>
                    <div>
                      <strong>{pendingPatientsCount} patient account(s) pending verification</strong>
                      <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
                        Please review and approve or reject these accounts.
                      </p>
                    </div>
                  </div>
                )}
                {rejectedPatients.length > 0 && (
                  <div style={{ 
                    background: '#f8d7da', 
                    border: '1px solid #dc3545', 
                    borderRadius: '0.3rem', 
                    padding: '15px', 
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <span style={{ fontSize: '20px' }}>ℹ️</span>
                    <div>
                      <strong>{rejectedPatients.length} rejected patient account(s)</strong>
                      <p style={{ margin: '5px 0 0 0', fontSize: '14px' }}>
                        You can re-approve these accounts if needed.
                      </p>
                    </div>
                  </div>
                )}
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Address</th>
                      <th>Registration Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientsToVerify.map((patient) => (
                      <tr key={patient.id}>
                        <td style={{ fontWeight: '600' }}>{patient.name}</td>
                        <td>{patient.email}</td>
                        <td>{patient.address || 'N/A'}</td>
                        <td>
                          {patient.createdAt 
                            ? new Date(patient.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })
                            : 'N/A'}
                        </td>
                        <td>
                          <span className={`badge ${getAccountStatusBadge(patient.accountStatus)}`}>
                            {patient.accountStatus || 'pending'}
                          </span>
                        </td>
                        <td>
                          {patient.accountStatus === 'pending' && (
                            <>
                              <button
                                onClick={() => handleUserStatusChange(patient.id, 'approved')}
                                className="btn btn-success"
                                style={{ marginRight: '10px', padding: '8px 16px', fontSize: '14px' }}
                              >
                                ✓ Approve
                              </button>
                              <button
                                onClick={() => handleUserStatusChange(patient.id, 'rejected')}
                                className="btn btn-danger"
                                style={{ padding: '8px 16px', fontSize: '14px' }}
                              >
                                ✗ Reject
                              </button>
                            </>
                          )}
                          {patient.accountStatus === 'rejected' && (
                            <button
                              onClick={() => handleUserStatusChange(patient.id, 'approved')}
                              className="btn btn-success"
                              style={{ padding: '8px 16px', fontSize: '14px' }}
                            >
                              ✓ Approve
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {/* User Management Tab */}
        {activeTab === 'users' && (
          <div className="card">
            <h2>User Management</h2>
            <p style={{ color: '#666', marginBottom: '20px' }}>
              View and manage all user accounts in the system. You can delete patient accounts. For approving or rejecting patient accounts, use the Patient Verification tab.
            </p>

            {loading ? (
              <div className="empty-state">Loading users...</div>
            ) : users.length === 0 ? (
              <div className="empty-state">
                <h3>No users found</h3>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>Role</th>
                    <th>Account Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((userItem) => (
                    <tr key={userItem.id}>
                      <td>{userItem.name}</td>
                      <td>{userItem.email}</td>
                      <td>{userItem.address || 'N/A'}</td>
                      <td>
                        <span className="badge" style={{
                          background: userItem.role === 'administrator' ? '#667eea' : '#28a745',
                          color: 'white'
                        }}>
                          {userItem.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getAccountStatusBadge(userItem.accountStatus)}`}>
                          {userItem.accountStatus || 'approved'}
                        </span>
                      </td>
                      <td>
                        {userItem.createdAt 
                          ? new Date(userItem.createdAt).toLocaleDateString()
                          : 'N/A'}
                      </td>
                      <td>
                        {userItem.role === 'patient' && (
                          <button
                            onClick={() => handleDeleteUser(userItem.id)}
                            className="btn btn-danger"
                            style={{ padding: '6px 12px', fontSize: '14px' }}
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {showEditModal && selectedAppointment && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Appointment</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Patient</label>
                <input
                  type="text"
                  value={getPatientName(selectedAppointment.patientId)}
                  disabled
                  style={{ background: '#f5f5f5' }}
                />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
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
                  disabled
                  style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
                >
                  <option value={formData.reason}>{formData.reason || 'N/A'}</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              {error && <div className="error-message">{error}</div>}
              <button type="submit" className="btn btn-primary">
                Update Appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

