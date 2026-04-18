import express from 'express';
import Request from '../models/Request.js';
import User from '../models/userModel.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all requests
router.get('/', async (req, res) => {
  try {
    const { category, urgency, status } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (urgency) filter.urgency = urgency;
    if (status) filter.status = status;
    
    const requests = await Request.find(filter)
      .populate('createdBy', 'name email trustScore')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    console.error('Error fetching requests:', error);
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
    console.error('Error fetching user requests:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create request
router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log('Creating request for user:', req.userId);
    console.log('Request body:', req.body);
    
    const { title, description, tags, category, urgency } = req.body;
    
    // Validation
    if (!title || !description) {
      return res.status(400).json({ 
        error: 'Title and description are required' 
      });
    }
    
    // Create AI summary (simple version)
    const aiSummary = description.substring(0, 200) + (description.length > 200 ? '...' : '');
    
    const request = new Request({
      title,
      description,
      tags: tags || [],
      category: category || 'General',
      urgency: urgency || 'medium',
      aiSummary,
      createdBy: req.userId
    });
    
    await request.save();
    console.log('Request created successfully:', request._id);
    
    res.status(201).json(request);
  } catch (error) {
    console.error('Error creating request:', error);
    res.status(500).json({ 
      error: error.message,
      details: error.errors 
    });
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
    console.error('Error fetching request:', error);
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
    
    // Update helper's trust score
    const helper = await User.findById(req.userId);
    if (helper) {
      helper.trustScore = Math.min(100, helper.trustScore + 5);
      helper.helpedCount = (helper.helpedCount || 0) + 1;
      await helper.save();
    }
    
    res.json(request);
  } catch (error) {
    console.error('Error solving request:', error);
    res.status(500).json({ error: error.message });
  }
});

// I can help
router.post('/:id/help', authMiddleware, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    if (!request.helpers.includes(req.userId)) {
      request.helpers.push(req.userId);
      await request.save();
    }
    
    res.json(request);
  } catch (error) {
    console.error('Error adding helper:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;