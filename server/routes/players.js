/**
 * Player API routes
 * Admin APIs: Add/Update/Delete players
 * Public APIs: List players, get player details
 */
const express = require('express');
const router = express.Router();
const Player = require('../models/Player');
const Team = require('../models/Team');
const adminAuth = require('../middleware/adminAuth');

// Add player to team (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, mobile, teamId } = req.body;
    
    // Validate team exists
    const team = await Team.findById(teamId).populate('tournament');
    if (!team) {
      console.warn('[PLAYER][POST] Team not found:', teamId);
      return res.status(404).json({ msg: 'Team not found' });
    }

    const player = new Player({
      name,
      mobile,
      team: teamId,
      tournament: team.tournament._id
    });
    
    await player.save();
    
    // Add player to team
    team.players.push(player._id);
    await team.save();
    
    console.log('[PLAYER] Added:', player.name, 'to team:', team.name);
    res.status(201).json(player);
  } catch (err) {
    console.error('[PLAYER][POST] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Get players by team (public)
router.get('/team/:teamId', async (req, res) => {
  try {
    const players = await Player.find({ team: req.params.teamId })
      .populate('team')
      .sort({ createdAt: -1 });
    res.json(players);
  } catch (err) {
    console.error('[PLAYER][GET:TEAM] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch players' });
  }
});

// Get players by tournament (public)
router.get('/tournament/:tournamentId', async (req, res) => {
  try {
    const players = await Player.find({ tournament: req.params.tournamentId })
      .populate('team')
      .sort({ createdAt: -1 });
    res.json(players);
  } catch (err) {
    console.error('[PLAYER][GET:TOURNAMENT] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch players' });
  }
});

// Get player by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const player = await Player.findById(req.params.id)
      .populate('team')
      .populate('tournament');
    if (!player) return res.status(404).json({ msg: 'Player not found' });
    res.json(player);
  } catch (err) {
    console.error('[PLAYER][GET:ID] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch player' });
  }
});

// Update player (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const player = await Player.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!player) return res.status(404).json({ msg: 'Player not found' });
    console.log('[PLAYER] Updated:', player.name);
    res.json(player);
  } catch (err) {
    console.error('[PLAYER][PUT] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Delete player (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) return res.status(404).json({ msg: 'Player not found' });
    
    // Remove from team
    await Team.findByIdAndUpdate(player.team, {
      $pull: { players: player._id }
    });
    
    await Player.findByIdAndDelete(req.params.id);
    console.log('[PLAYER] Deleted:', player.name);
    res.json({ msg: 'Player deleted' });
  } catch (err) {
    console.error('[PLAYER][DELETE] Error:', err);
    res.status(500).json({ msg: 'Failed to delete player' });
  }
});

module.exports = router;
