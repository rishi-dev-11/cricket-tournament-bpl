/**
 * Live Scoring API routes
 * Admin-only routes for ball-by-ball scoring, undo/redo, penalties
 */
const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const adminAuth = require('../middleware/adminAuth');

// Submit ball-by-ball score (admin only)
router.post('/:matchId/ball', adminAuth, async (req, res) => {
  try {
    const { batsman, bowler, runs, isWicket, wicketType, extras, extrasType, description } = req.body;
    const match = await Match.findById(req.params.matchId);
    
    if (!match) return res.status(404).json({ msg: 'Match not found' });
    if (match.status !== 'live') {
      console.warn('[SCORING][BALL] Match not live:', match.status);
      return res.status(400).json({ msg: 'Match is not live' });
    }

    const currentInnings = match.innings[match.currentInnings];
    if (!currentInnings || currentInnings.isCompleted) {
      console.warn('[SCORING][BALL] Current innings completed or not found');
      return res.status(400).json({ msg: 'Current innings is completed' });
    }

    // Save current state for undo functionality
    match.scoreHistory.push({
      innings: JSON.parse(JSON.stringify(match.innings)),
      penaltyRuns: match.penaltyRuns,
      timestamp: new Date()
    });

    // Clear redo stack when new action is performed
    match.redoStack = [];

    // Create ball event
    const ballEvent = {
      ballNumber: currentInnings.balls + 1,
      over: Math.floor(currentInnings.balls / 6) + 1,
      batsman,
      bowler,
      runs: runs || 0,
      isWicket: isWicket || false,
      wicketType: isWicket ? wicketType : undefined,
      extras: extras || 0,
      extrasType: extras > 0 ? extrasType : undefined,
      description
    };

    // Update innings
    currentInnings.events.push(ballEvent);
    currentInnings.runs += (runs || 0) + (extras || 0);
    
    // Only increment balls if it's not a wide or no-ball
    if (!extrasType || (extrasType !== 'wide' && extrasType !== 'no ball')) {
      currentInnings.balls += 1;
    }
    
    if (isWicket) {
      currentInnings.wickets += 1;
    }
    
    currentInnings.overs = Math.floor(currentInnings.balls / 6);
    
    await match.save();
    console.log('[SCORING] Ball recorded:', ballEvent.ballNumber, 'runs:', ballEvent.runs);
    res.json(match);
  } catch (err) {
    console.error('[SCORING][BALL] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Undo last ball (admin only)
router.post('/:matchId/undo', adminAuth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId);
    if (!match) return res.status(404).json({ msg: 'Match not found' });
    
    if (match.scoreHistory.length === 0) {
      console.warn('[SCORING][UNDO] No actions to undo');
      return res.status(400).json({ msg: 'Nothing to undo' });
    }

    // Save current state to redo stack
    match.redoStack.push({
      innings: JSON.parse(JSON.stringify(match.innings)),
      penaltyRuns: match.penaltyRuns,
      timestamp: new Date()
    });

    // Restore previous state
    const previousState = match.scoreHistory.pop();
    match.innings = previousState.innings;
    match.penaltyRuns = previousState.penaltyRuns;
    
    await match.save();
    console.log('[SCORING] Action undone');
    res.json(match);
  } catch (err) {
    console.error('[SCORING][UNDO] Error:', err);
    res.status(500).json({ msg: 'Failed to undo action' });
  }
});

// Redo last undone action (admin only)
router.post('/:matchId/redo', adminAuth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId);
    if (!match) return res.status(404).json({ msg: 'Match not found' });
    
    if (match.redoStack.length === 0) {
      console.warn('[SCORING][REDO] No actions to redo');
      return res.status(400).json({ msg: 'Nothing to redo' });
    }

    // Save current state to history
    match.scoreHistory.push({
      innings: JSON.parse(JSON.stringify(match.innings)),
      penaltyRuns: match.penaltyRuns,
      timestamp: new Date()
    });

    // Restore redo state
    const redoState = match.redoStack.pop();
    match.innings = redoState.innings;
    match.penaltyRuns = redoState.penaltyRuns;
    
    await match.save();
    console.log('[SCORING] Action redone');
    res.json(match);
  } catch (err) {
    console.error('[SCORING][REDO] Error:', err);
    res.status(500).json({ msg: 'Failed to redo action' });
  }
});

// Add/subtract penalty runs (admin only)
router.post('/:matchId/penalty', adminAuth, async (req, res) => {
  try {
    const { runs, reason } = req.body;
    const match = await Match.findById(req.params.matchId);
    
    if (!match) return res.status(404).json({ msg: 'Match not found' });

    // Save current state for undo
    match.scoreHistory.push({
      innings: JSON.parse(JSON.stringify(match.innings)),
      penaltyRuns: match.penaltyRuns,
      timestamp: new Date()
    });

    match.penaltyRuns += runs;
    
    // Add to commentary
    match.commentary.push({
      text: `Penalty: ${runs > 0 ? '+' : ''}${runs} runs (${reason || 'No reason specified'})`,
      byUser: req.admin._id
    });
    
    await match.save();
    console.log('[SCORING] Penalty applied:', runs, 'runs');
    res.json(match);
  } catch (err) {
    console.error('[SCORING][PENALTY] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

// Add commentary (admin only)
router.post('/:matchId/commentary', adminAuth, async (req, res) => {
  try {
    const { text, over, ball } = req.body;
    const match = await Match.findById(req.params.matchId);
    
    if (!match) return res.status(404).json({ msg: 'Match not found' });

    match.commentary.push({
      over,
      ball,
      text,
      byUser: req.admin._id
    });
    
    await match.save();
    console.log('[SCORING] Commentary added');
    res.json({ msg: 'Commentary added' });
  } catch (err) {
    console.error('[SCORING][COMMENTARY] Error:', err);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;
