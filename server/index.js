const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Data storage files
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize data files if they don't exist
function initializeData() {
  if (!fs.existsSync(USERS_FILE)) {
    const defaultUsers = [
      {
        id: '1',
        email: 'admin@dental.com',
        password: bcrypt.hashSync('admin123', 10),
        role: 'administrator',
        name: 'Admin User',
        accountStatus: 'approved'
      },
      {
        id: '2',
        email: 'patient@dental.com',
        password: bcrypt.hashSync('patient123', 10),
        role: 'patient',
        name: 'John Patient',
        accountStatus: 'approved'
      }
    ];
    fs.writeFileSync(USERS_FILE, JSON.stringify(defaultUsers, null, 2));
  } else {
    // Migrate existing users to include accountStatus
    const users = readUsers();
    let updated = false;
    users.forEach(user => {
      if (!user.accountStatus) {
        user.accountStatus = user.role === 'administrator' ? 'approved' : 'approved';
        updated = true;
      }
    });
    if (updated) {
      writeUsers(users);
    }
  }
  
  if (!fs.existsSync(APPOINTMENTS_FILE)) {
    fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify([], null, 2));
  }
}

initializeData();

// Helper functions
function readUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function readAppointments() {
  try {
    const data = fs.readFileSync(APPOINTMENTS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function writeAppointments(appointments) {
  fs.writeFileSync(APPOINTMENTS_FILE, JSON.stringify(appointments, null, 2));
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// Routes

// Authentication
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, address, role = 'patient' } = req.body;

    if (!email || !password || !name || !address) {
      return res.status(400).json({ error: 'Email, password, name, and address are required' });
    }

    const users = readUsers();
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Patients need admin approval, administrators are auto-approved
    const accountStatus = role === 'administrator' ? 'approved' : 'pending';
    
    const newUser = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      role,
      name,
      address,
      accountStatus,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeUsers(users);

    // Only issue token if account is approved (administrators)
    let token = null;
    if (accountStatus === 'approved') {
      token = jwt.sign(
        { id: newUser.id, email: newUser.email, role: newUser.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
    }

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
        address: newUser.address,
        accountStatus: newUser.accountStatus
      },
      message: role === 'patient' 
        ? 'Registration successful! Your account is pending admin approval.'
        : 'Registration successful!'
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = readUsers();
    const user = users.find(u => u.email === email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check account status
    const accountStatus = user.accountStatus || 'approved'; // Default for legacy users
    if (accountStatus === 'pending') {
      return res.status(403).json({ 
        error: 'Your account is pending admin approval. Please wait for verification.' 
      });
    }
    
    if (accountStatus === 'rejected') {
      return res.status(403).json({ 
        error: 'Your account has been rejected. Please contact the administrator.' 
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        address: user.address || '',
        accountStatus: accountStatus
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === req.user.id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    address: user.address || '',
    accountStatus: user.accountStatus || 'approved'
  });
});

// Appointments - Patient routes
app.get('/api/appointments', authenticateToken, (req, res) => {
  const appointments = readAppointments();
  
  if (req.user.role === 'patient') {
    const patientAppointments = appointments.filter(a => a.patientId === req.user.id);
    return res.json(patientAppointments);
  }
  
  // Administrator sees all appointments
  res.json(appointments);
});

app.post('/api/appointments', authenticateToken, requireRole('patient'), (req, res) => {
  try {
    const { date, time, reason } = req.body;

    if (!date || !time) {
      return res.status(400).json({ error: 'Date and time are required' });
    }

    const appointments = readAppointments();
    
    // Check for conflicts
    const conflict = appointments.find(
      a => a.date === date && a.time === time && a.status !== 'cancelled'
    );

    if (conflict) {
      return res.status(400).json({ error: 'Time slot already booked' });
    }

    const newAppointment = {
      id: uuidv4(),
      patientId: req.user.id,
      patientName: req.user.name || 'Unknown',
      date,
      time,
      reason: reason || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    appointments.push(newAppointment);
    writeAppointments(appointments);

    res.status(201).json(newAppointment);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Appointments - Administrator routes
app.put('/api/appointments/:id', authenticateToken, requireRole('administrator'), (req, res) => {
  try {
    const { id } = req.params;
    const { status, date, time, reason } = req.body;

    const appointments = readAppointments();
    const appointment = appointments.find(a => a.id === id);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Update appointment
    if (status) appointment.status = status;
    if (date) appointment.date = date;
    if (time) appointment.time = time;
    if (reason !== undefined) appointment.reason = reason;

    // When updating appointment, add edit history
    const updatedAppointment = {
      ...appointment,
      status: status || appointment.status,
      date: date || appointment.date,
      time: time || appointment.time,
      lastModifiedBy: 'admin',
      lastModifiedAt: new Date().toISOString(),
      modificationHistory: [
        ...(appointment.modificationHistory || []),
        {
          modifiedBy: req.user.name,
          modifiedAt: new Date().toISOString(),
          changes: { /* what changed */ }
        }
      ]
    };

    writeAppointments(appointments);

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/appointments/:id', authenticateToken, requireRole('administrator'), (req, res) => {
  try {
    const { id } = req.params;

    const appointments = readAppointments();
    const filtered = appointments.filter(a => a.id !== id);

    if (appointments.length === filtered.length) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    writeAppointments(filtered);

    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all patients (for admin)
app.get('/api/patients', authenticateToken, requireRole('administrator'), (req, res) => {
  const users = readUsers();
  const patients = users.filter(u => u.role === 'patient').map(u => ({
    id: u.id,
    email: u.email,
    name: u.name,
    address: u.address || '',
    accountStatus: u.accountStatus || 'approved',
    createdAt: u.createdAt
  }));
  res.json(patients);
});

// Get all users (for admin)
app.get('/api/users', authenticateToken, requireRole('administrator'), (req, res) => {
  const users = readUsers();
  const userList = users.map(u => ({
    id: u.id,
    email: u.email,
    name: u.name,
    address: u.address || '',
    role: u.role,
    accountStatus: u.accountStatus || 'approved',
    createdAt: u.createdAt
  }));
  res.json(userList);
});

// Update user account status (for admin)
app.put('/api/users/:id/status', authenticateToken, requireRole('administrator'), (req, res) => {
  try {
    const { id } = req.params;
    const { accountStatus } = req.body;

    if (!accountStatus || !['pending', 'approved', 'rejected'].includes(accountStatus)) {
      return res.status(400).json({ error: 'Valid account status is required (pending, approved, rejected)' });
    }

    const users = readUsers();
    const user = users.find(u => u.id === id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent admin from changing their own status
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot change your own account status' });
    }

    user.accountStatus = accountStatus;
    writeUsers(users);

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      address: user.address || '',
      role: user.role,
      accountStatus: user.accountStatus
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete user (for admin)
app.delete('/api/users/:id', authenticateToken, requireRole('administrator'), (req, res) => {
  try {
    const { id } = req.params;

    const users = readUsers();
    const user = users.find(u => u.id === id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent admin from deleting themselves
    if (user.id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const filtered = users.filter(u => u.id !== id);
    writeUsers(filtered);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

