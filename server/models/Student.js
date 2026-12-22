
import mongoose from 'mongoose';
const { Schema } = mongoose;

const studentSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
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
  hidden: Boolean,
  resume: {
    originalName: { type: String, default: null },
    fileName: { type: String, default: null },
    filePath: { type: String, default: null },
    fileSize: { type: Number, default: null },
    mimeType: { type: String, default: null },
    uploadedAt: { type: Date, default: null }
  }
});

const Student = mongoose.model('Student', studentSchema);

export default Student;