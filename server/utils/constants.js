/**
 * Application constants and enums
 */

exports.ADMIN_MOBILE = '9579947846';
exports.MAX_SESSIONS = 3;
exports.OTP_EXPIRY_MINUTES = 5;

exports.TOURNAMENT_CATEGORIES = ['open', 'series', 'university', 'school', 'private'];
exports.BALL_TYPES = ['leather', 'red', 'pink', 'spounge', 'tennis'];
exports.MATCH_TYPES = ['test', 'odi', 'limited over'];

exports.MATCH_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned'
};

exports.WICKET_TYPES = ['bowled', 'caught', 'lbw', 'stumped', 'run out', 'hit wicket'];
exports.EXTRAS_TYPES = ['wide', 'no ball', 'bye', 'leg bye', 'penalty'];

exports.ROUND_TYPES = ['normal', 'knockout'];
exports.TOSS_DECISIONS = ['bat', 'bowl'];

// Points system
exports.POINTS = {
  WIN: 2,
  TIE: 1,
  LOSS: 0,
  NO_RESULT: 1
};
