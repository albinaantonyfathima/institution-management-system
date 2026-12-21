
import mongoose from 'mongoose';
const { Schema } = mongoose;

const parentSchema = new Schema({
  fatherName: String,
  motherName: String,
  email: String,
  phone: String,
  occupation: String,
  address: String,
  studentRollno: String,
  date: {
    type: Date,
    default: Date.now
  },
  hidden: Boolean
});

const Parent = mongoose.model('Parent', parentSchema);

export default Parent;
