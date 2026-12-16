const mongoose = require('mongoose');

const treatmentSchema = new mongoose.Schema({
  treatmentID: { type: Number, required: true, unique: true },
  treatmentName: { type: String, required: true },
  slug: { type: String },
  description: { type: String },
  image: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  showLinkOnUI: { type: Boolean, default: true },
  showOnNav: { type: Boolean, default: false }
}, {
  timestamps: true,
  versionKey: false
});

module.exports = mongoose.model('Treatment', treatmentSchema, 'treatments');
