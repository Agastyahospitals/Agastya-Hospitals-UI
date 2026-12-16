const Treatment = require('../models/Treatments');
const Counter = require('../models/Counter');
const getNextSequence = require('../utils/getNextSequence');

const buildTreatmentFilter = query => {
  const filter = {};
  for (const key in query) {
    const value = query[key];
    if (value === undefined || value === '') continue;

    if (key === 'treatmentID') {
      filter[key] = Number(value);
    } else if (key === 'isActive' || key === 'showLinkOnUI' || key === 'showOnNav') {
      filter[key] = value === 'true';
    } else {
      filter[key] = { $regex: value, $options: 'i' };
    }
  }
  return filter;
};

const generateSlug = name => name
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const getNextUniqueTreatmentID = async () => {
  let nextId = await getNextSequence('treatmentID');
  const exists = await Treatment.exists({ treatmentID: nextId });
  if (exists) {
    const latest = await Treatment.findOne({}, { treatmentID: 1 })
      .sort({ treatmentID: -1 })
      .lean();
    nextId = (latest?.treatmentID || nextId) + 1;
    await Counter.findByIdAndUpdate(
      'treatmentID',
      { $max: { sequence_value: nextId } },
      { upsert: true }
    );
  }
  return nextId;
};

const prepareTreatment = async treatment => {
  if (!treatment.treatmentID) {
    treatment.treatmentID = await getNextUniqueTreatmentID();
  }
  if (!treatment.slug && treatment.treatmentName) {
    treatment.slug = generateSlug(treatment.treatmentName);
  }
  return treatment;
};

exports.getTreatments = async (req, res) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.query, 'specialityID')) {
      return res.status(400).json({ error: 'specialityID is no longer supported for treatments' });
    }

    const filter = buildTreatmentFilter(req.query);
    const treatments = await Treatment.find(filter)
      .select('-specialityID')
      .sort({ treatmentName: 1 });
    if (!treatments.length) {
      return res.status(404).json({ message: 'No treatments found.' });
    }

    if (req.query.treatmentID) {
      return res.json(treatments[0]);
    }
    return res.json(treatments);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getTreatmentList = async (req, res) => {
  try {
    const treatments = await Treatment.find(
      {},
      { treatmentID: 1, treatmentName: 1, _id: 0 }
    ).sort({ treatmentName: 1 });
    return res.json(treatments);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.addTreatments = async (req, res) => {
  try {
    const payload = req.body;
    const items = Array.isArray(payload) ? payload : [payload];
    if (items.some(item => item && Object.prototype.hasOwnProperty.call(item, 'specialityID'))) {
      return res.status(400).json({ error: 'specialityID is no longer supported for treatments' });
    }

    if (Array.isArray(payload)) {
      const treatments = [];
      for (const item of payload) {
        treatments.push(await prepareTreatment({ ...item }));
      }
      return res.status(201).json(await Treatment.insertMany(treatments));
    }
    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'A treatment object or array is required' });
    }

    const treatment = await prepareTreatment({ ...payload });
    return res.status(201).json(await Treatment.create(treatment));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.updateTreatments = async (req, res) => {
  const filter = buildTreatmentFilter(req.query);
  const updateData = req.body || {};
  if (Object.prototype.hasOwnProperty.call(req.query, 'specialityID') ||
      Object.prototype.hasOwnProperty.call(updateData, 'specialityID')) {
    return res.status(400).json({ error: 'specialityID is no longer supported for treatments' });
  }

  if (!Object.keys(filter).length) {
    return res.status(400).json({ error: 'No filter provided' });
  }
  if (!Object.keys(updateData).length) {
    return res.status(400).json({ error: 'No update data provided' });
  }

  try {
    if (updateData.treatmentName && !updateData.slug) {
      updateData.slug = generateSlug(updateData.treatmentName);
    }
    const result = await Treatment.updateMany(filter, { $set: updateData });
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'No matching treatments found to update' });
    }
    const updated = await Treatment.find(filter).select('-specialityID');
    return res.json({
      message: 'Treatment(s) updated',
      updatedCount: result.modifiedCount,
      updated
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.deleteTreatments = async (req, res) => {
  try {
    let filter = {};
    let singleDelete = false;

    if (Object.prototype.hasOwnProperty.call(req.query, 'specialityID') ||
        (req.body && req.body.filter &&
          Object.prototype.hasOwnProperty.call(req.body.filter, 'specialityID'))) {
      return res.status(400).json({ error: 'specialityID is no longer supported for treatments' });
    }

    if (req.params.ids) {
      const ids = req.params.ids.split(',').map(id => Number(id.trim()));
      if (!ids.length || ids.some(id => !Number.isFinite(id))) {
        return res.status(400).json({ error: 'No valid IDs provided' });
      }
      filter = { treatmentID: { $in: ids } };
      singleDelete = ids.length === 1;
    } else if (req.query.treatmentID) {
      const ids = String(req.query.treatmentID).split(',').map(id => Number(id.trim()));
      if (ids.some(id => !Number.isFinite(id))) {
        return res.status(400).json({ error: 'No valid treatment IDs provided' });
      }
      filter = ids.length === 1
        ? { treatmentID: ids[0] }
        : { treatmentID: { $in: ids } };
      singleDelete = ids.length === 1;
    } else if (Object.keys(req.query).length) {
      filter = buildTreatmentFilter(req.query);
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

    const toDelete = await Treatment.find(filter).select('-specialityID');
    if (!toDelete.length) {
      return res.status(404).json({ message: 'No treatments found matching the criteria' });
    }

    const result = await Treatment.deleteMany(filter);
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'No treatments were deleted' });
    }
    if (singleDelete) {
      return res.json({ message: 'Treatment deleted', treatment: toDelete[0] });
    }
    return res.json({
      message: 'Treatments deleted',
      deletedCount: result.deletedCount,
      deletedTreatments: toDelete
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
