/* =====================================================================
   AGR.BIZ.ID — Frontend SPA statis (InfinityFree htdocs)
   Backend : api.php (gateway) -> Supabase PostgREST + Cloudinary
   Token sesi disimpan localStorage, dikirim via header X-Agr-Token.
   Katalog master (MASTER/SUBS/NONHALAL/TICKER) dimuat dari data-master.js.
   ===================================================================== */
'use strict';
const API = (window.AGR_API_BASE || '') + '/api.php';
const S = {
  get token(){ return localStorage.getItem('agr_token')||'' },
  set token(v){ v?localStorage.setItem('agr_token',v):localStorage.removeItem('agr_token') },
  get user(){ try{ return JSON.parse(localStorage.getItem('agr_user')||'null') }catch(e){return null} },
  set user(v){ v?localStorage.setItem('agr_user',JSON.stringify(v)):localStorage.removeItem('agr_user') },
};
async function api(action, opts={}){
  const o = { headers:{ 'Content-Type':'application/json' } };
  if(S.token) o.headers['X-Agr-Token']=S.token;
  if(opts.method) o.method=opts.method;
  if(opts.body!==undefined) o.body=JSON.stringify(opts.body);
  const url = API + '?action=' + encodeURIComponent(action) + (opts.qs?('&'+opts.qs):'');
  const r = await fetch(url,o);
  let j; try{ j = await r.json(); }catch(e){ throw new Error('Respons server tidak valid (cek config.php / hosting)'); }
  if(!r.ok || j.ok===false) throw new Error(j.error||('HTTP '+r.status));
  return j;
}
async function openOrderChat(productId, fallback){
  let conversation=null;
  try{ conversation=await api('chat-start',{method:'POST',body:{product_id:+productId}}); }
  catch(_){
    try{
      const chats=await api('chats');
      conversation=(Array.isArray(chats)?chats:[]).find(c=>+c.product_id===+productId)||null;
    }catch(__){}
  }
  if(conversation?.id){ location.hash='#/pesan/'+conversation.id; return true; }
  toast('Pesanan sudah tersimpan, tetapi chat belum dapat dibuka. Buka menu Pesan untuk menghubungi penjual; jangan checkout ulang.');
  if(fallback) fallback();
  return false;
}
const rp = n => 'Rp ' + Number(n||0).toLocaleString('id-ID');
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Katalog foto ilustrasi realistik untuk contoh produk
const PRODUCT_ILLUSTRATIONS = {
  'Cabai Merah Keriting': 'products/cabai-merah-keriting.jpg',
  'Bawang Merah Brebes': 'products/bawang-merah-brebes.jpg',
  'Tomat Cherry Hidroponik': 'products/tomat-cherry-hidroponik.jpg',
  'Tomat Ceri Cherry': 'products/tomat-cherry-hidroponik.jpg',
  'Durian Musang King': 'products/durian-musang-king.jpg',
  'Pisang Cavendish Super': 'products/pisang-cavendish-super.jpg',
  'Pupuk NPK Mutiara 16-16-16': 'products/pupuk-npk-mutiara.jpg',
  'Pupuk Kompos Organik Granul': 'products/pupuk-kompos-organik.jpg',
  'Insektisida Prevathon 50SC': 'products/insektisida-prevathon.jpg',
  'Fungisida Antracol 70WP': 'products/fungisida-antracol.jpg',
  'Pupuk Daun Gandasil D & B': 'products/pupuk-daun-gandasil.jpg',
  'ZPT Atonik 6.5L Biostimulan': 'products/zpt-atonik-biostimulan.jpg',
  'Kopi Arabika Gayo': 'products/kopi-arabika-gayo.jpg',
  'Biji Kakao Kering Fermentasi': 'products/biji-kakao-fermentasi.jpg',
  'Kelapa Sawit TBS Segar': 'products/kelapa-sawit-tbs.jpg',
  'Vanili Planifolia Gourmet': 'products/vanili-planifolia-gourmet.jpg',
  'Lada Putih Muntok Super': 'products/lada-putih-muntok.jpg',
  'Cengkeh Kering Bunga Super': 'products/cengkeh-kering-super.jpg',
  'Karet Sheet RSS 1': 'products/karet-sheet-rss1.jpg',
  'Lateks Kebun Pekat 60%': 'products/lateks-kebun-pekat.jpg',
  'Cocopeat Blok Sabut Kelapa': 'products/cocopeat-blok-kelapa.jpg',
  'Gula Aren Cetak Murni': 'products/gula-aren-cetak-murni.jpg',
  'Pupuk NPK Khusus Kelapa Sawit': 'products/pupuk-npk-kelapa-sawit.jpg',
  'Herbisida Gulma Perkebunan': 'products/herbisida-gulma-kebun.jpg',
  'Biostimulan & Mikoriza Kebun': 'products/biostimulan-mikoriza.jpg',
  'Lele Sangkuriang Segar': 'products/lele-sangkuriang-segar.jpg',
  'Ikan Nila Merah Segar': 'products/ikan-nila-merah-segar.jpg',
  'Udang Vaname Tambak': 'products/udang-vaname-tambak.jpg',
  'Tuna Loin Sashimi Grade': 'products/tuna-loin-sashimi.jpg',
  'Pakan Ikan Apung Hi-Pro-Vite 781': 'products/pakan-ikan-apung.jpg',
  'Pakan Benih Artemia Shell-Free': 'products/pakan-benih-artemia.jpg',
  'Disinfektan Kolam Aquasept': 'products/disinfektan-kolam-aquasept.jpg',
  'Garam Ikan Non-Yodium Murni': 'products/garam-ikan-non-yodium.jpg',
  'Vitamin C Aquavit Booster Imun': 'products/vitamin-c-aquavit-booster.jpg',
  'Probiotik EM4 Perikanan & Tambak': 'products/probiotik-em4-perikanan.jpg',
  'Sapi Limousin Bakalan Super': 'products/sapi-limousin-bakalan.jpg',
  'Kambing PE 76 Unggul': 'products/kambing-pe-unggul.jpg',
  'Ayam Broiler Segar Karkas': 'products/ayam-broiler-segar-karkas.jpg',
  'Telur Ayam Kampung Asli': 'products/telur-ayam-kampung-asli.jpg',
  'Babi Landrace Hidup': 'products/babi-landrace-hidup.jpg',
  'Susu Sapi Segar Pasteurisasi': 'products/susu-sapi-segar-pasteurisasi.jpg',
  'Madu Murni Lebah Klanceng': 'products/madu-murni-lebah-klanceng.jpg',
  'Konsentrat Penggemukan Sapi 144': 'products/konsentrat-penggemukan-sapi.jpg',
  'Silase Tebon Jagung Fermentasi': 'products/silase-tebon-jagung.jpg',
  'Disinfektan Kandang Medisep': 'products/disinfektan-kandang-medisep.jpg',
  'Obat Cacing Ternak Albendazole': 'products/obat-cacing-ternak-albendazole.jpg',
  'Mineral Blok Sapi & Kambing': 'products/mineral-blok-sapi-kambing.jpg',
  'Multivitamin ADE Injeksi/Oral': 'products/multivitamin-ade-ternak.jpg',
  'Multivitamin ADE Ternak Injeksi': 'products/multivitamin-ade-ternak.jpg'
};

const CAT_FALLBACK = {
  'Pertanian': 'products/cabai-merah-keriting.jpg',
  'Perkebunan': 'products/kopi-arabika-gayo.jpg',
  'Perikanan': 'products/ikan-nila-merah-segar.jpg',
  'Peternakan': 'products/sapi-limousin-bakalan.jpg'
};

