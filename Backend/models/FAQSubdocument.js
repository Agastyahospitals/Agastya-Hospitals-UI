const mongoose = require('mongoose');

const faqSubdocumentSchema = new mongoose.Schema({
  faqID: { type: Number },
  question: { type: String, required: true, trim: true },
  answer: { type: String, required: true, trim: true },
  displayOrder: { type: Number },
  isActive: { type: Boolean, default: true }
}, {
  versionKey: false
});

module.exports = faqSubdocumentSchema;
