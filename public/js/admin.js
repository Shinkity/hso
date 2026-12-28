// Admin page logic: sign in, switch tabs, approve, delete and add products.
const $ = selector => document.querySelector(selector);
const lists = ['orders', 'messages', 'reviews', 'products'];
let data;
let tab = 'orders';

// Call the server with the password.
async function api(action, body = {}) {
  const response = await fetch('/api/admin/' + action, {
    method: 'POST', headers: { 'x-pass': $('#pw').value }, body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) { alert(result.error); throw new Error(result.error); }
  return result;
}

function button(text, onClick, className = '') {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = text;
  element.className = className;
  element.onclick = onClick;
  return element;
}

// The text shown on one card.
function describe(item) {
  if (tab === 'products') return item.name;
  const items = (item.items || []).map(i => `• ${i.name}, ${i.qty}`);
  return [new Date(item.date).toLocaleString(), item.name, item.phone, item.place, item.text, ...items]
    .filter(Boolean).join('\n');
}

function card(item) {
  const box = document.createElement('div');
  box.className = 'card';
  const text = document.createElement('p');
  text.textContent = describe(item);
  box.append(text);
  if (tab === 'reviews' && !item.ok) {
    box.append(button('Approve', async () => { await api('approve', { id: item.id }); load(); }));
  }
  box.append(button('Delete', async () => {
    if (!confirm('Delete this?')) return;
    await api('delete', { list: tab, id: item.id });
    load();
  }, 'danger'));
  return box;
}

function show() {
  $('#tabs').replaceChildren(...lists.map(name =>
    button(`${name} (${data[name].length})`, () => { tab = name; show(); }, name === tab ? '' : 'off')));
  $('#product').hidden = tab !== 'products';
  $('#pid').replaceChildren(new Option('Add a new product', ''),
    ...data.products.map(p => new Option('Change photo: ' + p.name, p.id)));
  const items = [...data[tab]].reverse().map(card);
  $('#list').replaceChildren(...(items.length ? items : ['Nothing here yet.']));
}

async function load() {
  data = await api('data');
  $('#login').hidden = true;
  $('#dash').hidden = false;
  show();
}

const readFile = file => new Promise(resolve => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.readAsDataURL(file);
});

$('#login').onsubmit = event => { event.preventDefault(); load(); };
$('#product').onsubmit = async event => {
  event.preventDefault();
  const file = $('#ph').files[0];
  await api('product', { id: $('#pid').value, name: $('#nm').value, photo: file && await readFile(file) });
  event.target.reset();
  load();
};