const fotoP = p => {
  if(!p) return '';
  let f = p.foto || PRODUCT_ILLUSTRATIONS[p.nama_product || p.nama_produk] || CAT_FALLBACK[p.kategori];
  if(!f) return '';
  if(/^https?:\/\//.test(f)) return f;
  if(f.startsWith('/static/')) return f.replace(/^\/static\//, '');
  if(f.startsWith('/') || f.startsWith('./') || f.startsWith('products/')) return f;
  const cn = (typeof CLOUD_NAME!=='undefined'&&CLOUD_NAME)?CLOUD_NAME:(window.CLOUD_NAME||'');
  return 'https://res.cloudinary.com/'+(cn||'demo')+'/image/upload/w_600,f_auto,q_auto/'+encodeURIComponent(f);
};

/* ==================== ROUTER SPA ==================== */
const $ = s => document.querySelector(s);
const el = (t,c,h) => { const e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e; };
const toast = m => { const t=el('div','agr-toast',esc(m)); $('#toasts').appendChild(t); setTimeout(()=>t.remove(),4200); };
const STATUS_LBL = { dp_pending:'Menunggu DP', menunggu_pembayaran:'Menunggu Pembayaran Penuh', dp_paid:'DP Dibayar', menunggu_approval:'Menunggu Approval Penjual', dipesan:'Dipesan', lunas:'Lunas', dikirim:'Dikirim', completed:'Selesai', dibatalkan:'Dibatalkan', menunggu:'Menunggu', diterima:'Diterima', ditolak:'Ditolak' };
const badge = st => `<span class="badge b-${st||'menunggu'}">${esc(STATUS_LBL[st]||st)}</span>`;

const routes = { '#/beranda':'home', '#/marketplace':'market', '#/login':'login', '#/daftar':'register', '#/chat':'chat', '#/pesan':'productChats', '#/akun':'akun',
  '#/dashboard':'dash', '#/dashboard/penjual':'dashPenjual', '#/dashboard/pembeli':'dashPembeli', '#/dashboard/admin':'dashAdmin',
  '#/produk-baru':'formProduk' };
function resolve(){
  updateMobileNav();
  if(window._productChatTimer){ clearInterval(window._productChatTimer); window._productChatTimer=null; }
  const raw = location.hash.split('?')[0];
  const chatMatch = raw.match(/^#\/pesan\/(\d+)$/);
  if(chatMatch){ if(!S.token){location.hash='#/login';return;} renderers.productChat(+chatMatch[1]); return; }
  const md = raw.match(/^#\/produk\/(\d+)$/);
  if(md){ tampilDetail(md[1]); return; }
  const key = Object.keys(routes).sort((a,b)=>b.length-a.length).find(k => raw.startsWith(k)) ?? '';
  const view = key ? routes[key] : 'home';
  const qs = new URLSearchParams(location.hash.split('?')[1]||'');
  const prot = ['dash','dashPenjual','dashPembeli','dashAdmin','formProduk','productChats'];
  if(prot.includes(view) && !S.token){ location.hash='#/login'; return; }
  (renderers[view]||renderers.home)(qs);
}
window.addEventListener('hashchange', resolve);
document.addEventListener('DOMContentLoaded', ()=>{ initChrome(); resolve(); loadFooter(); });

function initChrome(){
  const tk = (typeof TICKER!=='undefined'?TICKER:[]).map(([n,h,p])=>`<span class="tk"><b>${esc(n)}</b> ${rp(h)} <i class="${p>=0?'up':'down'}">${p>=0?'▲':'▼'} ${Math.abs(p)}%</i></span>`).join('<span class="tk-sep">•</span>');
  $('#ticker').innerHTML = `<div class="tk-track">${tk}${tk}</div>`;
  if(!localStorage.getItem('agr_sk_ok')) $('#skModal').classList.add('show');
  $('#skAccept').onclick = ()=>{ localStorage.setItem('agr_sk_ok','1'); $('#skModal').classList.remove('show'); };
  $('#skReject').onclick = ()=>{ $('#skModal').classList.remove('show'); };
  updateNav();
}
async function loadFooter(){
  try{
    const sets = await api('settings');
    const g=k=>{const s=sets.find(x=>x.key===k);return s?s.value:''};
    if(g('footer_tagline')) $('#fTagline').textContent=g('footer_tagline');
    if(g('footer_email')) $('#fEmail').textContent=g('footer_email');
    if(g('footer_wa')) $('#fWa').textContent=g('footer_wa');
    if(g('footer_alamat')) $('#fAlamat').textContent=g('footer_alamat');
    if(g('footer_copy')) $('#fCopy').textContent=g('footer_copy');
  }catch(e){/* footer statis default tetap tampil */}
}
function updateNav(){
  const u=S.user;
  const roles=Array.isArray(u?.roles)?u.roles:(u?[u.role]:[]);
  const modeControl=!u||u.role==='admin'?'':(roles.includes('penjual')
    ? `<button class="dd-item dd-btn" id="btnSwitchRole" data-role="${u.role==='penjual'?'pembeli':'penjual'}">⇄ Mode ${u.role==='penjual'?'Pembeli':'Penjual'}</button>`
    : `<a class="dd-item" href="#/akun">🛍️ Aktifkan Mode Penjual</a>`);

  $('#navAuth').innerHTML = `
    <div class="dropdown navbar-unified-dropdown">
      <button class="btn btn-outline btn-sm user-dropdown-toggle" id="btnUserMenu" aria-haspopup="true" aria-expanded="false" aria-label="Menu Navigasi">
        ${u
          ? `<span class="u-avatar">${u.nama ? u.nama[0].toUpperCase() : 'U'}</span><span class="u-shortname">${esc(u.nama?.split(' ')[0]||'Akun')}</span> ▾`
          : `<span>☰ Menu</span> ▾`
        }
      </button>
      <div class="dropdown-menu-box" id="userMenuDropdown" style="display:none;">
        ${u ? `
          <div class="dd-user-header">
            <strong>${esc(u.nama||'Pengguna')}</strong>
            <div class="badge-row"><span class="badge b-role">${esc(u.role||'')}</span> ${u.tipe?`<span class="badge b-tipe">${esc(u.tipe)}</span>`:''}</div>
          </div>
          <div class="dd-sec-title">Navigasi Tab Menu</div>
          <a class="dd-item" href="#/beranda">🏠 Beranda</a>
          <a class="dd-item" href="#/marketplace">🛒 Marketplace</a>
          <a class="dd-item" href="#/pesan">✉️ Pesan</a>
          <a class="dd-item" href="#/chat">🤖 AI Agent</a>
          <div class="dd-divider"></div>
          <div class="dd-sec-title">Dashboard &amp; Akun</div>
          <a class="dd-item" href="#/dashboard/${u.role}">📊 Dashboard</a>
          ${modeControl}
          <a class="dd-item" href="#/akun">⚙️ Pengaturan Pengguna</a>
          <div class="dd-divider"></div>
          <button class="dd-item dd-logout" id="btnLogout">🚪 Keluar</button>
        ` : `
          <div class="dd-sec-title">Navigasi Tab Menu</div>
          <a class="dd-item" href="#/beranda">🏠 Beranda</a>
          <a class="dd-item" href="#/marketplace">🛒 Marketplace</a>
          <a class="dd-item" href="#/chat">🤖 AI Agent</a>
          <div class="dd-divider"></div>
          <div class="dd-sec-title">Akun Pengguna</div>
          <a class="dd-item" href="#/login">🔑 Masuk</a>
          <a class="dd-item" href="#/daftar">✨ Daftar Akun</a>
        `}
      </div>
    </div>
  `;

  const bs=$('#btnSwitchRole'); if(bs) bs.onclick=async()=>{try{const r=await api('switch-role',{method:'POST',body:{role:bs.dataset.role}});S.user=r.user;updateNav();toast('Mode akun beralih ke '+r.user.role+'.');location.hash='#/dashboard/'+r.user.role;}catch(e){toast(e.message);if(/lengkapi informasi/i.test(e.message))location.hash='#/akun';} };
  const bl=$('#btnLogout'); if(bl) bl.onclick=async()=>{ try{await api('logout',{method:'POST'})}catch(e){} S.token='';S.user=null;updateNav();location.hash='#/beranda'; };

  const btnToggle=$('#btnUserMenu'), ddMenu=$('#userMenuDropdown');
  if(btnToggle && ddMenu){
    btnToggle.onclick=(e)=>{
      e.stopPropagation();
      const isOpen = ddMenu.style.display !== 'none';
      ddMenu.style.display = isOpen ? 'none' : 'flex';
      btnToggle.setAttribute('aria-expanded', !isOpen);
    };
    ddMenu.onclick=(e)=>{
      if(e.target.tagName === 'A' || e.target.tagName === 'BUTTON'){
        ddMenu.style.display = 'none';
      }
    };
  }

  updateMobileNav();
}

document.addEventListener('click', (e)=>{
  const dd = document.getElementById('userMenuDropdown');
  const btn = document.getElementById('btnUserMenu');
  if(dd && dd.style.display !== 'none' && !dd.contains(e.target) && (!btn || !btn.contains(e.target))){
    dd.style.display = 'none';
    if(btn) btn.setAttribute('aria-expanded', 'false');
  }
});

function updateMobileNav(){
  const nav=$('#mobileBottomNav'); if(!nav)return;
  const u=S.user, hash=(location.hash||'#/beranda').split('?')[0];
  const links={home:'#/beranda',search:'#/marketplace',messages:u?'#/pesan':'#/login',profile:u?'#/akun':'#/login',add:u?.role==='penjual'?'#/produk-baru':u?.role==='admin'?'#/dashboard/admin':u?'#/dashboard/pembeli':'#/daftar'};
  nav.querySelectorAll('[data-nav]').forEach(item=>{
    const key=item.dataset.nav; item.href=links[key]||'#/beranda';
    const active=(key==='home'&&hash==='#/beranda')||(key==='search'&&hash.startsWith('#/marketplace'))||(key==='messages'&&hash.startsWith('#/pesan'))||(key==='profile'&&['#/akun','#/dashboard','#/dashboard/pembeli','#/dashboard/penjual','#/dashboard/admin'].includes(hash))||(key==='add'&&hash==='#/produk-baru');
    item.classList.toggle('is-active',active);
    if(active)item.setAttribute('aria-current','page');else item.removeAttribute('aria-current');
    if(key==='add')item.setAttribute('aria-label',u?.role==='penjual'?'Tambah produk jualan':u?.role==='pembeli'?'Buka daftar belanja':'Buat akun');
  });
}

/* ==================== VIEWS ==================== */
const renderers = {};

renderers.home = async () => {
  let prods=[]; try{ prods = await api('products',{qs:'limit=8'}); }catch(e){}
  $('#app').innerHTML = `
  <section class="hero">
    <div class="hero-mosaic" aria-hidden="true">
      <div class="hero-mosaic-item" style="background-image:url('https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=1000&auto=format&fit=crop&q=80')" title="Pertanian">
        <span class="hero-mosaic-tag">🌾 Pertanian</span>
      </div>
      <div class="hero-mosaic-item" style="background-image:url('https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1000&auto=format&fit=crop&q=80')" title="Perkebunan">
        <span class="hero-mosaic-tag">☕ Perkebunan</span>
      </div>
      <div class="hero-mosaic-item" style="background-image:url('https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1000&auto=format&fit=crop&q=80')" title="Perikanan">
        <span class="hero-mosaic-tag">🐟 Perikanan</span>
      </div>
      <div class="hero-mosaic-item" style="background-image:url('https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=1000&auto=format&fit=crop&q=80')" title="Peternakan">
        <span class="hero-mosaic-tag">🐄 Peternakan</span>
      </div>
    </div>
    <div class="hero-overlay" aria-hidden="true"></div>
    <div class="hero-content">
      <h1 class="d-inline-flex align-items-center gap-2"><img src="logo-agr.png" alt="AGR" class="hero-logo-img" width="52" height="52" style="object-fit:contain;filter:drop-shadow(0 2px 8px rgba(0,0,0,0.35));"><span class="brand-text"><span class="brand-agr">AGR</span><span class="brand-dot">.</span><span class="brand-biz">BIZ</span><span class="brand-dot">.</span><span class="brand-id">ID</span></span></h1><p class="brand-tagline">Agrikultur Bisnis Indonesia</p><h2>Marketplace Pertanian, Perkebunan, Perikanan &amp; Peternakan</h2>
      <p>Langsung dari petani dan peternak — penawaran harga, booking dengan DP pengikat, pengiriman terjadwal, dan ketelusuran berbasis bukti foto + GPS. Didukung AI assistant.</p>
      <div class="hero-actions"><a class="btn btn-primary btn-lg" href="#/marketplace">Jelajahi Produk</a><a class="btn btn-outline btn-lg" href="#/daftar">Jadi Penjual</a></div>
    </div>
  </section>
  <section class="cats">
    ${Object.keys(SUBS).map(k=>{
      const meta = {
        'Pertanian': {icon:'cat-pertanian.svg', cls:'cat-pertanian'},
        'Perkebunan': {icon:'cat-perkebunan.svg', cls:'cat-perkebunan'},
        'Perikanan': {icon:'cat-perikanan.svg', cls:'cat-perikanan'},
        'Peternakan': {icon:'cat-peternakan.svg', cls:'cat-peternakan'}
      };
      const m = meta[k] || {icon:'cat-pertanian.svg', cls:''};
      const subs = SUBS[k] || [];
      return `<div class="cat-card ${m.cls}">
        <a class="cat-card-header" href="#/marketplace?kategori=${encodeURIComponent(k)}">
          <img src="${m.icon}" alt="${k}" width="48" height="48" style="object-fit:contain;margin-bottom:8px;display:block;">
          <h3 class="cat-title">${k}</h3>
        </a>
        <div class="cat-subs-list">
          ${subs.map(s=>`<a class="cat-sub-chip ${s.includes('Non Halal')?'cat-sub-chip-alert':''}" href="#/marketplace?kategori=${encodeURIComponent(k)}&sub=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}
        </div>
        <div class="cat-card-foot">
          <a href="#/marketplace?kategori=${encodeURIComponent(k)}" class="cat-link-all">Lihat Semua ${k} →</a>
          <span class="muted small">${subs.length} sub</span>
        </div>
      </div>`;
    }).join('')}
  </section>
  <section><h2 class="sec-title">Produk Terbaru</h2><div class="grid">${prods.map(cardProduk).join('')||'<p class="muted">Belum ada produk — jalankan supabase-schema.sql + seed-supabase.sql di Supabase terlebih dahulu.</p>'}</div></section>`;
  bindKartu();
};

function cardProduk(p){
  const nh = NONHALAL.includes(p.sub_kategori);
  return `<div class="card prod" data-id="${p.id}">
    ${fotoP(p)?`<img loading="lazy" src="${fotoP(p)}" alt="${esc(p.nama_product)}">`:`<div class="ph">🌾</div>`}
    <div class="card-b">
      <div class="row1"><h3>${esc(p.nama_product)}</h3>${nh?'<span class="badge b-haram">⚠️ Non Halal</span>':''}</div>
      <p class="muted">${esc(p.kategori)} › ${esc(p.sub_kategori||'-')} · ${esc(p.jenis||'')}</p>
      <p class="price">${rp(p.harga)}<small> /${esc(p.satuan)}</small></p>
      <p class="muted">Stok: ${p.stok} · 📍 ${esc(p.alamat_lahan||'-')}</p>
      <button class="btn btn-primary btn-sm liat" data-id="${p.id}">Lihat &amp; Tawar</button>
    </div></div>`;
}
// Versi kartu produk untuk Dashboard Penjual — foto, promo badge, hapus, edit harga/stok
function cardProdukSeller(p){
  const nh   = NONHALAL.includes(p.sub_kategori);
  const hasFoto = !!fotoP(p);
  const isPromo = !!(p.promo || p.diskon || p.badge_promo);
  const nama = esc(p.nama_product||p.nama||'');
  return `<div class="card prod seller-card${isPromo?' is-promo':''}" data-id="${p.id}">
    ${isPromo?'<span class="badge-promo">🏷️ PROMO</span>':''}
    <div class="foto-wrap">
      ${hasFoto
        ? `<img loading="lazy" src="${fotoP(p)}" alt="${nama}" class="prod-img">`
        : `<div class="ph no-foto">🌾<span class="no-foto-label">Belum ada foto</span></div>`}
      <button class="btn-edit-foto" data-id="${p.id}" data-nama="${nama}" title="Ganti foto produk">
        ${hasFoto ? '✏️ Ganti Foto' : '📷 Tambah Foto'}
      </button>
    </div>
    <div class="card-b">
      <div class="row1"><h3>${nama}</h3>${nh?'<span class="badge b-haram">⚠️ Non Halal</span>':''}</div>
      <p class="muted small">${esc(p.kategori)} › ${esc(p.sub_kategori||p.subkategori||'-')} · ${esc(p.jenis||'')}</p>
      <!-- Harga & stok inline-editable -->
      <div class="inline-edit-row" id="ier-${p.id}">
        <span class="price-view">${rp(p.harga)}<small>/${esc(p.satuan)}</small></span>
        <span class="stok-view muted small">Stok: <b>${p.stok}</b></span>
        <button class="btn-inline-edit" data-id="${p.id}" data-harga="${p.harga}" data-stok="${p.stok}" data-satuan="${esc(p.satuan)}" title="Edit harga & stok">✏️</button>
      </div>
      <div class="inline-edit-form" id="ief-${p.id}" style="display:none;">
        <div class="ief-row">
          <label class="ief-lbl">Harga (Rp)<input type="number" min="0" step="100" class="input ief-input" id="ih-${p.id}" value="${p.harga}"></label>
          <label class="ief-lbl">Stok<input type="number" min="0" step="1" class="input ief-input" id="is-${p.id}" value="${p.stok}"></label>
        </div>
        <div class="ief-actions">
          <button class="btn btn-primary btn-sm btn-ief-save" data-id="${p.id}">💾 Simpan</button>
          <button class="btn btn-outline btn-sm btn-ief-cancel" data-id="${p.id}">Batal</button>
        </div>
      </div>
      <!-- Tombol aksi bawah -->
      <div class="seller-card-actions">
        <button class="btn btn-primary btn-sm liat" data-id="${p.id}">👁️ Lihat</button>
        <button class="btn btn-outline btn-sm btn-toggle-promo" data-id="${p.id}" data-promo="${isPromo?'1':'0'}" title="${isPromo?'Nonaktifkan promo':'Aktifkan promo'}">
          ${isPromo?'🏷️ Promo ✓':'🏷️ Promo'}
        </button>
        <button class="btn btn-danger btn-sm btn-hapus-produk" data-id="${p.id}" data-nama="${nama}" title="Hapus produk">🗑️</button>
      </div>
    </div></div>`;
}
function bindKartu(){ document.querySelectorAll('.liat').forEach(b=>b.onclick=()=>location.hash=`#/produk/${b.dataset.id}`); }

// === SELLER CARD ACTIONS ===
function bindFotoEdit(){
  document.querySelectorAll('.btn-edit-foto').forEach(btn=>{
    btn.onclick = ()=>bukaModalFoto(btn.dataset.id, btn.dataset.nama);
  });
}

function bindSellerActions(){
  // --- Edit harga & stok inline ---
  document.querySelectorAll('.btn-inline-edit').forEach(btn=>{
    btn.onclick = ()=>{
      const id = btn.dataset.id;
      document.getElementById('ier-'+id).style.display = 'none';
      document.getElementById('ief-'+id).style.display = 'block';
      document.getElementById('ih-'+id).focus();
    };
  });
  document.querySelectorAll('.btn-ief-cancel').forEach(btn=>{
    btn.onclick = ()=>{
      const id = btn.dataset.id;
      document.getElementById('ief-'+id).style.display = 'none';
      document.getElementById('ier-'+id).style.display = '';
    };
  });
  document.querySelectorAll('.btn-ief-save').forEach(btn=>{
    btn.onclick = async()=>{
      const id = btn.dataset.id;
      const harga = parseFloat(document.getElementById('ih-'+id).value);
      const stok  = parseFloat(document.getElementById('is-'+id).value);
      if(isNaN(harga)||harga<=0){ toast('Harga harus lebih dari 0'); return; }
      if(isNaN(stok)||stok<0){ toast('Stok tidak valid'); return; }
      btn.disabled = true; btn.textContent = '⏳';
      try{
        await api('product-update',{method:'POST', body:{id:+id, harga, stok}});
        toast('✅ Harga & stok diperbarui');
        renderers.dashPenjual();
      }catch(e){ toast('❌ '+e.message); btn.disabled=false; btn.textContent='💾 Simpan'; }
    };
  });

  // --- Toggle badge Promo ---
  document.querySelectorAll('.btn-toggle-promo').forEach(btn=>{
    btn.onclick = async()=>{
      const id = btn.dataset.id;
      const aktif = btn.dataset.promo === '1';
      btn.disabled = true;
      try{
        await api('product-update',{method:'POST', body:{id:+id, badge_promo: !aktif}});
        toast(aktif ? '🏷️ Promo dinonaktifkan' : '🏷️ Promo diaktifkan!');
        renderers.dashPenjual();
      }catch(e){ toast('❌ '+e.message); btn.disabled=false; }
    };
  });

  // --- Hapus produk (dengan konfirmasi) ---
  document.querySelectorAll('.btn-hapus-produk').forEach(btn=>{
    btn.onclick = ()=>konfirmasiHapusProduk(btn.dataset.id, btn.dataset.nama);
  });
}

function konfirmasiHapusProduk(id, nama){
  const lama = document.getElementById('modalHapus');
  if(lama) lama.remove();
  const modal = document.createElement('div');
  modal.id = 'modalHapus';
  modal.className = 'modal-foto-backdrop';
  modal.innerHTML = `
    <div class="modal-foto-box" style="max-width:380px;text-align:center;">
      <div style="font-size:2.5rem;margin-bottom:8px;">🗑️</div>
      <h3 style="color:var(--red);margin-bottom:6px;">Hapus Produk?</h3>
      <p class="muted" style="margin-bottom:20px;">Produk <b>${nama}</b> akan dihapus permanen dan tidak dapat dikembalikan.</p>
      <div style="display:flex;gap:10px;">
        <button class="btn btn-outline wide" id="mhBatal">Batal</button>
        <button class="btn btn-danger wide" id="mhYa">🗑️ Ya, Hapus</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('mhBatal').onclick = ()=>modal.remove();
  modal.onclick = e=>{ if(e.target===modal) modal.remove(); };
  document.getElementById('mhYa').onclick = async()=>{
    const btn = document.getElementById('mhYa');
    btn.disabled = true; btn.textContent = '⏳ Menghapus...';
    try{
      await api('product-delete',{qs:'id='+id});
      toast('🗑️ Produk berhasil dihapus');
      modal.remove();
      renderers.dashPenjual();
    }catch(e){ toast('❌ '+e.message); btn.disabled=false; btn.textContent='🗑️ Ya, Hapus'; }
  };
}
function bukaModalFoto(produkId, namaProduk){
  // Hapus modal lama jika ada
  const lama = document.getElementById('modalFoto');
  if(lama) lama.remove();

  const modal = document.createElement('div');
  modal.id = 'modalFoto';
  modal.className = 'modal-foto-backdrop';
  modal.innerHTML = `
    <div class="modal-foto-box">
      <button class="modal-foto-close" id="mfClose">✕</button>
      <h3>📷 Foto Produk</h3>
      <p class="muted" style="margin-top:-6px;margin-bottom:14px;">${esc(namaProduk)}</p>
      <div id="mfPreviewWrap" class="mf-preview-wrap" style="display:none;">
        <img id="mfPreview" class="mf-preview-img" src="" alt="Preview foto">
      </div>
      <div class="mf-upload-opts">
        <label class="btn btn-outline mf-upload-btn">
          🗂️ Pilih dari File
          <input type="file" id="mfFile" accept="image/jpeg,image/png,image/webp,image/gif" style="display:none">
        </label>
        <label class="btn btn-outline mf-upload-btn">
          📸 Ambil dengan Kamera
          <input type="file" id="mfCamera" accept="image/*" capture="environment" style="display:none">
        </label>
      </div>
      <p id="mfInfo" class="muted small" style="margin-top:10px;">Format: JPG/PNG/WebP · Maks 5 MB</p>
      <div id="mfActions" style="display:none;margin-top:14px;display:none;">
        <button class="btn btn-primary wide" id="mfSave">💾 Simpan Foto</button>
      </div>
    </div>`;
  document.body.appendChild(modal);

  let selectedFile = null;
  const preview = ()=>{
    if(!selectedFile) return;
    if(selectedFile.size > 5*1024*1024){ toast('Ukuran foto maksimal 5 MB'); selectedFile=null; return; }
    const reader = new FileReader();
    reader.onload = e=>{
      document.getElementById('mfPreview').src = e.target.result;
      document.getElementById('mfPreviewWrap').style.display = 'block';
      document.getElementById('mfActions').style.display = 'block';
      document.getElementById('mfInfo').textContent = `✅ ${selectedFile.name} (${(selectedFile.size/1024).toFixed(0)} KB) siap diupload`;
    };
    reader.readAsDataURL(selectedFile);
  };

  document.getElementById('mfFile').onchange = e=>{ selectedFile=e.target.files[0]; preview(); };
  document.getElementById('mfCamera').onchange = e=>{ selectedFile=e.target.files[0]; preview(); };
  document.getElementById('mfClose').onclick = ()=>modal.remove();
  modal.onclick = e=>{ if(e.target===modal) modal.remove(); };

  document.getElementById('mfSave').onclick = async()=>{
    if(!selectedFile){ toast('Pilih foto terlebih dahulu'); return; }
    const btn = document.getElementById('mfSave');
    btn.disabled = true; btn.textContent = '⏳ Mengupload...';
    document.getElementById('mfInfo').textContent = 'Sedang mengunggah foto ke server...';
    try{
      // Upload foto ke storage (instabox VPS / cloud)
      let fotoUrl = '';
      try{
        fotoUrl = await uploadCloud(selectedFile, 'public', 'product');
      }catch(ue){
        // Fallback: upload via api.php upload-media
        const fd = new FormData();
        fd.append('file', selectedFile);
        fd.append('purpose', 'product');
        fd.append('token', S.token||'');
        const r = await fetch('api.php?action=upload-media', {method:'POST', body:fd});
        const j = await r.json();
        if(!j.ok) throw new Error(j.message||'Upload gagal');
        fotoUrl = j.url || j.public_id || '';
      }
      if(!fotoUrl) throw new Error('URL foto tidak diterima dari server');
      // Simpan URL foto ke produk via product-update
      await api('product-update',{method:'POST', body:{id:+produkId, foto:fotoUrl}});
      toast('✅ Foto berhasil disimpan!');
      modal.remove();
      // Refresh dashboard penjual
      renderers.dashPenjual();
    }catch(e){
      toast('❌ '+e.message);
      btn.disabled = false; btn.textContent = '💾 Simpan Foto';
      document.getElementById('mfInfo').textContent = 'Gagal: '+e.message;
    }
  };
}

// Modal Tampil QR Ambil Barang (Sisi Pembeli)
function modalTampilQRPembeli(txId){
  const lama = document.getElementById('modalQR');
  if(lama) lama.remove();
  const modal = document.createElement('div');
  modal.id = 'modalQR';
  modal.className = 'modal-foto-backdrop';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent('AGRID-TX:'+txId)}`;
  modal.innerHTML = `
    <div class="modal-foto-box" style="max-width:380px;text-align:center;">
      <button class="modal-foto-close" id="mqrClose">✕</button>
      <h3 style="color:var(--green);margin-bottom:4px;">📱 QR Pengambilan Pesanan</h3>
      <p class="muted small" style="margin-bottom:12px;">Tunjukkan QR Code ini kepada Penjual saat Anda mengambil barang di lokasi.</p>
      <div style="background:#fff;padding:12px;border-radius:12px;display:inline-block;border:2px solid var(--line);box-shadow:0 4px 14px rgba(0,0,0,0.06);">
        <img src="${qrUrl}" alt="QR Terima Barang" style="width:200px;height:200px;display:block;">
      </div>
      <p style="margin:12px 0 0;font-weight:700;font-size:1.1rem;letter-spacing:0.04em;">TX-${txId}</p>
      <p class="muted small" style="margin-top:2px;">Penjual akan memindai / mengonfirmasi QR ini untuk memvalidasi bahwa barang telah diterima.</p>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('mqrClose').onclick = ()=>modal.remove();
  modal.onclick = e=>{ if(e.target===modal) modal.remove(); };
}

// Modal Validasi / Scan Terima Barang (Sisi Penjual)
function modalScanTerimaBarang(defaultTxId){
  const lama = document.getElementById('modalScan');
  if(lama) lama.remove();
  const modal = document.createElement('div');
  modal.id = 'modalScan';
  modal.className = 'modal-foto-backdrop';
  modal.innerHTML = `
    <div class="modal-foto-box" style="max-width:400px;text-align:center;">
      <button class="modal-foto-close" id="mscClose">✕</button>
      <div style="font-size:2.2rem;margin-bottom:6px;">📦📷</div>
      <h3 style="color:var(--green);margin-bottom:4px;">Validasi Serah Terima Barang</h3>
      <p class="muted small" style="margin-bottom:14px;">Masukkan ID Transaksi atau scan kode QR pengambilan dari aplikasi pembeli saat barang diserahkan.</p>
      
      <div style="text-align:left;margin-bottom:14px;">
        <label style="font-size:0.85rem;font-weight:600;">ID Transaksi Pesanan
          <input type="text" id="scanTxInput" class="input" placeholder="Misal: 12 atau AGRID-TX:12" value="${defaultTxId||''}">
        </label>
      </div>

      <div style="display:flex;gap:10px;">
        <button class="btn btn-outline wide" id="mscBatal">Tutup</button>
        <button class="btn btn-primary wide" id="mscKonfirmasi">✅ Selesaikan Order</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('mscClose').onclick = ()=>modal.remove();
  document.getElementById('mscBatal').onclick = ()=>modal.remove();
  modal.onclick = e=>{ if(e.target===modal) modal.remove(); };

  document.getElementById('mscKonfirmasi').onclick = async()=>{
    let raw = document.getElementById('scanTxInput').value.trim();
    if(!raw){ toast('Masukkan ID Transaksi'); return; }
    if(raw.startsWith('AGRID-TX:')) raw = raw.replace('AGRID-TX:', '');
    const txId = parseInt(raw, 10);
    if(isNaN(txId)||txId<=0){ toast('ID Transaksi tidak valid'); return; }

    const btn = document.getElementById('mscKonfirmasi');
    btn.disabled = true; btn.textContent = '⏳ Memproses...';
    try{
      await api('tx-complete',{method:'POST', body:{transaction_id: txId}});
      toast('✅ Validasi berhasil! Order telah selesai diserahkan ke pembeli.');
      modal.remove();
      renderers.dashPenjual();
    }catch(e){
      toast('❌ '+e.message);
      btn.disabled = false; btn.textContent = '✅ Selesaikan Order';
    }
  };
}

renderers.market = async (qs) => {
  const kat = qs.get('kategori')||'', sub = qs.get('sub')||'', q = qs.get('q')||'';
  const prm = {...(kat&&{kategori:kat}),...(sub&&{sub_kategori:sub}),...(q&&{q})};
  let p=[]; try{ p = await api('products',{qs:new URLSearchParams(prm).toString()}); }catch(e){toast(e.message);}
  $('#app').innerHTML = `
  <div class="mk-head"><h2>Marketplace</h2><input id="mq" class="input" placeholder="Cari produk… (mis. cabai, nila, kopi)" value="${esc(q)}"></div>
  <div class="chips">
    <a class="chip ${!kat?'on':''}" href="#/marketplace">Semua</a>
    ${Object.keys(SUBS).map(k=>`<a class="chip ${k===kat?'on':''}" href="#/marketplace?kategori=${encodeURIComponent(k)}">${k}</a>`).join('')}
  </div>
  ${kat?`<div class="chips">${(SUBS[kat]||[]).map(s=>`<a class="chip ${s===sub?'on':''}" href="#/marketplace?kategori=${encodeURIComponent(kat)}&sub=${encodeURIComponent(s)}">${s}${NONHALAL.includes(s)?' ⚠️':''}</a>`).join('')}</div>`:''}
  <div class="grid" id="mkGrid">${p.map(cardProduk).join('')||'<p class="muted">Tidak ada produk pada filter ini.</p>'}</div>`;
  bindKartu();
  $('#mq').onkeydown = e=>{ if(e.key==='Enter') location.hash=`#/marketplace?q=${encodeURIComponent($('#mq').value)}`; };
};

async function tampilDetail(id){
  let p; try{ p = await api('product',{qs:'id='+id}); }catch(e){ toast(e.message); return; }
  const checkout=await api('checkout-config').catch(()=>({payment_enabled:true,dp_enabled:true,dp_percent:20}));
  const nh = NONHALAL.includes(p.sub_kategori);
  let fav=false; if(S.user&&S.user.role==='pembeli'){ try{ const fs=await api('favorites'); fav=fs.some(f=>f.target_type==='produk'&&+f.target_id===+id);}catch(e){} }
  $('#app').innerHTML = `
  <div class="detail">
    <div class="d-img">${fotoP(p)?`<img src="${fotoP(p)}">`:`<div class="ph big">🌾</div>`}</div>
    <div class="d-info">
      <h2>${esc(p.nama_product)} ${nh?'<span class="badge b-haram">⚠️ Non Halal</span>':''}</h2>
      <p class="muted">${esc(p.kategori)} › ${esc(p.sub_kategori||'-')} · Jenis: ${esc(p.jenis||'-')}</p>
      <p class="price xl">${rp(p.harga)}<small> /${esc(p.satuan)}</small></p>
      <p class="muted">Stok tersedia: ${esc(p.stok)} ${esc(p.satuan)} · Kuota pesanan: min. ${esc(p.kuota_minimum||1)}${p.kuota_maksimum?` – maks. ${esc(p.kuota_maksimum)}`:' sampai stok tersedia'} ${esc(p.satuan)}</p>
      <p>${esc(p.deskripsi||'')}</p>
      <div class="sellerbox"><b>${esc((p.seller&&p.seller.nama)||'Penjual')}</b> <span class="badge b-role">${esc((p.seller&&p.seller.tipe)||'Perorangan')}</span>
        <p class="muted">📍 ${esc(p.alamat_lahan||(p.seller&&p.seller.alamat)||'-')} ${p.lat?`· <a target="_blank" rel="noopener" href="https://maps.google.com/?q=${p.lat},${p.lng}">lihat peta</a>`:''}</p></div>
      <div class="d-act">
        ${S.user&&S.user.role==='pembeli'?`<button class="btn btn-primary product-action" id="btnOrder" aria-label="Pesan langsung dengan harga tercantum" title="Pesan langsung">
            <svg class="product-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6"/><circle cx="10" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg>
            <span class="product-action-label"><span class="product-action-full">Pesan Langsung</span><span class="product-action-short">Pesan</span></span>
          </button><button class="btn btn-outline product-action" id="btnTawar" aria-label="Ajukan tawaran harga" title="Tawar harga">
            <svg class="product-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3.4 13.4a2 2 0 0 1 0-2.8l7.2-7.2A2 2 0 0 1 12 2.8h6a2 2 0 0 1 2 2v6a2 2 0 0 1 .6 2.6Z"/><circle cx="16" cy="8" r="1.2"/></svg>
            <span class="product-action-label"><span class="product-action-full">Tawar Harga</span><span class="product-action-short">Tawar</span></span>
          </button>
          <button class="btn btn-outline product-action product-action-favorite${fav?' is-favorite':''}" id="btnFav" aria-label="${fav?'Hapus dari favorit':'Tambahkan ke favorit'}" aria-pressed="${fav}" title="Favorit">
            <svg class="product-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.8a5.4 5.4 0 0 0-7.6 0L12 6l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.4 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg>
            <span class="product-action-label"><span class="product-action-full">${fav?'Tersimpan':'Favorit'}</span><span class="product-action-short">${fav?'Disimpan':'Favorit'}</span></span>
          </button>
          ${+S.user.id!==+p.user_id?`<button class="btn btn-outline product-action" id="btnProductChat" aria-label="Tanya penjual melalui chat" title="Tanya penjual">
            <svg class="product-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-3.7-.8L4 20l1.1-3.6A7 7 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></svg>
            <span class="product-action-label"><span class="product-action-full">Tanya Penjual</span><span class="product-action-short">Chat</span></span>
          </button>`:''}`:!S.user?`<a class="btn btn-primary product-action-login" href="#/login">Masuk untuk Menawar atau Bertanya</a>`:'<span class="muted">Hanya pembeli yang dapat menawar dan memulai chat produk.</span>'}
      </div>
      <div id="offerBox"></div>
      <div id="orderBox"></div>
    </div></div>`;
  const bf=$('#btnFav'); if(bf) bf.onclick=async()=>{ try{ const r=await api('favorite-toggle',{method:'POST',body:{target_type:'produk',target_id:+id}}); bf.setAttribute('aria-pressed',String(r.favorit)); bf.setAttribute('aria-label',r.favorit?'Hapus dari favorit':'Tambahkan ke favorit'); bf.classList.toggle('is-favorite',r.favorit); bf.querySelector('.product-action-full').textContent=r.favorit?'Tersimpan':'Favorit'; bf.querySelector('.product-action-short').textContent=r.favorit?'Disimpan':'Favorit'; toast(r.favorit?'Ditambahkan ke favorit':'Dihapus dari favorit'); }catch(e){toast(e.message);} };
  const bc=$('#btnProductChat'); if(bc) bc.onclick=async()=>{try{const c=await api('chat-start',{method:'POST',body:{product_id:+id}});location.hash='#/pesan/'+c.id;}catch(e){toast(e.message);}};
  const bo=$('#btnOrder'); if(bo) bo.onclick=()=>{
    const min=+(p.kuota_minimum||1), max=Math.min(+(p.kuota_maksimum||p.stok||min),+p.stok);
    const hitungBiaya=(subtotal)=>{
      // Biaya penanganan sistem tetap Rp 10.000
      return 10000;
    };
    const awalSubtotal = +p.harga * min;
    const awalFee = 10000;
    const qrisAdmin = checkout.qris_admin || 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=AGR-ID-BIAYA-PENANGANAN-10000';

    $('#orderBox').innerHTML=`<div class="panel"><h4>Pesan Langsung</h4>
      <label>Jumlah (${esc(p.satuan)})<input id="directQty" class="input" type="number" min="${min}" max="${max}" value="${min}" step="1"></label>
      <label>Opsi Pengiriman / Pengambilan<select id="directDelivery" class="input">
        <option value="Ambil di Tempat Penjual">📍 Ambil Langsung di Tempat Penjual (Scan QR Terima Barang)</option>
        <option value="Agribus Cargo">Agribus Cargo</option>
        <option value="JNE Logistics">JNE Logistics</option>
        <option value="SiCepat Cold Chain">SiCepat Cold Chain</option>
      </select></label>
      <label>Jadwal Pengiriman / Pengambilan (opsional)<input id="directDate" class="input" type="date"></label>
      
      <!-- Rincian Biaya & QRIS Admin -->
      <div class="order-fee-box" style="margin:12px 0;padding:12px 14px;background:var(--card);border:1.5px solid var(--line);border-radius:12px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Subtotal Barang:</span><b id="directSubtotal">${rp(awalSubtotal)}</b></div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#d97706;"><span>Biaya Penanganan Sistem (Admin):</span><b id="directFee">${rp(awalFee)}</b></div>
        <hr style="border:0;border-top:1px dashed var(--line);margin:6px 0;">
        <div style="display:flex;justify-content:space-between;font-size:1.05rem;"><span>Total yang Dibayar Pembeli:</span><b id="directGrandTotal" style="color:var(--green);">${rp(awalSubtotal + awalFee)}</b></div>
        
        <div style="margin-top:12px;padding:10px;background:#fef3c7;border:1px solid #fde68a;border-radius:10px;color:#92400e;">
          <b style="display:block;margin-bottom:4px;">💳 Bayar Biaya Penanganan Sistem via QRIS Admin:</b>
          <p style="font-size:0.8rem;margin:0 0 8px;">Scan QRIS di bawah ini untuk membayar biaya penanganan sistem <b><span id="qrisFeeText">${rp(awalFee)}</span></b> ke rekening admin resmi.</p>
          <div style="text-align:center;padding:8px;background:#fff;border-radius:8px;display:inline-block;margin:0 auto;box-shadow:0 2px 6px rgba(0,0,0,0.06);">
            <img src="${esc(qrisAdmin)}" alt="QRIS Admin" style="width:150px;height:150px;display:block;">
          </div>
          <p style="font-size:0.75rem;margin:8px 0 0;color:#78350f;">${esc(checkout.rekening_admin||'')}</p>
        </div>
      </div>

      <p class="muted small">Barang dibayar penuh kepada penjual (Tunai saat ambil di tempat / Transfer langsung). DP ditiadakan.</p>
      <button class="btn btn-primary wide" id="directSubmit">Checkout &amp; Hubungi Penjual</button></div>`;

    $('#directQty').oninput=()=>{
      const qty = +$('#directQty').value || 0;
      const sub = +p.harga * qty;
      const fee = hitungBiaya(sub);
      $('#directSubtotal').textContent = rp(sub);
      $('#directFee').textContent = rp(fee);
      $('#directGrandTotal').textContent = rp(sub + fee);
      $('#qrisFeeText').textContent = rp(fee);
    };

    $('#directSubmit').onclick=async()=>{
      try{
        const result = await api('order-create',{method:'POST',body:{
          product_id: +id,
          jumlah: +$('#directQty').value,
          metode_dp: 'QRIS Admin (Fee) + Langsung Penjual',
          jadwal_kirim: $('#directDate').value,
          ekspedisi: $('#directDelivery')?.value || 'Ambil di Tempat Penjual'
        }});
        toast('Pesanan berhasil dibuat! Silakan hubungi penjual dan simpan bukti transfer biaya penanganan admin.');
        await openOrderChat(id,()=>{ location.hash='#/dashboard/pembeli'; });
      }catch(e){ toast(e.message); }
    };
  };
  const bt=$('#btnTawar'); if(bt) bt.onclick=()=>{
    $('#offerBox').innerHTML = `<div class="panel"><h4>Buat Penawaran Harga</h4>
      <label>Harga tawar per ${esc(p.satuan)} (Rp)<input id="oHarga" class="input" type="number" value="${Math.round(p.harga*0.95)}"></label>
      <label>Jumlah (${esc(p.satuan)})<input id="oJml" class="input" type="number" value="${p.kuota_minimum||1}" min="${p.kuota_minimum||1}" max="${Math.min(+(p.kuota_maksimum||p.stok),+p.stok)}"></label>
      <label>Catatan<textarea id="oNote" class="input" rows="2" placeholder="Contoh: kirim Jumat, kualitas grade A"></textarea></label>
      <button class="btn btn-primary" id="oSend">Kirim Penawaran</button></div>`;
    $('#oSend').onclick=async()=>{ try{ await api('offer-create',{method:'POST',body:{product_id:+id,harga_tawar:+$('#oHarga').value,jumlah:+$('#oJml').value,catatan:$('#oNote').value}}); toast('Penawaran terkirim — pantau respons penjual di Dashboard Pembeli.'); $('#offerBox').innerHTML=''; }catch(e){toast(e.message);} };
  };
}

renderers.login = () => {
  $('#app').innerHTML = `<div class="auth card-form"><h2>Masuk ke AGR.BIZ.ID</h2>
    <label>Email / Username<input id="le" class="input" type="text" autocomplete="username" placeholder="nama@email.com"></label>
    <label>Password<input id="lp" class="input" type="password" autocomplete="current-password" placeholder="••••••••"></label>
    <button class="btn btn-primary wide" id="lgo">Masuk</button>
    <p class="muted center">Belum punya akun? <a href="#/daftar">Daftar di sini</a></p></div>`;
  // Perbaikan kompatibilitas: pastikan input password dapat diketik/diisi autofill
  // (beberapa browser tidak mengisi field yang dibuat tanpa form & label `for`).
  const lp = $('#lp'); lp.setAttribute('name', 'password'); lp.label = null;
  $('#lgo').onclick=doLogin;
  $('#le').onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); lp.focus(); } };
  lp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); doLogin(); } };
};
async function doLogin(){
  const iden=$('#le').value.trim(), pass=$('#lp').value;
  if(!iden){ toast('Email/username wajib diisi'); $('#le').focus(); return; }
  if(pass.length<6){ toast('Password minimal 6 karakter — periksa Caps Lock / spasi'); $('#lp').focus(); return; }
  try{ const r = await api('login',{method:'POST',body:{email:iden,password:pass}});
    S.token=r.token; S.user=r.user; updateNav(); toast('Selamat datang, '+r.user.nama+'!'); location.hash='#/dashboard/'+r.user.role;
  }catch(e){ toast(e.message); }
}

