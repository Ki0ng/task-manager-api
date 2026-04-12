const prisma = require('../../config/prisma');

class UserService {
  async findOrCreateUser(userData) {
    const { id, email, name, avatar } = userData;
    
    let user = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!user) {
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
  
  async getUserByEmail(email) {
    if (!email) {
      throw new Error('Email is required');
    }
    return await prisma.user.findUnique({
      where: { email: email }
    });
  }
  
  async getUserById(id) {
    return await prisma.user.findUnique({
      where: { id }
    });
  }
  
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
  
  async deleteUser(id) {
    return await prisma.user.delete({
      where: { id }
    });
  }
  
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
