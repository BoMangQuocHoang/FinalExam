const { connectDB } = require('../src/config/db');
const { createApp } = require('../src/app');

const app = createApp();

module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};