renderers.register = () => {
  $('#app').innerHTML = `<div class="auth card-form"><h2>Pendaftaran AGR.BIZ.ID</h2><p class="muted small">Daftar sebagai pembeli dengan tiga data dasar. Lengkapi profil pengguna dan usaha di Pengaturan Pengguna jika ingin mengaktifkan mode Penjual.</p>
    <label>Email<input id="re" class="input" type="email" autocomplete="email"></label>
    <label>Nama Pengguna<input id="run" class="input" type="text" minlength="3" maxlength="32" pattern="[a-zA-Z0-9_.-]{3,32}" autocomplete="username" placeholder="contoh: tani_makmur"></label>
    <div class="rel"><label>Kata Sandi (min. 8 karakter)<input id="rpw" class="input" type="password" name="password" autocomplete="new-password"></label>
      <button type="button" class="btn btn-outline btn-sm pwd-eye" data-for="rpw" title="Tampilkan/sembunyikan">👁</button></div>
    <div class="pw-meter"><i id="pwBar"></i></div><small id="pwHint" class="muted">Gunakan generator: <button type="button" class="btn btn-outline btn-sm" id="pwGen">🔐 Buat Password Kuat</button></small>
    <button class="btn btn-primary wide" id="rgo">Daftar</button>
    <p class="muted center">Sudah punya akun? <a href="#/login">Masuk</a></p></div>`;
  // ---- helper password: toggle lihat, strength meter, generator kuat ----
  document.querySelectorAll('.pwd-eye').forEach(b=>b.onclick=()=>{ const i=$('#'+b.dataset.for); i.type = i.type==='password'?'text':'password'; });
  const pwScore=v=>{ let s=0; if(v.length>=8)s++; if(/[a-z]/.test(v)&&/[A-Z]/.test(v))s++; if(/\d/.test(v))s++; if(/[^A-Za-z0-9]/.test(v))s++; if(v.length>=12)s++; return Math.min(s,5); };
  const pwWarn=v=>{ const w=[]; if(v.length<8)w.push('min. 8 karakter'); if(!/[A-Z]/.test(v))w.push('huruf besar'); if(!/[a-z]/.test(v))w.push('huruf kecil'); if(!/\d/.test(v))w.push('angka'); if(!/[^A-Za-z0-9]/.test(v))w.push('simbol'); return w; };
  $('#rpw').oninput=()=>{ const v=$('#rpw').value, s=pwScore(v), bar=$('#pwBar');
    bar.style.width=(s*20)+'%'; bar.className='lvl'+s;
    $('#pwHint').textContent = v?('Kekuatan: '+['Sangat Lemah','Lemah','Cukup','Baik','Kuat','Sangat Kuat'][s]+(s<4?' — kurang: '+pwWarn(v).join(', '):' ✓')):'Gunakan generator:'; };
  $('#pwGen').onclick=async()=>{ const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=?';
    let out=''; const rnd=arr=>crypto.getRandomValues(arr); const buf=new Uint32Array(16); rnd(buf);
    for(let i=0;i<16;i++) out+=a[buf[i]%a.length];
    out=out.slice(0,3)+'!'+out.slice(3)+'9'; // jamin simbol & angka
    $('#rpw').value=out; $('#rpw').dispatchEvent(new Event('input'));
    try{ await navigator.clipboard.writeText(out); toast('Password kuat dibuat & disalin — simpan baik-baik!'); }catch(e){ toast('Password kuat dibuat — salin manual dari kolom.'); } };

  $('#rgo').onclick=async()=>{
    const pw=$('#rpw').value;
    if(pw.length<8||pwScore(pw)<3){ toast('Password terlalu lemah — minimal 8 karakter dengan huruf besar, angka & simbol (pakai generator 🔐)'); $('#rpw').focus(); return; }
    const email=$('#re').value.trim(), username=$('#run').value.trim().toLowerCase();
    if(!/^[a-z0-9_.-]{3,32}$/.test(username)){toast('Nama pengguna harus 3–32 karakter dan hanya memakai huruf, angka, titik, _ atau -');$('#run').focus();return;}
    try{ const r=await api('register',{method:'POST',body:{email,password:pw,username}});
      toast('Akun berhasil dibuat. Silakan masuk.'); location.hash='#/login';
    }catch(e){ toast(e.message); } };
};

