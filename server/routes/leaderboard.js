/**
 * Leaderboard API routes
 * Individual player statistics and rankings
 */
const express = require('express');
const router = express.Router();
const Player = require('../models/Player');
const Match = require('../models/Match');

// Helper function to calculate player stats from matches
async function calculatePlayerStats(tournamentId) {
  try {
    const matches = await Match.find({ 
      tournament: tournamentId, 
      status: { $in: ['completed', 'live'] }
    }).populate('innings.events.batsman innings.events.bowler');

    const playerStats = {};

    // Process all ball events
    matches.forEach(match => {
      match.innings.forEach(innings => {
        innings.events.forEach(event => {
          // Batting stats
          if (event.batsman) {
            const batsmanId = event.batsman._id.toString();
            if (!playerStats[batsmanId]) {
              playerStats[batsmanId] = {
                playerId: event.batsman._id,
                name: event.batsman.name,
                team: event.batsman.team,
                runs: 0,
                balls: 0,
                fours: 0,
                sixes: 0,
                matches: new Set(),
                wickets: 0,
                ballsBowled: 0,
                runsConceded: 0
              };
            }
            
            playerStats[batsmanId].runs += event.runs || 0;
            playerStats[batsmanId].balls += 1;
            playerStats[batsmanId].matches.add(match._id.toString());
            
            if (event.runs === 4) playerStats[batsmanId].fours++;
            if (event.runs === 6) playerStats[batsmanId].sixes++;
          }

          // Bowling stats
          if (event.bowler) {
            const bowlerId = event.bowler._id.toString();
            if (!playerStats[bowlerId]) {
              playerStats[bowlerId] = {
                playerId: event.bowler._id,
                name: event.bowler.name,
                team: event.bowler.team,
                runs: 0,
                balls: 0,
                fours: 0,
                sixes: 0,
                matches: new Set(),
                wickets: 0,
                ballsBowled: 0,
                runsConceded: 0
              };
            }
            
            playerStats[bowlerId].ballsBowled += 1;
            playerStats[bowlerId].runsConceded += (event.runs || 0) + (event.extras || 0);
            playerStats[bowlerId].matches.add(match._id.toString());
            
            if (event.isWicket) playerStats[bowlerId].wickets++;
          }
        });
      });
    });

    // Convert sets to counts and calculate derived stats
    Object.keys(playerStats).forEach(playerId => {
      const stats = playerStats[playerId];
      stats.matches = stats.matches.size;
      stats.average = stats.balls > 0 ? (stats.runs / stats.balls * 100).toFixed(2) : '0.00';
      stats.strikeRate = stats.balls > 0 ? (stats.runs / stats.balls * 100).toFixed(2) : '0.00';
      stats.economy = stats.ballsBowled > 0 ? (stats.runsConceded / (stats.ballsBowled / 6)).toFixed(2) : '0.00';
    });

    return playerStats;
  } catch (err) {
    console.error('[LEADERBOARD] Error calculating player stats:', err);
    throw err;
  }
}

// Get top batsmen for tournament (public)
router.get('/:tournamentId/batsmen', async (req, res) => {
  try {
    const tournamentId = req.params.tournamentId;
    const limit = parseInt(req.query.limit) || 10;
    
    const playerStats = await calculatePlayerStats(tournamentId);
    
    // Sort by runs and take top performers
    const topBatsmen = Object.values(playerStats)
      .filter(player => player.runs > 0)
      .sort((a, b) => b.runs - a.runs)
      .slice(0, limit)
      .map(player => ({
        playerId: player.playerId,
        name: player.name,
        runs: player.runs,
        balls: player.balls,
        average: player.average,
        strikeRate: player.strikeRate,
        fours: player.fours,
        sixes: player.sixes,
        matches: player.matches
      }));

    console.log('[LEADERBOARD] Top batsmen calculated');
    res.json(topBatsmen);
  } catch (err) {
    console.error('[LEADERBOARD][BATSMEN] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch top batsmen' });
  }
});

// Get top bowlers for tournament (public)
router.get('/:tournamentId/bowlers', async (req, res) => {
  try {
    const tournamentId = req.params.tournamentId;
    const limit = parseInt(req.query.limit) || 10;
    
    const playerStats = await calculatePlayerStats(tournamentId);
    
    // Sort by wickets and take top performers
    const topBowlers = Object.values(playerStats)
      .filter(player => player.wickets > 0)
      .sort((a, b) => {
        if (b.wickets !== a.wickets) return b.wickets - a.wickets;
        return parseFloat(a.economy) - parseFloat(b.economy); // Lower economy is better
      })
      .slice(0, limit)
      .map(player => ({
        playerId: player.playerId,
        name: player.name,
        wickets: player.wickets,
        ballsBowled: player.ballsBowled,
        runsConceded: player.runsConceded,
        economy: player.economy,
        matches: player.matches
      }));

    console.log('[LEADERBOARD] Top bowlers calculated');
    res.json(topBowlers);
  } catch (err) {
    console.error('[LEADERBOARD][BOWLERS] Error:', err);
    res.status(500).json({ msg: 'Failed to fetch top bowlers' });
  }
});

module.exports = router;
