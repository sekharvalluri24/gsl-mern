const express = require('express');
const crypto = require('node:crypto');
const User = require('../models/User');
const Course = require('../models/Course');
const Internship = require('../models/Internship');
const Project = require('../models/Project');
const Career = require('../models/Career');
const Blog = require('../models/Blog');
const Enquiry = require('../models/Enquiry');
const Feedback = require('../models/Feedback');
const Application = require('../models/Application');
const Enrollment = require('../models/Enrollment');
const Certificate = require('../models/Certificate');
const ActivityLog = require('../models/ActivityLog');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAdmin);

function log(actor, action) {
  return ActivityLog.create({ actor, action });
}

// ---------- stats ----------
router.get('/stats', async (_req, res) => {
  const [users, courses, internships, projects, enrollments, certificates, enquiries, feedback, careers, applications, blogs] =
    await Promise.all([
      User.countDocuments(), Course.countDocuments(), Internship.countDocuments(), Project.countDocuments(),
      Enrollment.countDocuments(), Certificate.countDocuments(), Enquiry.countDocuments(), Feedback.countDocuments(),
      Career.countDocuments(), Application.countDocuments(), Blog.countDocuments(),
    ]);
  res.json({ users, courses, internships, projects, enrollments, certificates, enquiries, feedback, careers, applications, blogs });
});

router.get('/activity', async (_req, res) => {
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(100);
  res.json(logs.map(l => ({ id: l._id, actor: l.actor, action: l.action, created_at: l.createdAt })));
});

// ---------- users ----------
router.get('/users', async (_req, res) => {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
  res.json(users.map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role, created_at: u.createdAt })));
});
router.put('/users/:id', async (req, res) => {
  const { role } = req.body;
  if (!['student', 'instructor', 'admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  await User.findByIdAndUpdate(req.params.id, { role });
  await log(req.user.email, `Updated role of user ${req.params.id} to ${role}`);
  res.json({ ok: true });
});
router.delete('/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  await log(req.user.email, `Deleted user ${req.params.id}`);
  res.json({ ok: true });
});

// ---------- enquiries ----------
router.get('/enquiries', async (_req, res) => {
  const rows = await Enquiry.find().sort({ createdAt: -1 });
  res.json(rows);
});
router.put('/enquiries/:id', async (req, res) => {
  await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status });
  res.json({ ok: true });
});
router.delete('/enquiries/:id', async (req, res) => {
  await Enquiry.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// ---------- feedback ----------
router.get('/feedback', async (_req, res) => {
  const rows = await Feedback.find().sort({ createdAt: -1 });
  res.json(rows);
});
router.put('/feedback/:id', async (req, res) => {
  const { status } = req.body;
  await Feedback.findByIdAndUpdate(req.params.id, { status });
  await log(req.user.email, `${status === 'accepted' ? 'Accepted' : 'Rejected'} feedback ${req.params.id}`);
  res.json({ ok: true });
});

// ---------- applications ----------
router.get('/applications', async (_req, res) => {
  const rows = await Application.find().populate('job', 'title').sort({ createdAt: -1 });
  res.json(rows.map(a => ({
    id: a._id, name: a.name, email: a.email, resume_note: a.resumeNote,
    status: a.status, job_title: a.job?.title, created_at: a.createdAt,
  })));
});
router.put('/applications/:id', async (req, res) => {
  await Application.findByIdAndUpdate(req.params.id, { status: req.body.status });
  res.json({ ok: true });
});
router.delete('/applications/:id', async (req, res) => {
  await Application.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// ---------- enrollments ----------
router.get('/enrollments', async (_req, res) => {
  const rows = await Enrollment.find().populate('student', 'name email').populate('course', 'title').sort({ createdAt: -1 });
  res.json(rows.map(e => ({
    id: e._id, student_id: e.student?._id, course_id: e.course?._id,
    status: e.status, progress: e.progress, created_at: e.createdAt,
    student_name: e.student?.name, student_email: e.student?.email, course_title: e.course?.title,
  })));
});
router.put('/enrollments/:id', async (req, res) => {
  const { status, progress } = req.body;
  const update = {};
  if (status !== undefined) update.status = status;
  if (progress !== undefined) update.progress = progress;
  await Enrollment.findByIdAndUpdate(req.params.id, update);
  res.json({ ok: true });
});

// ---------- certificates ----------
router.get('/certificates', async (_req, res) => {
  const rows = await Certificate.find().populate('student', 'name').populate('course', 'title').sort({ issuedAt: -1 });
  res.json(rows.map(c => ({
    id: c._id, cert_code: c.certCode, issued_at: c.issuedAt,
    student_name: c.student?.name, course_title: c.course?.title,
  })));
});
router.post('/certificates', async (req, res) => {
  const { student_id, course_id } = req.body;
  if (!student_id || !course_id) return res.status(400).json({ error: 'student_id and course_id are required' });
  const code = 'GSL-' + new Date().getFullYear() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  await Certificate.create({ certCode: code, student: student_id, course: course_id });
  await log(req.user.email, `Issued certificate ${code}`);
  res.status(201).json({ ok: true, cert_code: code });
});
router.delete('/certificates/:id', async (req, res) => {
  await Certificate.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// ---------- generic CRUD for courses / internships / projects / careers / blogs ----------
const resourceMap = {
  courses: { Model: Course, fields: ['title', 'category', 'description', 'fee', 'duration', 'status'] },
  internships: { Model: Internship, fields: ['title', 'eligibility', 'duration', 'description', 'status'] },
  projects: { Model: Project, fields: ['title', 'tag', 'description'] },
  careers: { Model: Career, fields: ['title', 'department', 'location', 'type', 'status'] },
  blogs: { Model: Blog, fields: ['title', 'excerpt', 'body', 'status'] },
};

for (const [resource, { Model, fields }] of Object.entries(resourceMap)) {
  router.get(`/${resource}`, async (_req, res) => {
    const rows = await Model.find().sort({ createdAt: -1 });
    res.json(rows.map(r => ({ id: r._id, ...fields.reduce((acc, f) => ({ ...acc, [f]: r[f] }), {}) })));
  });

  router.post(`/${resource}`, async (req, res) => {
    const doc = {};
    for (const f of fields) if (req.body[f] !== undefined) doc[f] = req.body[f];
    const created = await Model.create(doc);
    await log(req.user.email, `Created ${resource.slice(0, -1)} ${created._id}`);
    res.status(201).json({ ok: true, id: created._id });
  });

  router.put(`/${resource}/:id`, async (req, res) => {
    const update = {};
    for (const f of fields) if (req.body[f] !== undefined) update[f] = req.body[f];
    await Model.findByIdAndUpdate(req.params.id, update);
    await log(req.user.email, `Updated ${resource.slice(0, -1)} ${req.params.id}`);
    res.json({ ok: true });
  });

  router.delete(`/${resource}/:id`, async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    await log(req.user.email, `Deleted ${resource.slice(0, -1)} ${req.params.id}`);
    res.json({ ok: true });
  });
}

module.exports = router;
