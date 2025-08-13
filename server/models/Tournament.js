/**
 * Tournament schema
 * Stores all tournament details for multi-tournament system.
 */
const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: String,
  organizerName: String,
  organizerNumber: String,
  startDate: Date,
  endDate: Date,
  category: { type: String, enum: ['open', 'series', 'university', 'school', 'private'] },
  ballType: { type: String, enum: ['leather', 'red', 'pink', 'spounge', 'tennis'] },
  matchType: { type: String, enum: ['test', 'odi', 'limited over'] },
  teams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
  matches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Match' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Tournament', tournamentSchema);
