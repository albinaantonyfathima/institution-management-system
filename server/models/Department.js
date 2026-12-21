
import mongoose from 'mongoose';
const { Schema } = mongoose;

const departmentSchema = new Schema({
  departmentId: String,
  departmentName: String,
  departmentCode: String,
  hod: String,
  staffCount: Number,
  studentCount: Number,
  courses: [String],
  email: String,
  phone: String,
  date: {
    type: Date,
    default: Date.now
  },
  hidden: Boolean
});

const Department = mongoose.model('Department', departmentSchema);

export default Department;
