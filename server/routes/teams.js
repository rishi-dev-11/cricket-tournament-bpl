/**
 * Team API routes
 * Admin APIs: Create/Update teams, add players to teams
 * Public APIs: List teams, get team details
 */
const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const adminAuth = require('../middleware/adminAuth');

// Create team (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, logo, captainName, captainMobile, tournamentId } = req.body;
    
    // Validate tournament exists
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      console.warn('[TEAM][POST] Tournament not found:', tournamentId);
      return res.status(404).json({ msg: 'Tournament not found' });
    }

    const team = new Team({
      name,
      logo,
      captainName,
      captainMobile,
      tournament: tournamentId
    });
    
    await team.save();
    
    // Add team to tournament
    tournament.teams.push(team._id);
    await tournament.save();
    
    console.log('[TEAM] Created:', team.name, 'for tournament:', tournament.name);
    res.status(201).json(team);
  } catch (err) {
    console.error('[TEAM][POST] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Get teams by tournament (public)
router.get('/tournament/:tournamentId', async (req, res) => {
  try {
    const teams = await Team.find({ tournament: req.params.tournamentId })
      .populate('players')
      .sort({ createdAt: -1 });
    res.json(teams);
  } catch (err) {
    console.error('[TEAM][GET:TOURNAMENT] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch teams' });
  }
});

// Get team by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('players')
      .populate('tournament');
    if (!team) return res.status(404).json({ msg: 'Team not found' });
    res.json(team);
  } catch (err) {
    console.error('[TEAM][GET:ID] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch team' });
  }
});

// Update team (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!team) return res.status(404).json({ msg: 'Team not found' });
    console.log('[TEAM] Updated:', team.name);
    res.json(team);
  } catch (err) {
    console.error('[TEAM][PUT] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Delete team (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ msg: 'Team not found' });
    
    // Remove from tournament
    await Tournament.findByIdAndUpdate(team.tournament, {
      $pull: { teams: team._id }
    });
    
    await Team.findByIdAndDelete(req.params.id);
    console.log('[TEAM] Deleted:', team.name);
    res.json({ msg: 'Team deleted' });
  } catch (err) {
    console.error('[TEAM][DELETE] Error:', err);
    res.status(500).json({ msg: 'Failed to delete team' });
  }
});

module.exports = router;
