require('dotenv').config();

const mongoose = require('mongoose');
const Doctor = require('../models/Doctors');

const legacyFaqSchema = new mongoose.Schema({
  faqID: Number,
  doctorID: Number,
  question: String,
  answer: String,
  displayOrder: Number,
  isActive: Boolean
}, {
  collection: 'doctorFAQs',
  versionKey: false
});

const LegacyFAQ = mongoose.model('LegacyFAQ', legacyFaqSchema);

const migrateFaqs = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/Agastya';
  await mongoose.connect(uri);

  const legacyFaqs = await LegacyFAQ.find({})
    .sort({ doctorID: 1, displayOrder: 1, faqID: 1 })
    .lean();
  const faqsByDoctor = new Map();

  for (const faq of legacyFaqs) {
    if (!faqsByDoctor.has(faq.doctorID)) faqsByDoctor.set(faq.doctorID, []);
    faqsByDoctor.get(faq.doctorID).push(faq);
  }

  let migratedCount = 0;
  const missingDoctorIDs = [];

  for (const [doctorID, faqs] of faqsByDoctor) {
    const doctor = await Doctor.findOne({ doctorID });
    if (!doctor) {
      missingDoctorIDs.push(doctorID);
      continue;
    }

    const existingFaqIDs = new Set(
      doctor.faqs.map(faq => faq.faqID).filter(faqID => faqID !== undefined)
    );

    for (const faq of faqs) {
      if (existingFaqIDs.has(faq.faqID)) continue;
      doctor.faqs.push({
        faqID: faq.faqID,
        question: faq.question,
        answer: faq.answer,
        displayOrder: faq.displayOrder,
        isActive: faq.isActive
      });
      existingFaqIDs.add(faq.faqID);
      migratedCount += 1;
    }

    await doctor.save();
  }

  console.log(`Migrated ${migratedCount} FAQ(s) into doctor documents.`);
  if (missingDoctorIDs.length) {
    console.warn(`No doctor found for doctorID(s): ${missingDoctorIDs.join(', ')}`);
  }
  console.log('The doctorFAQs collection was not deleted; verify the migration before dropping it.');
};

migrateFaqs()
  .catch(error => {
    console.error('FAQ migration failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
