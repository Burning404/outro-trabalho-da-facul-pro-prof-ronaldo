// ===== estado =====
const KEY = 'caixa-standalone-v1';
let S = { auth: false, products: [], tables: [], sales: [], expenses: [], history: [], stockStart: null };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { alert('Armazenamento cheio: use fotos menores.'); } render(); }
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num = v => parseFloat(String(v).replace(',', '.'));
const ecatLabel = c => ECAT[c] || c;
const prod = id => S.products.find(p => p.id === id);
const itemsTotal = items => Object.entries(items).reduce((t, [id, q]) => t + (prod(id)?.price ?? 0) * q, 0);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));


// ===== salvar / carregar dados =====
function saveBackup() {
  const { auth, ...data } = S;
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'caixa-dados-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  URL.revokeObjectURL(a.href);
}
async function loadBackup(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.products)) throw new Error();
    if (confirm('Substituir os dados atuais pelos do arquivo?')) { S = Object.assign({ auth: S.auth }, data); save(); }
  } catch { alert('Arquivo inválido.'); }
}

// ===== introdução =====
setTimeout(() => {
  const intro = document.getElementById('intro');
  const login = document.getElementById('login');
  const app = document.getElementById('app');

  if (intro) {
    intro.classList.add('out');
    setTimeout(() => intro.remove(), 700);
  }

  if (login) login.classList.add('hidden');
  if (app) app.classList.remove('hidden');

  S.auth = true;
  render();
}, 1800);// ===== introdução =====
setTimeout(() => {
  const intro = document.getElementById('intro');
  const login = document.getElementById('login');
  const app = document.getElementById('app');

  if (intro) {
    intro.classList.add('out');
    setTimeout(() => intro.remove(), 700);
  }

  if (login) login.classList.add('hidden');
  if (app) app.classList.remove('hidden');

  S.auth = true;
  render();
}, 1800);
// ===== login =====
function doLogin(e) {
  e.preventDefault();
  const ok = document.getElementById('lu').value.trim().toLowerCase() === 'Botao do lanche' && document.getElementById('lp').value === 'senha';
  if (ok) { S.auth = true; save(); showApp(); }
  else document.getElementById('lerr').classList.remove('hidden');
  return false;
}
function logout() { S.auth = false; save(); location.reload(); }
function showApp() { document.getElementById('login').classList.add('hidden'); document.getElementById('app').classList.remove('hidden'); render(); }

// ===== navegação =====
let page = 'estoque';
document.getElementById('nav').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  page = b.dataset.p;
  document.querySelectorAll('#nav button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.page').forEach(x => x.classList.toggle('on', x.id === 'p-' + page));
  render();
});



// ===== estoque =====
let editId = null, photoData = '', stockView = 'ativo';
document.getElementById('pphoto').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => {
    const r = Math.min(1, 400 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = img.width * r; c.height = img.height * r;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    photoData = c.toDataURL('image/jpeg', .75);
    const pv = document.getElementById('ppreview'); pv.src = photoData; pv.classList.remove('hidden');
  };
  img.src = URL.createObjectURL(f);
});
function saveProduct() {
  const name = document.getElementById('pname').value.trim();
  const price = num(document.getElementById('pprice').value);
  const cost = num(document.getElementById('pcost').value);
  const qty = parseInt(document.getElementById('pqty').value);
  const reserve = parseInt(document.getElementById('preserve').value) || 0;
  if (!name || isNaN(price) || isNaN(qty)) return alert('Preencha nome, preço e quantidade');
  const p = { id: editId || uid(), name, price, qty, reserve, photo: photoData || undefined };
  if (!isNaN(cost)) p.cost = cost;
  const i = S.products.findIndex(x => x.id === p.id);
  if (i >= 0) S.products[i] = p; else S.products.push(p);
  resetForm(); save();
}
function resetForm() { editId = null; photoData = ''; ['pname', 'pprice', 'pcost', 'pqty', 'preserve'].forEach(id => document.getElementById(id).value = ''); document.getElementById('ppreview').classList.add('hidden'); document.getElementById('formTitle').textContent = 'Novo produto'; document.getElementById('pcancel').classList.add('hidden'); }
function editProduct(id) {
  const p = prod(id); editId = id; photoData = p.photo || '';
  document.getElementById('pname').value = p.name; document.getElementById('pprice').value = p.price;
  document.getElementById('pcost').value = p.cost ?? ''; document.getElementById('pqty').value = p.qty;
  document.getElementById('preserve').value = p.reserve ?? 0;
  if (p.photo) { const pv = document.getElementById('ppreview'); pv.src = p.photo; pv.classList.remove('hidden'); }
  document.getElementById('formTitle').textContent = 'Editar produto'; document.getElementById('pcancel').classList.remove('hidden');
}
function delProduct(id) { if (confirm('Excluir ' + prod(id).name + '?')) { S.products = S.products.filter(p => p.id !== id); save(); } }
function moveToActive(id) {
  const p = prod(id);
  const n = parseInt(document.getElementById('move-' + id).value);
  if (!(n > 0)) return;
  if (n > (p.reserve ?? 0)) return alert('Quantidade maior que o guardado');
  p.reserve = (p.reserve ?? 0) - n;
  p.qty += n;
  save();
}
function renderEstoque() {
  document.getElementById('tabAtivo').className = 'btn sm' + (stockView === 'ativo' ? '' : ' outline');
  document.getElementById('tabInativo').className = 'btn sm' + (stockView === 'inativo' ? '' : ' outline');
  const el = document.getElementById('plist');
  el.innerHTML = S.products.length ? '' : '<p class="muted">Nenhum produto ainda.</p>';
  for (const p of S.products) {
    const li = document.createElement('li');
    if (stockView === 'ativo') {
      li.innerHTML = `<div class="thumb">${p.photo ? `<img src="${p.photo}">` : ''}</div>
        <div class="grow"><b>${esc(p.name)}</b><div class="muted" style="font-size:13px">${brl(p.price)}${p.cost != null ? ' (custo ' + brl(p.cost) + ')' : ''} · <b style="color:var(--ink)">${p.qty}</b> na geladeira</div></div>
        <button class="btn outline sm">Editar</button><button class="btn ghost sm">Excluir</button>`;
      li.querySelectorAll('button')[0].onclick = () => editProduct(p.id);
      li.querySelectorAll('button')[1].onclick = () => delProduct(p.id);
    } else {
      li.innerHTML = `<div class="thumb">${p.photo ? `<img src="${p.photo}">` : ''}</div>
        <div class="grow"><b>${esc(p.name)}</b><div class="muted" style="font-size:13px"><b style="color:var(--ink)">${p.reserve ?? 0}</b> guardados · ${p.qty} na geladeira</div></div>
        <input id="move-${p.id}" placeholder="qtd" inputmode="numeric" style="width:80px">
        <button class="btn sm" ${!(p.reserve ?? 0) ? 'disabled' : ''}>Passar p/ ativo</button>`;
      li.querySelector('button').onclick = () => moveToActive(p.id);
    }
    el.appendChild(li);
  }
}



// ===== modal / render =====
function openModal(html) {
  document.getElementById('modalBox').innerHTML = `<button class="close-x" onclick="closeModal()">✕ Fechar</button>` + html;
  document.getElementById('modal').classList.add('on');
}
function closeModal() { document.getElementById('modal').classList.remove('on'); openT = null; }
document.getElementById('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
function render() {
  if (!S.auth) return;
  renderEstoque();
}
  

// nao pergunte, apenas funciona