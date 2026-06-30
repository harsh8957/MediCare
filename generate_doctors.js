import fs from 'fs';

const specializations = [
  'Cardiologist', 'Dermatologist', 'Neurologist', 'Orthopedic', 'Gynecologist', 
  'Dentist', 'General Physician', 'ENT Specialist', 'Psychiatrist', 'Pediatrician', 
  'Pulmonologist', 'Gastroenterologist', 'Endocrinologist', 'Nephrologist', 
  'Oncologist', 'Urologist', 'Ophthalmologist'
];

const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Lucknow', 'Pune', 'Ahmedabad', 'Jaipur', 'Kolkata', 'Chennai'];

const hospitals = ['Apollo Hospitals', 'AIIMS Delhi', 'Fortis Hospital', 'Max Healthcare', 'Manipal Hospital', 'Medanta', 'Narayana Health', 'Kokilaben Hospital'];

const maleNames = ['Rahul', 'Ankit', 'Rohan', 'Amit', 'Vikram', 'Suresh', 'Ramesh', 'Kartik', 'Arjun', 'Siddharth', 'Aditya', 'Manish', 'Karan', 'Deepak'];
const femaleNames = ['Priya', 'Neha', 'Pooja', 'Sneha', 'Anjali', 'Kavita', 'Sunita', 'Riya', 'Ishita', 'Aarti', 'Megha', 'Nidhi', 'Shruti'];
const lastNames = ['Sharma', 'Verma', 'Singh', 'Kapoor', 'Mehta', 'Gupta', 'Jain', 'Patel', 'Reddy', 'Kumar', 'Chawla', 'Bansal', 'Agarwal', 'Das', 'Sen'];

const languages = [['English', 'Hindi'], ['English', 'Hindi', 'Marathi'], ['English', 'Hindi', 'Kannada'], ['English', 'Telugu', 'Hindi'], ['English', 'Bengali', 'Hindi'], ['English', 'Tamil']];

function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const doctors = [];

for (let i = 1; i <= 80; i++) {
  const gender = Math.random() > 0.5 ? 'male' : 'female';
  const firstName = gender === 'male' ? getRandom(maleNames) : getRandom(femaleNames);
  const lastName = getRandom(lastNames);
  const name = `Dr. ${firstName} ${lastName}`;
  const specialization = getRandom(specializations);
  const city = getRandom(cities);
  const hospital = getRandom(hospitals);
  const rating = (Math.random() * (5.0 - 4.0) + 4.0).toFixed(1);
  const exp = getRandomInt(3, 30);
  const reviews = getRandomInt(10, 500);
  const isAvailableToday = Math.random() > 0.2;
  const onlineConsultation = Math.random() > 0.3;
  const offlineConsultation = Math.random() > 0.1;
  const id = `doc_${i.toString().padStart(3, '0')}`;
  
  // profile photo logic
  const photoGender = gender === 'male' ? 'men' : 'women';
  const photoIndex = getRandomInt(1, 90);
  const profilePhoto = `https://randomuser.me/api/portraits/${photoGender}/${photoIndex}.jpg`;

  const reviewList = [];
  const reviewTemplates = [
    `Dr. ${firstName} explained everything clearly and made me feel comfortable.`,
    `Excellent treatment and very polite staff.`,
    `Very knowledgeable and patient. Highly recommended.`,
    `The clinic was clean and the consultation was very helpful.`,
    `Dr. ${firstName} gave me a proper diagnosis. Very happy with the treatment.`,
    `Listens carefully to all the problems. Great experience.`,
    `One of the best ${specialization}s I have visited.`,
    `Wait time was a bit long but the treatment was excellent.`
  ];
  const numReviews = getRandomInt(3, 8);
  for(let r=0; r<numReviews; r++) {
    reviewList.push({
      author: `Patient ${getRandomInt(1000, 9999)}`,
      rating: getRandomInt(4, 5),
      text: getRandom(reviewTemplates),
      date: new Date(Date.now() - getRandomInt(1, 300) * 86400000).toISOString().split('T')[0]
    });
  }

  doctors.push({
    id,
    name,
    gender,
    age: getRandomInt(30, 65),
    profilePhoto,
    specialization,
    qualification: `MBBS, MD (${specialization})`,
    experience: exp,
    hospital,
    clinic: `${lastName} Care Clinic`,
    city,
    state: 'India',
    address: `${getRandomInt(10, 99)}, Health Street, Sector ${getRandomInt(1, 50)}, ${city}`,
    languages: getRandom(languages),
    consultationFee: getRandomInt(5, 20) * 100, // 500 to 2000
    rating: parseFloat(rating),
    totalReviews: reviews,
    patientsTreated: getRandomInt(500, 10000),
    availability: isAvailableToday ? 'Available Today' : 'Available Tomorrow',
    about: `${name} is a highly experienced ${specialization} with ${exp} years of practice. Dedicated to providing compassionate and comprehensive care.`,
    phone: `+91 98${getRandomInt(10000000, 99999999)}`,
    email: `dr.${firstName.toLowerCase()}.${lastName.toLowerCase()}@medicare.com`,
    services: [`General Consultation`, `${specialization} Treatment`, `Follow-up`],
    education: [`MBBS from AIIMS`, `MD from Medical College`],
    awards: [`Best ${specialization} Award ${2024 - getRandomInt(1, 5)}`],
    workingHours: 'Mon - Sat: 09:00 AM - 05:00 PM',
    latitude: 20 + Math.random() * 8, // roughly India lat
    longitude: 72 + Math.random() * 12, // roughly India long
    isAvailableToday,
    onlineConsultation,
    offlineConsultation,
    sampleReviews: reviewList
  });
}

const fileContent = `/**
 * @file Hardcoded Doctor Database
 * Generated automatically for realistic frontend UI features.
 */

export const doctors = ${JSON.stringify(doctors, null, 2)};
`;

fs.writeFileSync('./src/data/doctors.js', fileContent);
console.log('Successfully generated src/data/doctors.js with', doctors.length, 'doctors.');
