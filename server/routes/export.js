/**
 * Export API routes
 * Export match data, scorecards, and tournament statistics in various formats
 */
const express = require('express');
const router = express.Router();
const { Parser } = require('json2csv');
const Match = require('../models/Match');
const Tournament = require('../models/Tournament');
const Team = require('../models/Team');
const Player = require('../models/Player');

// Install json2csv: npm install json2csv

// Helper function to convert balls to overs.balls format
function ballsToOvers(balls) {
  const overs = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return remainingBalls > 0 ? `${overs}.${remainingBalls}` : `${overs}`;
}

// Export complete match scorecard as CSV (public)
router.get('/match/:matchId/scorecard', async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId)
      .populate('teamA teamB tournament')
      .populate('innings.events.batsman innings.events.bowler');

    if (!match) {
      console.warn('[EXPORT] Match not found:', req.params.matchId);
      return res.status(404).json({ msg: 'Match not found' });
    }

    const scorecardData = [];

    // Match header information
    scorecardData.push({
      Category: 'MATCH INFO',
      Detail: 'Tournament',
      Value: match.tournament.name,
      Team: '',
      Player: '',
      Over: '',
      Ball: '',
      Runs: '',
      Wicket: '',
      Description: ''
    });

    scorecardData.push({
      Category: 'MATCH INFO',
      Detail: 'Teams',
      Value: `${match.teamA.name} vs ${match.teamB.name}`,
      Team: '',
      Player: '',
      Over: '',
      Ball: '',
      Runs: '',
      Wicket: '',
      Description: ''
    });

    scorecardData.push({
      Category: 'MATCH INFO',
      Detail: 'Match Number',
      Value: match.matchNumber,
      Team: '',
      Player: '',
      Over: '',
      Ball: '',
      Runs: '',
      Wicket: '',
      Description: ''
    });

    scorecardData.push({
      Category: 'MATCH INFO',
      Detail: 'Date',
      Value: match.date ? match.date.toDateString() : 'Not set',
      Team: '',
      Player: '',
      Over: '',
      Ball: '',
      Runs: '',
      Wicket: '',
      Description: ''
    });

    scorecardData.push({
      Category: 'MATCH INFO',
      Detail: 'Status',
      Value: match.status,
      Team: '',
      Player: '',
      Over: '',
      Ball: '',
      Runs: '',
      Wicket: '',
      Description: ''
    });

    // Toss information
    if (match.tossWinner) {
      const tossWinnerTeam = match.tossWinner.toString() === match.teamA._id.toString() 
        ? match.teamA.name : match.teamB.name;
      scorecardData.push({
        Category: 'MATCH INFO',
        Detail: 'Toss',
        Value: `${tossWinnerTeam} won toss and chose to ${match.tossDecision}`,
        Team: '',
        Player: '',
        Over: '',
        Ball: '',
        Runs: '',
        Wicket: '',
        Description: ''
      });
    }

    // Innings data
    match.innings.forEach((innings, inningsIndex) => {
      const battingTeam = innings.battingTeam.toString() === match.teamA._id.toString() 
        ? match.teamA.name : match.teamB.name;
      const bowlingTeam = innings.bowlingTeam.toString() === match.teamA._id.toString() 
        ? match.teamA.name : match.teamB.name;

      // Innings header
      scorecardData.push({
        Category: `INNINGS ${inningsIndex + 1}`,
        Detail: 'Batting Team',
        Value: battingTeam,
        Team: '',
        Player: '',
        Over: '',
        Ball: '',
        Runs: '',
        Wicket: '',
        Description: ''
      });

      scorecardData.push({
        Category: `INNINGS ${inningsIndex + 1}`,
        Detail: 'Score',
        Value: `${innings.runs}/${innings.wickets} (${ballsToOvers(innings.balls)} overs)`,
        Team: '',
        Player: '',
        Over: '',
        Ball: '',
        Runs: '',
        Wicket: '',
        Description: ''
      });

      // Ball by ball data
      innings.events.forEach(event => {
        scorecardData.push({
          Category: `INNINGS ${inningsIndex + 1} - BALLS`,
          Detail: 'Ball Event',
          Value: `${event.over}.${((event.ballNumber - 1) % 6) + 1}`,
          Team: battingTeam,
          Player: `${event.batsman?.name || 'N/A'} (bat), ${event.bowler?.name || 'N/A'} (bowl)`,
          Over: event.over,
          Ball: event.ballNumber,
          Runs: (event.runs || 0) + (event.extras || 0),
          Wicket: event.isWicket ? event.wicketType || 'Yes' : 'No',
          Description: event.description || ''
        });
      });
    });

    // Commentary data
    if (match.commentary && match.commentary.length > 0) {
      match.commentary.forEach(comment => {
        scorecardData.push({
          Category: 'COMMENTARY',
          Detail: comment.over ? `Over ${comment.over}${comment.ball ? `.${comment.ball}` : ''}` : 'General',
          Value: comment.text,
          Team: '',
          Player: '',
          Over: comment.over || '',
          Ball: comment.ball || '',
          Runs: '',
          Wicket: '',
          Description: 'Commentary'
        });
      });
    }

    // Penalty runs
    if (match.penaltyRuns !== 0) {
      scorecardData.push({
        Category: 'PENALTIES',
        Detail: 'Penalty Runs',
        Value: match.penaltyRuns,
        Team: '',
        Player: '',
        Over: '',
        Ball: '',
        Runs: match.penaltyRuns,
        Wicket: '',
        Description: 'Penalty runs applied'
      });
    }

    // Match result
    if (match.result) {
      scorecardData.push({
        Category: 'RESULT',
        Detail: 'Final Result',
        Value: match.result,
        Team: '',
        Player: '',
        Over: '',
        Ball: '',
        Runs: '',
        Wicket: '',
        Description: ''
      });
    }

    const parser = new Parser();
    const csv = parser.parse(scorecardData);

    res.header('Content-Type', 'text/csv');
    res.attachment(`match-${match.matchNumber}-${match.teamA.name}-vs-${match.teamB.name}-scorecard.csv`);
    
    console.log('[EXPORT] Match scorecard exported:', match.matchNumber);
    return res.send(csv);

  } catch (err) {
    console.error('[EXPORT][SCORECARD] Error:', err);
    res.status(500).json({ msg: 'Failed to export match scorecard' });
  }
});

