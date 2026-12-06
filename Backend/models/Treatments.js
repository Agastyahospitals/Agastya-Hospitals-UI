const mongoose = require('mongoose');

const treatmentSchema = new mongoose.Schema({
  treatmentID: { type: Number, required: true, unique: true },
  specialityID: {
    type: [Number],
    required: true,
    validate: {
      validator: specialityIDs => specialityIDs.length > 0,
      message: 'At least one specialityID is required'
    }
  },
  treatmentName: { type: String, required: true },
  slug: { type: String },
  description: { type: String },
  image: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  showLinkOnUI: { type: Boolean, default: true }
}, {
  timestamps: true,
  versionKey: false
});

module.exports = mongoose.model('Treatment', treatmentSchema, 'treatments');
