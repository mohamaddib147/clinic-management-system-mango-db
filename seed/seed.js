// seed/seed.js
//
// Populates the database with sample data based on the original clinic_db.sql dump,
// so you have something to test against immediately after connecting your API to MongoDB.
//
// Run with:   npm run seed
//
// What this script does, in order (order matters because of the relationships):
//   1. Wipes the 6 collections clean (so the script is safely re-runnable)
//   2. Inserts Departments (without head_doctor yet - the doctors don't exist yet)
//   3. Inserts Doctors (linked to the departments just created)
//   4. Goes back and sets head_doctor on each Department now that doctors exist
//   5. Inserts Patients
//   6. Inserts Appointments (linked to patients + doctors)
//   7. Inserts Billing records (linked to appointments + patients)
//   8. Inserts Medical Records (linked to appointments)
//
// Notes on differences from the raw SQL dump (cleaned up on purpose):
//   - The SQL dump contained duplicate doctor/department rows (ids 5,6,7 were exact
//     copies of 2,3,4) that look like leftover test inserts. We seed one clean copy
//     of each instead of repeating duplicates.
//   - gender in the SQL dump mixed 'Female'/'F'/'M'. We normalize to the Patient
//     model's enum ('Male' | 'Female' | 'Other') for consistent validation.
//   - billing row 3 in the SQL dump referenced appointment_id=2 (which belongs to
//     patient 1) but listed patient_id=2 - an inconsistency in the original data.
//     We fix it here so the bill's patient always matches the appointment's patient.

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');

const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const Appointment = require('../models/Appointment');
const Billing = require('../models/Billing');
const MedicalRecord = require('../models/MedicalRecord');

