const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

const JWT_SECRET = process.env.JWT_SECRET || 'nexora_ai_super_secret_jwt_key_2026';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'nexora_ai_super_secret_refresh_key_2026';

const generateTokens = (user) => {
  const userId = user._id || user.id;
  const accessToken = jwt.sign(
    { id: userId, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign(
    { id: userId },
    REFRESH_SECRET,
    { expiresIn: '7d' }
  );
  return { accessToken, refreshToken };
};

const setCookieToken = (res, refreshToken) => {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedRole = role || 'Business Analyst';

    let user;
    if (getIsMongoConnected()) {
      user = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: assignedRole,
        isVerified: false
      });
    } else {
      user = {
        id: `user-${Date.now()}`,
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: assignedRole,
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      memoryDb.users.push(user);
    }

    const { accessToken, refreshToken } = generateTokens(user);
    setCookieToken(res, refreshToken);

    res.status(201).json({
      status: 'success',
      accessToken,
      refreshToken,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage || '',
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    let user;

    if (getIsMongoConnected()) {
      user = await User.findOne({ email: email.toLowerCase() });
    } else {
      user = memoryDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    setCookieToken(res, refreshToken);

    res.status(200).json({
      status: 'success',
      accessToken,
      refreshToken,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage || '',
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res) => {
  res.clearCookie('refreshToken');
  res.status(200).json({ status: 'success', message: 'Logged out successfully' });
};

exports.getProfile = async (req, res) => {
  res.status(200).json({
    status: 'success',
    user: req.user
  });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, profileImage } = req.body;
    const userId = req.user.id;

    let updatedUser;
    if (getIsMongoConnected()) {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { name, profileImage },
        { new: true, runValidators: true }
      ).select('-password');
    } else {
      const idx = memoryDb.users.findIndex(u => u.id === userId);
      if (idx !== -1) {
        memoryDb.users[idx].name = name || memoryDb.users[idx].name;
        memoryDb.users[idx].profileImage = profileImage || memoryDb.users[idx].profileImage;
        updatedUser = memoryDb.users[idx];
      }
    }

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      status: 'success',
      user: {
        id: updatedUser._id || updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        profileImage: updatedUser.profileImage || '',
        isVerified: updatedUser.isVerified
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;
    let user;

    if (getIsMongoConnected()) {
      user = await User.findById(userId);
    } else {
      user = memoryDb.users.find(u => u.id === userId);
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect old password' });
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    if (getIsMongoConnected()) {
      user.password = hashedNewPassword;
      await user.save();
    } else {
      const idx = memoryDb.users.findIndex(u => u.id === userId);
      if (idx !== -1) {
        memoryDb.users[idx].password = hashedNewPassword;
      }
    }

    res.status(200).json({ status: 'success', message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token not found' });
    }

    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    let user;

    if (getIsMongoConnected()) {
      user = await User.findById(decoded.id);
    } else {
      user = memoryDb.users.find(u => u.id === decoded.id);
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid refresh token signature' });
    }

    const tokens = generateTokens(user);
    setCookieToken(res, tokens.refreshToken);

    res.status(200).json({
      status: 'success',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage || '',
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    res.status(401).json({ message: 'Token expired or invalid signature' });
  }
};
