import mongoose from 'mongoose';
import { AuthService } from './src/services/auth.service.js';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  await mongoose.connect(process.env.DATABASE_URL);
  
  const email = `test${Date.now()}@test.com`;
  
  console.log('Registering...');
  await AuthService.registerPatient({
    name: 'Test Patient',
    email,
    password: 'password123',
    age: 30,
    gender: 'male'
  });
  
  console.log('Logging in...');
  try {
    const res = await AuthService.loginPatient({ email, password: 'password123' });
    console.log('Login successful:', !!res.accessToken);
  } catch (err) {
    console.error('Login failed:', err.message);
  }
  
  process.exit(0);
}

test();
