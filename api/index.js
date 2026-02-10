// Vercel serverless entry — forwards every request to the Express app
const app = require("../index.js");
module.exports = (req, res) => app(req, res);
