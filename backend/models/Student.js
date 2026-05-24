const mongoose = require('mongoose');

const MarkSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  grade: { type: String },
  examType: { type: String, enum: ['midterm', 'final', 'quiz', 'assignment'], default: 'final' },
  date: { type: Date, default: Date.now },
});

const AttendanceSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late'], required: true },
  subject: { type: String, required: true },
  remarks: { type: String },
});

const StudentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  rollNumber: {
    type: String,
    required: [true, 'Roll number is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  dateOfBirth: { type: Date },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: ['Computer Science', 'Electrical', 'Mechanical', 'Civil', 'Electronics', 'Mathematics', 'Physics', 'Chemistry', 'Other'],
  },
  year: { type: Number, min: 1, max: 6 },
  semester: { type: Number, min: 1, max: 12 },
  enrollmentDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'inactive', 'graduated', 'suspended'], default: 'active' },
  marks: [MarkSchema],
  attendance: [AttendanceSchema],
  profileImage: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Auto-calculate grade
StudentSchema.pre('save', function (next) {
  this.marks.forEach((mark) => {
    if (mark.score >= 90) mark.grade = 'A+';
    else if (mark.score >= 80) mark.grade = 'A';
    else if (mark.score >= 70) mark.grade = 'B';
    else if (mark.score >= 60) mark.grade = 'C';
    else if (mark.score >= 50) mark.grade = 'D';
    else mark.grade = 'F';
  });
  this.updatedAt = Date.now();
  next();
});

// Virtual: attendance percentage
StudentSchema.virtual('attendancePercentage').get(function () {
  if (!this.attendance.length) return 0;
  const present = this.attendance.filter((a) => a.status === 'present').length;
  return ((present / this.attendance.length) * 100).toFixed(1);
});

// Virtual: GPA (average score)
StudentSchema.virtual('gpa').get(function () {
  if (!this.marks.length) return 0;
  const total = this.marks.reduce((sum, m) => sum + m.score, 0);
  return (total / this.marks.length).toFixed(2);
});

StudentSchema.set('toJSON', { virtuals: true });
StudentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', StudentSchema);