// Export match statistics summary as CSV (public)
router.get('/match/:matchId/summary', async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId)
      .populate('teamA teamB tournament')
      .populate('innings.events.batsman innings.events.bowler');

    if (!match) {
      console.warn('[EXPORT] Match not found:', req.params.matchId);
      return res.status(404).json({ msg: 'Match not found' });
    }

    // Calculate batting and bowling statistics
    const playerStats = {};

    match.innings.forEach((innings, inningsIndex) => {
      innings.events.forEach(event => {
        // Batting stats
        if (event.batsman) {
          const batsmanId = event.batsman._id.toString();
          if (!playerStats[batsmanId]) {
            playerStats[batsmanId] = {
              name: event.batsman.name,
              type: 'Batsman',
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              wickets: 0,
              ballsBowled: 0,
              runsConceded: 0
            };
          }
          
          playerStats[batsmanId].runs += event.runs || 0;
          playerStats[batsmanId].balls += 1;
          if (event.runs === 4) playerStats[batsmanId].fours++;
          if (event.runs === 6) playerStats[batsmanId].sixes++;
        }

        // Bowling stats
        if (event.bowler) {
          const bowlerId = event.bowler._id.toString();
          if (!playerStats[bowlerId]) {
            playerStats[bowlerId] = {
              name: event.bowler.name,
              type: 'Bowler',
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              wickets: 0,
              ballsBowled: 0,
              runsConceded: 0
            };
          }
          
          playerStats[bowlerId].ballsBowled += 1;
          playerStats[bowlerId].runsConceded += (event.runs || 0) + (event.extras || 0);
          if (event.isWicket) playerStats[bowlerId].wickets++;
        }
      });
    });

    // Convert to exportable format
    const summaryData = [];
    
    // Match summary
    summaryData.push({
      Category: 'Match Summary',
      Tournament: match.tournament.name,
      'Match Number': match.matchNumber,
      'Team A': match.teamA.name,
      'Team B': match.teamB.name,
      Date: match.date ? match.date.toDateString() : 'Not set',
      Status: match.status,
      Result: match.result || 'In progress',
      'Penalty Runs': match.penaltyRuns || 0
    });

    // Player statistics
    Object.values(playerStats).forEach(player => {
      summaryData.push({
        Category: 'Player Stats',
        Player: player.name,
        Type: player.type,
        Runs: player.runs,
        Balls: player.balls,
        'Strike Rate': player.balls > 0 ? ((player.runs / player.balls) * 100).toFixed(2) : '0.00',
        Fours: player.fours,
        Sixes: player.sixes,
        Wickets: player.wickets,
        'Balls Bowled': player.ballsBowled,
        'Runs Conceded': player.runsConceded,
        Economy: player.ballsBowled > 0 ? (player.runsConceded / (player.ballsBowled / 6)).toFixed(2) : '0.00'
      });
    });

    const parser = new Parser();
    const csv = parser.parse(summaryData);

    res.header('Content-Type', 'text/csv');
    res.attachment(`match-${match.matchNumber}-${match.teamA.name}-vs-${match.teamB.name}-summary.csv`);
    
    console.log('[EXPORT] Match summary exported:', match.matchNumber);
    return res.send(csv);

  } catch (err) {
    console.error('[EXPORT][SUMMARY] Error:', err);
    res.status(500).json({ msg: 'Failed to export match summary' });
  }
});

