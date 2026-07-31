const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const prisma = require('../config/db');
const { generateAccessToken, generateRefreshToken, formatZodErrors } = require('../utils/helpers');
const smsService = require('../services/smsService');

const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'ayurvade_refresh_token_secret_2026_key';

// Mock OTP store: phone -> { otp, expires }
const otpStore = new Map();

// Zod schemas for validation
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const adminLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Register new customer
async function register(req, res, next) {
  try {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formatZodErrors(validation.error),
      });
    }

    const { email, phone, name, password } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email or phone number already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        phone,
        name,
        passwordHash,
      },
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Set refresh token in HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: 'lax',
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        token: accessToken,
        user: { id: user.id, name: user.name, email: user.email, phone: user.phone, loyaltyPoints: user.loyaltyPoints },
      },
    });
  } catch (error) {
    next(error);
  }
}

// Customer Login
async function login(req, res, next) {
  try {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formatZodErrors(validation.error),
      });
    }

    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token: accessToken,
        user: { id: user.id, name: user.name, email: user.email, phone: user.phone, loyaltyPoints: user.loyaltyPoints },
      },
    });
  } catch (error) {
    next(error);
  }
}

// Request OTP via SMS simulation
async function requestOtp(req, res, next) {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }

    // Generate 6 digit numeric code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 5 * 60 * 1000; // 5 mins

    otpStore.set(phone, { otp, expires });

    await smsService.sendOtp(phone, otp);

    return res.status(200).json({
      success: true,
      message: 'Verification OTP sent successfully via SMS.',
      data: process.env.NODE_ENV === 'development' ? { otp } : {}, // Return OTP in dev for easy testing
    });
  } catch (error) {
    next(error);
  }
}

// Verify OTP Login
async function verifyOtp(req, res, next) {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP are required.' });
    }

    const record = otpStore.get(phone);
    if (!record) {
      return res.status(401).json({ success: false, message: 'OTP request not found or expired.' });
    }

    if (Date.now() > record.expires) {
      otpStore.delete(phone);
      return res.status(401).json({ success: false, message: 'OTP expired. Please request a new one.' });
    }

    if (record.otp !== otp) {
      return res.status(401).json({ success: false, message: 'Invalid OTP entered.' });
    }

    otpStore.delete(phone);

    // Get or Create user
    let user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      // Create guest profile
      const passwordHash = await bcrypt.hash(Math.random().toString(), 10);
      user = await prisma.user.create({
        data: {
          phone,
          email: `${phone}@ayurvade.com`,
          name: `Guest-${phone.slice(-4)}`,
          passwordHash,
        },
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });

    return res.status(200).json({
      success: true,
      message: 'OTP verification successful',
      data: {
        token: accessToken,
        user: { id: user.id, name: user.name, email: user.email, phone: user.phone, loyaltyPoints: user.loyaltyPoints },
      },
    });
  } catch (error) {
    next(error);
  }
}

// Admin / Staff Login
async function loginAdmin(req, res, next) {
  try {
    const validation = adminLoginSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formatZodErrors(validation.error),
      });
    }

    const { email, password } = req.body;

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const accessToken = generateAccessToken(admin);
    const refreshToken = generateRefreshToken(admin);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });

    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      data: {
        token: accessToken,
        admin: { id: admin.id, username: admin.username, email: admin.email, role: admin.role },
      },
    });
  } catch (error) {
    next(error);
  }
}

// Refresh Tokens
async function refreshToken(req, res, next) {
  try {
    let token = req.cookies.refreshToken;
    if (!token && req.body.refreshToken) {
      token = req.body.refreshToken;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Refresh token missing.' });
    }

    const decoded = jwt.verify(token, REFRESH_SECRET);

    let user;
    if (decoded.role) {
      user = await prisma.admin.findUnique({ where: { id: decoded.id } });
    } else {
      user = await prisma.user.findUnique({ where: { id: decoded.id } });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'User session not found.' });
    }

    const newAccessToken = generateAccessToken(user);

    return res.status(200).json({
      success: true,
      data: { token: newAccessToken },
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
}

// Logout
async function logout(req, res, next) {
  res.clearCookie('refreshToken');
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

// User Address Management CRUD
async function getAddresses(req, res, next) {
  try {
    const userId = req.user.id;
    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' }
    });
    return res.status(200).json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
}

async function addAddress(req, res, next) {
  try {
    const userId = req.user.id;
    const { recipientName, phone, street, city, state, postalCode, country, isDefault } = req.body;

    if (!recipientName || !phone || !street || !city || !state || !postalCode) {
      return res.status(400).json({ success: false, message: 'All address fields are required.' });
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false }
      });
    }

    const newAddress = await prisma.address.create({
      data: {
        userId,
        recipientName,
        phone,
        street,
        city,
        state,
        postalCode,
        country: country || 'India',
        isDefault: isDefault === true || isDefault === 'true',
      }
    });

    return res.status(201).json({ success: true, data: newAddress });
  } catch (error) {
    next(error);
  }
}

async function updateAddress(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    const userId = req.user.id;
    const { recipientName, phone, street, city, state, postalCode, country, isDefault } = req.body;

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false }
      });
    }

    const updated = await prisma.address.update({
      where: { id },
      data: {
        recipientName,
        phone,
        street,
        city,
        state,
        postalCode,
        country,
        isDefault: isDefault !== undefined ? (isDefault === true || isDefault === 'true') : undefined,
      }
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteAddress(req, res, next) {
  try {
    const id = parseInt(req.params.id);
    await prisma.address.delete({ where: { id } });
    return res.status(200).json({ success: true, message: 'Address deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  requestOtp,
  verifyOtp,
  loginAdmin,
  refreshToken,
  logout,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
};

