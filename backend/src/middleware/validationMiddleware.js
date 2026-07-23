const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      status: 'error', 
      errors: errors.array().map(err => ({ field: err.path, message: err.msg })) 
    });
  }
  next();
};

const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .custom(async (value) => {
      if (getIsMongoConnected()) {
        const user = await User.findOne({ email: value.toLowerCase() });
        if (user) {
          throw new Error('Email is already registered');
        }
      } else {
        const user = memoryDb.users.find(u => u.email.toLowerCase() === value.toLowerCase());
        if (user) {
          throw new Error('Email is already registered');
        }
      }
      return true;
    }),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number')
    .matches(/[a-zA-Z]/).withMessage('Password must contain at least one letter'),
  body('role')
    .optional()
    .isIn(['Admin', 'Business Analyst', 'Manager']).withMessage('Invalid role selection'),
  handleValidationErrors
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const changePasswordValidation = [
  body('oldPassword')
    .notEmpty().withMessage('Old password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
    .matches(/\d/).withMessage('New password must contain at least one number')
    .matches(/[a-zA-Z]/).withMessage('New password must contain at least one letter'),
  handleValidationErrors
];

module.exports = {
  registerValidation,
  loginValidation,
  changePasswordValidation
};
