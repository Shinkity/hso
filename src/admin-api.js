// What only the owner can do (the password is checked in router.js).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { UPLOAD_DIR } = require('./config');
const { db, save } = require('./database');
const { sendJson, clean } = require('./helpers');

// Save a photo sent by the admin page and return its web address.
function savePhoto(dataUrl) {
  const match = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const fileName = `${crypto.randomUUID()}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, fileName), Buffer.from(match[2], 'base64'));
  return '/uploads/' + fileName;
}

module.exports = function adminApi(action, body, res) {
  if (action === 'data') return sendJson(res, 200, db);

  if (action === 'approve') {
    const review = db.reviews.find(r => r.id === body.id);
    if (review) review.ok = true;
  } else if (action === 'delete' && ['orders', 'messages', 'reviews', 'products'].includes(body.list)) {
    db[body.list] = db[body.list].filter(item => String(item.id) !== String(body.id));
  } else if (action === 'product') {
    const existing = db.products.find(p => p.id === Number(body.id));
    const product = existing || { id: Date.now(), name: clean(body.name, 80), img: '' };
    if (!product.name) return sendJson(res, 400, { error: 'Enter a product name.' });
    if (body.photo) {
      const url = savePhoto(body.photo);
      if (!url) return sendJson(res, 400, { error: 'Use a JPG, PNG or WebP photo.' });
      product.img = url;
    }
    if (!existing) db.products.push(product);
  } else {
    return sendJson(res, 404, { error: 'Unknown action' });
  }
  save();
  sendJson(res, 200, { ok: true });
};
