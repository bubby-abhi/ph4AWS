const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:   { type: String, required: true, minlength: 6, select: false },
  customerId: { type: String, default: null },
}, { timestamps: true, versionKey: false });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function(pw) { return bcrypt.compare(pw, this.password); };
userSchema.methods.generateToken = function() {
  return jwt.sign(
    { userId: this._id, email: this.email, customerId: this.customerId },
    process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

userSchema.set('toJSON', { transform: (_, ret) => { delete ret.password; ret.id = ret._id; delete ret._id; return ret; }});

module.exports = mongoose.model('User', userSchema);