async function seed() {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    Patient.deleteMany(),
    Doctor.deleteMany(),
    Department.deleteMany(),
    Appointment.deleteMany(),
    Billing.deleteMany(),
    MedicalRecord.deleteMany(),
  ]);

  // ---- 1) Departments (head_doctor filled in later, once doctors exist) ----
  console.log('Seeding departments...');
  const [cardiology, neurology, pediatrics] = await Department.insertMany([
    { name: 'Cardiology', location: 'Building A' },
    { name: 'Neurology', location: 'Floor 5' },
    { name: 'Pediatrics', location: 'Floor 2' },
  ]);

  // ---- 2) Doctors (reference the departments above) ----
  console.log('Seeding doctors...');
  const [drOmarHassan, drKhalidNasser, drLinaMourad, drOmarSaleh] = await Doctor.insertMany([
    {
      first_name: 'Omar',
      last_name: 'Hassan',
      specialty: 'Cardiology',
      department: cardiology._id,
      phone: '71111222',
      email: 'omar@example.com',
      hire_date: new Date('2020-01-15'),
    },
    {
      first_name: 'Khalid',
      last_name: 'Nasser',
      specialty: 'Cardiologist',
      department: cardiology._id,
      phone: '555-2001',
      email: 'k.nasser@hospital.com',
      hire_date: new Date('2018-06-01'),
    },
    {
      first_name: 'Lina',
      last_name: 'Mourad',
      specialty: 'Neurologist',
      department: neurology._id,
      phone: '555-2002',
      email: 'l.mourad@hospital.com',
      hire_date: new Date('2019-03-15'),
    },
    {
      first_name: 'Omar',
      last_name: 'Saleh',
      specialty: 'Pediatrician',
      department: pediatrics._id,
      phone: '555-2003',
      email: 'o.saleh@hospital.com',
      hire_date: new Date('2020-09-10'),
    },
  ]);

  // ---- 3) Now that doctors exist, set each department's head_doctor ----
  console.log('Linking department heads...');
  await Promise.all([
    Department.findByIdAndUpdate(cardiology._id, { head_doctor: drOmarHassan._id }),
    Department.findByIdAndUpdate(neurology._id, { head_doctor: drLinaMourad._id }),
    Department.findByIdAndUpdate(pediatrics._id, { head_doctor: drOmarSaleh._id }),
  ]);

  // ---- 4) Patients ----
  console.log('Seeding patients...');
  const [saraAli, sarahAhmad, ahmedHassan, mariaAhmad] = await Patient.insertMany([
    {
      first_name: 'Sara',
      last_name: 'Ali',
      date_of_birth: new Date('1998-04-12'),
      gender: 'Female',
      phone: '70123456',
      email: 'sara@example.com',
    },
    {
      first_name: 'Sarah',
      last_name: 'Ahmad',
      date_of_birth: new Date('1990-03-15'),
      gender: 'Female',
      phone: '555-0101',
      email: 'sarah@email.com',
    },
    {
      first_name: 'Ahmed',
      last_name: 'Hassan',
      date_of_birth: new Date('1985-07-22'),
      gender: 'Male',
      phone: '555-0102',
      email: 'ahmed@email.com',
    },
    {
      first_name: 'Maria',
      last_name: 'Ahmad',
      date_of_birth: new Date('2000-11-08'),
      gender: 'Female',
      phone: '555-0103',
      email: 'maria@email.com',
    },
  ]);

  // ---- 5) Appointments ----
  console.log('Seeding appointments...');
  const [appt1, appt2, appt3, appt4] = await Appointment.insertMany([
    {
      patient: saraAli._id,
      doctor: drOmarHassan._id,
      appointment_date: new Date('2026-06-25T10:00:00Z'),
      status: 'scheduled',
      notes: 'First consultation',
    },
    {
      patient: saraAli._id,
      doctor: drOmarHassan._id,
      appointment_date: new Date('2025-07-01T09:00:00Z'),
      status: 'completed',
      notes: 'Routine checkup',
    },
    {
      patient: sarahAhmad._id,
      doctor: drOmarHassan._id,
      appointment_date: new Date('2025-07-02T10:30:00Z'),
      status: 'completed',
      notes: 'Chest pain follow-up',
    },
    {
      patient: ahmedHassan._id,
      doctor: drLinaMourad._id,
      appointment_date: new Date('2025-07-05T14:00:00Z'),
      status: 'scheduled',
      notes: 'First visit',
    },
  ]);

  // ---- 6) Billing ----
  // Fixed: bill for appointment 2 now correctly uses Sara Ali (appt2's real patient),
  // not patient 2 (Sarah Ahmad) as the original SQL dump mistakenly had it.
  console.log('Seeding billing records...');
  await Billing.insertMany([
    {
      appointment: appt1._id,
      patient: saraAli._id,
      total_amount: 50.0,
      paid_amount: 50.0,
      payment_status: 'paid',
      bill_date: new Date('2026-06-25'),
    },
    {
      appointment: appt1._id,
      patient: saraAli._id,
      total_amount: 150.0,
      paid_amount: 150.0,
      payment_status: 'paid',
      bill_date: new Date('2025-07-01'),
    },
    {
      appointment: appt2._id,
      patient: saraAli._id, // corrected to match appt2's actual patient
      total_amount: 350.0,
      paid_amount: 200.0,
      payment_status: 'partial',
      bill_date: new Date('2025-07-02'),
    },
  ]);

  // ---- 7) Medical Records ----
  console.log('Seeding medical records...');
  await MedicalRecord.insertMany([
    {
      appointment: appt1._id,
      diagnosis: 'Common cold',
      treatment: 'Rest and fluids',
      prescription: 'Paracetamol 500mg',
      follow_up_date: new Date('2026-07-01'),
    },
    {
      appointment: appt1._id,
      diagnosis: 'Hypertension',
      treatment: 'Lifestyle changes',
      prescription: 'Amlodipine 5mg',
      follow_up_date: new Date('2025-08-01'),
    },
    {
      appointment: appt2._id,
      diagnosis: 'Angina',
      treatment: 'Rest and medication',
      prescription: 'Nitroglycerin',
      follow_up_date: new Date('2025-07-20'),
    },
  ]);

  console.log('\nSeed complete! Summary:');
  console.log(`  Departments: 3`);
  console.log(`  Doctors: 4`);
  console.log(`  Patients: 4`);
  console.log(`  Appointments: 4`);
  console.log(`  Billing records: 3`);
  console.log(`  Medical records: 3`);

  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});