const Doctor = require("../models/Doctors");
const Department = require("../models/Departments");
const Speciality = require("../models/Specialities");
const getNextSequence = require("../utils/getNextSequence");
const triggerFrontendRebuild = require("../utils/triggerFrontendRebuild");
const normalizeFaqs = require("../utils/normalizeFaqs");

// ---------------- Helper Functions ----------------

// Safe file URL extraction (ImageKit or Multer)
const getFileUrl = (fileArr) => {
  if (!fileArr || !Array.isArray(fileArr) || fileArr.length === 0) return null;
  const f = fileArr[0];
  return f.url || f.path || f.location || null;
};

// Normalize arrays (string, CSV, or JSON string → array)
const normalizeArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch (_) {
      // fallback to comma-split
    }
    return value.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

const normalizeTreatmentIDs = (value, errors) => {
  if (value === undefined) return [];
  if (!Array.isArray(value) && typeof value !== "string") {
    errors.push("treatmentIDs must be an array or a JSON/CSV string");
    return [];
  }

  const ids = normalizeArray(value);
  const normalizedIDs = [];
  for (const id of ids) {
    const numericID = Number(id);
    if (!Number.isInteger(numericID) || numericID <= 0) {
      errors.push("treatmentIDs must contain positive integer IDs");
      continue;
    }
    if (!normalizedIDs.includes(numericID)) normalizedIDs.push(numericID);
  }
  return normalizedIDs;
};

const normalizeStructuredArray = (value, fieldName, errors) => {
  if (Array.isArray(value)) {
    if (value.every(item => item && typeof item === "object" && !Array.isArray(item))) {
      return value;
    }
    errors.push(`${fieldName} must contain only objects`);
    return [];
  }
  if (value === undefined || value === null || value === "") return [];
  if (typeof value !== "string") {
    errors.push(`${fieldName} must be an array of objects`);
    return [];
  }

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.every(item => item && typeof item === "object" && !Array.isArray(item))) {
      return parsed;
    }
  } catch (_) {
    // Report malformed structured form-data as a validation error below.
  }

  errors.push(`${fieldName} must be a JSON array of objects`);
  return [];
};

const applyStructuredImageUploads = (doc, files, errors) => {
  const structuredFields = {
    education: "education",
    experience: "experienceDescription",
    research: "researchAndPublications",
  };

  for (const [fileField, uploadedFiles] of Object.entries(files || {})) {
    const match = /^(education|experience|research)Image(\d+)$/.exec(fileField);
    if (!match) continue;

    const [, type, indexValue] = match;
    const field = structuredFields[type];
    const index = Number(indexValue);
    if (!Array.isArray(doc[field]) || !doc[field][index]) {
      errors.push(`${fileField} does not match an item in ${field}`);
      continue;
    }

    doc[field][index].image = getFileUrl(uploadedFiles);
  }
};

