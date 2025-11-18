
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { verifyToken, isAdmin, verifyAdminPassword } = require('../middleware/auth.middleware');
const db = require('../config/database');

// Get all roles (must come before /:user_id routes)
router.get('/roles', verifyToken, isAdmin, async (req, res) => {
  try {
    const [roles] = await db.query('SELECT * FROM roles');
    res.json(roles);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// List all users (admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [users] = await db.query('SELECT user_id, username, mobile, role_id, email FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a new user (admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  const { username, mobile, password, role_id, email } = req.body;
  if (!username || !mobile || !password || !role_id) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  try {
    const password_hash = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (username, mobile, password_hash, role_id, email) VALUES (?, ?, ?, ?, ?)',
      [username, mobile, password_hash, role_id, email]
    );
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ message: 'Username or mobile already exists' });
    } else {
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Reset user password (admin only) - must come before delete route
router.put('/:user_id/reset-password', verifyToken, isAdmin, async (req, res) => {
  console.log('Reset password route hit for user_id:', req.params.user_id);
  const { user_id } = req.params;
  const { password, adminPassword } = req.body;
  
  if (!adminPassword) {
    return res.status(400).json({ message: 'Admin password is required for verification' });
  }
  
  if (!password) {
    return res.status(400).json({ message: 'New password is required' });
  }
  
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long' });
  }
  
  try {
    // Verify admin password
    const [adminUser] = await db.query(
      'SELECT password_hash FROM users WHERE user_id = ?',
      [req.user.user_id]
    );
    
    if (!adminUser || adminUser.length === 0) {
      return res.status(404).json({ message: 'Admin user not found' });
    }
    
    const isAdminPasswordValid = await bcrypt.compare(adminPassword, adminUser[0].password_hash);
    
    if (!isAdminPasswordValid) {
      return res.status(401).json({ message: 'Invalid admin password' });
    }
    
    // Reset the target user's password
    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'UPDATE users SET password_hash = ? WHERE user_id = ?',
      [password_hash, user_id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log('Password reset successful for user_id:', user_id);
    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user details (admin only)
router.put('/:user_id', verifyToken, isAdmin, async (req, res) => {
  const { user_id } = req.params;
  const { username, mobile, email, role_id } = req.body;
  
  if (!username || !mobile || !role_id) {
    return res.status(400).json({ message: 'Username, mobile, and role are required' });
  }
  
  try {
    const [result] = await db.query(
      'UPDATE users SET username = ?, mobile = ?, email = ?, role_id = ? WHERE user_id = ?',
      [username, mobile, email || null, role_id, user_id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'User updated successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ message: 'Username or mobile already exists' });
    } else {
      console.error('Update user error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Delete a user (admin only)
router.delete('/:user_id', [verifyToken, isAdmin, verifyAdminPassword], async (req, res) => {
  const { user_id } = req.params;
  try {
    const [result] = await db.query('DELETE FROM users WHERE user_id = ?', [user_id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
