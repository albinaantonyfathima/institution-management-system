
import mongoose from 'mongoose';
const { Schema } = mongoose;

const studentSchema = new Schema({
  name: String,
  rollno: String,
  email: String,
  phone: String,
  department: String,
  year: Number,
  semester: Number,
  address: String,
  dob: Date,
  gender: String,
  date: {
    type: Date,
    default: Date.now
  },
  hidden: Boolean
});

const Student = mongoose.model('Student', studentSchema);

export default Student;