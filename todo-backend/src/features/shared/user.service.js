const prisma = require('../../config/prisma');

class UserService {
  // Tạo hoặc tìm user (cho Google OAuth)
  async findOrCreateUser(userData) {
    const { id, email, name, avatar } = userData;
    
    // Tìm user theo email
    let user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
      // Tạo user mới
      user = await prisma.user.create({
        data: {
          id,
          email,
          name,
          avatar
        }
      });
    }
    
    return user;
  }
  
  // Tạo local user (email/password)
  async createLocalUser(userData) {
    const { email, password, name } = userData;
    
    return await prisma.user.create({
      data: {
        email,
        password,
        name
      }
    });
  }
  
  // Tìm user theo email
  async getUserByEmail(email) {
    if (!email) {
      throw new Error('Email is required');
    }
    return await prisma.user.findUnique({
      where: { email: email }
    });
  }
  
  // Lấy user theo ID
  async getUserById(id) {
    return await prisma.user.findUnique({
      where: { id }
    });
  }
  
  // Cập nhật thông tin user
  async updateUser(id, userData) {
    const { name, avatar } = userData;
    
    return await prisma.user.update({
      where: { id },
      data: {
        name,
        avatar
      }
    });
  }
  
  // Xóa user
  async deleteUser(id) {
    return await prisma.user.delete({
      where: { id }
    });
  }
  
  // Đổi mật khẩu
  async changePassword(id, oldPassword, newPassword) {
    const user = await prisma.user.findUnique({
      where: { id }
    });
    
    if (!user || !user.password) {
      throw new Error('User không tồn tại hoặc không có mật khẩu');
    }
    
    const bcrypt = require('bcryptjs');
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    
    if (!isOldPasswordValid) {
      throw new Error('Mật khẩu cũ không đúng');
    }
    
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    
    return await prisma.user.update({
      where: { id },
      data: {
        password: hashedNewPassword
      }
    });
  }
}

module.exports = new UserService();
