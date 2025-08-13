/**
 * Match API routes
 * Admin APIs: Schedule, start, manage matches
 * Public APIs: List matches, get match details, live scores
 */
const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const adminAuth = require('../middleware/adminAuth');

// Schedule a match (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { tournamentId, matchNumber, round, teamA, teamB, date, venue } = req.body;
    
    // Validate tournament exists
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      console.warn('[MATCH][POST] Tournament not found:', tournamentId);
      return res.status(404).json({ msg: 'Tournament not found' });
    }

    // Validate teams exist and belong to tournament
    const teamADoc = await Team.findById(teamA);
    const teamBDoc = await Team.findById(teamB);
    
    if (!teamADoc || !teamBDoc) {
      console.warn('[MATCH][POST] One or both teams not found');
      return res.status(404).json({ msg: 'Team(s) not found' });
    }

    if (teamADoc.tournament.toString() !== tournamentId || teamBDoc.tournament.toString() !== tournamentId) {
      console.warn('[MATCH][POST] Teams not in specified tournament');
      return res.status(400).json({ msg: 'Teams must belong to the tournament' });
    }

    const match = new Match({
      tournament: tournamentId,
      matchNumber,
      round,
      teamA,
      teamB,
      date,
      venue
    });
    
    await match.save();
    
    // Add match to tournament
    tournament.matches.push(match._id);
    await tournament.save();
    
    console.log('[MATCH] Scheduled:', `Match ${matchNumber}`, teamADoc.name, 'vs', teamBDoc.name);
    res.status(201).json(match);
  } catch (err) {
    console.error('[MATCH][POST] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Get matches by tournament (public)
router.get('/tournament/:tournamentId', async (req, res) => {
  try {
    const matches = await Match.find({ tournament: req.params.tournamentId })
      .populate('teamA teamB')
      .sort({ matchNumber: 1 });
    res.json(matches);
  } catch (err) {
    console.error('[MATCH][GET:TOURNAMENT] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch matches' });
  }
});

// Get match by ID with full details (public)
router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('teamA teamB tournament')
      .populate('innings.events.batsman innings.events.bowler')
      .populate('commentary.byUser');
    if (!match) return res.status(404).json({ msg: 'Match not found' });
    res.json(match);
  } catch (err) {
    console.error('[MATCH][GET:ID] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch match' });
  }
});

// Start a match (admin only) - Only if scheduled
router.post('/:id/start', adminAuth, async (req, res) => {
  try {
    const { tossWinner, tossDecision } = req.body;
    const match = await Match.findById(req.params.id).populate('teamA teamB');
    
    if (!match) return res.status(404).json({ msg: 'Match not found' });
    if (match.status !== 'scheduled') {
      console.warn('[MATCH][START] Match not in scheduled state:', match.status);
      return res.status(400).json({ msg: 'Match must be scheduled to start' });
    }

    // Initialize first innings
    const battingTeam = tossDecision === 'bat' ? tossWinner : 
      (tossWinner.toString() === match.teamA._id.toString() ? match.teamB._id : match.teamA._id);
    const bowlingTeam = battingTeam.toString() === match.teamA._id.toString() ? match.teamB._id : match.teamA._id;

    match.status = 'live';
    match.tossWinner = tossWinner;
    match.tossDecision = tossDecision;
    match.innings = [{
      battingTeam,
      bowlingTeam,
      runs: 0,
      wickets: 0,
      balls: 0,
      overs: 0,
      events: [],
      isCompleted: false
    }];
    
    await match.save();
    console.log('[MATCH] Started:', match.matchNumber, match.teamA.name, 'vs', match.teamB.name);
    res.json(match);
  } catch (err) {
    console.error('[MATCH][START] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Get live matches (public)
router.get('/live/all', async (req, res) => {
  try {
    const liveMatches = await Match.find({ status: 'live' })
      .populate('teamA teamB tournament')
      .sort({ date: -1 });
    res.json(liveMatches);
  } catch (err) {
    console.error('[MATCH][LIVE] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch live matches' });
  }
});

module.exports = router;
