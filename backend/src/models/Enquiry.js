const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  name: String,
  email: String,
  subject: String,
  message: { type: String, required: true },
  status: { type: String, enum: ['new', 'responded', 'closed'], default: 'new' },
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', enquirySchema);
