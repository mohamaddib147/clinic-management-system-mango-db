// models/Billing.js
//
// Mongoose schema for the `billing` collection.
// Mirrors the original SQL `billing` table (clinic_db.sql).
// `appointment` / `patient` replace the SQL `appointment_id` / `patient_id` foreign keys.

const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: [true, 'Appointment is required'],
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: [true, 'Patient is required'],
    },
    total_amount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    paid_amount: {
      type: Number,
      default: 0,
      min: [0, 'Paid amount cannot be negative'],
      validate: {
        // Only reliable on document.save()/Model.create() - findByIdAndUpdate
        // validators run against the query, not the full document, which is
        // why the controller also re-checks this explicitly on PUT requests.
        validator: function (value) {
          return value <= this.total_amount;
        },
        message: 'Paid amount cannot exceed the total amount',
      },
    },
    payment_status: {
      type: String,
      enum: {
        values: ['pending', 'partial', 'paid'],
        message: 'Payment status must be one of: pending, partial, paid',
      },
      default: 'pending',
    },
    bill_date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

module.exports = mongoose.model('Billing', billingSchema);
