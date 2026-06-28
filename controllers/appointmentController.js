// controllers/appointmentController.js

const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, buildMeta } = require('../utils/paginate');

const PATIENT_FIELDS = 'first_name last_name phone email';
const DOCTOR_FIELDS = 'first_name last_name specialty';

// @desc    Create a new appointment
// @route   POST /api/appointments
exports.createAppointment = asyncHandler(async (req, res, next) => {
  const { patient, doctor } = req.body;

  if (!mongoose.Types.ObjectId.isValid(patient)) {
    return next(new AppError(`Invalid patient id: ${patient}`, 400));
  }
  if (!mongoose.Types.ObjectId.isValid(doctor)) {
    return next(new AppError(`Invalid doctor id: ${doctor}`, 400));
  }

  const [patientExists, doctorExists] = await Promise.all([
    Patient.findById(patient),
    Doctor.findById(doctor),
  ]);
  if (!patientExists) return next(new AppError(`No patient found with id ${patient}`, 400));
  if (!doctorExists) return next(new AppError(`No doctor found with id ${doctor}`, 400));

  const appointment = await Appointment.create(req.body);
  res.status(201).json({ success: true, data: appointment });
});

// @desc    Get all appointments (paginated, optional ?status=&doctor=&patient=)
// @route   GET /api/appointments?page=1&limit=10
exports.getAppointments = asyncHandler(async (req, res, next) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  if (req.query.doctor) {
    if (!mongoose.Types.ObjectId.isValid(req.query.doctor)) {
      return next(new AppError(`Invalid doctor id: ${req.query.doctor}`, 400));
    }
    filter.doctor = req.query.doctor;
  }

  if (req.query.patient) {
    if (!mongoose.Types.ObjectId.isValid(req.query.patient)) {
      return next(new AppError(`Invalid patient id: ${req.query.patient}`, 400));
    }
    filter.patient = req.query.patient;
  }

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('patient', PATIENT_FIELDS)
      .populate('doctor', DOCTOR_FIELDS)
      .sort({ appointment_date: -1 })
      .skip(skip)
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    ...buildMeta(total, page, limit),
    data: appointments,
  });
});

// @desc    Get a single appointment by ID
// @route   GET /api/appointments/:id
exports.getAppointment = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid appointment id: ${req.params.id}`, 400));
  }

  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', PATIENT_FIELDS)
    .populate('doctor', DOCTOR_FIELDS);

  if (!appointment) {
    return next(new AppError(`Appointment not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: appointment });
});

// @desc    Update an appointment
// @route   PUT /api/appointments/:id
exports.updateAppointment = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid appointment id: ${req.params.id}`, 400));
  }

  const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('patient', PATIENT_FIELDS)
    .populate('doctor', DOCTOR_FIELDS);

  if (!appointment) {
    return next(new AppError(`Appointment not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: appointment });
});

// @desc    Delete an appointment
// @route   DELETE /api/appointments/:id
exports.deleteAppointment = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError(`Invalid appointment id: ${req.params.id}`, 400));
  }

  const appointment = await Appointment.findByIdAndDelete(req.params.id);
  if (!appointment) {
    return next(new AppError(`Appointment not found with id ${req.params.id}`, 404));
  }

  res.status(200).json({ success: true, data: {} });
});