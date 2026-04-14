const jwt = require('jsonwebtoken');
const User = require('../models/User');

const login = async (username, password) => {
  const user = await User.findOne({ username, isActive: true }).select('+passwordHash');
  if (!user) {
    throw Object.assign(new Error('Tên đăng nhập hoặc mật khẩu không đúng'), { statusCode: 401 });
  }

  // Need to get passwordHash since toJSON removes it
  const userDoc = await User.findOne({ username }).select('+passwordHash');
  const isMatch = await userDoc.comparePassword(password);
  if (!isMatch) {
    throw Object.assign(new Error('Tên đăng nhập hoặc mật khẩu không đúng'), { statusCode: 401 });
  }

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return { token, user: user.toJSON() };
};

const getAllUsers = async () => {
  return await User.find().sort({ createdAt: -1 });
};

const createUser = async (data) => {
  const user = new User({
    username: data.username,
    fullName: data.fullName,
    role: data.role || 'technician',
    passwordHash: data.password,
  });
  await user.save();
  return user;
};

const updateUser = async (id, data) => {
  const user = await User.findById(id);
  if (!user) {
    throw Object.assign(new Error('Không tìm thấy người dùng'), { statusCode: 404 });
  }

  if (data.fullName) user.fullName = data.fullName;
  if (data.role) user.role = data.role;
  if (data.isActive !== undefined) user.isActive = data.isActive;
  if (data.password) user.passwordHash = data.password;

  await user.save();
  return user;
};

module.exports = { login, getAllUsers, createUser, updateUser };
