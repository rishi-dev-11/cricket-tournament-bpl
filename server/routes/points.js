/**
 * Points Table API routes
 * Calculates points table with proper NRR calculation for tournaments
 */
const express = require('express');
const router = express.Router();
const Tournament = require('../models/Tournament');
const Match = require('../models/Match');
const Team = require('../models/Team');

// Helper function to convert overs (e.g., 47.2) to decimal (47.33)
function oversToDecimal(balls) {
  if (balls === 0) return 0;
  const completedOvers = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return completedOvers + (remainingBalls / 6);
}

// Helper function to calculate proper NRR according to ICC rules
function calculateNRR(teamStats) {
  if (teamStats.oversPlayed === 0 || teamStats.oversBowled === 0) return 0.000;
  
  const runRateFor = teamStats.runsScored / teamStats.oversPlayed;
  const runRateAgainst = teamStats.runsConceded / teamStats.oversBowled;
  
  return parseFloat((runRateFor - runRateAgainst).toFixed(3));
}

// Get points table for a tournament (public)
router.get('/:tournamentId', async (req, res) => {
  try {
    const tournamentId = req.params.tournamentId;
    
    // Validate tournament exists
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      console.warn('[POINTS] Tournament not found:', tournamentId);
      return res.status(404).json({ msg: 'Tournament not found' });
    }

    // Get all teams in tournament
    const teams = await Team.find({ tournament: tournamentId });
    
    // Get all completed matches in tournament
    const matches = await Match.find({ 
      tournament: tournamentId, 
      status: 'completed' 
    }).populate('teamA teamB winner');

    // Initialize points table data
    const pointsTable = {};
    
    teams.forEach(team => {
      pointsTable[team._id] = {
        team: team.name,
        teamId: team._id,
        played: 0,
        won: 0,
        lost: 0,
        tied: 0,
        noResult: 0,
        points: 0,
        runsScored: 0,
        runsConceded: 0,
        oversPlayed: 0,
        oversBowled: 0,
        nrr: 0.000
      };
    });

    // Process each completed match
    matches.forEach(match => {
      const teamAId = match.teamA._id.toString();
      const teamBId = match.teamB._id.toString();
      
      if (!pointsTable[teamAId] || !pointsTable[teamBId]) return;

      // Increment matches played
      pointsTable[teamAId].played++;
      pointsTable[teamBId].played++;

      // Process match result
      if (match.result && match.result.toLowerCase().includes('tied')) {
        // Match tied
        pointsTable[teamAId].tied++;
        pointsTable[teamBId].tied++;
        pointsTable[teamAId].points += 1;
        pointsTable[teamBId].points += 1;
      } else if (match.winner) {
        // Match won/lost
        const winnerId = match.winner._id.toString();
        const loserId = winnerId === teamAId ? teamBId : teamAId;
        
        pointsTable[winnerId].won++;
        pointsTable[winnerId].points += 2;
        pointsTable[loserId].lost++;
      }

      // Calculate runs and overs for NRR
      match.innings.forEach((innings, index) => {
        const battingTeamId = innings.battingTeam.toString();
        const bowlingTeamId = innings.bowlingTeam.toString();
        
        if (pointsTable[battingTeamId] && pointsTable[bowlingTeamId]) {
          // For batting team
          pointsTable[battingTeamId].runsScored += innings.runs;
          
          // Apply ICC rules for overs faced
          let oversUsed;
          if (innings.wickets === 10 && match.status === 'completed') {
            // Team was bowled out - use full quota of overs
            // Assuming 20 overs for T20, 50 for ODI (you can make this dynamic)
            const fullQuota = tournament.matchType === 't20' ? 20 : 
                             tournament.matchType === 'odi' ? 50 : 20;
            oversUsed = fullQuota;
          } else {
            // Use actual overs faced
            oversUsed = oversToDecimal(innings.balls);
          }
          
          pointsTable[battingTeamId].oversPlayed += oversUsed;

          // For bowling team
          pointsTable[bowlingTeamId].runsConceded += innings.runs;
          pointsTable[bowlingTeamId].oversBowled += oversUsed;
        }
      });
    });

    // Calculate NRR for each team
    Object.keys(pointsTable).forEach(teamId => {
      pointsTable[teamId].nrr = calculateNRR(pointsTable[teamId]);
    });

    // Convert to array and sort by points, then NRR
    const sortedTable = Object.values(pointsTable).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return b.nrr - a.nrr;
    });

    console.log('[POINTS] Generated points table for tournament:', tournament.name);
    res.json({
      tournament: tournament.name,
      pointsTable: sortedTable,
      explanation: {
        title: "Net Run Rate (NRR) Calculation",
        formula: "NRR = (Total Runs Scored / Total Overs Faced) - (Total Runs Conceded / Total Overs Bowled)",
        rules: [
          "If a team is bowled out, they are considered to have faced their full quota of overs",
          "If a team successfully chases a target, only actual overs faced are counted", 
          "Positive NRR means scoring faster than opponents (good)",
          "Higher NRR is better for tournament standings"
        ],
        example: "Team scores 430 runs in 95 overs, concedes 420 runs in 100 overs: NRR = (430/95) - (420/100) = +0.326"
      }
    });
  } catch (err) {
    console.error('[POINTS] Error:', err);
    res.status(500).json({ msg: 'Failed to calculate points table' });
  }
});

module.exports = router;
