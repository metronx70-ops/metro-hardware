'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES, USER_STATUS, USER_STATUS_LIST } = require('../config/constants');
const { generateSaltKey } = require('../utils/token');
const { isValidIndianMobile } = require('../utils/mobile');

const addressSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
  },
  { _id: true, timestamps: false }
);

const userSchema = new mongoose.Schema(
  {
    // Shop name. Trimmed, non-empty, max 30 chars.
    name: {
      type: String,
      required: [true, 'Shop name is required'],
      trim: true,
      maxlength: [30, 'Shop name cannot exceed 30 characters'],
      validate: {
        validator: (v) => typeof v === 'string' && v.trim().length > 0,
        message: 'Shop name cannot be empty',
      },
    },
    // Canonical 10-digit Indian mobile (starts 6-9). Stored normalized.
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      validate: {
        validator: isValidIndianMobile,
        message: 'Enter a valid Indian mobile number',
      },
    },
    // Optional contact email (used for approval notifications).
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'],
    },
    // Never returned by default queries; must be explicitly selected.
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.BUYER,
      index: true,
    },
    // Approval lifecycle for self-registered buyers.
    status: {
      type: String,
      enum: USER_STATUS_LIST,
      default: USER_STATUS.PENDING,
      index: true,
    },
    // Rotating this value invalidates all outstanding JWTs for the user.
    saltKey: { type: String, required: true, select: false, default: generateSaltKey },
    addresses: { type: [addressSchema], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password whenever it is set/changed.
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.rotateSaltKey = function rotateSaltKey() {
  this.saltKey = generateSaltKey();
  return this.saltKey;
};

module.exports = mongoose.model('User', userSchema);
