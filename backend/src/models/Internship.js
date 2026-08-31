const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema({
  title: { type: String, required: true },
  eligibility: String,
  duration: String,
  description: String,
  status: { type: String, enum: ['published', 'draft'], default: 'published' },
}, { timestamps: true });

module.exports = mongoose.model('Internship', internshipSchema);
