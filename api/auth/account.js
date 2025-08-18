// Import the consolidated auth handler
const authHandler = require('../auth.js');

module.exports = async function handler(req, res) {
  // Modify the request URL to simulate /api/auth/account
  req.url = '/api/auth/account';
  return await authHandler(req, res);
};
