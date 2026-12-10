const FAQ = require('../models/FAQs');
const Counter = require('../models/Counter');
const getNextSequence = require('../utils/getNextSequence');

const buildFaqFilter = query => {
  const filter = {};
  for (const key in query) {
    const value = query[key];
    if (value === undefined || value === '') continue;

    if (key === 'faqID' || key === 'displayOrder') {
      filter[key] = Number(value);
    } else if (key === 'doctorID') {
      const doctorIDs = (Array.isArray(value) ? value : String(value).split(','))
        .map(id => Number(id));
      filter[key] = doctorIDs.length === 1
        ? doctorIDs[0]
        : { $in: doctorIDs };
    } else if (key === 'isActive') {
      filter[key] = value === 'true';
    } else {
      filter[key] = { $regex: value, $options: 'i' };
    }
  }
  return filter;
};

const getNextUniqueFaqID = async () => {
  let nextId = await getNextSequence('faqID');
  const exists = await FAQ.exists({ faqID: nextId });
  if (exists) {
    const latest = await FAQ.findOne({}, { faqID: 1 })
      .sort({ faqID: -1 })
      .lean();
    nextId = (latest?.faqID || nextId) + 1;
    await Counter.findByIdAndUpdate(
      'faqID',
      { $max: { sequence_value: nextId } },
      { upsert: true }
    );
  }
  return nextId;
};

const prepareFaq = async faq => {
  if (!faq.faqID) {
    faq.faqID = await getNextUniqueFaqID();
  }
  return faq;
};

exports.getFaqs = async (req, res) => {
  try {
    const filter = buildFaqFilter(req.query);
    const faqs = await FAQ.find(filter).sort({ displayOrder: 1, faqID: 1 });
    if (!faqs.length) {
      return res.status(404).json({ message: 'No FAQs found.' });
    }

    if (req.query.faqID) {
      return res.json(faqs[0]);
    }
    return res.json(faqs);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getFaqList = async (req, res) => {
  try {
    const faqs = await FAQ.find(
      {},
      { faqID: 1, doctorID: 1, question: 1, _id: 0 }
    ).sort({ displayOrder: 1, faqID: 1 });
    return res.json(faqs);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.addFaqs = async (req, res) => {
  try {
    const payload = req.body;
    if (Array.isArray(payload)) {
      const faqs = [];
      for (const item of payload) {
        faqs.push(await prepareFaq({ ...item }));
      }
      return res.status(201).json(await FAQ.insertMany(faqs));
    }
    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'An FAQ object or array is required' });
    }

    const faq = await prepareFaq({ ...payload });
    return res.status(201).json(await FAQ.create(faq));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.updateFaqs = async (req, res) => {
  const filter = buildFaqFilter(req.query);
  const updateData = req.body || {};
  if (!Object.keys(filter).length) {
    return res.status(400).json({ error: 'No filter provided' });
  }
  if (!Object.keys(updateData).length) {
    return res.status(400).json({ error: 'No update data provided' });
  }

  try {
    const result = await FAQ.updateMany(filter, { $set: updateData });
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'No matching FAQs found to update' });
    }
    const updated = await FAQ.find(filter).sort({ displayOrder: 1, faqID: 1 });
    return res.json({
      message: 'FAQ(s) updated',
      updatedCount: result.modifiedCount,
      updated
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.deleteFaqs = async (req, res) => {
  try {
    let filter = {};
    let singleDelete = false;

    if (req.params.ids) {
      const ids = req.params.ids.split(',').map(id => Number(id.trim()));
      if (!ids.length || ids.some(id => !Number.isFinite(id))) {
        return res.status(400).json({ error: 'No valid IDs provided' });
      }
      filter = { faqID: { $in: ids } };
      singleDelete = ids.length === 1;
    } else if (req.query.faqID) {
      const ids = String(req.query.faqID).split(',').map(id => Number(id.trim()));
      if (ids.some(id => !Number.isFinite(id))) {
        return res.status(400).json({ error: 'No valid FAQ IDs provided' });
      }
      filter = ids.length === 1
        ? { faqID: ids[0] }
        : { faqID: { $in: ids } };
      singleDelete = ids.length === 1;
    } else if (Object.keys(req.query).length) {
      filter = buildFaqFilter(req.query);
    } else if (req.body && req.body.filter) {
      if (typeof req.body.filter !== 'object' || Array.isArray(req.body.filter)) {
        return res.status(400).json({ error: 'Provide valid filter' });
      }
      filter = req.body.filter;
    } else {
      return res.status(400).json({
        error: 'No filter provided. Use query params, body filter, or /bulk/:ids'
      });
    }

    const toDelete = await FAQ.find(filter);
    if (!toDelete.length) {
      return res.status(404).json({ message: 'No FAQs found matching the criteria' });
    }

    const result = await FAQ.deleteMany(filter);
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'No FAQs were deleted' });
    }
    if (singleDelete) {
      return res.json({ message: 'FAQ deleted', faq: toDelete[0] });
    }
    return res.json({
      message: 'FAQs deleted',
      deletedCount: result.deletedCount,
      deletedFAQs: toDelete
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
