const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const googleService = require('../shared/google.service');
const ResponseUtil = require('../../utils/response');

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Đăng ký tài khoản mới
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 6
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Đăng ký thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *                 token:
 *                   type: string
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email đã được sử dụng
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Đăng nhập với email/password
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *                 token:
 *                   type: string
 *       401:
 *         description: Email hoặc mật khẩu không đúng
 */
router.post('/login', authController.login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh JWT token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token được refresh thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *       401:
 *         description: Token không hợp lệ
 */
router.post('/refresh', authController.refreshToken);

/**
 * @swagger
 * /auth/google/url:
 *   get:
 *     summary: Lấy URL xác thực Google
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: URL xác thực
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 */
router.get('/google/url', (req, res) => {
  try {
    const { state = 'login' } = req.query;
    const authUrl = googleService.getAuthUrl(state);
    ResponseUtil.success(res, { url: authUrl }, 'Lấy URL xác thực thành công');
  } catch (error) {
    ResponseUtil.error(res, 'Không thể lấy URL xác thực', 500, error.message);
  }
});

/**
 * @swagger
 * /auth/google/callback:
 *   post:
 *     summary: Google OAuth callback
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *             properties:
 *               code:
 *                 type: string
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *                 token:
 *                   type: string
 */
router.post('/google/callback', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return ResponseUtil.error(res, 'Authorization code is required', 400);
    }
    
    const userInfo = await googleService.getUserInfo(code);
    authController.googleLogin({ body: userInfo }, res);
  } catch (error) {
    ResponseUtil.error(res, 'Đăng nhập Google thất bại', 500, error.message);
  }
});

// Manual Google login for testing
/**
 * @swagger
 * /auth/google:
 *   post:
 *     summary: Đăng nhập/đăng ký với Google (Manual - cho testing)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               email:
 *                 type: string
 *               name:
 *                 type: string
 *               avatar:
 *                 type: string
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       500:
 *         description: Lỗi server
 */
router.post('/google', authController.googleLogin);

module.exports = router;
