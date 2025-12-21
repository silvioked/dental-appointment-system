import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { philippineAddresses } from '../data/philippineAddresses';
import './Login.css';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    address: '',
    role: 'patient'
  });
  const [addressSelection, setAddressSelection] = useState({
    municipality: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddressChange = (value) => {
    setAddressSelection({ municipality: value });
    
    // Build complete address string
    const addressParts = [];
    if (value) addressParts.push(value);
    addressParts.push('Southern Leyte'); // Province is fixed
    
    setFormData({
      ...formData,
      address: addressParts.join(', ')
    });
  };

  const getMunicipalities = () => {
    return Object.keys(philippineAddresses['Southern Leyte'] || {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const result = await register(
      formData.email,
      formData.password,
      formData.name,
      formData.address,
      formData.role
    );

    if (result.success) {
      if (result.user.accountStatus === 'pending') {
        // Patient accounts need approval - show message and redirect to login
        setSuccess(result.message || 'Registration successful! Your account is pending admin approval.');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        // Administrator accounts are auto-approved
        navigate(result.user.role === 'administrator' ? '/admin' : '/patient');
      }
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Dental Appointment System</h1>
        <h2>Register</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your name"
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password (min 6 characters)"
              minLength={6}
            />
          </div>
          <div className="form-group">
            <label>Address</label>
            <div style={{ marginBottom: '10px', padding: '8px', background: '#f0f0f0', borderRadius: '0.3rem', fontSize: '14px' }}>
              <strong>Province:</strong> Southern Leyte
            </div>
            <select
              value={addressSelection.municipality}
              onChange={(e) => handleAddressChange(e.target.value)}
              required
            >
              <option value="">Select Municipality</option>
              {getMunicipalities().map((municipality) => (
                <option key={municipality} value={municipality}>
                  {municipality}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="patient">Patient</option>
              <option value="administrator">Administrator</option>
            </select>
          </div>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}
          {formData.role === 'patient' && (
            <div style={{ 
              padding: '10px', 
              background: '#fff3cd', 
              borderRadius: '0.3rem', 
              marginBottom: '15px',
              fontSize: '14px',
              color: '#856404'
            }}>
              ℹ️ Patient accounts require admin approval before you can access the system.
            </div>
          )}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="register-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

