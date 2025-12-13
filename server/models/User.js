const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: {
    type: String,
    enum: ['owner', 'backer', 'admin'],
    default: 'backer'
  }
});

module.exports = mongoose.model('User', UserSchema);
