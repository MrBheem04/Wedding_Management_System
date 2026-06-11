import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { sendEmail } from '../services/email.service.js';
import { JWT_SECRET, JWT_REFRESH_SECRET, OTP_DEBUG_MODE } from '../config/constants.js';

// Helpers
const generateAccessToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '15m' });
};

const generateRefreshToken = (id) => {
  return jwt.sign({ id }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email address already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role
    });

    res.status(201).json({
      status: 'success',
      message: 'Registration successful! Please login.'
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Login failed. Check your email and password.' });
    }

    // Admin logs in directly without 2FA OTP
    if (user.role === 'admin') {
      const accessToken = generateAccessToken(user._id);
      const refreshToken = generateRefreshToken(user._id);

      user.refreshToken = refreshToken;
      await user.save();

      return res.status(200).json({
        status: 'success',
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage
        }
      });
    }

    // 2FA OTP generation for customer, owner, vendor
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes expiry
    await user.save();

    console.log(`>>> [2FA] Login OTP for ${email}: ${otp}`);

    let debugMessage = '';
    if (OTP_DEBUG_MODE) {
      console.log(`>>> [DEBUG MODE] OTP for ${email}: ${otp} (SHOWN in UI)`);
      debugMessage = `Debug Mode is ON. Verification code is: ${otp}`;
    } else {
      await sendEmail({
        to: email,
        subject: '🔐 Smart Wedding – Your Login Verification Code',
        body: `Your login verification code is: ${otp}\n\nPlease enter this code to complete your login. It expires in 2 minutes.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)">
            <div style="background:linear-gradient(135deg,#b8860b,#ffd700);padding:32px;text-align:center">
              <h1 style="color:#fff;margin:0;font-size:24px;letter-spacing:1px">💍 Smart Wedding</h1>
              <p style="color:rgba(255,255,255,0.85);margin:8px 0 0">Login Verification</p>
            </div>
            <div style="padding:32px;text-align:center">
              <p style="color:#555;font-size:15px">Use the code below to complete your sign in:</p>
              <div style="background:#fff8e1;border:2px dashed #ffd700;border-radius:12px;padding:20px;margin:20px 0">
                <span style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#b8860b">${otp}</span>
              </div>
              <p style="color:#888;font-size:13px">This code expires in <strong>2 minutes</strong>. Do not share it with anyone.</p>
            </div>
            <div style="background:#f9f9f9;padding:16px;text-align:center;color:#aaa;font-size:12px">
              &copy; ${new Date().getFullYear()} Smart Wedding · hellosmartwedding@gmail.com
            </div>
          </div>`
      });
    }

    res.status(200).json({
      status: 'otp_required',
      tempUserId: user._id,
      message: debugMessage || 'A verification code has been sent to your email.'
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const { tempUserId, otp } = req.body;

    const user = await User.findById(tempUserId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Expiration check
    if (!user.otpExpires || new Date() > user.otpExpires) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }

    if (user.otpCode !== otp) {
      return res.status(400).json({ message: 'Invalid verification code.' });
    }

    // Clear OTP details
    user.otpCode = null;
    user.otpExpires = null;

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save();

    res.status(200).json({
      status: 'success',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage
      }
    });
  } catch (error) {
    next(error);
  }
};