/* ---- Pengaturan profil, mode akun dan kata sandi ---- */
renderers.akun = async () => {
  if(!S.user){ location.hash='#/login'; return; }
  const u=S.user, roles=Array.isArray(u.roles)?u.roles:[u.role];
  const bank=await api('seller-payment-settings').catch(()=>({metode_dp:['Transfer Bank'],rekening:'',qris:'',tujuan_tunai:''}));
  const sellerTypes=['Perorangan','Kelompok/Paguyuban','Koperasi','Perusahaan'];
  const missing=[];
  if(!u.nama||u.nama===u.username)missing.push('nama lengkap/nama usaha');
  if(!u.no_hp)missing.push('nomor telepon'); if(!u.alamat)missing.push('alamat lengkap');
  if(!u.kota)missing.push('kota/kabupaten'); if(!u.provinsi)missing.push('provinsi');
  if(u.lat==null||u.lng==null)missing.push('koordinat lokasi (GPS)');
  if(!sellerTypes.includes(u.tipe_penjual))missing.push('tipe penjual');
  if(u.tipe_penjual&&u.tipe_penjual!=='Perorangan'){if(!u.npwp)missing.push('NPWP');if(!u.nib)missing.push('NIB');}
  $('#app').innerHTML = `<section class="auth card-form account-settings-card"><h2>Pengaturan Pengguna</h2>
    <p class="muted small account-summary">${esc(u.nama||u.username)} · ${esc(u.email)} · @${esc(u.username||'')}</p>
    <div class="user-action-tabs settings-menu" id="settingsMenu" role="tablist" aria-label="Menu pengaturan">
      <button class="on" data-panel="profile" role="tab" aria-selected="true">Ubah Data Profil</button><button data-panel="bank" role="tab" aria-selected="false">Data Bank</button><button data-panel="password" role="tab" aria-selected="false">Ganti Password</button><button data-panel="seller" role="tab" aria-selected="false">Mode Penjual</button>
    </div>
    <section class="settings-panel" id="settings-profile"><h3>Data Profil &amp; Usaha</h3><p class="muted small">Lengkapi profil sebelum mengaktifkan mode Penjual.</p>
      <div class="profile-photo-box" style="display:flex;align-items:center;gap:16px;margin:14px 0 18px;padding:12px 14px;background:var(--card);border:1px solid var(--line);border-radius:14px;">
        <div id="uAvatarWrap" style="width:68px;height:68px;border-radius:50%;overflow:hidden;background:#e2ece6;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.6rem;color:var(--green);flex-shrink:0;border:2px solid var(--line);">
          ${u.avatar ? `<img src="${esc(u.avatar)}" style="width:100%;height:100%;object-fit:cover;" id="uAvatarImg">` : `<span id="uAvatarInitial">${esc((u.nama||u.username||'U')[0].toUpperCase())}</span>`}
        </div>
        <div style="flex:1;">
          <b style="font-size:0.95rem;display:block;">Foto Profil Pengguna</b>
          <span class="muted small">Gunakan foto asli atau logo usaha (Maks 5 MB)</span>
          <div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn btn-outline btn-sm" style="cursor:pointer;margin:0;">
              📷 Unggah Foto Profil
              <input type="file" id="uAvatarInput" accept="image/*" style="display:none">
            </label>
            <input type="hidden" id="pAvatar" value="${esc(u.avatar||'')}">
          </div>
        </div>
      </div>
      <label>Nama Lengkap / Nama Usaha<input id="pNama" class="input" value="${esc(u.nama||'')}" autocomplete="name"></label>
      <label>Nomor Telepon / WhatsApp<input id="pPhone" class="input" value="${esc(u.no_hp||'')}" autocomplete="tel"></label>
      <label>Alamat Lengkap<textarea id="pAlamat" class="input" rows="2" autocomplete="street-address">${esc(u.alamat||'')}</textarea></label>
      <div class="grid2"><label>Kota/Kabupaten<input id="pKota" class="input" value="${esc(u.kota||'')}"></label><label>Provinsi<input id="pProvinsi" class="input" value="${esc(u.provinsi||'')}"></label></div>
      <label>Tipe Penjual<select id="pTipe" class="input"><option value="">Pilih tipe penjual</option>${sellerTypes.map(t=>`<option ${u.tipe_penjual===t?'selected':''}>${t}</option>`).join('')}</select></label>
      <div id="pOrgFields"><label>NPWP Usaha / Organisasi<input id="pNpwp" class="input" value="${esc(u.npwp||'')}"></label><label>NIB Usaha / Organisasi<input id="pNib" class="input" value="${esc(u.nib||'')}"></label><small class="muted">Wajib untuk Kelompok/Paguyuban, Koperasi, atau Perusahaan.</small></div>
      <div class="grid2"><label>Latitude<input id="pLat" class="input" type="number" step="0.000001" value="${u.lat??''}"></label><label>Longitude<input id="pLng" class="input" type="number" step="0.000001" value="${u.lng??''}"></label></div>
      <button class="btn btn-outline" id="pGps">📍 Isi lokasi dari GPS</button><button class="btn btn-primary wide" id="pSave">Simpan Profil</button>
    </section>
    <section class="settings-panel" id="settings-bank" hidden><h3>Data Pembayaran / Bank</h3><p class="muted small">Atur informasi pembayaran &amp; QRIS yang ditampilkan kepada pembeli.</p>
      <label>Metode Pembayaran</label><div class="settings-methods">${['Transfer Bank','QRIS','Tunai'].map(m=>`<label class="settings-method"><input type="checkbox" name="payMethod" value="${m}" ${(bank.metode_dp||[]).includes(m)?'checked':''}> ${m}</label>`).join('')}</div>
      <label>Nama bank, nomor rekening, dan nama pemilik<input id="bankAccount" class="input" maxlength="160" value="${esc(bank.rekening||'')}" placeholder="Bank ABC · 1234567890 · Nama Pemilik"></label>
      
      <!-- Upload QRIS Penjual -->
      <div class="qris-upload-box" style="margin:14px 0;padding:14px;background:var(--card);border:1px dashed var(--line);border-radius:14px;">
        <b style="display:block;font-size:0.95rem;margin-bottom:4px;">Kode QRIS Pembayaran Toko / Penjual</b>
        <p class="muted small" style="margin:0 0 10px;">Unggah gambar QRIS statis toko Anda agar pembeli dapat langsung scan &amp; transfer saat bertransaksi.</p>
        <div id="qrisPreviewWrap" style="margin-bottom:10px;${bank.qris?'':'display:none;'}">
          <img id="qrisImgPreview" src="${esc(bank.qris||'')}" alt="QRIS Toko" style="max-width:180px;max-height:180px;border-radius:10px;border:1.5px solid var(--line);display:block;">
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <label class="btn btn-outline btn-sm" style="cursor:pointer;margin:0;">
            📤 Unggah Gambar QRIS
            <input type="file" id="bankQrisFile" accept="image/*" style="display:none">
          </label>
          <span id="qrisUploadStatus" class="muted small"></span>
        </div>
        <input type="hidden" id="bankQris" value="${esc(bank.qris||'')}">
      </div>

      <label>Petunjuk tunai / ambil di tempat (opsional)<textarea id="bankCash" class="input" rows="2" maxlength="300" placeholder="Misal: Siap ambil di kebun/kandang, koordinasi jam buka 08.00-17.00">${esc(bank.tujuan_tunai||'')}</textarea></label>
      <button class="btn btn-primary wide" id="bankSave">Simpan Data Pembayaran</button>
    </section>
    <section class="settings-panel" id="settings-password" hidden><h3>Keamanan Akun</h3><label>Password Lama<input id="kOld" class="input" type="password" autocomplete="current-password"></label>
      <label>Password Baru (min. 8 karakter)<input id="kNew" class="input" type="password" autocomplete="new-password"></label><div class="pw-meter"><i id="kBar"></i></div>
      <label>Konfirmasi Password Baru<input id="kNew2" class="input" type="password" autocomplete="new-password"></label><button class="btn btn-primary wide" id="kSave">Simpan Password</button>
    </section>
    <section class="settings-panel" id="settings-seller" hidden><h3>Mode Penjual</h3>${u.role==='penjual'?'<p class="panel">Mode Penjual sedang aktif.</p><button class="btn btn-outline wide" id="pBuyerMode">Beralih ke Mode Pembeli</button>':u.role==='admin'?'<p class="panel">Mode penjual tidak tersedia untuk admin.</p>':`<p class="muted small">${missing.length?'Lengkapi: '+esc(missing.join(', '))+'.':'Profil tampak lengkap. Simpan profil sebelum mengaktifkan mode.'}</p><button class="btn btn-primary wide" id="pSellerMode" ${missing.length?'disabled':''}>Aktifkan Mode Penjual</button>`}</section>
    </section>`;
  $('#settingsMenu').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    $('#settingsMenu').querySelectorAll('button').forEach(x=>{const active=x===b;x.classList.toggle('on',active);x.setAttribute('aria-selected',String(active));});
    document.querySelectorAll('.settings-panel').forEach(p=>p.hidden=p.id!=='settings-'+b.dataset.panel);
    history.replaceState(null,'','#/akun?tab='+b.dataset.panel);
  });
  const initialTab=new URLSearchParams(location.hash.split('?')[1]||'').get('tab');
  const initialBtn=$(`#settingsMenu [data-panel="${initialTab}"]`); if(initialBtn)initialBtn.click();
  const profileData=()=>({nama:$('#pNama').value,no_hp:$('#pPhone').value,alamat:$('#pAlamat').value,kota:$('#pKota').value,provinsi:$('#pProvinsi').value,tipe_penjual:$('#pTipe').value,npwp:$('#pNpwp').value,nib:$('#pNib').value,lat:$('#pLat').value||null,lng:$('#pLng').value||null,avatar:$('#pAvatar')?.value||null});
  const toggleOrg=()=>$('#pOrgFields').style.display=$('#pTipe').value&&$('#pTipe').value!=='Perorangan'?'':'none';
  $('#pTipe').onchange=toggleOrg;toggleOrg();
  $('#pGps').onclick=()=>{if(!navigator.geolocation){toast('Browser tidak mendukung geolokasi');return;}navigator.geolocation.getCurrentPosition(pos=>{$('#pLat').value=pos.coords.latitude.toFixed(6);$('#pLng').value=pos.coords.longitude.toFixed(6);},()=>toast('Izin lokasi tidak tersedia'));};
  
  // Handler upload Foto Profil
  const inAvatar = $('#uAvatarInput');
  if(inAvatar){
    inAvatar.onchange = async()=>{
      const file = inAvatar.files[0];
      if(!file) return;
      if(file.size > 5*1024*1024){ toast('Ukuran foto profil maksimal 5 MB'); return; }
      toast('⏳ Mengunggah foto profil...');
      try{
        const url = await uploadCloud(file, 'public', 'product');
        $('#pAvatar').value = url;
        $('#uAvatarWrap').innerHTML = `<img src="${esc(url)}" style="width:100%;height:100%;object-fit:cover;" id="uAvatarImg">`;
        toast('✅ Foto profil terunggah. Klik "Simpan Profil" untuk menyimpan.');
      }catch(e){ toast('Gagal unggah foto profil: '+e.message); }
    };
  }

  // Handler upload QRIS
  const inQris = $('#bankQrisFile');
  if(inQris){
    inQris.onchange = async()=>{
      const file = inQris.files[0];
      if(!file) return;
      if(file.size > 5*1024*1024){ toast('Ukuran berkas QRIS maksimal 5 MB'); return; }
      $('#qrisUploadStatus').textContent = '⏳ Mengunggah QRIS...';
      try{
        const url = await uploadCloud(file, 'public', 'product');
        $('#bankQris').value = url;
        $('#qrisImgPreview').src = url;
        $('#qrisPreviewWrap').style.display = 'block';
        $('#qrisUploadStatus').textContent = '✅ QRIS siap disimpan!';
        toast('✅ Gambar QRIS berhasil diunggah');
      }catch(e){
        $('#qrisUploadStatus').textContent = '❌ Gagal unggah';
        toast('Gagal unggah QRIS: '+e.message);
      }
    };
  }
  $('#pSave').onclick=async()=>{try{const r=await api('update-profile',{method:'POST',body:profileData()});S.user=r.user;updateNav();toast('Profil berhasil disimpan');renderers.akun();}catch(e){toast(e.message);}};
  $('#bankSave').onclick=async()=>{try{const metode_dp=[...document.querySelectorAll('[name="payMethod"]:checked')].map(x=>x.value);await api('seller-payment-settings',{method:'POST',body:{metode_dp,rekening:$('#bankAccount').value,qris:$('#bankQris').value,tujuan_tunai:$('#bankCash').value}});toast('Data pembayaran berhasil disimpan');}catch(e){toast(e.message);}};
  const activate=async(target)=>{try{const saved=await api('update-profile',{method:'POST',body:profileData()});S.user=saved.user;const r=await api('switch-role',{method:'POST',body:{role:target}});S.user=r.user;updateNav();toast(target==='penjual'?'Mode Penjual aktif':'Mode Pembeli aktif');location.hash='#/dashboard/'+target;}catch(e){toast(e.message);}};
  const pSeller=$('#pSellerMode');if(pSeller)pSeller.onclick=()=>activate('penjual');
  const pBuyer=$('#pBuyerMode');if(pBuyer)pBuyer.onclick=()=>activate('pembeli');
  const score=v=>{ let s=0; if(v.length>=8)s++; if(/[a-z]/.test(v)&&/[A-Z]/.test(v))s++; if(/\d/.test(v))s++; if(/[^A-Za-z0-9]/.test(v))s++; if(v.length>=12)s++; return Math.min(s,5); };
  $('#kNew').oninput=()=>{ const v=$('#kNew').value,s=score(v); $('#kBar').style.width=(s*20)+'%'; $('#kBar').className='lvl'+s; };
  $('#kSave').onclick=async()=>{
    if($('#kNew').value!==$('#kNew2').value){ toast('Konfirmasi password tidak sama'); return; }
    if(score($('#kNew').value)<3){ toast('Password baru terlalu lemah — tambahkan huruf besar/angka/simbol'); return; }
    try{ await api('change-password',{method:'POST',body:{old_password:$('#kOld').value,new_password:$('#kNew').value}});
      toast('Password berhasil diganti'); $('#kOld').value=$('#kNew').value=$('#kNew2').value=''; }catch(e){toast(e.message);} };
};

