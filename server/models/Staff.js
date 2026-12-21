
import mongoose from 'mongoose';
const { Schema } = mongoose;

const staffSchema = new Schema({
  staffId: String,
  name: String,
  email: String,
  phone: String,
  designation: String,
  department: String,
  qualification: String,
  salary: Number,
  joiningDate: Date,
  address: String,
  date: {
    type: Date,
    default: Date.now
  },
  hidden: Boolean
});

const Staff = mongoose.model('Staff', staffSchema);

export default Staff;
