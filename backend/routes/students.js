const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// ─── STUDENT CRUD ────────────────────────────────────────────────────────────

// @route   GET /api/students
// @desc    Get all students (Admin)
// @access  Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { department, year, status, search } = req.query;
    let filter = {};
    if (department) filter.department = department;
    if (year) filter.year = year;
    if (status) filter.status = status;

    let students = await Student.find(filter).populate('user', 'name email createdAt');

    if (search) {
      students = students.filter(
        (s) =>
          s.rollNumber.includes(search.toUpperCase()) ||
          s.user.name.toLowerCase().includes(search.toLowerCase()) ||
          s.user.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    res.json({ success: true, count: students.length, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/students/me
// @desc    Get own profile (Student)
// @access  Student
router.get('/me', protect, async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate('user', 'name email');
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/students/:id
// @desc    Get single student
// @access  Admin
router.get('/:id', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('user', 'name email createdAt');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/students
// @desc    Create student profile (after user register)
// @access  Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { userId, rollNumber, department, year, semester, gender, phone, address, dateOfBirth } = req.body;

    const userExists = await User.findById(userId);
    if (!userExists) return res.status(404).json({ success: false, message: 'User not found' });

    const existing = await Student.findOne({ user: userId });
    if (existing) return res.status(400).json({ success: false, message: 'Student profile already exists for this user' });

    const student = await Student.create({
      user: userId, rollNumber, department, year, semester, gender, phone, address, dateOfBirth,
    });
    const populated = await student.populate('user', 'name email');
    res.status(201).json({ success: true, message: 'Student created successfully', data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const allowed = ['rollNumber', 'department', 'year', 'semester', 'gender', 'phone', 'address', 'dateOfBirth', 'status'];
    const updates = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });

    const student = await Student.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate('user', 'name email');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student updated', data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/students/:id
// @desc    Delete student
// @access  Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    await User.findByIdAndDelete(student.user);
    await student.deleteOne();
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── MARKS ───────────────────────────────────────────────────────────────────

// @route   POST /api/students/:id/marks
// @desc    Add mark entry
// @access  Admin
router.post('/:id/marks', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    student.marks.push(req.body);
    await student.save();
    res.status(201).json({ success: true, message: 'Mark added', data: student.marks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/students/:id/marks/:markId
// @desc    Update a mark
// @access  Admin
router.put('/:id/marks/:markId', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    const mark = student.marks.id(req.params.markId);
    if (!mark) return res.status(404).json({ success: false, message: 'Mark not found' });
    Object.assign(mark, req.body);
    await student.save();
    res.json({ success: true, message: 'Mark updated', data: student.marks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/students/:id/marks/:markId
// @desc    Delete a mark
// @access  Admin
router.delete('/:id/marks/:markId', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    student.marks.pull(req.params.markId);
    await student.save();
    res.json({ success: true, message: 'Mark deleted', data: student.marks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── ATTENDANCE ───────────────────────────────────────────────────────────────

// @route   POST /api/students/:id/attendance
// @desc    Add attendance record
// @access  Admin
router.post('/:id/attendance', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    student.attendance.push(req.body);
    await student.save();
    res.status(201).json({
      success: true, message: 'Attendance recorded',
      data: student.attendance, attendancePercentage: student.attendancePercentage,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/students/:id/attendance/:attId
// @desc    Delete attendance record
// @access  Admin
router.delete('/:id/attendance/:attId', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    student.attendance.pull(req.params.attId);
    await student.save();
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── STATS ───────────────────────────────────────────────────────────────────

// @route   GET /api/students/stats/overview
// @desc    Dashboard stats
// @access  Admin
router.get('/stats/overview', protect, adminOnly, async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const active = await Student.countDocuments({ status: 'active' });
    const inactive = await Student.countDocuments({ status: 'inactive' });
    const byDept = await Student.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]);
    const byYear = await Student.aggregate([{ $group: { _id: '$year', count: { $sum: 1 } } }]);
    res.json({ success: true, data: { total, active, inactive, byDepartment: byDept, byYear } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
