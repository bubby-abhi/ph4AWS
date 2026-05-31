const mongoose = require('mongoose');

// ── POLICY AGGREGATE ──
const policySchema = new mongoose.Schema({
  policyId:       { type: String, required: true, unique: true, index: true },
  customerId:     { type: String, required: true, index: true },
  policyType:     { type: String, required: true, enum: ['home','life','auto','health'] },
  status:         { type: String, enum: ['PENDING','ACTIVE','EXPIRED','CANCELLED'], default: 'ACTIVE' },
  coverageAmount: { type: Number, required: true },
  deductible:     { type: Number, required: true },
  premium:        { type: Number, required: true },
  startDate:      { type: Date, required: true },
  endDate:        { type: Date, required: true },
}, { timestamps: true, versionKey: false });

policySchema.statics.calcPremium = (type, coverage, deductible) => {
  const rates = { home:.003, life:.005, auto:.004, health:.006 };
  return Math.round(((coverage * (rates[type]||.004))/12 - deductible*.001)*100)/100;
};
policySchema.statics.genId = () => 'POL-' + Array.from({length:8}, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.random()*36|0]).join('');
policySchema.set('toJSON', { transform: (_,r) => { delete r._id; return r; }});

const Policy = mongoose.model('Policy', policySchema);

// ── QUOTE ──
const quoteSchema = new mongoose.Schema({
  quoteId:          { type: String, required: true, unique: true },
  customerId:       { type: String, required: true, index: true },
  policyType:       { type: String, required: true, enum: ['home','life','auto','health'] },
  coverageAmount:   { type: Number, required: true },
  deductible:       { type: Number, required: true },
  estimatedPremium: { type: Number, required: true },
  status:           { type: String, enum: ['PENDING','ACCEPTED','REJECTED','EXPIRED'], default: 'PENDING' },
  startDate:        { type: Date, default: null },
  expiresAt:        { type: Date, required: true },
}, { timestamps: true, versionKey: false });

quoteSchema.statics.genId = () => 'QUO-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2,6).toUpperCase();
quoteSchema.set('toJSON', { transform: (_,r) => { delete r._id; return r; }});

const Quote = mongoose.model('Quote', quoteSchema);

module.exports = { Policy, Quote };
