const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const {
  validateRegistration,
  validateLogin,
  validateChangePassword,
  validateForgotPasswordVerify,
  validateResetPassword,
} = require('../middleware/validationMiddleware');
const { authenticateToken } = require('../middleware/authMiddleware');

// POST /api/auth/register - Register new patient
router.post('/register', validateRegistration, authController.registerPatient);

// POST /api/auth/login - Login for patient, doctor, admin
router.post('/login', validateLogin, authController.login);

// POST /api/auth/forgot-password/verify - Verify email + phone before resetting password
router.post('/forgot-password/verify', validateForgotPasswordVerify, authController.verifyForgotPassword);

// POST /api/auth/forgot-password/reset - Reset password using verified token
router.post('/forgot-password/reset', validateResetPassword, authController.resetPassword);

// POST /api/auth/change-password - Change password while logged in
router.post('/change-password', authenticateToken, validateChangePassword, authController.changePassword);

// GET /api/auth/me - Get current user profile from token
router.get('/me', authenticateToken, authController.getCurrentUser);

// POST /api/auth/logout - Logout
router.post('/logout', authenticateToken, authController.logout);

module.exports = router;
