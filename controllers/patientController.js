// controllers/patientController.js

const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, buildMeta } = require('../utils/paginate');

// @desc    Create a new patient
// @route   POST /api/patients
exports.createPatient = asyncHandler(async (req, res) => {
  const patient = await Patient.create(req.body);
  res.status(201).json({ success: true, data: patient });
});

// @desc    Get all patients (paginated, optional ?search=name)
// @route   GET /api/patients?page=1&limit=10&search=sara
exports.getPatients = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};
  if (req.query.search) {
    // Bonus feature: case-insensitive search across first/last name.
    const regex = new RegExp(req.query.search, 'i');
    filter.$or = [{ first_name: regex }, { last_name: regex }];
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter).skip(skip).limit(limit).sort({ created_at: -1 }),
    Patient.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...buildMeta(total, page, limit),
    data: patients,
  });
});

// @desc    Get a single patient by ID
// @route   GET /api/patients/:id
exports.getPatient = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid patient id: ${req.params.id}`, 400));
  }

  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    return next(new AppError(`Patient not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: patient });
});

// @desc    Update a patient
// @route   PUT /api/patients/:id
exports.updatePatient = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid patient id: ${req.params.id}`, 400));
  }

  const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
    new: true,            // return the updated document, not the old one
    runValidators: true,  // re-run schema validation on the update
  });

  if (!patient) {
    return next(new AppError(`Patient not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: patient });
});

// @desc    Delete a patient
// @route   DELETE /api/patients/:id
exports.deletePatient = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid patient id: ${req.params.id}`, 400));
  }

  const patient = await Patient.findByIdAndDelete(req.params.id);
  if (!patient) {
    return next(new AppError(`Patient not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: {} });
});