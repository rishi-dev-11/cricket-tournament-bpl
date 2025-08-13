/**
 * Match schema
 * Handles match scheduling, live scoring, and match state management
 */
const mongoose = require('mongoose');

// Ball-by-ball event schema for detailed scoring
const ballEventSchema = new mongoose.Schema({
  ballNumber: { type: Number, required: true },
  over: { type: Number, required: true },
  batsman: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
  bowler: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
  runs: { type: Number, default: 0 },
  isWicket: { type: Boolean, default: false },
  wicketType: { type: String, enum: ['bowled', 'caught', 'lbw', 'stumped', 'run out', 'hit wicket'] },
  extras: { type: Number, default: 0 },
  extrasType: { type: String, enum: ['wide', 'no ball', 'bye', 'leg bye', 'penalty'] },
  description: String,
  timestamp: { type: Date, default: Date.now }
});

// Innings schema
const inningsSchema = new mongoose.Schema({
  battingTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  bowlingTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  runs: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  overs: { type: Number, default: 0 },
  events: [ballEventSchema],
  isCompleted: { type: Boolean, default: false }
});

// Commentary schema
const commentarySchema = new mongoose.Schema({
  over: Number,
  ball: Number,
  text: { type: String, required: true },
  byUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  timestamp: { type: Date, default: Date.now }
});

const matchSchema = new mongoose.Schema({
  tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
  matchNumber: { type: Number, required: true },
  round: { type: String, enum: ['normal', 'knockout'], default: 'normal' },
  teamA: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  teamB: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  date: Date,
  venue: String,
  status: { type: String, enum: ['scheduled', 'live', 'completed', 'abandoned'], default: 'scheduled' },
  tossWinner: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  tossDecision: { type: String, enum: ['bat', 'bowl'] },
  innings: [inningsSchema],
  currentInnings: { type: Number, default: 0 },
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  result: String, // "Team A won by 5 wickets", "Match tied", etc.
  commentary: [commentarySchema],
  penaltyRuns: { type: Number, default: 0 },
  // For undo/redo functionality
  scoreHistory: [mongoose.Schema.Types.Mixed],
  redoStack: [mongoose.Schema.Types.Mixed],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Match', matchSchema);