renderers.chat = () => {
  const backendBase = (typeof FLASK_BACKEND_URL !== 'undefined' && FLASK_BACKEND_URL)
    ? FLASK_BACKEND_URL.replace(/\/+$/, '')
    : 'https://5000-agrb4rbj3kxcumv2nhvfq3bqhm.instabox.tech';

  $('#app').innerHTML = `<div class="chatbox card">
    <h2>🤖 AI Assistant AGR.BIZ.ID</h2>
    <div id="msgs" class="msgs" role="log" aria-live="polite"></div>
    <form class="chat-in" id="chatForm" onsubmit="return false;">
      <input type="text" id="cin" name="cin" class="input chat-input-field" placeholder="Tanya format katalog, cara jual cabai merah, cari ikan nila…" autocomplete="off" autocorrect="on" autocapitalize="sentences" spellcheck="true">
      <label class="btn btn-outline chat-attach-btn" title="Upload file katalog produk (.csv / .json)" style="cursor:pointer;display:inline-flex;align-items:center;padding:0 14px;">
        📎 <input type="file" id="cfile" accept=".csv,.txt,.tsv,.json" style="display:none">
      </label>
      <button type="submit" class="btn btn-primary" id="csnd">Kirim</button>
    </form>
    <div class="chat-suggestions mt-2">
      <span class="muted small">Bantuan Cepat:</span>
      <div class="chat-chips">
        <a class="btn btn-sm btn-outline chat-quick-btn" href="template_katalog_agrid.csv" download="template_katalog_agrid.csv">📥 Unduh Template CSV</a>
        <button type="button" class="btn btn-sm btn-outline chat-quick-btn" data-text="bagaimana format file pengisian katalog produk?">📋 Format Katalog</button>
        <button type="button" class="btn btn-sm btn-outline chat-quick-btn" data-text="cara jual cabai merah">🌱 Cara jual produk</button>
        <button type="button" class="btn btn-sm btn-outline chat-quick-btn" data-text="cari ikan nila">🐟 Cari produk</button>
        <button type="button" class="btn btn-sm btn-outline chat-quick-btn" data-text="apa itu DP booking?">💳 Sistem DP booking</button>
      </div>
    </div>
    <p class="muted small" id="chatBackendStatus">🤖 AI Assistant aktif · Terhubung ke Backend Flask Instabox VPS.</p>
  </div>`;

  msg('Halo! Saya asisten AGR.BIZ.ID. Saya bisa membantu mengisi informasi produk atau mencari produk yang Anda butuhkan. Penjual dapat bertanya format katalog atau langsung mengunggah file CSV/katalog melalui tombol 📎 untuk diposting!');

  const send = () => {
    const inp = $('#cin');
    if (!inp) return;
    const v = inp.value.trim();
    if (!v) return;
    msg(v, 'me');
    inp.value = '';
    inp.focus();
    botJawab(v);
  };

  const form = $('#chatForm');
  if (form) {
    form.onsubmit = (e) => { e.preventDefault(); send(); };
  }
  const btn = $('#csnd');
  if (btn) btn.onclick = (e) => { e.preventDefault(); send(); };

  const inp = $('#cin');
  if (inp) {
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        send();
      }
    };
    setTimeout(() => { if ($('#cin')) $('#cin').focus(); }, 150);
  }

  // Upload file katalog oleh penjual
  const fileInput = $('#cfile');
  if (fileInput) {
    fileInput.onchange = async () => {
      const file = fileInput.files[0];
      if (!file) return;
      fileInput.value = '';

      const isSeller = S.user && (S.user.role === 'penjual' || (Array.isArray(S.user.roles) && S.user.roles.includes('penjual')) || S.user.role === 'admin');
      if (!isSeller) {
        msg('📁 Berkas dipilih: ' + file.name + ' (' + (file.size / 1024).toFixed(1) + ' KB)', 'me');
        msg('⚠️ Fitur upload katalog produk hanya dapat digunakan oleh akun berstatus **Penjual**. Silakan masuk atau aktifkan Mode Penjual melalui menu Akun Pengguna.');
        return;
      }

      msg('📁 Mengunggah berkas katalog: **' + file.name + '** (' + (file.size / 1024).toFixed(1) + ' KB)...', 'me');
      msg('🛡️ **AI Security Scanner Aktif:** Sedang memeriksa & memindai isi berkas (memastikan bersih dari skrip berbahaya, malware, XSS & kode jahat)...');

      const fd = new FormData();
      fd.append('file', file);
      if (S.token) fd.append('token', S.token);

      try {
        let res = null;
        try {
          const r1 = await fetch((window.AGR_API_BASE || '') + '/api.php?action=ai-upload-catalog', {
            method: 'POST',
            headers: S.token ? { 'X-Agr-Token': S.token } : {},
            body: fd
          });
          const j1 = await r1.json();
          if (r1.ok && j1.ok) res = j1;
          else if (!r1.ok && j1.error && (j1.error.includes('keamanan') || j1.error.includes('ditolak'))) {
            throw new Error(j1.error);
          }
        } catch (e1) {
          if (e1.message && (e1.message.includes('keamanan') || e1.message.includes('ditolak'))) throw e1;
        }

        if (!res) {
          const r2 = await fetch(backendBase + '/api/v1/ai/upload-catalog', {
            method: 'POST',
            headers: S.token ? { 'X-Agr-Token': S.token } : {},
            body: fd
          });
          const j2 = await r2.json();
          if (!r2.ok || !j2.ok) throw new Error(j2.error || ('Gagal memproses berkas (HTTP ' + r2.status + ')'));
          res = j2;
        }

        let replyMsg = '✅ **Pemeriksaan Keamanan Lolos!**\nBerkas terverifikasi aman & bersih tanpa skrip berbahaya.\n\n';
        replyMsg += '🎉 **' + (res.total || 0) + ' produk** berhasil dimasukkan ke dalam katalog penjualan Anda!';
        if (res.products && res.products.length) {
          replyMsg += '\n\n**Daftar Produk yang Berhasil Diposting:**\n';
          replyMsg += res.products.slice(0, 10).map((p, i) => `${i + 1}. **${p.nama}** (${p.kategori}) — Rp${Number(p.harga).toLocaleString('id-ID')}/${p.satuan} (stok: ${p.stok})`).join('\n');
          if (res.products.length > 10) replyMsg += `\n...dan ${res.products.length - 10} produk lainnya.`;
        }
        if (res.warnings && res.warnings.length) {
          replyMsg += '\n\n⚠️ *Catatan perbaikan baris:*\n' + res.warnings.slice(0, 3).join('\n');
        }
        replyMsg += '\n\n💡 Seluruh produk Anda kini aktif dan dapat dicari oleh pembeli di **Marketplace**!';
        msg(replyMsg);
      } catch (err) {
        msg('🚨 **Pemeriksaan Keamanan Gagal / Berkas Ditolak:**\n' + err.message + '\n\nHarap pastikan berkas hanya memuat data teks murni dan gunakan template resmi kami.');
      }
    };
  }

  // Tombol saran cepat
  document.querySelectorAll('.chat-quick-btn').forEach(b => {
    b.onclick = () => {
      const inputEl = $('#cin');
      if (inputEl) {
        inputEl.value = b.dataset.text || b.textContent;
        send();
      }
    };
  });
};

