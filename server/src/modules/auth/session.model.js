const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    access: {
      type: String,
      required: true
    },
    refresh: {
      type: String,
      required: true
    }
  },
  expiresAt: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  accessDevices: {
    type: [String],
    default: []
  },
  ip: {
    type: String,
    required: true
  }
}, {
  timestamps: true,
  autoCreate: true,
  autoIndex: true
});

const SessionModel = mongoose.model('Session', SessionSchema);
module.exports = SessionModel;
