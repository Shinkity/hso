// A simple database stored in data/db.json.
const fs = require('fs');
const path = require('path');
const { DATA_DIR, UPLOAD_DIR } = require('./config');

const file = path.join(DATA_DIR, 'db.json');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Products created on the very first run.
function firstProducts() {
  const rods = [6, 8, 10, 12, 14, 16, 20, 25, 32].map(size => ({ name: `${size}mm iron rod`, size }));
  const others = ['TMT iron rod', 'BRC', 'Flat sheet', 'Building wire'].map(name => ({ name }));
  return [...rods, ...others].map((product, index) => ({ ...product, id: index + 1, img: '' }));
}

const db = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file))
  : { version: 2, products: firstProducts(), orders: [], messages: [], reviews: [] };

// Write to a temporary file first, so a crash cannot damage the database.
function save() {
  fs.writeFileSync(file + '.tmp', JSON.stringify(db, null, 2));
  fs.renameSync(file + '.tmp', file);
}

// One-time update for data kept from an older version of the site.
if (db.version !== 2) {
  db.products = db.products.filter(product => product.name !== 'Mesh wire');
  if (!db.products.some(product => product.name === 'Flat sheet')) {
    db.products.push({ id: Date.now(), name: 'Flat sheet', img: '' });
  }
  db.version = 2;
  save();
}

module.exports = { db, save };
