import mongoose from 'mongoose';

const degreeSchema = new mongoose.Schema({
  type: { type: String },
  school: { type: String },
  major: { type: String },
  year: { type: Number },
  isGraduated: { type: Boolean, default: true }
}, { _id: false });

const teacherSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  code: { type: String, unique: true },
  startDate: { type: Date },
  endDate: { type: Date },
  teacherPositionsId: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TeacherPosition' }],
  degrees: [degreeSchema]
}, { timestamps: true });

teacherSchema.pre('save', async function (next) {
  if (!this.code) {
    let code;
    let exists = true;
    while (exists) {
      code = Math.floor(1000000000 + Math.random() * 9000000000).toString();
      const found = await mongoose.model('Teacher').findOne({ code });
      exists = !!found;
    }
    this.code = code;
  }
  next();
});

export default mongoose.model('Teacher', teacherSchema);
