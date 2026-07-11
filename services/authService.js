const User = require('../models/User');
const AppError = require('../utils/AppError');
const generateToken = require('../utils/generateToken');

/**
 * Handles business logic for user registration.
 */
exports.registerUser = async (userData) => {
  const { name, email, password, role } = userData;

  // 1. Check if user already exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new AppError('User already exists with this email', 400);
  }

  // 2. Create the user (password is hashed in pre-save hook)
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'customer',
  });

  // 3. Generate token
  const token = generateToken(user._id);

  // 4. Return user info (excluding password) and token
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  };
};

/**
 * Handles business logic for user login.
 */
exports.loginUser = async (email, password) => {
  // 1. Find user by email, explicitly selecting the password field for comparison
  const user = await User.findOne({ email }).select('+password');
  
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // 2. Verify password
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  // 3. Generate token
  const token = generateToken(user._id);

  // 4. Return user info and token
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  };
};
