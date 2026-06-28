import mongoose from 'mongoose';
import { PatientModel } from './src/models/Patient.js';
import { DoctorModel } from './src/models/Doctor.js';
import dotenv from 'dotenv';
dotenv.config();

async function check() {
  await mongoose.connect(process.env.DATABASE_URL);
  const patients = await PatientModel.find({}, 'email');
  const doctors = await DoctorModel.find({}, 'email');
  
  console.log('Patients:', patients);
  console.log('Doctors:', doctors);
  process.exit(0);
}

check();
