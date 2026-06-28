// controllers/billingController.js

const mongoose = require('mongoose');
const Billing = require('../models/Billing');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, buildMeta } = require('../utils/paginate');

const APPOINTMENT_FIELDS = 'appointment_date status';
const PATIENT_FIELDS = 'first_name last_name';

// @desc    Create a new bill
// @route   POST /api/billing
exports.createBilling = asyncHandler(async (req, res, next) => {
  const { appointment, patient } = req.body;

  if (!mongoose.Types.ObjectId.isValid(appointment)) {
    return next(new AppError(`Invalid appointment id: ${appointment}`, 400));
  }
  if (!mongoose.Types.ObjectId.isValid(patient)) {
    return next(new AppError(`Invalid patient id: ${patient}`, 400));
  }

  const [appointmentExists, patientExists] = await Promise.all([
    Appointment.findById(appointment),
    Patient.findById(patient),
  ]);
  if (!appointmentExists) return next(new AppError(`No appointment found with id ${appointment}`, 400));
  if (!patientExists) return next(new AppError(`No patient found with id ${patient}`, 400));

  const bill = await Billing.create(req.body);
  res.status(201).json({ success: true, data: bill });
});

// @desc    Get all bills (paginated, optional ?payment_status=&patient=)
// @route   GET /api/billing?page=1&limit=10
exports.getBillings = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};
  if (req.query.payment_status) filter.payment_status = req.query.payment_status;
  if (req.query.patient) {
    if (!mongoose.Types.ObjectId.isValid(req.query.patient)) {
      return next(new AppError(`Invalid patient id: ${req.query.patient}`, 400));
    }
    filter.patient = req.query.patient;
  }

  const [bills, total] = await Promise.all([
    Billing.find(filter)
      .populate('appointment', APPOINTMENT_FIELDS)
      .populate('patient', PATIENT_FIELDS)
      .sort({ bill_date: -1 })
      .skip(skip)
      .limit(limit),
    Billing.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...buildMeta(total, page, limit),
    data: bills,
  });
});

// @desc    Get a single bill by ID
// @route   GET /api/billing/:id
exports.getBilling = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid bill id: ${req.params.id}`, 400));
  }

  const bill = await Billing.findById(req.params.id)
    .populate('appointment', APPOINTMENT_FIELDS)
    .populate('patient', PATIENT_FIELDS);

  if (!bill) {
    return next(new AppError(`Bill not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: bill });
});

// @desc    Update a bill
// @route   PUT /api/billing/:id
exports.updateBilling = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid bill id: ${req.params.id}`, 400));
  }

  const existing = await Billing.findById(req.params.id);
  if (!existing) {
    return next(new AppError(`Bill not found with id ${req.params.id}`, 404));
  }

  // Cross-field check done explicitly here rather than relying on the schema's
  // custom validator: Mongoose validators run against the QUERY during
  // findByIdAndUpdate, not the full document, so they can't reliably see
  // sibling fields on a partial update (e.g. a request that only sends
  // paid_amount). Resolving the "effective" total/paid first avoids that gap.
  const effectiveTotal =
    req.body.total_amount !== undefined ? req.body.total_amount : existing.total_amount;
  const effectivePaid =
    req.body.paid_amount !== undefined ? req.body.paid_amount : existing.paid_amount;

  if (effectivePaid > effectiveTotal) {
    return next(new AppError('Paid amount cannot exceed the total amount', 400));
  }

  const bill = await Billing.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true, // still useful for type/min/enum checks on individual fields
  })
    .populate('appointment', APPOINTMENT_FIELDS)
    .populate('patient', PATIENT_FIELDS);

  res.status(200).json({ success: true, data: bill });
});

// @desc    Delete a bill
// @route   DELETE /api/billing/:id
exports.deleteBilling = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid bill id: ${req.params.id}`, 400));
  }

  const bill = await Billing.findByIdAndDelete(req.params.id);
  if (!bill) {
    return next(new AppError(`Bill not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: {} });
});