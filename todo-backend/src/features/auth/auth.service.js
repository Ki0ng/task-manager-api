const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userService = require('../shared/user.service');
const { validateAuth } = require('../../validators/auth.validator');
const prisma = require('../../config/prisma');

class AuthService {
  // Đăng ký user mới
  async register(userData) {
    try {
      // Validate input
      const errors = validateAuth(userData, 'register');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      const { email, password, name } = userData;
      
      // Kiểm tra user đã tồn tại chưa
      const existingUser = await userService.getUserByEmail(email);
      if (existingUser) {
        throw new Error('Email đã được sử dụng');
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Tạo user mới
      const user = await userService.createLocalUser({
        email,
        password: hashedPassword,
        name
      });
      
      // Tạo JWT token
      const token = this.generateToken(user);
      
      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          createdAt: user.createdAt
        },
        token
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // Đăng nhập
  async login(credentials) {
    try {
      // Validate input
      const errors = validateAuth(credentials, 'login');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      const { email, password } = credentials;
      
      // Tìm user qua email
      const user = await userService.getUserByEmail(email);
      if (!user) {
        throw new Error('Email hoặc mật khẩu không đúng');
      }
      
      // Kiểm tra user có password không (local user)
      if (!user.password) {
        throw new Error('Tài khoản này đăng nhập qua Google. Vui lòng dùng Google OAuth');
      }
      
      // Kiểm tra password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Email hoặc mật khẩu không đúng');
      }
      
      // Tạo JWT token
      const token = this.generateToken(user);
      
      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          createdAt: user.createdAt
        },
        token
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Google OAuth login
  async googleLogin(googleUserData) {
    try {
      // Validate input
      const errors = validateAuth(googleUserData, 'googleAuth');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      const { id, email, name, avatar } = googleUserData;
      
      // Tìm hoặc tạo user
      const user = await userService.findOrCreateUser({ id, email, name, avatar });
      
      // Tạo JWT token
      const token = this.generateToken(user);
      
      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          createdAt: user.createdAt
        },
        token
      };
    } catch (error) {
      console.error('Google login error:', error);
      throw error;
    }
  }

  // Generate JWT token
  generateToken(user) {
    return jwt.sign(
      { 
        userId: user.id,
        email: user.email 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  // Verify JWT token
  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Token không hợp lệ');
    }
  }

  // Refresh token
  async refreshToken(token) {
    try {
      if (!token) {
        throw new Error('Token is required');
      }

      const decoded = this.verifyToken(token);
      const user = await userService.getUserById(decoded.userId);
      
      if (!user) {
        throw new Error('User không tồn tại');
      }
      
      return this.generateToken(user);
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    }
  }
}

module.exports = new AuthService();
