// EDIT THIS FILE to change rod information. No other code needs to change.
// GRADE: replace with the grade printed on your supplier's test (mill) certificate.
const GRADE = 'Ask us: it depends on the brand and batch';

// Each group covers rod sizes up to "max" millimetres.
const ROD_GROUPS = [
  { max: 10, image: 'img/coils.jpg',   uses: 'Stirrups and column rings, lintels, light slabs.' },
  { max: 16, image: 'img/bundles.jpg', uses: 'Floor slabs, beams, columns and staircases.' },
  { max: 40, image: 'img/heavy.jpg',   uses: 'Foundations, heavy columns and beams, bridges.' },
];

// Pictures for products that have no size. Items not listed show no picture.
const OTHER_IMAGES = { 'TMT iron rod': 'img/tmt.jpg', 'BRC': 'img/brc.jpg', 'Flat sheet': 'img/flat-sheet.jpg', 'Building wire': 'img/wire.jpg' };
