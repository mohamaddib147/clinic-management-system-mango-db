// controllers/departmentController.js

const mongoose = require('mongoose');
const Department = require('../models/Department');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, buildMeta } = require('../utils/paginate');

const HEAD_DOCTOR_FIELDS = 'first_name last_name specialty';

// @desc    Create a new department
// @route   POST /api/departments
exports.createDepartment = asyncHandler(async (req, res, next) => {
  // If a head_doctor id was provided, make sure it actually refers to a real doctor.
  if (req.body.head_doctor) {
    if (!mongoose.Types.ObjectId.isValid(req.body.head_doctor)) {
      return next(new AppError(`Invalid head_doctor id: ${req.body.head_doctor}`, 400));
    }
    const doctorExists = await Doctor.findById(req.body.head_doctor);
    if (!doctorExists) {
      return next(new AppError(`No doctor found with id ${req.body.head_doctor}`, 400));
    }
  }

  const department = await Department.create(req.body);
  res.status(201).json({ success: true, data: department });
});

// @desc    Get all departments (paginated, optional ?search=name)
// @route   GET /api/departments?page=1&limit=10
exports.getDepartments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};
  if (req.query.search) {
    filter.name = new RegExp(req.query.search, 'i');
  }

  const [departments, total] = await Promise.all([
    Department.find(filter).populate('head_doctor', HEAD_DOCTOR_FIELDS).skip(skip).limit(limit),
    Department.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...buildMeta(total, page, limit),
    data: departments,
  });
});

// @desc    Get a single department by ID
// @route   GET /api/departments/:id
exports.getDepartment = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid department id: ${req.params.id}`, 400));
  }

  const department = await Department.findById(req.params.id).populate('head_doctor', HEAD_DOCTOR_FIELDS);
  if (!department) {
    return next(new AppError(`Department not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: department });
});

// @desc    Update a department
// @route   PUT /api/departments/:id
exports.updateDepartment = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid department id: ${req.params.id}`, 400));
  }

  if (req.body.head_doctor && !mongoose.Types.ObjectId.isValid(req.body.head_doctor)) {
    return next(new AppError(`Invalid head_doctor id: ${req.body.head_doctor}`, 400));
  }

  const department = await Department.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('head_doctor', HEAD_DOCTOR_FIELDS);

  if (!department) {
    return next(new AppError(`Department not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: department });
});

// @desc    Delete a department
// @route   DELETE /api/departments/:id
exports.deleteDepartment = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid department id: ${req.params.id}`, 400));
  }

  const department = await Department.findByIdAndDelete(req.params.id);
  if (!department) {
    return next(new AppError(`Department not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: {} });
});