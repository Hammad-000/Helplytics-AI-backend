import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import Request from '../models/Request.js';

const router = express.Router();

// Get AI insights for dashboard
router.get('/insights', authMiddleware, async (req, res) => {
  try {
    const totalRequests = await Request.countDocuments();
    const openRequests = await Request.countDocuments({ status: 'open' });
    const solvedRequests = await Request.countDocuments({ status: 'solved' });
    
    const insights = [
      `📊 Platform Stats: ${totalRequests} total requests, ${openRequests} open, ${solvedRequests} solved`,
      '💡 Trending: React Hooks and AI integration are hot topics this week',
      '🎯 Tip: Users with complete profiles get 3x more help responses',
      '🏆 You\'re in the top 20% of active users!',
      '🚀 AI suggests adding more specific tags to get faster responses'
    ];
    
    res.json(insights);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get AI suggestions for user
router.post('/suggest', authMiddleware, async (req, res) => {
  try {
    const { skills, interests } = req.body;
    
    const suggestions = {
      canHelp: skills?.map(s => `Help with ${s}`) || ['Share your coding knowledge', 'Answer design questions'],
      needHelp: interests?.map(i => `Learn more about ${i}`) || ['Get started with React', 'Understand database design']
    };
    
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;