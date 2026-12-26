const mongoose = require('mongoose');
const faqSubdocumentSchema = require('./FAQSubdocument');

const educationSchema = new mongoose.Schema({
  educationType: { type: String },
  institution: { type: String },
  year: { type: String },
  image: { type: String, default: '' }
}, { _id: false });

const experienceSchema = new mongoose.Schema({
  experienceID: { type: Number },
  fromYear: { type: Number },
  toYear: { type: Number },
  designation: { type: String },
  hospitalName: { type: String },
  location: { type: String },
  image: { type: String, default: '' },
  isCurrent: { type: Boolean, default: false },
  displayOrder: { type: Number }
}, { _id: false });

const achievementSchema = new mongoose.Schema({
  achievementID: { type: Number },
  title: { type: String },
  description: { type: String },
  organization: { type: String, default: '' },
  year: { type: Number },
  displayOrder: { type: Number }
}, { _id: false });

const professionalMembershipSchema = new mongoose.Schema({
  membershipID: { type: Number },
  abbreviation: { type: String },
  organizationName: { type: String },
  displayOrder: { type: Number }
}, { _id: false });

const publicationSchema = new mongoose.Schema({
  publicationID: { type: Number },
  image: { type: String, default: '' },
  description: { type: String },
  journal: { type: String },
  published: { type: String },
  publicationLink: { type: String },
  showOnUI: { type: Boolean, default: true },
  displayOrder: { type: Number }
}, { _id: false });

const doctorSchema = new mongoose.Schema({
  doctorID: { type: Number, required: true, unique: true },
  fullName: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  countryCode: { type: String, required: true }, 
  mobile: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  medicalRegNumber: { type: String}, 
  designation: { type: String},
  departmentID: { type: Number, required: true },        // links to Departments.departmentID
  speciality: [{ type: Number }],
  treatmentIDs: { type: [Number], default: [] },
  yearsOfExperience: { type: String },
  languagesKnown: { type: [String] },
  expertise: { type: String }, 
  servicesOffered: { type: [String] },
  consultingLocation: { type: String },
  education: { type: [educationSchema], default: [] },
  qualification: { type: [String] },
  experienceDescription: { type: [experienceSchema], default: [] },
  awardsAndAchievements: { type: [achievementSchema], default: [] },
  professionalMemberships: { type: [professionalMembershipSchema], default: [] },
  researchAndPublications: { type: [publicationSchema], default: [] },
  faqs: { type: [faqSubdocumentSchema], default: [] },
  opTimings: { type: [String] },
  gender: { type: String, enum: ['Male', 'Female', 'Others'] },
  profilePicture: { type: String, default: null },
  about: { type: String }
}, {
  versionKey: false  // disables __v column when POST request is sent
});

module.exports = mongoose.model('Doctor', doctorSchema); 
 
