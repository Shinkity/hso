// What any visitor can do: place an order, send a message or a review.
const crypto = require('crypto');
const { db, save } = require('./database');
const { sendJson, clean } = require('./helpers');

module.exports = function publicApi(action, body, res) {
  const entry = {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    name: clean(body.name, 80),
    phone: clean(body.phone, 30),
  };
  if (!entry.name || (action !== 'review' && !entry.phone)) {
    return sendJson(res, 400, { error: 'Enter your name and phone number.' });
  }

  if (action === 'order') {
    const items = (Array.isArray(body.items) ? body.items : [])
      .slice(0, 40)
      .map(item => ({ name: clean(item.name, 80), qty: clean(item.qty, 20) }));
    if (!items.length) return sendJson(res, 400, { error: 'Your cart is empty.' });
    db.orders.push({ ...entry, place: clean(body.place), items });
  } else {
    const list = action === 'review' ? db.reviews : db.messages;
    list.push({ ...entry, text: clean(body.text, 600), ok: false });
  }
  save();
  sendJson(res, 200, { ok: true });
};
