import express from 'express';
import User from '../models/userModel.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user (onboarding)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, skills, interests, location, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, skills, interests, location, role },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user stats
router.get('/:id/stats', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    res.json({
      trustScore: user.trustScore,
      helped: user.helpedCount,
      contributions: user.contributions,
      badges: user.badges
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Leaderboard (Bonus Twist)
router.get('/leaderboard', async (req, res) => {
  try {
    const topHelpers = await User.find({ helpedCount: { $gt: 0 } })
      .sort({ trustScore: -1, helpedCount: -1 })
      .limit(20)
      .select('name trustScore helpedCount badges');
    res.json(topHelpers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;