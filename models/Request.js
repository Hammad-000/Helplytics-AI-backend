import mongoose from 'mongoose';

const RequestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  tags: [String],
  category: String,
  urgency: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    default: 'medium' 
  },
  status: { 
    type: String, 
    enum: ['open', 'in-progress', 'solved'], 
    default: 'open' 
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  helpers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  solvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  aiSummary: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Request', RequestSchema);