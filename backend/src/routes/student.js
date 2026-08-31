const express = require('express');
const Enrollment = require('../models/Enrollment');
const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const ActivityLog = require('../models/ActivityLog');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/dashboard', async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user.id }).populate('course', 'title category duration');
  const certificates = await Certificate.find({ student: req.user.id }).populate('course', 'title');

  res.json({
    enrollments: enrollments.map(e => ({
      id: e._id,
      status: e.status,
      progress: e.progress,
      title: e.course?.title,
      category: e.course?.category,
      duration: e.course?.duration,
    })),
    certificates: certificates.map(c => ({
      cert_code: c.certCode,
      issued_at: c.issuedAt,
      course_title: c.course?.title,
    })),
  });
});

router.post('/enroll', async (req, res) => {
  const { course_id } = req.body;
  const course = await Course.findById(course_id);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const already = await Enrollment.findOne({ student: req.user.id, course: course_id });
  if (already) return res.status(409).json({ error: 'Already enrolled in this course' });

  await Enrollment.create({ student: req.user.id, course: course_id });
  await ActivityLog.create({ actor: req.user.email, action: `Enrolled in course ${course.title}` });
  res.status(201).json({ ok: true });
});

module.exports = router;
