// Run with: node src/seed.js
// Seeds one admin account and sample content. Safe to re-run — it skips seeding if users already exist.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./db');
const User = require('./models/User');
const Course = require('./models/Course');
const Internship = require('./models/Internship');
const Project = require('./models/Project');
const Career = require('./models/Career');
const Blog = require('./models/Blog');

async function seed() {
  await connectDB();

  const existing = await User.countDocuments();
  if (existing > 0) {
    console.log('Users already exist — skipping seed. Delete the users collection first if you want to reseed.');
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash('SEKHAR20060424', 12);
  await User.create({
    name: 'Sekhar Valluri',
    email: 'loginsekharvalluri24@gmail.com',
    passwordHash,
    role: 'admin',
  });

  await Course.insertMany([
    { title: 'Full-Stack Web Development', category: 'Web', description: 'React, Node.js and databases from first principles to deployment.', fee: '₹14,999', duration: '12 weeks' },
    { title: 'Data Science with Python', category: 'Data', description: 'Statistics, pandas, and machine learning fundamentals.', fee: '₹16,999', duration: '10 weeks' },
    { title: 'Cloud & DevOps Foundations', category: 'Cloud', description: 'AWS basics, CI/CD pipelines, and containerization.', fee: '₹12,999', duration: '8 weeks' },
    { title: 'UI/UX Design Sprint', category: 'Design', description: 'From wireframes to interactive prototypes in Figma.', fee: '₹8,999', duration: '6 weeks' },
  ]);

  await Internship.insertMany([
    { title: 'Software Development Intern', eligibility: 'Final year students', duration: '3 months', description: 'Work on live client projects inside the Software wing.' },
    { title: 'Data Analyst Intern', eligibility: 'Any year, basic Python', duration: '2 months', description: 'Assist with real datasets from partner companies.' },
  ]);

  await Project.insertMany([
    { title: 'Attendance & Batch Platform', tag: 'Client Work', description: 'Internal system for tracking cohorts and attendance.' },
    { title: 'Certificate Verification Portal', tag: 'Student Build', description: 'Public lookup tool built by interns.' },
  ]);

  await Career.insertMany([
    { title: 'Frontend Instructor', department: 'EdTech', location: 'Hybrid', type: 'Full-time' },
    { title: 'Backend Engineer (Client Projects)', department: 'Software', location: 'Remote', type: 'Full-time' },
    { title: 'Software Intern', department: 'Software', location: 'Hybrid', type: 'Internship' },
  ]);

  await Blog.insertMany([
    { title: 'What we changed after our first cohort', excerpt: 'Three curriculum decisions we reversed.', body: 'Full article body goes here.' },
    { title: 'Hiring interns into client work, safely', excerpt: 'How we structure internships.', body: 'Full article body goes here.' },
  ]);

  console.log('Seed complete. Admin login: loginsekharvalluri24@gmail.com');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
