// controllers/doctorController.js

const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, buildMeta } = require('../utils/paginate');

const DEPARTMENT_FIELDS = 'name location';

// @desc    Create a new doctor
// @route   POST /api/doctors
exports.createDoctor = asyncHandler(async (req, res, next) => {
  if (req.body.department) {
    if (!mongoose.Types.ObjectId.isValid(req.body.department)) {
      return next(new AppError(`Invalid department id: ${req.body.department}`, 400));
    }
    const departmentExists = await Department.findById(req.body.department);
    if (!departmentExists) {
      return next(new AppError(`No department found with id ${req.body.department}`, 400));
    }
  }

  const doctor = await Doctor.create(req.body);
  res.status(201).json({ success: true, data: doctor });
});

// @desc    Get all doctors (paginated, optional ?specialty=&department=&search=)
// @route   GET /api/doctors?page=1&limit=10
exports.getDoctors = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};
  if (req.query.specialty) filter.specialty = new RegExp(req.query.specialty, 'i');
  if (req.query.department) {
    if (!mongoose.Types.ObjectId.isValid(req.query.department)) {
      return next(new AppError(`Invalid department id: ${req.query.department}`, 400));
    }
    filter.department = req.query.department;
  }
  if (req.query.search) {
    const regex = new RegExp(req.query.search, 'i');
    filter.$or = [{ first_name: regex }, { last_name: regex }];
  }

  const [doctors, total] = await Promise.all([
    Doctor.find(filter).populate('department', DEPARTMENT_FIELDS).skip(skip).limit(limit),
    Doctor.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...buildMeta(total, page, limit),
    data: doctors,
  });
});

// @desc    Get a single doctor by ID
// @route   GET /api/doctors/:id
exports.getDoctor = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid doctor id: ${req.params.id}`, 400));
  }

  const doctor = await Doctor.findById(req.params.id).populate('department', DEPARTMENT_FIELDS);
  if (!doctor) {
    return next(new AppError(`Doctor not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: doctor });
});

// @desc    Update a doctor
// @route   PUT /api/doctors/:id
exports.updateDoctor = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid doctor id: ${req.params.id}`, 400));
  }

  if (req.body.department && !mongoose.Types.ObjectId.isValid(req.body.department)) {
    return next(new AppError(`Invalid department id: ${req.body.department}`, 400));
  }

  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('department', DEPARTMENT_FIELDS);

  if (!doctor) {
    return next(new AppError(`Doctor not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: doctor });
});

// @desc    Delete a doctor
// @route   DELETE /api/doctors/:id
exports.deleteDoctor = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid doctor id: ${req.params.id}`, 400));
  }

  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) {
    return next(new AppError(`Doctor not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: {} });
});