// Decides which file handles each request.
const { PASSWORD } = require('./config');
const { db } = require('./database');
const { sendJson } = require('./helpers');
const publicApi = require('./public-api');
const adminApi = require('./admin-api');
const staticFiles = require('./static-files');

// Spam limit: 40 posts per minute from one address.
let hits = {};
setInterval(() => { hits = {}; }, 60000).unref();

function handleApi(req, res, action, text) {
  if (req.method === 'GET' && action === 'site') {
    return sendJson(res, 200, { products: db.products, reviews: db.reviews.filter(r => r.ok) });
  }
  if (req.method !== 'POST') return sendJson(res, 405, {});

  const ip = req.socket.remoteAddress;
  hits[ip] = (hits[ip] || 0) + 1;
  if (hits[ip] > 40) return sendJson(res, 429, { error: 'Too many tries. Wait a minute.' });

  const body = text ? JSON.parse(text) : {};
  if (['order', 'message', 'review'].includes(action)) return publicApi(action, body, res);
  if (req.headers['x-pass'] !== PASSWORD) return sendJson(res, 401, { error: 'Wrong password' });
  adminApi(action.replace('admin/', ''), body, res);
}

module.exports = function handleRequest(req, res) {
  const url = req.url.split('?')[0];
  let text = '';
  req.on('data', chunk => {
    text += chunk;
    if (text.length > 7e6) req.destroy(); // too large
  });
  req.on('end', () => {
    try {
      if (url.startsWith('/api/')) return handleApi(req, res, url.slice(5), text);
      staticFiles(url, res);
    } catch (error) {
      sendJson(res, 400, { error: 'Bad request' });
    }
  });
};
