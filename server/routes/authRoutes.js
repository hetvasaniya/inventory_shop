const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateVerifyCode,
  validateResetPassword,
} = require('../middleware/validate');

// =====================
// Public Routes
// =====================

router.post(
  '/register',
  validateRegister,
  authController.registerShopAndOwner
);

router.post(
  '/login',
  validateLogin,
  authController.login
);

router.post(
  '/forgot-password',
  validateForgotPassword,
  authController.forgotPassword
);

router.post(
  '/verify-code',
  validateVerifyCode,
  authController.verifyResetCode
);

router.post(
  '/reset-password',
  validateResetPassword,
  authController.resetPassword
);

router.post(
  '/refresh',
  authController.refreshAccessToken
);

// =====================
// Protected Routes
// =====================

router.get(
  '/me',
  protect,
  authController.getMe
);

router.post(
  '/logout',
  protect,
  authController.logout
);

router.put(
  '/profile',
  protect,
  authController.updateProfile
);

router.put(
  '/shop',
  protect,
  authController.updateShop
);

// Owner-only Employee Management
router.get(
  '/employees',
  protect,
  authorize('owner'),
  authController.getEmployees
);

router.post(
  '/employees',
  protect,
  authorize('owner'),
  authController.createEmployee
);

router.patch(
  '/employees/:id/toggle',
  protect,
  authorize('owner'),
  authController.toggleEmployee
);

module.exports = router;