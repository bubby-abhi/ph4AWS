// ═══════════════════════════════════════════════════════════
// CUSTOMER — Aggregate Root (DDD)
// ═══════════════════════════════════════════════════════════
const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  streetAddress: { type: String, required: true },
  postalCode:    { type: String, required: true },
  city:          { type: String, required: true },
}, { _id: false });

const customerSchema = new mongoose.Schema({
  customerId: {
    type: String, required: true, unique: true,
    index: true, immutable: true,
  },
  firstname:   { type: String, required: true, trim: true },
  lastname:    { type: String, required: true, trim: true },
  birthday:    { type: String, default: null },
  email:       { type: String, required: true, lowercase: true, trim: true },
  phoneNumber: { type: String, default: null },
  address:     { type: addressSchema, required: true },
}, { timestamps: true, versionKey: false });

customerSchema.index({ firstname: 'text', lastname: 'text' });
customerSchema.index({ email: 1 });

// ── Domain Methods (logic on the model, not controllers) ──
customerSchema.methods.moveToAddress = function(newAddress) {
  this.address = newAddress;
  return this.save();
};

customerSchema.methods.updateProfile = function(data) {
  if (data.firstname)  this.firstname  = data.firstname;
  if (data.lastname)   this.lastname   = data.lastname;
  if (data.email)      this.email      = data.email;
  if (data.phoneNumber !== undefined) this.phoneNumber = data.phoneNumber;
  return this.save();
};

customerSchema.statics.genId = () =>
  'cust_' + Array.from({ length: 10 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random() * 36 | 0]).join('');

customerSchema.set('toJSON', {
  transform: (_, ret) => { delete ret._id; delete ret.__v; return ret; }
});

module.exports = mongoose.model('Customer', customerSchema);
