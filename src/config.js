// All settings live here.
const path = require('path');
const crypto = require('crypto');
const root = path.join(__dirname, '..');

module.exports = {
  PORT: process.env.PORT || 3000,
  // Without ADMIN_PASSWORD a random one is made and printed at start.
  PASSWORD: process.env.ADMIN_PASSWORD || crypto.randomBytes(6).toString('hex'),
  PUBLIC_DIR: path.join(root, 'public'),
  DATA_DIR: path.join(root, 'data'),
  UPLOAD_DIR: path.join(root, 'data', 'uploads'),
};
