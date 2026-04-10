const authService = require('./auth.service');
const ResponseUtil = require('../../utils/response');
const { validateAuth } = require('../../validators/auth.validator');

class AuthController {
  // Đăng ký user mới
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      ResponseUtil.success(res, result, 'Đăng ký thành công', 201);
    } catch (error) {
      if (error.message.includes('Email đã được sử dụng')) {
        ResponseUtil.error(res, error.message, 409);
      } else if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Đăng ký thất bại', 500, error.message);
      }
    }
  }

  // Đăng nhập
  async login(req, res) {
    try {
      const result = await authService.login(req.body);
      ResponseUtil.success(res, result, 'Đăng nhập thành công');
    } catch (error) {
      if (error.message.includes('Email hoặc mật khẩu không đúng') || 
          error.message.includes('Tài khoản này đăng nhập qua Google')) {
        ResponseUtil.error(res, error.message, 401);
      } else if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Đăng nhập thất bại', 500, error.message);
      }
    }
  }

  // Refresh token
  async refreshToken(req, res) {
    try {
      const { token } = req.body;
      if (!token) {
        return ResponseUtil.error(res, 'Token is required', 400);
      }
      
      const newToken = await authService.refreshToken(token);
      ResponseUtil.success(res, { token: newToken }, 'Token được refresh thành công');
    } catch (error) {
      ResponseUtil.error(res, error.message, 401);
    }
  }

  // Google OAuth login
  async googleLogin(req, res) {
    try {
      const result = await authService.googleLogin(req.body);
      ResponseUtil.success(res, result, 'Đăng nhập Google thành công');
    } catch (error) {
      if (error.message.includes('Validation failed')) {
        ResponseUtil.validationError(res, [error.message]);
      } else {
        ResponseUtil.error(res, 'Đăng nhập Google thất bại', 500, error.message);
      }
    }
  }

  // Lấy thông tin user
  async getProfile(req, res) {
    try {
      ResponseUtil.success(res, req.user, 'Lấy thông tin user thành công');
    } catch (error) {
      ResponseUtil.error(res, 'Không thể lấy thông tin user', 500, error.message);
    }
  }
}

module.exports = new AuthController();
