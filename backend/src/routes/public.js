const express = require('express');
const Course = require('../models/Course');
const Internship = require('../models/Internship');
const Project = require('../models/Project');
const Career = require('../models/Career');
const Blog = require('../models/Blog');
const Certificate = require('../models/Certificate');
const Enquiry = require('../models/Enquiry');
const Feedback = require('../models/Feedback');
const Application = require('../models/Application');
const ActivityLog = require('../models/ActivityLog');

const router = express.Router();

// Explicitly reshape _id -> id so the frontend never has to guess about
// Mongoose's default JSON serialization behavior.
function withId(doc) {
  const obj = doc.toObject();
  obj.id = obj._id.toString();
  delete obj._id;
  delete obj.__v;
  return obj;
}

router.get('/courses', async (_req, res) => {
  const courses = await Course.find({ status: 'published' }).sort({ createdAt: -1 });
  res.json(courses.map(withId));
});

router.get('/internships', async (_req, res) => {
  const internships = await Internship.find({ status: 'published' }).sort({ createdAt: -1 });
  res.json(internships.map(withId));
});

router.get('/projects', async (_req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 });
  res.json(projects.map(withId));
});

router.get('/careers', async (_req, res) => {
  const careers = await Career.find({ status: 'open' }).sort({ createdAt: -1 });
  res.json(careers.map(withId));
});

router.get('/blogs', async (_req, res) => {
  const blogs = await Blog.find({ status: 'published' }).sort({ createdAt: -1 });
  res.json(blogs.map(withId));
});

router.get('/certificates/verify', async (req, res) => {
  const code = (req.query.code || '').trim();
  if (!code) return res.status(400).json({ error: 'Certificate code required' });
  const cert = await Certificate.findOne({ certCode: code }).populate('student', 'name').populate('course', 'title');
  if (!cert) return res.status(404).json({ valid: false, error: 'No certificate found with this code' });
  res.json({
    valid: true,
    certificate: {
      cert_code: cert.certCode,
      issued_at: cert.issuedAt,
      student_name: cert.student.name,
      course_title: cert.course.title,
    },
  });
});

router.post('/enquiries', async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'Name, email and message are required' });
  await Enquiry.create({ name, email, subject, message });
  await ActivityLog.create({ actor: email, action: 'Submitted an enquiry' });
  res.status(201).json({ ok: true, message: "Thanks — we'll get back to you shortly." });
});

router.post('/feedback', async (req, res) => {
  const { name, message } = req.body;
  if (!message) return res.status(400).json({ error: 'Feedback message is required' });
  await Feedback.create({ name: name || 'Anonymous', message });
  res.status(201).json({ ok: true, message: 'Thanks for the feedback — our team will review it.' });
});

router.post('/applications', async (req, res) => {
  const { job_id, name, email, resume_note } = req.body;
  if (!name || !email || !job_id) return res.status(400).json({ error: 'Name, email and job are required' });
  await Application.create({ job: job_id, name, email, resumeNote: resume_note });
  await ActivityLog.create({ actor: email, action: `Applied to job ${job_id}` });
  res.status(201).json({ ok: true, message: 'Application submitted.' });
});

module.exports = router;
