const userService = require('../services/user.service');

// Middleware xác thực user từ Google token
// Trong thực tế, bạn sẽ verify Google JWT token ở đây
// Hiện tại mình giả lập với userId từ header
const authenticateUser = async (req, res, next) => {
  try {
    // Lấy user ID từ header (trong thực tế sẽ là từ JWT token)
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      return res.status(401).json({ error: 'Thiếu thông tin xác thực' });
    }

    // Kiểm tra user có tồn tại không
    const user = await userService.getUserById(userId);
    
    if (!user) {
      return res.status(401).json({ error: 'User không tồn tại' });
    }

    // Gắn thông tin user vào request
    req.user = user;
    req.userId = userId;
    
    next();
  } catch (error) {
    console.error('Lỗi xác thực:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

module.exports = { authenticateUser };
