const userService = require('../features/shared/user.service');

// Middleware xác thực JWT token
const authenticateJWT = async (req, res, next) => {
  console.log('🔍 JWT Middleware called for:', req.method, req.url);
  try {
    // Lấy token từ header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>
    
    if (!token) {
      console.log('❌ No token found');
      return res.status(401).json({ error: 'Thiếu token xác thực' });
    }

    // Verify token
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Kiểm tra user có tồn tại không
    const user = await userService.getUserById(decoded.userId);
    
    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({ error: 'User không tồn tại' });
    }

    // Gắn thông tin user vào request
    req.user = user;
    req.userId = decoded.userId;
    
    console.log('✅ JWT Middleware success');
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token không hợp lệ' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token đã hết hạn' });
    } else {
      console.error('Lỗi xác thực:', error);
      res.status(500).json({ error: 'Lỗi server' });
    }
  }
};

// Middleware xác thực user từ Google token (cho development)
const authenticateUser = async (req, res, next) => {
  console.log('🔍 User Middleware called for:', req.method, req.url);
  try {
    // Lấy user ID từ header (trong thực tế sẽ là từ JWT token)
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      console.log('❌ No user-id found');
      return res.status(401).json({ error: 'Thiếu thông tin xác thực' });
    }

    // Kiểm tra user có tồn tại không
    const user = await userService.getUserById(userId);
    
    if (!user) {
      console.log('❌ User not found');
      return res.status(401).json({ error: 'User không tồn tại' });
    }

    // Gắn thông tin user vào request
    req.user = user;
    req.userId = userId;
    
    console.log('✅ User Middleware success');
    next();
  } catch (error) {
    console.error('Lỗi xác thực:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

// Middleware optional (không bắt buộc phải có token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return next(); // Không có token nhưng vẫn cho tiếp tục
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userService.getUserById(decoded.userId);
    
    if (user) {
      req.user = user;
      req.userId = decoded.userId;
    }
    
    next();
  } catch (error) {
    // Bỏ qua lỗi và tiếp tục
    next();
  }
};

module.exports = { 
  authenticateJWT, 
  authenticateUser, 
  optionalAuth 
};
