const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, index: true },
  customerId:     { type: String, required: true },
  agentId:        { type: String, default: null },
  sender:         { type: String, enum: ['customer','agent'], required: true },
  message:        { type: String, required: true },
}, { timestamps: true, versionKey: false });

chatSchema.set('toJSON', { transform: (_,r) => { r.id = r._id; delete r._id; return r; }});

module.exports = mongoose.model('ChatMessage', chatSchema);
