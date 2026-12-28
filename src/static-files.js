// Sends pages, styles, scripts and pictures to the browser.
const fs = require('fs');
const path = require('path');
const { PUBLIC_DIR, UPLOAD_DIR } = require('./config');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

module.exports = function staticFiles(url, res) {
  const isUpload = url.startsWith('/uploads/');
  const folder = isUpload ? UPLOAD_DIR : PUBLIC_DIR;
  let name = url.slice(1);
  if (url === '/') name = 'index.html';
  if (url === '/admin') name = 'admin.html';
  if (isUpload) name = path.basename(url);

  const file = path.join(folder, name);
  // Never serve anything outside the allowed folder.
  if (!file.startsWith(folder + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404);
    return res.end('Not found');
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
};
