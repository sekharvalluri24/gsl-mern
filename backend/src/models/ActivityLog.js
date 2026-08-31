const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  actor: String,
  action: String,
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
