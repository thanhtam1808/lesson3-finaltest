import TeacherPosition from '../models/TeacherPosition.model.js';

export const getTeacherPositions = async (req, res) => {
  try {
    const positions = await TeacherPosition.find().lean();
    return res.status(200).json({ success: true, data: positions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const createTeacherPosition = async (req, res) => {
  try {
    const { name, code, des, isActive } = req.body;

    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'Tên và mã vị trí là bắt buộc.' });
    }

    const existing = await TeacherPosition.findOne({ code });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Mã vị trí đã tồn tại.' });
    }

    const position = new TeacherPosition({ name, code, des, isActive: isActive !== undefined ? isActive : true });
    await position.save();

    return res.status(201).json({ success: true, message: 'Tạo vị trí công tác thành công.', data: position });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
