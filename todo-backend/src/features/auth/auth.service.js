const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userService = require('../shared/user.service');
const { validateAuth } = require('../../validators/auth.validator');
const prisma = require('../../config/prisma');

class AuthService {
  async register(userData) {
    try {
      const errors = validateAuth(userData, 'register');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      const { email, password, name } = userData;
      
      const existingUser = await userService.getUserByEmail(email);
      if (existingUser) {
        throw new Error('Email đã được sử dụng');
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = await userService.createLocalUser({
        email,
        password: hashedPassword,
        name
      });
      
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

  async login(credentials) {
    try {
      const errors = validateAuth(credentials, 'login');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      const { email, password } = credentials;
      
      const user = await userService.getUserByEmail(email);
      if (!user) {
        throw new Error('Email hoặc mật khẩu không đúng');
      }
      
      if (!user.password) {
        throw new Error('Tài khoản này đăng nhập qua Google. Vui lòng dùng Google OAuth');
      }
      
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Email hoặc mật khẩu không đúng');
      }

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

  async googleLogin(googleUserData) {
    try {
      const errors = validateAuth(googleUserData, 'googleAuth');
      if (errors.length > 0) {
        throw new Error(`Validation failed: ${errors.join(', ')}`);
      }

      const { id, email, name, avatar } = googleUserData;
      
      const user = await userService.findOrCreateUser({ id, email, name, avatar });
      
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

  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error('Token không hợp lệ');
    }
  }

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
