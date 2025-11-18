const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/database');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];
  
  if (!token) {
    console.log('No token provided in request to:', req.path);
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.log('Token verification failed:', err.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Require Admin Role!" });
  }
  next();
};

const isDoctor = (req, res, next) => {
  if (req.user.role !== 'doctor' && req.user.role !== 'admin') {
    return res.status(403).json({ message: "Require Doctor Role!" });
  }
  next();
};

const verifyAdminPassword = async (req, res, next) => {
  const adminPassword = req.headers['x-admin-password'];
  
  if (!adminPassword) {
    console.log('No admin password provided for delete operation');
    return res.status(401).json({ message: "Admin password required for this operation" });
  }

  try {
    // Get the currently logged-in user's password hash from database
    const [users] = await db.query(
      `SELECT password_hash FROM users WHERE user_id = ?`,
      [req.user.id]
    );
    
    if (users.length === 0) {
      console.log('Logged-in user not found in database');
      return res.status(404).json({ message: "User not found" });
    }

    // Verify password matches the logged-in user's password
    const isValidPassword = await bcrypt.compare(adminPassword, users[0].password_hash);
    
    if (!isValidPassword) {
      console.log('Invalid password provided for user:', req.user.username);
      return res.status(401).json({ message: "Invalid password" });
    }

    console.log('Admin password verified successfully for user:', req.user.username);
    next();
  } catch (err) {
    console.error('Error verifying admin password:', err);
    return res.status(500).json({ message: "Error verifying admin password", error: err.message });
  }
};

module.exports = {
  verifyToken,
  isAdmin,
  isDoctor,
  verifyAdminPassword
};