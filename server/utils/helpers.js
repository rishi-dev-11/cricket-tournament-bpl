/**
 * Utility helper functions used across the application
 * Common functions for formatting, validation, calculations
 */

// Convert balls to overs.balls format (e.g. 47 balls = 7.5 overs)
exports.ballsToOvers = (balls) => {
  if (balls === 0) return '0';
  const overs = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return remainingBalls > 0 ? `${overs}.${remainingBalls}` : `${overs}`;
};

// Convert overs to decimal for calculations (e.g. 7.5 overs = 7.83)
exports.oversToDecimal = (balls) => {
  if (balls === 0) return 0;
  const completedOvers = Math.floor(balls / 6);
  const remainingBalls = balls % 6;
  return completedOvers + (remainingBalls / 6);
};

// Calculate strike rate
exports.calculateStrikeRate = (runs, balls) => {
  if (balls === 0) return '0.00';
  return ((runs / balls) * 100).toFixed(2);
};

// Calculate economy rate
exports.calculateEconomy = (runsConceded, ballsBowled) => {
  if (ballsBowled === 0) return '0.00';
  return (runsConceded / (ballsBowled / 6)).toFixed(2);
};

// Calculate batting average
exports.calculateAverage = (runs, dismissals) => {
  if (dismissals === 0) return runs > 0 ? 'Not Out' : '0';
  return (runs / dismissals).toFixed(2);
};

// Format match result text
exports.formatMatchResult = (winner, margin, marginType) => {
  if (!winner) return 'Match in progress';
  return `${winner} won by ${margin} ${marginType}`;
};

// Validate mobile number (Indian format)
exports.isValidMobile = (mobile) => {
  const mobileRegex = /^[6-9]\d{9}$/;
  return mobileRegex.test(mobile);
};

// Generate random OTP
exports.generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Log with timestamp
exports.logWithTimestamp = (message, level = 'INFO') => {
  const timestamp = new Date().toLocaleString();
  console.log(`[${timestamp}] [${level}] ${message}`);
};
