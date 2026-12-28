// Main page logic: slideshow, calculator, products, cart, forms and map.
const $ = selector => document.querySelector(selector);

// Create an element, optionally with text and a class name.
function make(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

// Send data to the server; throws the server's message if it fails.
async function send(action, data) {
  const response = await fetch('/api/' + action, { method: 'POST', body: JSON.stringify(data) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

/* ---------- Slideshow: show the next photo every 5 seconds ---------- */
const slides = document.querySelectorAll('.slides img');
let current = 0;
setInterval(() => {
  slides[current].classList.remove('on');
  current = (current + 1) % slides.length;
  slides[current].classList.add('on');
}, 5000);

/* ---------- Calculator ---------- */
// Standard steel formula: weight in kg per metre = diameter(mm)² ÷ 162
const kgPerMetre = mm => (mm * mm) / 162;
const groupFor = mm => ROD_GROUPS.find(group => mm <= group.max);

function calculate() {
  const mm = Number($('#mm').value);
  const count = Number($('#count').value);
  const valid = mm >= 6 && mm <= 40 && count >= 1;
  $('#add-calc').disabled = !valid;
  if (!valid) {
    $('#result').textContent = 'Enter how many rods you need (at least 1).';
    return;
  }
  const oneLength = kgPerMetre(mm) * 12;
  const rows = [
    ['Weight per metre', kgPerMetre(mm).toFixed(3) + ' kg'],
    ['Weight of one rod (12 metres)', oneLength.toFixed(2) + ' kg'],
    [`Total for ${count} rod(s)`, (oneLength * count).toFixed(1) + ' kg'],
    ['Common uses', groupFor(mm).uses],
    ['Grade', GRADE],
  ];
  $('#result').replaceChildren(...rows.map(([label, value]) => {
    const row = make('p', '', 'row');
    row.append(make('b', label), make('span', value));
    return row;
  }));
}
$('#mm').oninput = $('#count').oninput = calculate;
$('#add-calc').onclick = () => addToCart(`${Number($('#mm').value)}mm iron rod`, `${$('#count').value} rods`);

/* ---------- Cart (remembered in the browser) ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.cart || '[]'); } catch (error) { /* start empty */ }

function addToCart(name, qty) {
  cart.push({ name, qty });
  showCart();
}

function showCart() {
  try { localStorage.cart = JSON.stringify(cart); } catch (error) { /* storage blocked */ }
  $('#n').textContent = cart.length;
  const lines = cart.map((item, index) => {
    const line = make('p', `${item.name}, ${item.qty} `);
    const remove = make('button', 'Remove');
    remove.onclick = () => { cart.splice(index, 1); showCart(); };
    line.append(remove);
    return line;
  });
  $('#items').replaceChildren(...(lines.length ? lines : [make('p', 'Your cart is empty.')]));
}

/* ---------- Product cards ---------- */
let products = [];

function productCard(product) {
  const card = make('div', '', 'card');
  // A photo uploaded in the admin page wins over the default picture.
  const source = product.img || (product.size ? groupFor(product.size).image : OTHER_IMAGES[product.name]);
  if (source) {
    const image = make('img');
    image.src = source;
    image.alt = product.name;
    card.append(image);
  }
  card.append(make('h3', product.name));
  if (product.size) {
    const weight = (kgPerMetre(product.size) * 12).toFixed(1);
    card.append(make('p', `${weight} kg per rod. ${groupFor(product.size).uses}`));
  }
  const qty = make('input');
  qty.placeholder = 'Quantity, e.g. 2 tonnes';
  const button = make('button', 'Add to cart');
  button.onclick = () => { addToCart(product.name, qty.value || '1'); button.textContent = 'Added'; };
  card.append(qty, button);
  return card;
}

function showProducts() {
  const search = $('#q').value.toLowerCase();
  $('#list').replaceChildren(...products.filter(p => p.name.toLowerCase().includes(search)).map(productCard));
}
$('#q').oninput = showProducts;

/* ---------- Forms ---------- */
$('#order').onsubmit = async event => {
  event.preventDefault();
  const customer = Object.fromEntries(new FormData(event.target));
  try {
    await send('order', { ...customer, items: cart });
    const message = `Hello, I am ${customer.name} (${customer.phone}). Please quote:\n`
      + cart.map(item => `- ${item.name}, ${item.qty}`).join('\n') + `\nDeliver to: ${customer.place}`;
    const link = make('a', 'Also send it on WhatsApp', 'btn wa');
    link.href = 'https://wa.me/2348023536523?text=' + encodeURIComponent(message);
    link.target = '_blank';
    $('#done').replaceChildren('Quote request sent. ', link);
    cart = [];
    showCart();
  } catch (error) { $('#done').textContent = error.message; }
};

// The review and message forms work the same way.
document.querySelectorAll('form[data-to]').forEach(form => {
  form.onsubmit = async event => {
    event.preventDefault();
    try {
      await send(form.dataset.to, Object.fromEntries(new FormData(form)));
      form.reset();
      alert('Sent. Thank you.');
    } catch (error) { alert(error.message); }
  };
});

/* ---------- Map ---------- */
function showMap(address) {
  const place = encodeURIComponent(address);
  $('#map').src = `https://www.google.com/maps?q=${place}&output=embed`;
  $('#dir').href = `https://www.google.com/maps/dir/?api=1&destination=${place}`;
}
const addressButtons = document.querySelectorAll('[data-a]');
addressButtons.forEach(button => button.onclick = () => showMap(button.dataset.a));

/* ---------- Start the page ---------- */
showMap(addressButtons[0].dataset.a);
showCart();
calculate();
fetch('/api/site').then(response => response.json()).then(data => {
  products = data.products;
  showProducts();
  $('#revs').replaceChildren(...data.reviews.map(r => make('p', `${r.text} (${r.name})`, 'card')));
});
