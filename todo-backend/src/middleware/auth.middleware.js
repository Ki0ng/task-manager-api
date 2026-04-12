const userService = require('../features/shared/user.service');

const authenticateUser = async (req, res, next) => {
  try {
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      return res.status(401).json({ error: 'Thiếu thông tin xác thực' });
    }

    const user = await userService.getUserById(userId);
    
    if (!user) {
      return res.status(401).json({ error: 'User không tồn tại' });
    }

    req.user = user;
    req.userId = userId;
    
    next();
  } catch (error) {
    console.error('Lỗi xác thực:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

module.exports = { authenticateUser };
