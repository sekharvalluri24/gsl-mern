const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  tag: String,
  description: String,
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
