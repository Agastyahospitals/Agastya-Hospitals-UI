const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
  faqID: { type: Number, required: true, unique: true },
  doctorID: { type: Number, required: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  displayOrder: { type: Number },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true,
  versionKey: false
});

module.exports = mongoose.model('FAQ', faqSchema, 'doctorFAQs');
