// models/MedicalRecord.js
//
// Mongoose schema for the `medical_records` collection.
// Mirrors the original SQL `medical_records` table (clinic_db.sql).
// `appointment` replaces the SQL `appointment_id` foreign key.

const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: [true, 'Appointment is required'],
    },
    diagnosis: {
      type: String,
      required: [true, 'Diagnosis is required'],
      trim: true,
      maxlength: [1000, 'Diagnosis cannot exceed 1000 characters'],
    },
    treatment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Treatment cannot exceed 1000 characters'],
    },
    prescription: {
      type: String,
      trim: true,
      maxlength: [255, 'Prescription cannot exceed 255 characters'],
    },
    follow_up_date: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
