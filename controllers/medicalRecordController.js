// controllers/medicalRecordController.js

const mongoose = require('mongoose');
const MedicalRecord = require('../models/MedicalRecord');
const Appointment = require('../models/Appointment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, buildMeta } = require('../utils/paginate');

const APPOINTMENT_FIELDS = 'appointment_date status patient doctor';

// @desc    Create a new medical record
// @route   POST /api/medical-records
exports.createMedicalRecord = asyncHandler(async (req, res, next) => {
  const { appointment } = req.body;

  if (!mongoose.Types.ObjectId.isValid(appointment)) {
    return next(new AppError(`Invalid appointment id: ${appointment}`, 400));
  }

  const appointmentExists = await Appointment.findById(appointment);
  if (!appointmentExists) {
    return next(new AppError(`No appointment found with id ${appointment}`, 400));
  }

  const record = await MedicalRecord.create(req.body);
  res.status(201).json({ success: true, data: record });
});

// @desc    Get all medical records (paginated, optional ?appointment=)
// @route   GET /api/medical-records?page=1&limit=10
exports.getMedicalRecords = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};
  if (req.query.appointment) {
    if (!mongoose.Types.ObjectId.isValid(req.query.appointment)) {
      return next(new AppError(`Invalid appointment id: ${req.query.appointment}`, 400));
    }
    filter.appointment = req.query.appointment;
  }

  const [records, total] = await Promise.all([
    MedicalRecord.find(filter).populate('appointment', APPOINTMENT_FIELDS).skip(skip).limit(limit),
    MedicalRecord.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...buildMeta(total, page, limit),
    data: records,
  });
});

// @desc    Get a single medical record by ID
// @route   GET /api/medical-records/:id
exports.getMedicalRecord = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid medical record id: ${req.params.id}`, 400));
  }

  const record = await MedicalRecord.findById(req.params.id).populate('appointment', APPOINTMENT_FIELDS);
  if (!record) {
    return next(new AppError(`Medical record not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: record });
});

// @desc    Update a medical record
// @route   PUT /api/medical-records/:id
exports.updateMedicalRecord = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid medical record id: ${req.params.id}`, 400));
  }

  const record = await MedicalRecord.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('appointment', APPOINTMENT_FIELDS);

  if (!record) {
    return next(new AppError(`Medical record not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: record });
});

// @desc    Delete a medical record
// @route   DELETE /api/medical-records/:id
exports.deleteMedicalRecord = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid medical record id: ${req.params.id}`, 400));
  }

  const record = await MedicalRecord.findByIdAndDelete(req.params.id);
  if (!record) {
    return next(new AppError(`Medical record not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: {} });
});