renderers.productChats = async () => {
  if(!S.token){location.hash='#/login';return;}
  let chats=[]; try{chats=await api('chats');}catch(e){$('#app').innerHTML=`<div class="panel"><h2>Pesan Produk</h2><p>${esc(e.message)}</p></div>`;return;}
  $('#app').innerHTML=`<section class="pc-wrap"><div class="pc-title"><div><h2>Pesan Produk</h2><p class="muted">Percakapan dengan pembeli atau pemilik listing.</p></div><a class="btn btn-outline" href="#/marketplace">Cari Produk</a></div>
    <div class="pc-notice"><b>Pengingat privasi</b><br>Para pengguna harap waspada dan hati-hati dalam menukar informasi yang bersifat Privasi agar tidak saling bertukar nomor kontak,alamat dan email atau informasi pibadi dan sensitif lainnya dan segala resiko yang disebebkan kelalaian para pengguna  diluar dari portal Agrid bukan menjadi tanggung jawab Portal Agrid. Terima Kasih</div>
    <div class="pc-list">${chats.map(c=>`<a class="pc-thread" href="#/pesan/${c.id}"><span class="pc-avatar">${esc((c.other_name||'?').slice(0,1).toUpperCase())}</span><span class="pc-thread-main"><b>${esc(c.product_name)}</b><small>${esc(c.other_name)} · ${esc(c.last_message||'Percakapan dimulai')}</small></span><small class="muted">${esc((c.updated_at||'').slice(0,16).replace('T',' '))}</small></a>`).join('')||'<div class="pc-empty">Belum ada percakapan. Buka listing produk dan pilih “Tanya Penjual”.</div>'}</div></section>`;
};

renderers.productChat = async (id) => {
  if(window._productChatTimer){clearInterval(window._productChatTimer);window._productChatTimer=null;}
  if(!S.token){location.hash='#/login';return;}
  let data;
  try{data=await api('chat-messages',{qs:'id='+id});}
  catch(e){$('#app').innerHTML=`<section class="pc-wrap"><a href="#/pesan">← Semua pesan</a><div class="panel"><p>${esc(e.message)}</p></div></section>`;return;}
  const c=data.conversation, other=+S.user.id===+c.buyer_id?(c.seller_name||'Penjual'):(c.buyer_name||'Pembeli');
  $('#app').innerHTML=`<section class="pc-wrap"><a href="#/pesan">← Semua pesan</a><div class="pc-title pc-title-chat"><div><h2>${esc(c.product_name)}</h2><p class="muted">${esc(other)} · ${rp(c.product_harga)}/${esc(c.product_satuan)}</p></div><a href="#/produk/${c.product_id}" class="btn btn-outline">Lihat Produk</a></div>
    <div class="pc-messages" id="pcMessages"></div><form class="pc-compose" id="pcCompose"><textarea id="pcBody" class="input" rows="2" maxlength="2000" placeholder="Tanyakan detail produk…" required></textarea><button class="btn btn-primary" type="submit">Kirim</button><small class="muted">Maksimal 2.000 karakter. Hindari membagikan informasi pribadi atau kontak.</small></form></section>`;
  const draw=async()=>{try{const fresh=await api('chat-messages',{qs:'id='+id});data=fresh;$('#pcMessages').innerHTML=(fresh.messages||[]).map(m=>m.is_system?`<div class="pc-system"><b>${esc(m.sender_name||'AGR.BIZ.ID')}</b><br>${esc(m.body)}</div>`:`<div class="pc-bubble ${+m.sender_id===+S.user.id?'mine':''}"><b>${+m.sender_id===+S.user.id?'Anda':esc(m.sender_name)}</b><div>${esc(m.body).replace(/\n/g,'<br>')}</div><small>${esc((m.created_at||'').slice(0,16).replace('T',' '))}</small></div>`).join('');$('#pcMessages').scrollTop=$('#pcMessages').scrollHeight;}catch(e){toast(e.message);}};
  $('#pcCompose').onsubmit=async e=>{e.preventDefault();const body=$('#pcBody').value.trim();if(!body)return;const submit=$('#pcCompose button');submit.disabled=true;try{await api('chat-send',{method:'POST',body:{conversation_id:+id,body}});$('#pcBody').value='';await draw();}catch(err){toast(err.message);}finally{submit.disabled=false;}};
  await draw(); window._productChatTimer=setInterval(()=>{if(location.hash.startsWith('#/pesan/'))draw();},7000);
};

function msg(t,who){ const d=el('div','m'+(who==='me'?' me':''),esc(t).replace(/\n/g,'<br>')); $('#msgs').appendChild(d); $('#msgs').scrollTop=1e9; }
async function botJawab(t){
  const backendBase = (typeof FLASK_BACKEND_URL !== 'undefined' && FLASK_BACKEND_URL)
    ? FLASK_BACKEND_URL.replace(/\/+$/, '')
    : 'https://5000-agrb4rbj3kxcumv2nhvfq3bqhm.instabox.tech';

  // 1. Coba lewat gateway api.php (action=chat)
  try {
    const res = await api('chat', { method: 'POST', body: { message: t } });
    if (res && res.reply) { msg(res.reply); return; }
  } catch (_) {}

  // 2. Coba direct fetch ke Flask backend VPS instabox
  try {
    const r = await fetch(backendBase + '/api/v1/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: t })
    });
    const j = await r.json();
    if (j && j.reply) { msg(j.reply); return; }
  } catch (_) {}

  // 3. Fallback aturan lokal
  const s=t.toLowerCase(); let r='';
  const cari = MASTER.filter(x=>s.includes(x.n.toLowerCase())).slice(0,6);
  if(/cari|butuh|beli/.test(s)&&cari.length){ r='Produk cocok di master katalog:\n'+cari.map(x=>`• ${x.n} (${x.k} › ${x.s}) — jenis: ${x.j}`).join('\n')+'\nBuka Marketplace untuk stok & harga.'; }
  else if(/jual|posting|upload|produk/i.test(s)){ r='Cara menjual: 1) Daftar sebagai Penjual (Perorangan/Koperasi/Paguyuban), 2) Dashboard Penjual → “＋ Produk Baru”, 3) Pilih kategori & sub kategori, ketik nama produk (auto-lengkapi dari master DB), 4) Upload foto (langsung ke storage MinIO VPS), 5) Aktifkan GPS lahan. Pembeli lalu dapat mengirim penawaran harga.'; }
  else if(/dp|booking|ikat/.test(s)){ r='Booking memakai DP (persen diatur admin, bawaan 20%) sebagai pengikat. Metode: Tunai/Transfer Bank/QRIS. Setelah DP, pembeli mengunggah bukti pelunasan → approval penjual → status Lunas → barang dikirim.'; }
  else if(/ekspedisi|kirim/.test(s)){ r='Jadwal dipilih saat booking; kurir (Agribus Cargo/JNE Logistics/SiCepat Cold Chain) dicatat via tracking code. Setiap tahap (panen→sortasi→pengemasan→pengiriman→penerimaan) diunggah sebagai eviden foto + koordinat GPS.'; }
  else if(/halal/.test(s)){ r='Sub kategori Babi (Peternakan) diberi label ⚠️ NON HALAL dan dapat disaring pada marketplace.'; }
  else if(/bayar|payment|qris/.test(s)){ r='Pembayaran via payment gateway (QRIS/VA/e-wallet) terhubung ke backend Flask VPS instabox.'; }
  else r='Saya bantu! Coba: “cara jual cabai merah”, “cari produk ikan air laut”, “apa itu DP booking?”, “bagaimana ekspedisinya?”.';
  setTimeout(()=>msg(r),350);
}

function butuhRole(...roles){ if(!S.user||!roles.includes(S.user.role)){ toast('Perlu login sebagai '+roles.join('/')); location.hash='#/login'; return false; } return true; }
renderers.dash = () => { if(S.user) location.hash='#/dashboard/'+S.user.role; else location.hash='#/login'; };

renderers.dashPenjual = async () => {
  if(!butuhRole('penjual','admin')) return;
  const [prods,offers,tx,pel] = await Promise.all([
    api('products',{qs:'seller='+S.user.id}).catch(()=>[]),
    api('offers-mine').catch(()=>[]),
    api('transactions',{qs:'side=penjualan'}).catch(()=>[]),
    api('pelunasan-list').catch(()=>[])
  ]);
  const omzet = tx.filter(t=>['lunas','completed'].includes(t.status)).reduce((a,t)=>a+ +t.harga_total,0);
  $('#app').innerHTML = `<h2>Dashboard Penjual</h2>
   <div class="stats"><div class="stat"><b>${prods.length}</b>Produk aktif</div><div class="stat"><b>${offers.filter(o=>o.status==='menunggu').length}</b>Penawaran masuk</div><div class="stat"><b>${pel.length}</b>Antrean approval</div><div class="stat"><b>${rp(omzet)}</b>Omzet lunas</div></div>
   <div class="tabs user-action-tabs" id="tabsP" role="tablist" aria-label="Menu dashboard penjual"><button class="on" data-t="prod">Produk Saya</button><button data-t="psn">📦 Pesanan</button><button data-t="ofr">Penawaran</button><button data-t="pln">Approval Pelunasan</button><button data-t="rpt">Laporan Penjualan</button></div>
   <div id="tabP"></div>`;
  const show=t=>{ $('#tabsP').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    const box=$('#tabP');
    if(t==='prod') box.innerHTML=`<a class="btn btn-primary mb" href="#/produk-baru">＋ Produk Baru</a><div class="grid">${prods.map(cardProdukSeller).join('')||'<p class="muted">Belum ada produk.</p>'}</div>`;
    if(t==='psn'){
      const aktifPsn = tx.filter(x=>x.status!=='cancelled');
      const pending  = aktifPsn.filter(x=>!['completed','lunas'].includes(x.status)).length;
      box.innerHTML = aktifPsn.length
        ? `<div class="panel" style="margin-bottom:12px;display:flex;align-items:center;gap:10px;background:#f0fdf4;border:1px solid #bbf7d0;">
            <span style="font-size:1.5rem;">📦</span>
            <div><b>${aktifPsn.length} pesanan masuk</b> &bull; <span style="color:#d97706;">${pending} perlu ditindaklanjuti</span></div>
           </div>
           ${tbl(['ID Pesanan','Pembeli','Produk','Total Harga','Status','Tanggal','Aksi'],
             aktifPsn.map(x=>[
               `<b>TX-${x.id}</b>`,
               esc(x.buyer_name||x.buyer_email||('Pembeli #'+x.buyer_id)),
               esc(x.product_name||x.nama_product||('Produk #'+x.product_id)),
               rp(x.harga_total),
               badge(x.status),
               (x.created_at||'').slice(0,10),
               x.status!=='completed'
                 ? `<button class="btn btn-sm btn-outline btn-scan-pickup" data-id="${x.id}" title="Scan QR bukti serah terima barang">📷 Validasi Serah Terima</button>`
                 : '<span style="color:#16a34a;">✅ Selesai</span>'
             ])
           )||'<p class="muted">Belum ada pesanan.</p>'}`
        : '<p class="muted">Belum ada pesanan masuk dari pembeli.</p>';
    }
    if(t==='ofr') box.innerHTML=tbl(['Produk','Tawaran','Jumlah','Status','Aksi'],offers.map(o=>{
      const pr=prods.find(p=>p.id===o.product_id)||{};
      return [pr.nama_product||('#'+o.product_id),rp(o.harga_tawar)+'/'+esc(pr.satuan||'unit'),o.jumlah,badge(o.status),
        o.status==='menunggu'?`<button class="btn btn-sm btn-primary tr" data-id="${o.id}">Terima</button> <button class="btn btn-sm btn-danger tol" data-id="${o.id}">Tolak</button>`:''];})) || '<p class="muted">Belum ada penawaran masuk.</p>';
    if(t==='pln') box.innerHTML=tbl(['Transaksi','Total','DP','Catatan','Bukti','Keputusan'],pel.map(x=>[`TX-${x.id}`,rp(x.harga_total),rp(x.dp),esc(x.catatan_pelunasan||'-'),x.bukti_transfer?`<a href="#" class="lbukti" data-bukti="${esc(x.bukti_transfer)}">Lihat bukti</a>`:'<span class="muted">(tanpa file)</span>',
      `<button class="btn btn-sm btn-primary ok" data-id="${x.id}">Setuju</button> <button class="btn btn-sm btn-danger no" data-id="${x.id}">Tolak</button>`])) || '<p class="muted">Tidak ada antrean pelunasan.</p>';
    if(t==='rpt') box.innerHTML=`
      <div class="panel" style="margin-bottom:14px;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;font-size:0.85rem;display:flex;align-items:center;gap:10px;">
        <span style="font-size:1.4rem;">🤖</span>
        <div><b>Pencatatan Otomatis AI Assistant Aktif:</b> Seluruh transaksi dengan bukti bayar yang telah disetujui otomatis masuk dan direkap ke dalam Laporan Penjualan Anda.</div>
      </div>
      ${tbl(['ID','Total','Potongan Platform','Status','Tanggal','Serah Terima'],tx.map(x=>[
        x.id,
        rp(x.harga_total),
        rp(x.potongan_platform||0),
        badge(x.status),
        (x.created_at||'').slice(0,10),
        x.status!=='completed' ? `<button class="btn btn-sm btn-outline btn-scan-pickup" data-id="${x.id}">📷 Validasi Terima Barang</button>` : '✅ Selesai'
      ])) || '<p class="muted">Belum ada transaksi.</p>'}`;
    bindKartu();
    bindFotoEdit();
    bindSellerActions();
    box.querySelectorAll('.btn-scan-pickup').forEach(b=>b.onclick=()=>modalScanTerimaBarang(b.dataset.id));
    box.querySelectorAll('.tr,.tol').forEach(b=>b.onclick=async()=>{ try{ await api('offer-respond',{method:'POST',body:{id:+b.dataset.id,status:b.classList.contains('tr')?'terima':'ditolak'}}); toast('Penawaran '+b.textContent.toLowerCase()); renderers.dashPenjual(); }catch(e){toast(e.message);} });
    box.querySelectorAll('.ok,.no').forEach(b=>b.onclick=async()=>{
      const setuju = b.classList.contains('ok');
      try{
        await api('pelunasan-respond',{method:'POST',body:{transaction_id:+b.dataset.id,keputusan:setuju?'setuju':'tolak'}});
        if(setuju){
          toast('✅ Pembayaran diterima! AI Assistant telah memasukkan transaksi ke Laporan Penjualan & Pembelian.');
        } else {
          toast('Pembayaran ditolak.');
        }
        renderers.dashPenjual();
      }catch(e){toast(e.message);}
    });
    box.querySelectorAll('.lbukti').forEach(a=>a.onclick=async e=>{ e.preventDefault(); try{ const r=await api('media-private-url',{qs:'public_id='+encodeURIComponent(a.dataset.bukti)}); window.open(r.url,'_blank'); }catch(err){toast(err.message);} });
  };
  $('#tabsP').querySelectorAll('button').forEach(b=>b.onclick=()=>show(b.dataset.t)); show('prod');
};

