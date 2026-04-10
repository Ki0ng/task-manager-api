const { google } = require('googleapis');

class GoogleService {
  constructor() {
    const redirectUri = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/google/callback`;
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );
  }

  // Lấy URL xác thực Google
  getAuthUrl(state = 'login') {
    const scopes = [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: scopes,
      state: state
    });
  }

  // Lấy thông tin user từ Google OAuth
  async getUserInfo(code) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      this.oauth2Client.setCredentials(tokens);

      const oauth2 = google.oauth2({
        version: 'v2'
      });

      const userInfo = await oauth2.userinfo.get({
        auth: this.oauth2Client
      });

      return {
        id: userInfo.data.id,
        email: userInfo.data.email,
        name: userInfo.data.name,
        avatar: userInfo.data.picture
      };
    } catch (error) {
      console.error('Google OAuth error:', error);
      throw new Error('Không thể lấy thông tin user từ Google');
    }
  }
}

module.exports = new GoogleService();
