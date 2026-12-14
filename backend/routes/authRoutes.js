const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const {
  validateRegistration,
  validateLogin,
  validateChangePassword,
  validateForgotPassword,
} = require('../middleware/validationMiddleware');
const { authenticateToken } = require('../middleware/authMiddleware');

// POST /api/auth/register - Register new patient
router.post('/register', validateRegistration, authController.registerPatient);

// POST /api/auth/login - Login for patient, doctor, admin
router.post('/login', validateLogin, authController.login);

// POST /api/auth/forgot-password - Reset forgotten password directly by email
router.post('/forgot-password', validateForgotPassword, authController.forgotPassword);

// POST /api/auth/change-password - Change password while logged in
router.post('/change-password', authenticateToken, validateChangePassword, authController.changePassword);

// GET /api/auth/me - Get current user profile from token
router.get('/me', authenticateToken, authController.getCurrentUser);

// POST /api/auth/logout - Logout
router.post('/logout', authenticateToken, authController.logout);

module.exports = router;