renderers.dashPembeli = async () => {
  if(!butuhRole('pembeli','admin')) return;
  const [ofr,tx,favs] = await Promise.all([api('offers-mine').catch(()=>[]),api('transactions',{qs:'side=pembelian'}).catch(()=>[]),api('favorites').catch(()=>[])]);
  $('#app').innerHTML = `<h2>Dashboard Pembeli</h2>
   <div class="stats"><div class="stat"><b>${ofr.filter(o=>o.status==='diterima').length}</b>Penawaran diterima</div><div class="stat"><b>${tx.filter(t=>t.status==='menunggu_approval').length}</b>Menunggu penjual</div><div class="stat"><b>${tx.filter(t=>t.status==='completed').length}</b>Selesai</div><div class="stat"><b>${favs.length}</b>Favorit</div></div>
   <div class="tabs user-action-tabs" id="tabsB" role="tablist" aria-label="Menu dashboard pembeli"><button class="on" data-t="krj">🛒 Keranjang</button><button data-t="ofr">Penawaran Saya</button><button data-t="trx">Transaksi & Pelunasan</button><button data-t="rpt">Laporan Pembelian</button><button data-t="fav">Favorit</button></div><div id="tabB"></div>`;
  const show=t=>{ $('#tabsB').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t)); const box=$('#tabB');
    if(t==='krj'){
      const krjItems = tx.filter(x=>x.status!=='cancelled');
      const pending  = krjItems.filter(x=>!['completed','lunas'].includes(x.status)).length;
      box.innerHTML = krjItems.length
        ? `<div class="panel" style="margin-bottom:12px;display:flex;align-items:center;gap:10px;background:#fafff4;border:1px solid #bbf7d0;">
            <span style="font-size:1.6rem;">&#128722;</span>
            <div><b>${krjItems.length} produk di keranjang</b> &bull; <span style="color:#d97706;">${pending} perlu dibayar / diproses</span></div>
           </div>
           <div class="krj-grid">
           ${krjItems.map(x=>{
             const statusSelesai = ['completed','lunas'].includes(x.status);
             const perluBayar    = ['dp_pending','menunggu_pembayaran'].includes(x.status);
             const perluPelunasan= x.status==='dp_paid';
             const bsBayar  = perluBayar   ? `<button class="btn btn-sm btn-primary pay" data-id="${x.id}" data-dp="${x.dp||0}">${+x.dp>0?'Bayar DP':'Bayar Penuh'}</button>` :'';
             const bsPel    = perluPelunasan? `<button class="btn btn-sm btn-primary pay" data-id="${x.id}" data-dp="0">Upload Bukti Pelunasan</button>` :'';
             const bsSelesai= x.status==='dikirim'? `<button class="btn btn-sm btn-success done" data-id="${x.id}">Terima &amp; Selesai</button>`:'';
             const bsRating = statusSelesai ? `<button class="btn btn-sm btn-outline rate" data-id="${x.id}" data-to="${x.seller_id}">&#9733; Rating</button>`:'';
             const bsQR     = `<button class="btn btn-sm btn-outline btn-show-pickup-qr" data-id="${x.id}" title="QR bukti ambil barang">&#128241; QR Ambil</button>`;
             return `<div class="krj-card card">
               <div class="krj-info">
                 <div class="krj-product"><b>${esc(x.product_name||x.nama_product||('Produk #'+x.product_id))}</b></div>
                 <div class="krj-meta"><span class="muted">Total:</span> <b>${rp(x.harga_total)}</b> &nbsp;|&nbsp; <span class="muted">Metode:</span> ${esc(x.metode_bayar||'Langsung Penjual')}</div>
                 <div class="krj-meta"><span class="muted">Tgl Order:</span> ${(x.created_at||'').slice(0,10)} &nbsp;|&nbsp; ${badge(x.status)}</div>
                 <div class="krj-id muted" style="font-size:0.78rem;">ID: TX-${x.id}</div>
               </div>
               <div class="krj-aksi">${bsBayar}${bsPel}${bsSelesai}${bsRating}${bsQR}</div>
             </div>`;
           }).join('')}
           </div>`
        : `<div style="text-align:center;padding:36px 0;">
             <div style="font-size:3rem;">&#128722;</div>
             <p class="muted">Keranjang kosong. Mulai belanja di <a href="#/marketplace">Marketplace</a>.</p>
           </div>`;
    }
    if(t==='ofr') box.innerHTML=tbl(['ID','Tawaran','Jumlah','Status','Aksi'],ofr.map(o=>[o.id,rp(o.harga_tawar),o.jumlah,badge(o.status),
      o.status==='diterima'?`<button class="btn btn-sm btn-primary bk" data-id="${o.id}" data-p="${o.product_id}" data-h="${o.harga_tawar}" data-j="${o.jumlah}">Checkout Penawaran</button>`:''])) || '<p class="muted">Belum ada penawaran. Kirim penawaran dari halaman produk.</p>';
    if(t==='trx') box.innerHTML=tbl(['ID','Total','DP','Metode','Status','Aksi','Bukti Ambil'],tx.map(x=>{ const aksi=[];
      if(['dp_pending','menunggu_pembayaran'].includes(x.status)) aksi.push(`<button class="btn btn-sm btn-primary pay" data-id="${x.id}" data-dp="${x.dp}">${+x.dp>0?'Bayar DP':'Bayar Penuh'}</button>`);
      if(x.status==='dp_paid') aksi.push(`<button class="btn btn-sm btn-primary pay" data-id="${x.id}" data-dp="0">Upload Bukti Pelunasan</button>`);
      if(x.status==='dikirim') aksi.push(`<button class="btn btn-sm btn-success done" data-id="${x.id}">Terima & Selesai</button>`);
      if(['completed','lunas'].includes(x.status)) aksi.push(`<button class="btn btn-sm btn-outline rate" data-id="${x.id}" data-to="${x.seller_id}">★ Rating</button>`);
      
      const qrBtn = `<button class="btn btn-sm btn-outline btn-show-pickup-qr" data-id="${x.id}" title="Tunjukkan QR ini ke penjual saat ambil barang">📱 QR Ambil</button>`;
      return [x.id,rp(x.harga_total),rp(x.dp),esc(x.metode_bayar||'-'),badge(x.status),aksi.join(' '),qrBtn];})) || '<p class="muted">Belum ada transaksi.</p>';
    if(t==='rpt') box.innerHTML=`
      <div class="panel" style="margin-bottom:14px;background:#f0fdf4;border:1px solid #bbf7d0;color:#166534;font-size:0.85rem;display:flex;align-items:center;gap:10px;">
        <span style="font-size:1.4rem;">🤖</span>
        <div><b>Pencatatan Otomatis AI Assistant Aktif:</b> Transaksi dengan bukti bayar yang diterima penjual otomatis tercatat dalam histori pengeluaran &amp; Laporan Pembelian Anda.</div>
      </div>
      ${tbl(['ID','Total','DP','Platform Fee','Status','Tanggal'],tx.map(x=>[x.id,rp(x.harga_total),rp(x.dp),rp(x.potongan_platform||0),badge(x.status),(x.created_at||'').slice(0,10)])) || '<p class="muted">Belum ada laporan.</p>'}`;
    if(t==='fav') box.innerHTML=tbl(['Tipe','Target','Aksi'],favs.map(f=>[f.target_type,'#'+f.target_id,`<a class="btn btn-sm btn-outline" href="#/produk/${f.target_id}">Buka</a>`])) || '<p class="muted">Belum ada favorit.</p>';
    box.querySelectorAll('.bk').forEach(b=>b.onclick=()=>formBooking(b,+b.dataset.id,+b.dataset.p,+b.dataset.h,+b.dataset.j));
    box.querySelectorAll('.pay').forEach(b=>b.onclick=()=>formBayar(+b.dataset.id,+b.dataset.dp));
    box.querySelectorAll('.done').forEach(b=>b.onclick=async()=>{ try{ await api('tx-complete',{method:'POST',body:{transaction_id:+b.dataset.id}}); toast('Transaksi selesai — beri rating penjual!'); renderers.dashPembeli(); }catch(e){toast(e.message);} });
    box.querySelectorAll('.rate').forEach(b=>b.onclick=()=>formRating(+b.dataset.id,+b.dataset.to));
    box.querySelectorAll('.btn-show-pickup-qr').forEach(b=>b.onclick=()=>modalTampilQRPembeli(b.dataset.id));
  };
  $('#tabsB').querySelectorAll('button').forEach(b=>b.onclick=()=>show(b.dataset.t)); show('krj');
};
async function formBooking(btn,oid,pid,h,j){
  const total=Math.round(h*j);
  const cfg=await api('checkout-config').catch(()=>({payment_enabled:true,dp_enabled:false,dp_percent:0,fee_flat:10000}));
  const feeAdmin = 10000;
  const qrisAdmin = cfg.qris_admin || 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=AGR-ID-BIAYA-PENANGANAN-10000';
  btn.closest('td').innerHTML=`<div class="panel">
   <label>Opsi Pengiriman / Pengambilan<select id="bdx" class="input">
     <option value="Ambil di Tempat Penjual">📍 Ambil Langsung di Tempat Penjual (Scan QR Terima Barang)</option>
     <option value="Agribus Cargo">Agribus Cargo</option>
     <option value="JNE Logistics">JNE Logistics</option>
     <option value="SiCepat Cold Chain">SiCepat Cold Chain</option>
   </select></label>
   <label>Jadwal Pengiriman / Pengambilan<input id="bdk" class="input" type="date"></label>
   
   <div style="margin:10px 0;padding:12px;background:var(--card);border:1.5px solid var(--line);border-radius:10px;">
     <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>Harga Barang:</span><b>${rp(total)}</b></div>
     <div style="display:flex;justify-content:space-between;color:#d97706;margin-bottom:4px;"><span>Biaya Penanganan Sistem:</span><b>${rp(feeAdmin)}</b></div>
     <hr style="border:0;border-top:1px dashed var(--line);margin:6px 0;">
     <div style="display:flex;justify-content:space-between;font-size:1.02rem;"><span>Total Transaksi:</span><b style="color:var(--green);">${rp(total + feeAdmin)}</b></div>
     
     <div style="margin-top:10px;padding:10px;background:#fef3c7;border-radius:8px;border:1px solid #fde68a;text-align:center;">
       <b style="display:block;font-size:0.85rem;color:#92400e;margin-bottom:6px;">💳 Bayar Biaya Penanganan Admin via QRIS (${rp(feeAdmin)})</b>
       <img src="${esc(qrisAdmin)}" alt="QRIS Admin" style="width:130px;height:130px;background:#fff;padding:6px;border-radius:8px;box-shadow:0 1px 4px rgba(0,0,0,0.1);display:inline-block;">
       <p style="font-size:0.75rem;color:#78350f;margin:6px 0 0;">${esc(cfg.rekening_admin||'QRIS Admin AGR.BIZ.ID')}</p>
     </div>
   </div>

   <p class="muted small">DP dinonaktifkan. Nilai barang ${rp(total)} dibayarkan langsung kepada penjual (tunai saat ambil barang / transfer ke rekening penjual).</p>
   <button class="btn btn-primary wide" id="bdgo">Checkout &amp; Hubungi Penjual</button></div>`;
  $('#bdgo').onclick=async()=>{ try{ const r=await api('booking-create',{method:'POST',body:{offer_id:oid,product_id:pid,jumlah:j,metode_dp:'QRIS Admin (Fee) + Langsung Penjual',jadwal_kirim:$('#bdk').value,ekspedisi:$('#bdx').value}});
    toast('Pesanan berhasil dibuat! Silakan hubungi penjual dan simpan bukti transfer biaya penanganan admin.'); await openOrderChat(pid,()=>renderers.dashPembeli()); }catch(e){toast(e.message);} };
}
function formBayar(txId,dp){
  const td=$(`.pay[data-id="${txId}"]`).closest('td');
  td.innerHTML=`<div class="panel"><p class="muted small">${dp>0?`Bayar DP <b>${rp(dp)}</b> ke rekening penjual, lalu unggah bukti (tersimpan privat di Cloudinary).`:'Unggah bukti pelunasan sisa pembayaran (privat).'}</p>
   <input type="file" id="fbFile" accept="image/*,.pdf" class="input">
   <label>Catatan<input id="fbNote" class="input" placeholder="No. ref / tanggal transfer"></label>
   <button class="btn btn-primary" id="fbGo">${dp>0?'Konfirmasi Pembayaran DP':'Kirim Bukti → Approval Penjual'}</button></div>`;
  $('#fbGo').onclick=async()=>{
    let bukti='';
    const f=$('#fbFile').files[0];
    if(f){ try{ bukti=await uploadCloud(f,'private','kyc'); }catch(e){ toast('Upload gagal: '+e.message+'. Catatan tetap terkirim.'); } }
    try{
      if(dp>0){ await api('dp-confirm',{method:'POST',body:{transaction_id:txId,bukti,ref_payment:$('#fbNote').value}}); toast('DP dikonfirmasi — status menjadi DP Dibayar.'); }
      else { await api('pelunasan-submit',{method:'POST',body:{transaction_id:txId,bukti,catatan:$('#fbNote').value}}); toast('Bukti terkirim — menunggu approval penjual.'); }
      renderers.dashPembeli();
    }catch(e){toast(e.message);}
  };
}
function formRating(txId,toUser){
  const td=$(`.rate[data-id="${txId}"]`).closest('td');
  td.innerHTML=`<div class="panel"><label>Skor kepuasan<select id="rtS" class="input">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)}${'☆'.repeat(5-n)} (${n})</option>`).join('')}</select></label>
   <label>Ulasan<textarea id="rtU" class="input" rows="2" placeholder="Kualitas barang, ketepatan jadwal…"></textarea></label>
   <button class="btn btn-primary" id="rtGo">Kirim Penilaian</button></div>`;
  $('#rtGo').onclick=async()=>{ try{ await api('rate',{method:'POST',body:{transaction_id:txId,to_user:toUser,skor:+$('#rtS').value,ulasan:$('#rtU').value}}); toast('Terima kasih atas penilaiannya!'); renderers.dashPembeli(); }catch(e){toast(e.message);} };
}