// Export match data as JSON (public)
router.get('/match/:matchId/json', async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId)
      .populate('teamA teamB tournament')
      .populate('innings.events.batsman innings.events.bowler')
      .populate('commentary.byUser');

    if (!match) {
      console.warn('[EXPORT] Match not found:', req.params.matchId);
      return res.status(404).json({ msg: 'Match not found' });
    }

    // Clean up the match data for export
    const exportData = {
      matchInfo: {
        id: match._id,
        matchNumber: match.matchNumber,
        tournament: {
          id: match.tournament._id,
          name: match.tournament.name,
          city: match.tournament.city,
          category: match.tournament.category
        },
        teams: {
          teamA: {
            id: match.teamA._id,
            name: match.teamA.name,
            captain: match.teamA.captainName
          },
          teamB: {
            id: match.teamB._id,
            name: match.teamB.name,
            captain: match.teamB.captainName
          }
        },
        date: match.date,
        venue: match.venue,
        status: match.status,
        round: match.round
      },
      toss: {
        winner: match.tossWinner ? (match.tossWinner.toString() === match.teamA._id.toString() ? match.teamA.name : match.teamB.name) : null,
        decision: match.tossDecision
      },
      innings: match.innings.map((innings, index) => ({
        inningsNumber: index + 1,
        battingTeam: innings.battingTeam.toString() === match.teamA._id.toString() ? match.teamA.name : match.teamB.name,
        bowlingTeam: innings.bowlingTeam.toString() === match.teamA._id.toString() ? match.teamA.name : match.teamB.name,
        score: {
          runs: innings.runs,
          wickets: innings.wickets,
          overs: ballsToOvers(innings.balls),
          balls: innings.balls
        },
        events: innings.events.map(event => ({
          ballNumber: event.ballNumber,
          over: event.over,
          ball: ((event.ballNumber - 1) % 6) + 1,
          batsman: event.batsman?.name || null,
          bowler: event.bowler?.name || null,
          runs: event.runs || 0,
          extras: event.extras || 0,
          extrasType: event.extrasType || null,
          isWicket: event.isWicket,
          wicketType: event.wicketType || null,
          description: event.description || '',
          timestamp: event.timestamp
        })),
        isCompleted: innings.isCompleted
      })),
      commentary: match.commentary.map(comment => ({
        over: comment.over,
        ball: comment.ball,
        text: comment.text,
        byUser: comment.byUser?.mobile || 'System',
        timestamp: comment.timestamp
      })),
      penalties: {
        runs: match.penaltyRuns || 0
      },
      result: {
        winner: match.winner ? (match.winner.toString() === match.teamA._id.toString() ? match.teamA.name : match.teamB.name) : null,
        result: match.result || null
      },
      exportInfo: {
        exportedAt: new Date(),
        exportedBy: 'Cricket Manager System'
      }
    };

    res.header('Content-Type', 'application/json');
    res.attachment(`match-${match.matchNumber}-${match.teamA.name}-vs-${match.teamB.name}-data.json`);
    
    console.log('[EXPORT] Match JSON exported:', match.matchNumber);
    return res.send(JSON.stringify(exportData, null, 2));

  } catch (err) {
    console.error('[EXPORT][JSON] Error:', err);
    res.status(500).json({ msg: 'Failed to export match data as JSON' });
  }
});

// Export all matches from a tournament (public)
router.get('/tournament/:tournamentId/matches', async (req, res) => {
  try {
    const tournamentId = req.params.tournamentId;
    const tournament = await Tournament.findById(tournamentId);
    
    if (!tournament) {
      console.warn('[EXPORT] Tournament not found:', tournamentId);
      return res.status(404).json({ msg: 'Tournament not found' });
    }

    const matches = await Match.find({ tournament: tournamentId })
      .populate('teamA teamB winner')
      .sort({ matchNumber: 1 });

    const exportData = matches.map(match => ({
      'Tournament': tournament.name,
      'Match Number': match.matchNumber,
      'Round': match.round,
      'Team A': match.teamA.name,
      'Team B': match.teamB.name,
      'Date': match.date ? match.date.toDateString() : 'Not set',
      'Venue': match.venue || 'Not set',
      'Status': match.status,
      'Toss Winner': match.tossWinner ? (match.tossWinner.toString() === match.teamA._id.toString() ? match.teamA.name : match.teamB.name) : 'Not set',
      'Toss Decision': match.tossDecision || 'Not set',
      'Winner': match.winner ? (match.winner.toString() === match.teamA._id.toString() ? match.teamA.name : match.teamB.name) : 'In progress',
      'Result': match.result || 'In progress',
      'Penalty Runs': match.penaltyRuns || 0,
      'Total Commentary': match.commentary ? match.commentary.length : 0
    }));

    const parser = new Parser();
    const csv = parser.parse(exportData);

    res.header('Content-Type', 'text/csv');
    res.attachment(`tournament-${tournament.name}-all-matches.csv`);
    
    console.log('[EXPORT] Tournament matches exported:', tournament.name);
    return res.send(csv);

  } catch (err) {
    console.error('[EXPORT][TOURNAMENT-MATCHES] Error:', err);
    res.status(500).json({ msg: 'Failed to export tournament matches' });
  }
});

module.exports = router;
