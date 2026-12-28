// Small functions used by the other files.
function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Turn any input into short, trimmed text.
const clean = (value, max = 200) => String(value ?? '').trim().slice(0, max);

module.exports = { sendJson, clean };