// Validate and normalize doctor input
const validateAndNormalizeDoctor = async (doc, isUpdate = false) => {
  const errors = [];
  let normalizedDoc = { ...doc };

  if (Object.prototype.hasOwnProperty.call(doc, "isActive")) {
    if (normalizedDoc.isActive === "true") normalizedDoc.isActive = true;
    else if (normalizedDoc.isActive === "false") normalizedDoc.isActive = false;
    else if (typeof normalizedDoc.isActive !== "boolean") {
      errors.push("isActive must be a boolean");
    }
  }

  // Required fields only for create
  if (!isUpdate) {
    if (!normalizedDoc.fullName) errors.push("fullName is required");
    if (!normalizedDoc.email) errors.push("email is required");
    if (!normalizedDoc.mobile) errors.push("mobile is required");
    if (!normalizedDoc.medicalRegNumber) errors.push("medicalRegNumber is required");
    if (!normalizedDoc.designation) errors.push("designation is required");
    if (!normalizedDoc.departmentID) errors.push("departmentID is required");
  }

  // Normalize array fields supplied by the request; partial updates leave other fields unchanged.
  const stringArrayFields = [
    "languagesKnown",
    "servicesOffered",
    "qualification",
    "opTimings",
    "speciality",
  ];
  for (const field of stringArrayFields) {
    if (Object.prototype.hasOwnProperty.call(doc, field) || !isUpdate) {
      normalizedDoc[field] = normalizeArray(doc[field]);
    }
  }

  if (Object.prototype.hasOwnProperty.call(doc, "treatmentIDs")) {
    normalizedDoc.treatmentIDs = normalizeTreatmentIDs(doc.treatmentIDs, errors);
  } else if (!isUpdate) {
    normalizedDoc.treatmentIDs = [];
  }

  const structuredArrayFields = [
    "education",
    "experienceDescription",
    "awardsAndAchievements",
    "professionalMemberships",
    "researchAndPublications",
  ];
  for (const field of structuredArrayFields) {
    if (Object.prototype.hasOwnProperty.call(doc, field) || !isUpdate) {
      normalizedDoc[field] = normalizeStructuredArray(doc[field], field, errors);
    }
  }

  for (const field of [
    "education",
    "experienceDescription",
    "researchAndPublications",
  ]) {
    for (const [index, item] of (normalizedDoc[field] || []).entries()) {
      if (item.image != null && typeof item.image !== "string") {
        errors.push(`${field}[${index}].image must be a URL string`);
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(doc, "faqs")) {
    const normalizedFaqs = normalizeFaqs(doc.faqs);
    normalizedDoc.faqs = normalizedFaqs.faqs;
    errors.push(...normalizedFaqs.errors);
  }

  // Validate email
  if (
    normalizedDoc.email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedDoc.email)
  ) {
    errors.push("Invalid email format");
  }

  // Validate mobile
  if (
    normalizedDoc.mobile &&
    !/^\d{10}$/.test(normalizedDoc.mobile.replace(/\D/g, ""))
  ) {
    errors.push("Mobile number must be 10 digits");
  }

  // Validate gender
  if (
    normalizedDoc.gender &&
    !["Male", "Female", "Others"].includes(normalizedDoc.gender)
  ) {
    errors.push("Gender must be Male, Female, or Others");
  }

  // Convert numbers
  if (normalizedDoc.departmentID) {
    normalizedDoc.departmentID = Number(normalizedDoc.departmentID);
    if (isNaN(normalizedDoc.departmentID)) {
      errors.push("departmentID must be a valid number");
    }
  }

  if (normalizedDoc.speciality && Array.isArray(normalizedDoc.speciality)) {
    normalizedDoc.speciality = normalizedDoc.speciality
      .map((s) => Number(s))
      .filter((s) => !isNaN(s));
  }

  return { normalizedDoc, errors };
};

// Build filter from query
const buildDoctorFilter = (query) => {
  const filter = {};
  const regexMatchFields = ["gender"];

  for (const key in query) {
    const value = query[key];
    if (value === undefined || value === null || value === "") continue;

    if (key === "doctorID") {
      filter[key] = Number(value);
    } else if (key === "isActive") {
      filter[key] = value === true || value === "true";
    } else if (regexMatchFields.includes(key)) {
      filter[key] = { $regex: `^${value}$`, $options: "i" };
    } else if (["speciality", "languagesKnown", "servicesOffered"].includes(key)) {
      filter[key] = { $elemMatch: { $regex: value, $options: "i" } };
    } else {
      filter[key] = { $regex: value, $options: "i" };
    }
  }
  return filter;
};

// Aggregation pipeline
const doctorWithDepartmentAndSpecialitiesLookup = (match = {}) => [
  { $match: match },
  {
    $lookup: {
      from: "departments",
      localField: "departmentID",
      foreignField: "departmentID",
      as: "departmentData",
    },
  },
  { $unwind: { path: "$departmentData", preserveNullAndEmptyArrays: true } },
  {
    $lookup: {
      from: "specialities",
      localField: "speciality",
      foreignField: "specialityID",
      as: "specialityDetails",
    },
  },
  {
    $addFields: {
      departmentName: "$departmentData.departmentName",
      specialityNames: {
        $cond: [
          {
            $and: [
              { $isArray: "$specialityDetails" },
              { $gt: [{ $size: "$specialityDetails" }, 0] },
            ],
          },
          {
            $map: {
              input: "$specialityDetails",
              as: "s",
              in: "$$s.specialityName",
            },
          },
          [],
        ],
      },
      faqs: { $ifNull: ["$faqs", []] },
    },
  },
  { $project: { departmentData: 0, specialityDetails: 0 } },
];

// ---------------- Controllers ----------------

// GET /doctors
exports.getDoctors = async (req, res) => {
  try {
    const filter = buildDoctorFilter(req.query);
    const doctors = await Doctor.aggregate(doctorWithDepartmentAndSpecialitiesLookup(filter));

    if (doctors.length === 0) {
      return res.status(404).json({ success: false, message: "No doctors found matching the criteria.", data: [] });
    }

    if (req.query.doctorID) {
      res.json({ success: true, message: "Doctor retrieved successfully", data: doctors[0] });
    } else {
      res.json({ success: true, message: "Doctors retrieved successfully", count: doctors.length, data: doctors });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// POST /doctors (Unified: JSON-only or JSON + file)
exports.addDoctor = async (req, res) => {
  try {
    let payload = req.body;
    if (!payload || typeof payload !== "object") {
      return res.status(400).json({ success: false, error: "Invalid request body" });
    }

    const { normalizedDoc, errors } = await validateAndNormalizeDoctor(payload);
    applyStructuredImageUploads(normalizedDoc, req.files, errors);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: "Validation failed", details: errors });
    }

    if (await Doctor.exists({ email: normalizedDoc.email })) {
      return res.status(409).json({ success: false, error: "A doctor with this email already exists." });
    }

    if (!normalizedDoc.doctorID) {
      normalizedDoc.doctorID = await getNextSequence("doctorID");
    }

    // ✅ Handle optional profilePicture
    if (req.files && req.files.profilePicture) {
      normalizedDoc.profilePicture = getFileUrl(req.files.profilePicture);
    }

    const saved = await new Doctor(normalizedDoc).save();
    const enriched = await Doctor.aggregate(
      doctorWithDepartmentAndSpecialitiesLookup({ doctorID: saved.doctorID })
    );
    triggerFrontendRebuild("doctor created");

    res.status(201).json({ success: true, message: "Doctor created successfully", data: enriched[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// PUT /doctors/:doctorID (Update + optional file)
exports.updateDoctor = async (req, res) => {
  try {
    const doctorID = req.query.doctorID;  // ← get from query now
    if (!doctorID) {
      return res.status(400).json({ success: false, error: "doctorID is required in query parameter" });
    }

    const filter = { doctorID: Number(doctorID) };
    let updateData = { ...req.body };

    if (typeof updateData === "string") {
      try {
        updateData = JSON.parse(updateData);
      } catch (e) {
        return res.status(400).json({ success: false, error: "Invalid JSON in body" });
      }
    }

    delete updateData._id;
    delete updateData.doctorID;

    const { normalizedDoc, errors } = await validateAndNormalizeDoctor(updateData, true);
    applyStructuredImageUploads(normalizedDoc, req.files, errors);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: "Validation failed", details: errors });
    }

    // ✅ File uploads
    if (req.files && req.files.profilePicture) {
      normalizedDoc.profilePicture = getFileUrl(req.files.profilePicture);
    }

    const result = await Doctor.updateOne(filter, { $set: normalizedDoc }, { runValidators: true });

    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, message: "No doctor found to update" });
    }

    const updatedDoctors = await Doctor.aggregate(doctorWithDepartmentAndSpecialitiesLookup(filter));
    triggerFrontendRebuild("doctor updated");

    res.json({ success: true, message: "Doctor updated successfully", data: updatedDoctors[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// DELETE /doctors
exports.deleteDoctors = async (req, res) => {
  try {
    let filter = {};
    if (req.params.ids) {
      const ids = req.params.ids.split(",").map((id) => Number(id.trim())).filter((id) => !isNaN(id));
      filter = { doctorID: { $in: ids } };
    } else if (req.query.doctorID) {
      filter = { doctorID: Number(req.query.doctorID) };
    } else if (req.body.filter) {
      filter = req.body.filter;
    } else {
      return res.status(400).json({ success: false, error: "No filter provided." });
    }

    const toDelete = await Doctor.aggregate(doctorWithDepartmentAndSpecialitiesLookup(filter));
    if (toDelete.length === 0) {
      return res.status(404).json({ success: false, message: "No doctors found" });
    }

    const result = await Doctor.deleteMany(filter);
    if (result.deletedCount > 0) triggerFrontendRebuild("doctor deleted");

    res.json({
      success: true,
      message: result.deletedCount === 1 ? "Doctor deleted successfully" : "Doctors deleted successfully",
      deletedCount: result.deletedCount,
      data: toDelete,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
