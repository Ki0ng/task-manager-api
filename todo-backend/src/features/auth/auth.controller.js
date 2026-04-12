const authService = require('./auth.service');
const googleService = require('../shared/google.service');
const ResponseUtil = require('../../utils/response');
const { validateAuth } = require('../../validators/auth.validator');

class AuthController {
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      ResponseUtil.success(res, result, 'Registration successful', 201);
    } catch (error) {
      if (error.message.includes('The email address has already been used.')) {
        ResponseUtil.error(res, error.message, 409);
      } else if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Registration failed', 500, error.message);
      }
    }
  }

  async login(req, res) {
    try {
      const result = await authService.login(req.body);
      ResponseUtil.success(res, result, 'Login successful');
    } catch (error) {
      if (error.message.includes('Incorrect email or password') || 
          error.message.includes('This account is logged in via Google.')) {
        ResponseUtil.error(res, error.message, 401);
      } else if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Login failed', 500, error.message);
      }
    }
  }

  async refreshToken(req, res) {
    try {
      const { token } = req.body;
      if (!token) {
        return ResponseUtil.error(res, 'Token is required', 400);
      }
      
      const newToken = await authService.refreshToken(token);
      ResponseUtil.success(res, { token: newToken }, 'Token refreshed successfully');
    } catch (error) {
      ResponseUtil.error(res, error.message, 401);
    }
  }

  async googleLogin(req, res) {
    try {
      const result = await authService.googleLogin(req.body);
      ResponseUtil.success(res, result, 'Google login successful');
    } catch (error) {
      if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Google login failed', 500, error.message);
      }
    }
  }

  async getGoogleUrl(req, res) {
    try {
      const { state = 'login' } = req.query;
      const authUrl = googleService.getAuthUrl(state);
      ResponseUtil.success(res, { url: authUrl }, 'Get auth URL successful');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot get auth URL', 500, error.message);
    }
  }

  async googleCallback(req, res) {
    try {
      const { code } = req.body;
      if (!code) {
        return ResponseUtil.error(res, 'Authorization code is required', 400);
      }
      
      const userInfo = await googleService.getUserInfo(code);
      const result = await authService.googleLogin(userInfo);
      ResponseUtil.success(res, result, 'Google login successful');
    } catch (error) {
      ResponseUtil.error(res, 'Google login failed', 500, error.message);
    }
  }

  async getProfile(req, res) {
    try {
      ResponseUtil.success(res, req.user, 'Get user profile successful');
    } catch (error) {
      ResponseUtil.error(res, 'Cannot get user profile', 500, error.message);
    }
  }
}

module.exports = new AuthController();
