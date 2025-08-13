/**
 * Player schema
 * Stores individual player information linked to teams
 */
const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
  // Stats for scoring (optional, can be updated during matches)
  stats: {
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    matches: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Player', playerSchema);
