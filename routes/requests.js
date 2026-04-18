import express from 'express';
import Request from '../models/Request.js';
import User from '../models/userModel.js'
import Notification from '../models/Notification.js';
import { authMiddleware } from '../middleware/auth.js';
import { categorizeRequest, suggestTags, detectUrgency, generateSummary } from '../utils/aiHelpers.js';

const router = express.Router();

// Get all requests (with filters)
router.get('/', async (req, res) => {
  try {
    const { category, urgency, skill, status } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (urgency) filter.urgency = urgency;
    if (status) filter.status = status;
    
    const requests = await Request.find(filter)
      .populate('createdBy', 'name trustScore')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's requests
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find({ createdBy: req.userId })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create request with AI
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, tags, category, urgency } = req.body;
    
    // AI enhancements
    const aiCategory = category || categorizeRequest(title, description);
    const aiTags = tags || suggestTags(title, description);
    const aiUrgency = urgency || detectUrgency(title, description);
    const aiSummary = generateSummary(description);
    
    const request = new Request({
      title,
      description,
      tags: aiTags,
      category: aiCategory,
      urgency: aiUrgency,
      aiSummary,
      createdBy: req.userId
    });
    
    await request.save();
    
    // Create notification for potential helpers (simplified)
    const helpers = await User.find({ role: { $in: ['can-help', 'both'] } });
    for (const helper of helpers.slice(0, 10)) {
      const notification = new Notification({
        userId: helper._id,
        type: 'request',
        title: 'New Help Request',
        message: `${title} - ${aiSummary}`,
        data: { requestId: request._id }
      });
      await notification.save();
    }
    
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single request
router.get('/:id', async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('createdBy', 'name email trustScore')
      .populate('helpers', 'name trustScore');
    
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark as solved
router.put('/:id/solve', authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    request.status = 'solved';
    request.solvedBy = req.userId;
    await request.save();
    
    // Update trust score for helper
    const helper = await User.findById(req.userId);
    helper.trustScore = Math.min(100, helper.trustScore + 5);
    helper.helpedCount += 1;
    await helper.save();
    
    // Update requester's trust score
    const requester = await User.findById(request.createdBy);
    requester.trustScore = Math.min(100, requester.trustScore + 2);
    await requester.save();
    
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// I can help
router.post('/:id/help', authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request.helpers.includes(req.userId)) {
      request.helpers.push(req.userId);
      await request.save();
    }
    res.json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;