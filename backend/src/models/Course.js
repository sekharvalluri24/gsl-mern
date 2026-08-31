const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: String,
  description: String,
  fee: String,
  duration: String,
  status: { type: String, enum: ['published', 'draft'], default: 'published' },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