renderers.formProduk = async () => {
  if(!butuhRole('penjual','admin')) return;
  $('#app').innerHTML = `<h2>Posting Produk Baru</h2><div class="card-form card">
   <label>Kategori<select id="pk" class="input">${Object.keys(SUBS).map(k=>`<option>${k}</option>`).join('')}</select></label>
   <label>Sub Kategori<select id="ps" class="input"></select></label>
   <label class="rel">Nama Produk <small class="muted">(auto-lengkapi dari master DB; nama baru otomatis tersimpan)</small>
     <input id="pn" class="input" autocomplete="off"><div id="pnl" class="sug"></div></label>
   <label>Jenis/Varietas<input id="pj" class="input" placeholder="mis. Biasa, Keriting, Rawit"></label>
   <div class="two"><label>Harga per satuan<input id="ph" class="input" type="number"></label><label>Satuan<select id="pu" class="input"><option>kg</option><option>pack</option><option>ekor</option><option>lusin</option><option>ton</option></select></label></div>
   <label>Stok tersedia<input id="pst" class="input" type="number" value="100" min="1"></label>
   <div class="two"><label>Kuota minimum per pesanan<input id="pmin" class="input" type="number" min="1" value="1"></label><label>Kuota maksimum per pesanan (opsional)<input id="pmax" class="input" type="number" min="1" placeholder="Sampai stok tersedia"></label></div>
   <label>Deskripsi<textarea id="pd" class="input" rows="3"></textarea></label>
   <label>Foto dari file<input type="file" id="pf" accept="image/*" class="input"></label>
   <label>Ambil foto dengan kamera<input type="file" id="pfCamera" accept="image/*" capture="environment" class="input"></label>
   <div class="gps-row"><button class="btn btn-outline btn-sm" id="pgps">📍 Deteksi GPS Lahan</button><span id="pgpsv" class="muted">belum diisi</span></div>
   <button class="btn btn-primary wide" id="psave">Simpan &amp; Tayangkan</button></div>`;
  const isiSub=()=>{ $('#ps').innerHTML=(SUBS[$('#pk').value]||[]).map(s=>`<option value="${esc(s)}">${s}${NONHALAL.includes(s)?' — ⚠️ Non Halal':''}</option>`).join(''); };
  $('#pk').onchange=isiSub; isiSub();
  $('#pn').oninput=()=>{ const v=$('#pn').value.toLowerCase();
    const hit=MASTER.filter(x=>x.n.toLowerCase().includes(v)).slice(0,8);
    $('#pnl').innerHTML=v?(hit.map(x=>`<button class="sg" data-n="${esc(x.n)}" data-k="${esc(x.k)}" data-s="${esc(x.s)}" data-j="${esc(x.j)}">${esc(x.n)} <small>${esc(x.k)} › ${esc(x.s)}</small></button>`).join('')+`<button class="sg baru" data-n="${esc($('#pn').value)}" data-k="" data-s="" data-j="">＋ Pakai “${esc($('#pn').value)}” (baru — masuk master DB)</button>`):'';
    $('#pnl').querySelectorAll('.sg').forEach(b=>b.onclick=()=>{ $('#pn').value=b.dataset.n; if(b.dataset.k===$('#pk').value&&b.dataset.s) $('#ps').value=b.dataset.s; $('#pj').value=b.dataset.j||''; $('#pnl').innerHTML=''; }); };
  $('#pgps').onclick=()=>navigator.geolocation.getCurrentPosition(p=>{window._plat=p.coords.latitude;window._plng=p.coords.longitude;$('#pgpsv').textContent=`${window._plat}, ${window._plng}`;},()=>toast('Izin GPS ditolak'));
  $('#psave').onclick=async()=>{
    if(!$('#pn').value||!$('#ph').value){ toast('Nama produk & harga wajib diisi'); return; }
    let foto=''; const f=$('#pfCamera').files[0]||$('#pf').files[0];
    if(f){ try{ foto=await uploadCloud(f,'public','product'); }catch(e){ toast('Foto gagal diupload: '+e.message); return; } }
    try{ await api('product-create',{method:'POST',body:{nama_product:$('#pn').value,jenis:$('#pj').value,kategori:$('#pk').value,sub_kategori:$('#ps').value,deskripsi:$('#pd').value,harga:+$('#ph').value,satuan:$('#pu').value,stok:+$('#pst').value,kuota_minimum:+$('#pmin').value,kuota_maksimum:$('#pmax').value?+$('#pmax').value:null,foto,lat:window._plat??null,lng:window._plng??null}});
      toast('Produk tayang! Nama baru otomatis masuk master DB.'); location.hash='#/dashboard/penjual'; }catch(e){toast(e.message);} };
};

renderers.dashAdmin = async () => {
  if(!butuhRole('admin')) return;
  let rep=[],sets=[];
  try{ rep=await api('report-admin'); }catch(e){}
  try{ sets=await api('settings'); }catch(e){}
  const setVal=k=>{const s=sets.find(x=>x.key===k);return s?s.value:''};
  $('#app').innerHTML = `<h2>Dashboard Admin</h2>
   <div class="stats"><div class="stat"><b>${rp(rep.gmv||0)}</b>GMV</div><div class="stat"><b>${rp(rep.pendapatan_platform||0)}</b>Pendapatan Platform</div><div class="stat"><b>${rep.jumlah||0}</b>Transaksi</div></div>
   <div class="tabs" id="tabsA"><button class="on" data-t="fin">Laporan Keuangan</button><button data-t="biaya">DP &amp; Biaya</button><button data-t="fitur">Toggle Fitur</button><button data-t="footer">Footer</button><button data-t="akun">Akun Admin</button></div><div id="tabA"></div>`;
  const show=t=>{ $('#tabsA').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t)); const box=$('#tabA');
    if(t==='fin'){ const mx=Math.max(1,...Object.values(rep.per_bulan||{}));
      box.innerHTML='<div class="panel"><h4>GMV per Bulan</h4>'+(Object.entries(rep.per_bulan||{}).map(([m,v])=>'<div class="bar-row"><span>'+m+'</span><div class="bar"><i style="width:'+Math.min(100,v/mx*100)+'%"></i></div><b>'+rp(v)+'</b></div>').join('')||'<p class="muted">Belum ada transaksi.</p>')+'</div>'; }
    if(t==='biaya') box.innerHTML=`<div class="card-form"><label class="sw"><input type="checkbox" id="gPayment" ${setVal('fitur_pembayaran')!=='0'?'checked':''}> Aktifkan pembayaran checkout</label>
      <label class="sw"><input type="checkbox" id="gDPEnabled" ${setVal('fitur_booking_dp')!=='0'?'checked':''}> Minta DP saat checkout</label>
      <label class="sw"><input type="checkbox" id="gFeesEnabled" ${setVal('fitur_biaya')!=='0'?'checked':''}> Kenakan biaya platform</label>
      <p class="muted small">Jika pembayaran dimatikan, checkout tetap dapat mencatat pesanan dengan DP dan biaya layanan Rp0. Jika DP dimatikan, pembeli membayar penuh sesuai petunjuk transaksi. Aturan dihitung di server saat checkout.</p>
      <label>Persen DP Booking (%)<input id="gDP" class="input" min="0" max="100" type="number" value="${esc(setVal('persen_dp')||'20')}"></label>
      <label>Biaya Penanganan (%)<input id="gFee" class="input" value="${esc(setVal('biaya_penanganan')||'2.5')}"></label>
      <label>Biaya Tambahan Flat (Rp)<input id="gFlat" class="input" value="${esc(setVal('biaya_tambahan_flat')||'0')}"></label>
      <label>Biaya Verifikasi Eviden (Rp)<input id="gVer" class="input" value="${esc(setVal('biaya_verifikasi')||'0')}"></label>
      <button class="btn btn-primary" id="gSave">Simpan Biaya</button></div>`;
    if(t==='fitur') box.innerHTML=`<div class="card-form">${[['beranda_aktif','Landing Page'],['fitur_marketplace','Marketplace & Penawaran'],['fitur_payment_gateway','Payment Gateway'],['fitur_eviden_gps','Eviden & Ketelusuran GPS'],['fitur_rating','Rating Kepuasan'],['fitur_favorit','Favorit Pembeli'],['fitur_chat_ai','AI Chat Agent'],['fitur_crypto','Dompet Crypto (AGR Coin)'],['fitur_storage_cloud','Cloud Storage Media']].map(([k,lbl])=>`<label class="sw"><input type="checkbox" data-k="${k}" ${setVal(k)!=='0'?'checked':''}> ${lbl}</label>`).join('')}<button class="btn btn-primary" id="fSave">Simpan Toggle</button><p class="muted small">Jika Pembayaran dimatikan, checkout tetap tersedia, DP otomatis nol, dan biaya platform tidak dibebankan. Jika Pembayaran aktif tetapi DP mati, pembeli menyelesaikan pembayaran penuh sesuai petunjuk transaksi.</p></div>`;
    if(t==='footer') box.innerHTML=`<div class="card-form"><label>Tagline Footer<input id="fTag" class="input" value="${esc(setVal('footer_tagline'))}"></label>
      <label>Email Kontak<input id="fMail" class="input" value="${esc(setVal('footer_email'))}"></label><label>WhatsApp<input id="fWa" class="input" value="${esc(setVal('footer_wa'))}"></label>
      <label>Alamat Kantor<input id="fAddr" class="input" value="${esc(setVal('footer_alamat'))}"></label><label>Copyright<input id="fCopy" class="input" value="${esc(setVal('footer_copy'))}"></label>
      <button class="btn btn-primary" id="fkSave">Simpan Footer</button></div>`;
    if(t==='akun'){ const u=S.user||{};
      box.innerHTML=`<div class="card-form"><h4>Ganti Password Admin</h4>
        <label>Password Lama<div class="rel"><input id="aOld" class="input" type="password" autocomplete="current-password"><button type="button" class="btn btn-outline btn-sm pwd-eye" data-for="aOld">👁</button></div></label>
        <label>Password Baru (min. 8 karakter)<div class="rel"><input id="aNew" class="input" type="password" autocomplete="new-password"><button type="button" class="btn btn-outline btn-sm pwd-eye" data-for="aNew">👁</button></div></label>
        <div class="pw-meter"><i id="aBar"></i></div>
        <label>Konfirmasi Password Baru<input id="aNew2" class="input" type="password" autocomplete="new-password"></label>
        <button class="btn btn-primary" id="aPwSave">Simpan Password</button>
        <p class="muted small mt-1">Login admin dapat memakai email maupun username: <b>${esc(u.email||'test@gmail.com')}</b></p></div>`;
      box.querySelectorAll('.pwd-eye').forEach(b=>b.onclick=()=>{ const i=$('#'+b.dataset.for); i.type=i.type==='password'?'text':'password'; });
      $('#aNew').oninput=()=>{ const v=$('#aNew').value,s=pwScore(v); $('#aBar').style.width=(s*20)+'%'; $('#aBar').className='lvl'+s; };
      $('#aPwSave').onclick=async()=>{
        if($('#aNew').value!==$('#aNew2').value){ toast('Konfirmasi password tidak sama'); return; }
        if(pwScore($('#aNew').value)<3){ toast('Password baru terlalu lemah — pakai generator/huruf besar+angka+simbol'); return; }
        try{ await api('change-password',{method:'POST',body:{old_password:$('#aOld').value,new_password:$('#aNew').value}});
          toast('Password admin berhasil diganti'); $('#aOld').value=$('#aNew').value=$('#aNew2').value=''; }catch(e){toast(e.message);} };
    }
    const sv=async(obj,reload)=>{ try{ await api('settings',{method:'POST',body:obj}); toast('Pengaturan disimpan'); if(reload) loadFooter(); }catch(e){toast(e.message);} };
    if($('#gSave')) $('#gSave').onclick=()=>sv({fitur_pembayaran:$('#gPayment').checked?'1':'0',fitur_booking_dp:$('#gDPEnabled').checked?'1':'0',fitur_biaya:$('#gFeesEnabled').checked?'1':'0',persen_dp:$('#gDP').value,biaya_penanganan:$('#gFee').value,biaya_tambahan_flat:$('#gFlat').value,biaya_verifikasi:$('#gVer').value});
    if($('#fSave')) $('#fSave').onclick=()=>{ const o={}; box.querySelectorAll('input[type=checkbox]').forEach(c=>o[c.dataset.k]=c.checked?'1':'0'); sv(o); };
    if($('#fkSave')) $('#fkSave').onclick=()=>sv({footer_tagline:$('#fTag').value,footer_email:$('#fMail').value,footer_wa:$('#fWa').value,footer_alamat:$('#fAddr').value,footer_copy:$('#fCopy').value},true);
  };
  $('#tabsA').querySelectorAll('button').forEach(b=>b.onclick=()=>show(b.dataset.t)); show('fin');
};

/* ---- upload langsung file image/dokumen ke VPS instabox.sh (Storage Utama) ---- */
async function uploadCloud(file, visibility='public', purpose=''){
  if(file.size>8*1024*1024) throw new Error('Maksimal 8 MB');
  const allowed = visibility === 'private' && purpose === 'kyc'
    ? ['image/jpeg','image/png','image/webp','application/pdf']
    : ['image/jpeg','image/png','image/webp'];
  if(!allowed.includes(file.type)) throw new Error('Format file harus JPG, PNG, atau WebP'+(visibility === 'private' && purpose === 'kyc' ? ', atau PDF' : ''));
  
  const backendBase = (typeof FLASK_BACKEND_URL !== 'undefined' && FLASK_BACKEND_URL)
    ? FLASK_BACKEND_URL.replace(/\/+$/, '')
    : 'https://5000-agrb4rbj3kxcumv2nhvfq3bqhm.instabox.tech';

  const fd = new FormData();
  fd.append('file', file);
  fd.append('category', purpose || (visibility === 'private' ? 'kyc' : 'product'));

  try {
    const r = await fetch(backendBase + '/api/v1/storage/upload', {
      method: 'POST',
      body: fd
    });
    let j; try { j = await r.json(); } catch(_) { throw new Error('Respons instabox storage tidak valid'); }
    if(!r.ok || !j.ok) throw new Error((j && j.error) || 'Upload ke storage instabox ditolak');
    return visibility === 'private' ? (j.ref || j.key) : (j.url || j.ref);
  } catch (err) {
    // Fallback signature-based upload bila direct upload backend offline
    const sig = await api('media-signature',{method:'POST',body:{visibility,purpose}});
    if (sig.endpoint && sig.endpoint.includes('/api/v1/storage/upload')) {
      const r2 = await fetch(sig.endpoint, { method: 'POST', body: fd });
      const j2 = await r2.json();
      if (!j2.ok) throw new Error(j2.error || 'Upload instabox gagal');
      return visibility === 'private' ? (j2.ref || j2.key) : (j2.url || j2.ref);
    }
    const fdLegacy = new FormData();
    fdLegacy.append('file', file);
    if (sig.api_key) fdLegacy.append('api_key', sig.api_key);
    if (sig.signature) fdLegacy.append('signature', sig.signature);
    Object.entries(sig.upload_params||{timestamp:sig.timestamp,folder:sig.folder,tags:'agrid'}).forEach(([k,v])=>fdLegacy.append(k,String(v)));
    const rL = await fetch(sig.endpoint, { method: 'POST', body: fdLegacy });
    const jL = await rL.json();
    if (!rL.ok || !jL.public_id) throw new Error((jL.error && jL.error.message) || 'Upload ditolak: ' + err.message);
    return visibility === 'private' ? jL.public_id : (jL.secure_url || jL.public_id);
  }
}

/* ---- helper tabel ---- */
function tbl(heads,rows){ if(!rows||!rows.length) return null;
  return `<div class="tw"><table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c??''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
