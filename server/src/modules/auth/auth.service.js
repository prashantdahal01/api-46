const SessionModel = require('./session.model');

class AuthService {
  async storeSession(data) {
    try {
      const session = new SessionModel(data);
      return await session.save();
    } catch (exception) {
      console.error("Error storing session:", exception);
      throw exception;
    }
  }

  async getSessionByFilter(filter) {
    try {
      // Populate the user field
      const sessionData = await SessionModel.findOne(filter).populate('user');
      return sessionData;
    } catch (exception) {
      console.error("Error fetching session:", exception);
      throw exception;
    }
  }
}

const authService = new AuthService();
module.exports = authService;
