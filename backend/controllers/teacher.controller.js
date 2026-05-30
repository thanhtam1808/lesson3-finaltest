import Teacher from '../models/Teacher.model.js';
import User from '../models/User.model.js';

function getHighestDegree(degrees) {
  if (!degrees || degrees.length === 0) return null;
  const priority = ['Tiến sĩ', 'Thạc sĩ', 'Cử nhân'];
  for (const p of priority) {
    const found = degrees.find(d => d.type === p);
    if (found) return found;
  }
  return degrees[0];
}

export const getTeachers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Teacher.countDocuments();

    const teachers = await Teacher.find()
      .skip(skip)
      .limit(limit)
      .populate({ path: 'userId', select: 'name email phoneNumber address' })
      .populate({ path: 'teacherPositionsId', select: 'name code des isActive' })
      .lean();

    const data = teachers
      .filter(t => t.userId !== null)
      .map(t => ({
        _id: t._id,
        code: t.code,
        name: t.userId?.name,
        email: t.userId?.email,
        phoneNumber: t.userId?.phoneNumber,
        address: t.userId?.address,
        isActive: t.isActive,
        startDate: t.startDate,
        endDate: t.endDate,
        teacherPositions: t.teacherPositionsId,
        degrees: t.degrees,
        highestDegree: getHighestDegree(t.degrees)
      }));

    return res.status(200).json({
      success: true,
      data,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createTeacher = async (req, res) => {
  try {
    const { name, email, phoneNumber, address, identity, dob, startDate, endDate, teacherPositionsId, degrees } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email đã tồn tại trong hệ thống.' });
    }

    const user = new User({ name, email, phoneNumber, address, identity, dob, role: 'TEACHER' });
    await user.save();

    const teacher = new Teacher({
      userId: user._id,
      startDate,
      endDate,
      teacherPositionsId: teacherPositionsId || [],
      degrees: degrees || []
    });
    await teacher.save();

    const populated = await Teacher.findById(teacher._id)
      .populate('userId', 'name email phoneNumber address')
      .populate('teacherPositionsId', 'name code');

    return res.status(201).json({ success: true, message: 'Tạo giáo viên thành công.', data: populated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