export const resendOtp = async (req, res, next) => {
  try {
    const { tempUserId } = req.body;

    const user = await User.findById(tempUserId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 2 * 60 * 1000);
    await user.save();

    console.log(`>>> [RESEND] New OTP for ${user.email}: ${otp}`);

    let debugMessage = '';
    if (OTP_DEBUG_MODE) {
      debugMessage = `Debug Mode is ON. New verification code is: ${otp}`;
    } else {
      await sendEmail({
        to: user.email,
        subject: '🔄 Smart Wedding – New Verification Code',
        body: `Your new login verification code is: ${otp}\n\nThis code expires in 2 minutes.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)">
            <div style="background:linear-gradient(135deg,#b8860b,#ffd700);padding:32px;text-align:center">
              <h1 style="color:#fff;margin:0;font-size:24px;letter-spacing:1px">💍 Smart Wedding</h1>
              <p style="color:rgba(255,255,255,0.85);margin:8px 0 0">New Verification Code</p>
            </div>
            <div style="padding:32px;text-align:center">
              <p style="color:#555;font-size:15px">Here is your new verification code:</p>
              <div style="background:#fff8e1;border:2px dashed #ffd700;border-radius:12px;padding:20px;margin:20px 0">
                <span style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#b8860b">${otp}</span>
              </div>
              <p style="color:#888;font-size:13px">This code expires in <strong>2 minutes</strong>. Do not share it with anyone.</p>
            </div>
            <div style="background:#f9f9f9;padding:16px;text-align:center;color:#aaa;font-size:12px">
              &copy; ${new Date().getFullYear()} Smart Wedding · hellosmartwedding@gmail.com
            </div>
          </div>`
      });
    }

    res.status(200).json({
      status: 'success',
      message: debugMessage || 'A new code has been sent to your email.'
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'No account found with that email address.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes for password reset
    await user.save();

    console.log(`>>> [PASSWORD RESET] OTP for ${email}: ${otp}`);

    let debugMessage = '';
    if (OTP_DEBUG_MODE) {
      debugMessage = `Debug Mode is ON. Password Reset OTP is: ${otp}`;
    } else {
      await sendEmail({
        to: email,
        subject: '🔑 Smart Wedding – Password Reset Code',
        body: `Your password reset OTP is: ${otp}\n\nUse this code to reset your password. It expires in 10 minutes.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)">
            <div style="background:linear-gradient(135deg,#b8860b,#ffd700);padding:32px;text-align:center">
              <h1 style="color:#fff;margin:0;font-size:24px;letter-spacing:1px">💍 Smart Wedding</h1>
              <p style="color:rgba(255,255,255,0.85);margin:8px 0 0">Password Reset Request</p>
            </div>
            <div style="padding:32px;text-align:center">
              <p style="color:#555;font-size:15px">We received a request to reset your password. Use the code below:</p>
              <div style="background:#fff8e1;border:2px dashed #ffd700;border-radius:12px;padding:20px;margin:20px 0">
                <span style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#b8860b">${otp}</span>
              </div>
              <p style="color:#888;font-size:13px">This code expires in <strong>10 minutes</strong>. If you didn't request this, please ignore this email.</p>
            </div>
            <div style="background:#f9f9f9;padding:16px;text-align:center;color:#aaa;font-size:12px">
              &copy; ${new Date().getFullYear()} Smart Wedding · hellosmartwedding@gmail.com
            </div>
          </div>`
      });
    }

    res.status(200).json({
      status: 'success',
      message: debugMessage || 'An OTP has been sent to your email address.'
    });
  } catch (error) {
    next(error);
  }
};

export const verifyResetOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!user.otpExpires || new Date() > user.otpExpires) {
      return res.status(400).json({ message: 'OTP has expired.' });
    }

    if (user.otpCode !== otp) {
      return res.status(400).json({ message: 'Invalid OTP code.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'OTP verified successfully.'
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (!user.otpExpires || new Date() > user.otpExpires) {
      return res.status(400).json({ message: 'OTP has expired.' });
    }

    if (user.otpCode !== otp) {
      return res.status(400).json({ message: 'Invalid OTP code.' });
    }

    user.password = password; // pre-save hook hashes this
    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password reset successful! You can now log in.'
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully.'
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required.' });
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token.' });
    }

    const newAccessToken = generateAccessToken(user._id);
    res.status(200).json({
      accessToken: newAccessToken
    });
  } catch (error) {
    res.status(401).json({ message: 'Refresh token expired or invalid.' });
  }
};
