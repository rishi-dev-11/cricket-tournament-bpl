/**
 * Tournament API routes (CRUD)
 * Admin APIs (auth required): Create/Update/Delete.
 * Public APIs: List tournaments, get tournament details.
 */
const express = require('express');
const router = express.Router();
const Tournament = require('../models/Tournament');
const adminAuth = require('../middleware/adminAuth');

// Create tournament (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const t = new Tournament(req.body);
    await t.save();
    console.log('[TOURNAMENT] Created:', t.name);
    res.status(201).json(t);
  } catch (err) {
    console.error('[TOURNAMENT][POST] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// List all tournaments (public)
router.get('/', async (req, res) => {
  try {
    const tournaments = await Tournament.find().sort({ createdAt: -1 });
    res.json(tournaments);
  } catch (err) {
    console.error('[TOURNAMENT][GET] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch tournaments' });
  }
});

// Get tournament by ID (public), with teams & matches populated
router.get('/:id', async (req, res) => {
  try {
    const t = await Tournament.findById(req.params.id)
      .populate('teams')
      .populate('matches');
    if (!t) return res.status(404).json({ msg: 'Tournament not found' });
    res.json(t);
  } catch (err) {
    console.error('[TOURNAMENT][GET:ID] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch tournament' });
  }
});

module.exports = router;
