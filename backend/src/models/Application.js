const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Career' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  resumeNote: String,
  status: { type: String, enum: ['submitted', 'reviewed', 'accepted', 'rejected'], default: 'submitted' },
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
