import mongoose from 'mongoose';

const RequestSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  tags: [{
    type: String
  }],
  category: {
    type: String,
    default: 'General'
  },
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
  helpers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  solvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  aiSummary: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

export default mongoose.model('Request', RequestSchema);