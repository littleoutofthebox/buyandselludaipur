(() => {
'use strict';

/* ---------- reference data ---------- */
const LOCS = [
  {n:'Old City', z:'Havelis near Pichola', img:'gangaur-ghat'}, {n:'Fatehpura', z:'Lake zone, near Fateh Sagar', img:'fatehsagar'},
  {n:'Bhuwana', z:'Villas, malls nearby', img:'villa-1'}, {n:'Hiran Magri', z:'Family sectors, schools', img:'villa-2'},
  {n:'Shobhagpura', z:'Fast-growing, 100 ft road', img:'house-1'}, {n:'Sukher', z:'Gated societies', img:'living-3'},
  {n:'Badi', z:'Plots and farmhouse land', img:'farmland'}, {n:'Bedla', z:'Green, near Sajjangarh', img:'pool'},
  {n:'Ambamata', z:'Lake-side, older homes', img:'jagmandir-night'}, {n:'Pratap Nagar', z:'Budget plots near highway', img:'commercial'},
  {n:'Savina', z:'Larger plots, southern bypass'}, {n:'Goverdhan Vilas', z:'Affordable new colonies'},
  {n:'Debari', z:'Plotted colonies, airport side'}, {n:'Titardi', z:'Value homes, south-west'}
];
const TYPES = {flat:'Apartment', house:'Independent house', villa:'Villa', plot:'Plot', farm:'Farmhouse / agri land', haveli:'Haveli / heritage', commercial:'Shop / office', hotel:'Hotel / resort'};
const PATTA = ['UDA approved','Housing Board','Society patta','Gram Panchayat patta','90-A converted','Freehold','Not applicable'];
const LISTER = {owner:'Owner', broker:'Broker / agent', builder:'Builder'};
const CHECKS = [
  ['papers','Ownership papers','Sale deed or patta seen and matched to the person listing.'],
  ['land','Land status recorded','Patta type, conversion and approvals noted.'],
  ['rera','RERA checked','RERA number confirmed for new projects and registered agents.'],
  ['photos','Photographed on site','Our team visits. No stock or old photos.'],
  ['available','Still available','Price and availability confirmed by the owner.']
];
const GST = 0.18;
const CATALOG = {
  spotlight:{name:'Spotlight', price:1499, kind:'plan', days:45, who:'Owner, per listing'},
  launch:{name:'Full Launch', price:4999, kind:'plan', days:90, who:'Owner, per listing'},
  agent:{name:'Agent plan', price:1999, kind:'sub', who:'Broker, monthly'},
  agency:{name:'Agency plan', price:4999, kind:'sub', who:'Agency, monthly'},
  builder:{name:'Project launch', price:24999, kind:'builder', who:'Builder, per project per month'},
  boost:{name:'Boost to top for 7 days', price:299, kind:'addon', days:7, who:'Any lister'},
  shoot:{name:'Professional photo shoot', price:999, kind:'addon', who:'Any lister'},
  video:{name:'Video walkthrough', price:2499, kind:'addon', who:'Any lister'},
  title:{name:'Title & papers check', price:2999, kind:'addon', who:'Buyers and owners'},
  adslot:{name:'Sponsored slot', price:7500, kind:'ad', who:'Local businesses, monthly'}
};
const I = {
  bed:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/></svg>',
  area:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="4" width="16" height="16"/><path d="M4 9h3M4 14h2M9 4v3M14 4v2"/></svg>',
  bath:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M6 12V6a2 2 0 0 1 4 0"/></svg>',
  pin:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  heart:'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  arch:'<svg width="46" height="46" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M5 31V15a12 12 0 0 1 24 0v16"/><path d="M11 31V17a6 6 0 0 1 12 0v14"/><path d="M2 31h30"/></svg>'
};

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
const trim0 = s => s.replace(/\.?0+$/, '');
function shortInr(n){ n = Number(n)||0; if (n >= 1e7) return '₹' + trim0((n/1e7).toFixed(2)) + ' Cr'; if (n >= 1e5) return '₹' + trim0((n/1e5).toFixed(2)) + ' L'; return inr(n); }
const now = () => Date.now();
const DAY = 864e5;
function ago(ts){ if(!ts) return 'recently'; const d = Math.floor((now()-ts)/DAY); return d<=0 ? 'today' : d===1 ? 'yesterday' : d + ' days ago'; }
function dateStr(ts){ try { return new Date(ts).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}); } catch(e){ return ''; } }
function emi(P, ratePct, years){ const r = ratePct/1200, n = years*12; if (!P || !n) return 0; if (!r) return P/n; return P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1); }
const isPhoto = p => typeof p === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p);
const imgPath = n => (typeof n === 'string' && /^[a-z0-9-]{2,40}$/.test(n)) ? 'img/' + n + '.jpg' : null;
const digits = s => String(s||'').replace(/\D/g,'');
function store(k, v){ try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch(e){ return null; } }
function photos(l){ const a = []; if (isPhoto(l.photo)) a.push(l.photo); (Array.isArray(l.gallery) ? l.gallery : [l.img]).forEach(n => { const p = imgPath(n); if (p && !a.includes(p)) a.push(p); }); if (!a.length && imgPath(l.img)) a.push(imgPath(l.img)); return a; }
const cover = l => photos(l)[0] || null;

/* ---------- state ---------- */
const DEF_SIM = {spotlight:40, launch:10, agent:25, agency:8, builder:2, boost:60, shoot:20, video:10, title:8, adslot:3, fixed:180000};
const S = {
  route:'home', param:null,
  listings:[], enquiries:[], orders:[],
  db:null, dbReady:false, dbFailed:false,
  me:{id:null, canEdit:false, isOwner:false},
  f:{purpose:'sale', type:'', loc:'', max:'', beds:'', lake:false, owner:false, video:false, uda:false, heritage:false, sort:'rec'},
  heroPurpose:'sale',
  saved: store('basera-saved') || {},
  post:{step:1, d:{purpose:'sale', type:'flat', locality:'Fatehpura', title:'', price:'', area:'', beds:'', baths:'', lakeView:false, patta:'UDA approved', lister:'owner', rera:'', description:'', photo:null, contactName:'', phone:'', plan:'free', agree:false}, errors:{}, doneId:null, busy:false},
  phoneShown:{}, sentEnq:{}, viewed:{},
  emiCfg:{down:20, rate:8.5, yrs:20},
  adminTab:'queue', confirmDel:null, checkDraft:{}, rejectNote:{},
  sim: store('basera-sim') || {...DEF_SIM},
  modal:null, pendingRender:false
};

/* ---------- derived ---------- */
const live = () => S.listings.filter(l => l.status === 'live');
const featured = l => ((l.plan === 'spotlight' || l.plan === 'launch') && (l.featuredUntil||0) > now()) || (l.boostedUntil||0) > now();
const psfOf = l => (l.purpose === 'sale' && l.area > 0) ? l.price / l.area : 0;
function locStat(name){ const a = live().filter(l => l.locality === name && psfOf(l)).map(psfOf); return {count: live().filter(l => l.locality === name).length, avg: a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0}; }
const priceLabel = l => l.purpose === 'rent' ? inr(l.price) + ' / month' : shortInr(l.price);
const psfLabel = l => { const p = psfOf(l); return p ? inr(p) + ' per sq ft' : (l.purpose === 'rent' ? 'Monthly rent' : ''); };

/* ---------- pieces ---------- */
function photoBox(l, opts){
  opts = opts || {};
  const c = cover(l);
  const inner = c ? `<img src="${esc(c)}" alt="${esc(l.title)}" loading="lazy">` : `<div class="tile">${I.arch}<span>${esc(TYPES[l.type]||'Property')}</span></div>`;
  const badges = opts.noBadges ? '' : `<div class="badges">${featured(l)?'<span class="b b-feat">Featured</span>':''}${l.sample?'<span class="b b-sample">Sample</span>':''}</div>`;
  const price = opts.price ? `<div class="price-on num">${priceLabel(l)}${psfOf(l)?`<small>${psfLabel(l)}</small>`:''}</div>` : '';
  return `<div class="ph">${inner}${badges}${price}${opts.save ? saveBtn(l) : ''}</div>`;
}
function saveBtn(l){ const sv = !!S.saved[l.id]; return `<button class="save" data-act="save" data-id="${esc(l.id)}" aria-pressed="${sv}" aria-label="${sv?'Remove from saved':'Save property'}">${I.heart}</button>`; }
function specRow(l){
  const a = [];
  if (l.beds) a.push(`<span>${I.bed}${l.beds} bed</span>`);
  if (l.baths) a.push(`<span>${I.bath}${l.baths} bath</span>`);
  if (l.area) a.push(`<span>${I.area}${Number(l.area).toLocaleString('en-IN')} sq ft</span>`);
  if (!a.length) a.push(`<span>${esc(TYPES[l.type]||'')}</span>`);
  return `<div class="specs num">${a.join('')}</div>`;
}
function card(l){
  return `<article class="card ${featured(l)?'feat':''}">
    <a href="#p-${esc(l.id)}" tabindex="-1" aria-hidden="true">${photoBox(l,{price:true})}</a>
    <div class="card-body">
      <span class="loc-line">${esc(l.locality)} · ${esc(TYPES[l.type]||'')}</span>
      <a href="#p-${esc(l.id)}"><h3>${esc(l.title)}</h3></a>
      ${specRow(l)}
    </div>
    <div class="card-foot"><span class="checked">✓ Verified ${ago(l.checkedAt||l.createdAt)}</span><button class="btn-line btn btn-sm" style="min-height:30px;padding:0 10px" data-act="save" data-id="${esc(l.id)}" aria-pressed="${!!S.saved[l.id]}">${S.saved[l.id]?'Saved':'Save'}</button></div>
  </article>`;
}
function spotlight(l){
  return `<article class="spot">
    <a href="#p-${esc(l.id)}" aria-label="${esc(l.title)}" style="display:block">${photoBox(l)}</a>
    <div class="info">
      <span class="eyebrow">Featured residence · ${esc(l.locality)}</span>
      <h3>${esc(l.title)}</h3>
      <span class="price num">${priceLabel(l)}</span>
      ${l.description ? `<p>${esc(l.description.slice(0,170))}${l.description.length>170?'…':''}</p>` : ''}
      ${specRow(l)}
      <div class="row" style="margin-top:6px"><a class="btn btn-gold" href="#p-${esc(l.id)}">View residence</a></div>
    </div>
  </article>`;
}
function emptyState(t, b, cta){ return `<div class="empty"><h3>${t}</h3><p class="muted">${b}</p>${cta||''}</div>`; }
function dbNotice(){ if (S.dbReady) return ''; if (S.dbFailed) return `<div class="note" role="status">Listings could not be loaded. Please refresh the page.</div>`; return `<p class="muted small" role="status">Loading properties…</p>`; }
const phead = (eyebrow, title, sub) => `<section class="phead"><div class="wrap"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div></section>`;

/* ---------- views ---------- */
function vHome(){
  const L = live();
  const feat = L.filter(featured).sort((a,b)=>(b.featuredUntil||0)-(a.featuredUntil||0));
  const latest = L.filter(l => !feat.slice(0,1).includes(l)).sort((a,b)=>(b.checkedAt||b.createdAt||0)-(a.checkedAt||a.createdAt||0)).slice(0,6);
  const locs = LOCS.filter(l => l.img).slice(0,8);
  const locN = new Set(L.map(l=>l.locality)).size;
  const typeOpts = Object.entries(TYPES).map(([k,v]) => `<option value="${k}" ${S.f.type===k?'selected':''}>${esc(v)}</option>`).join('');
  const locOpts = LOCS.map(l => `<option ${S.f.loc===l.n?'selected':''}>${esc(l.n)}</option>`).join('');
  return `
  <section class="hero">
    <img class="bg" src="img/hero-pichola.jpg" alt="City Palace on the banks of Lake Pichola, Udaipur">
    <div class="wrap">
      <span class="eyebrow">Udaipur · City of Lakes</span>
      <h1>Udaipur, <em>beautifully</em> home.</h1>
      <p class="lead">Lake-view apartments, villas, havelis and land, each one visited, photographed and checked by our team before it reaches you.</p>
      <form class="finder" data-form="hero" aria-label="Find a property">
        <div class="tabs-line" role="group" aria-label="Buy or rent">
          <button type="button" data-act="hero-purpose" data-v="sale" aria-pressed="${S.heroPurpose==='sale'}">Buy</button>
          <button type="button" data-act="hero-purpose" data-v="rent" aria-pressed="${S.heroPurpose==='rent'}">Rent</button>
        </div>
        <div class="fields">
          <div class="field"><label for="h-loc">Locality</label><select id="h-loc" class="input"><option value="">All of Udaipur</option>${locOpts}</select></div>
          <div class="field"><label for="h-type">Property</label><select id="h-type" class="input"><option value="">Any type</option>${typeOpts}</select></div>
          <div class="field"><label for="h-max">Budget</label><select id="h-max" class="input"><option value="">Any budget</option>${S.heroPurpose==='rent'
            ? '<option value="15000">Up to ₹15,000 / month</option><option value="30000">Up to ₹30,000 / month</option><option value="60000">Up to ₹60,000 / month</option>'
            : '<option value="5000000">Up to ₹50 lakh</option><option value="10000000">Up to ₹1 crore</option><option value="20000000">Up to ₹2 crore</option><option value="50000000">Up to ₹5 crore</option>'}</select></div>
          <button class="btn btn-gold" type="submit">Search properties</button>
        </div>
      </form>
    </div>
  </section>
  <section class="strip" aria-label="At a glance"><div class="wrap">
    <div class="s"><b class="num">${L.length}</b><span>checked properties live now</span></div>
    <div class="s"><b class="num">${locN}</b><span>Udaipur localities with listings</span></div>
    <div class="s"><b>5-point</b><span>check before anything goes live</span></div>
    <div class="s"><b>₹0</b><span>brokerage charged by Buy &amp; Sell Udaipur</span></div>
  </div></section>

  <section class="section"><div class="wrap">
    ${dbNotice()}
    <div class="head"><div class="t"><span class="eyebrow">The collection</span><h2>Residences, freshly checked</h2><p>Every home below has been visited by our team in the last few weeks.</p></div><a class="link-arrow" href="#search">View all properties</a></div>
    ${feat[0] ? spotlight(feat[0]) : ''}
    ${latest.length ? `<div class="grid">${latest.map(card).join('')}</div>` : (S.dbReady && !feat.length ? emptyState('No live listings yet','Properties appear here once our team has checked them.','<a class="btn btn-gold" href="#post">List the first property</a>') : '')}
  </div></section>

  <section class="section" style="padding-top:0"><div class="wrap">
    <div class="head"><div class="t"><span class="eyebrow">Neighbourhoods</span><h2>Find your part of the city</h2><p>Average asking prices are worked out from properties live on Buy &amp; Sell Udaipur today.</p></div></div>
    <div class="tiles">${locs.map(lc => { const s = locStat(lc.n); return `<button class="ptile" data-act="loc" data-v="${esc(lc.n)}"><img src="${imgPath(lc.img)}" alt="" loading="lazy"><span class="cap"><b>${esc(lc.n)}</b><span>${esc(lc.z)}</span><span class="v num">${s.avg ? inr(s.avg)+' / sq ft avg' : s.count ? s.count+' listed' : 'Be the first to list'}</span></span></button>`; }).join('')}</div>
  </div></section>

  <section class="section navy"><div class="wrap">
    <div class="head"><div class="t"><span class="eyebrow">Our verification</span><h2>What "checked" actually means</h2><p>Five things our team confirms in person before a property goes live. Each listing shows which passed and when.</p></div></div>
    <ol class="checks">${CHECKS.map(c => `<li><b>${c[1]}</b><span>${c[2]}</span></li>`).join('')}</ol>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="head"><div class="t"><span class="eyebrow">Only in Udaipur</span><h2>Browse by what you're dreaming of</h2></div></div>
    <div class="tiles wide">
      <button class="ptile" data-act="collection" data-v="lake"><img src="img/fatehsagar.jpg" alt="" loading="lazy"><span class="cap"><b>Lake-view homes</b><span>Fateh Sagar, Pichola and Badi</span></span></button>
      <button class="ptile" data-act="collection" data-v="heritage"><img src="img/haveli-arches.jpg" alt="" loading="lazy"><span class="cap"><b>Havelis &amp; heritage</b><span>Old-city homes with history</span></span></button>
      <button class="ptile" data-act="collection" data-v="villa"><img src="img/pool.jpg" alt="" loading="lazy"><span class="cap"><b>Villas</b><span>Space, gardens, terraces</span></span></button>
      <button class="ptile" data-act="collection" data-v="land"><img src="img/farmland.jpg" alt="" loading="lazy"><span class="cap"><b>Plots &amp; farmland</b><span>With patta and conversion noted</span></span></button>
    </div>
  </div></section>

  <section class="pband">
    <img src="img/jagmandir-night.jpg" alt="" loading="lazy">
    <div class="wrap">
      <span class="eyebrow">For owners, brokers and builders</span>
      <h2>List for free. Pay only when you want more buyers.</h2>
      <p>Spotlight puts your property at the top of its locality with a professional shoot. Full Launch adds a video walkthrough and a reel for Udaipur's local audience.</p>
      <div class="row"><a class="btn btn-gold" href="#post">List your property</a><a class="btn btn-ghost-light" href="#pricing">See plans</a></div>
    </div>
  </section>`;
}

function filterList(){
  const f = S.f;
  return live().filter(l => {
    if (f.purpose && l.purpose !== f.purpose) return false;
    if (f.type === 'land' ? !['plot','farm'].includes(l.type) : (f.type && l.type !== f.type)) return false;
    if (f.loc && l.locality !== f.loc) return false;
    if (f.max && Number(l.price) > Number(f.max)) return false;
    if (f.beds && (f.beds === '4' ? (l.beds||0) < 4 : String(l.beds) !== f.beds)) return false;
    if (f.lake && !l.lakeView) return false;
    if (f.owner && l.lister !== 'owner') return false;
    if (f.video && !l.video) return false;
    if (f.uda && l.patta !== 'UDA approved') return false;
    if (f.heritage && !(l.type === 'haveli' || l.locality === 'Old City')) return false;
    return true;
  }).sort({
    rec:(a,b)=> (featured(b)-featured(a)) || ((b.checkedAt||0)-(a.checkedAt||0)),
    new:(a,b)=> (b.checkedAt||b.createdAt||0)-(a.checkedAt||a.createdAt||0),
    low:(a,b)=> a.price-b.price, high:(a,b)=> b.price-a.price,
    psf:(a,b)=> (psfOf(a)||Infinity)-(psfOf(b)||Infinity)
  }[f.sort] || ((a,b)=>0));
}
function vSearch(){
  const f = S.f, res = filterList();
  const sel = (k, opts) => opts.map(([v,t]) => `<option value="${esc(v)}" ${String(f[k])===String(v)?'selected':''}>${esc(t)}</option>`).join('');
  const budgets = f.purpose === 'rent' ? [['','Any'],['15000','₹15,000 / month'],['30000','₹30,000 / month'],['60000','₹60,000 / month']] : [['','Any'],['5000000','₹50 lakh'],['10000000','₹1 crore'],['20000000','₹2 crore'],['50000000','₹5 crore']];
  const cb = (k,t) => `<label class="check"><input type="checkbox" data-fc="${k}" ${f[k]?'checked':''}> ${t}</label>`;
  return `${phead(f.purpose==='rent'?'Rent in Udaipur':'Buy in Udaipur', `<span class="num">${res.length}</span> ${f.purpose==='rent'?'homes to rent':'properties for sale'}${f.loc?' in '+esc(f.loc):''}`, 'Every listing visited and checked by our team. Featured properties are promoted by their owners and marked.')}
  <div class="wrap layout">
    <aside class="filters" aria-label="Filters">
      <div class="row between"><span class="eyebrow">Refine</span><button class="btn btn-line btn-sm" data-act="clear-filters">Clear</button></div>
      <div class="seg" role="group" aria-label="Buy or rent"><button type="button" data-act="purpose" data-v="sale" aria-pressed="${f.purpose==='sale'}">Buy</button><button type="button" data-act="purpose" data-v="rent" aria-pressed="${f.purpose==='rent'}">Rent</button></div>
      <div class="field"><label for="f-loc">Locality</label><select id="f-loc" class="input" data-f="loc">${sel('loc',[['','All of Udaipur'],...LOCS.map(l=>[l.n,l.n])])}</select></div>
      <div class="field"><label for="f-type">Property</label><select id="f-type" class="input" data-f="type">${sel('type',[['','Any type'],...Object.entries(TYPES),['land','Plots & farmland']])}</select></div>
      <div class="field"><label for="f-max">Budget up to</label><select id="f-max" class="input" data-f="max">${sel('max',budgets)}</select></div>
      <div class="field"><label for="f-beds">Bedrooms</label><select id="f-beds" class="input" data-f="beds">${sel('beds',[['','Any'],['1','1'],['2','2'],['3','3'],['4','4 or more']])}</select></div>
      <fieldset style="border:0;padding:0;margin:0" class="stack"><legend class="lbl" style="margin-bottom:8px">Udaipur specials</legend>
        ${cb('lake','Lake view')}${cb('uda','UDA-approved patta')}${cb('owner','Direct from owner')}${cb('heritage','Havelis &amp; old city')}${cb('video','Video walkthrough')}
      </fieldset>
    </aside>
    <section class="results" aria-label="Results">
      <div class="row between"><span class="muted small">Showing ${res.length} of ${live().filter(l=>l.purpose===f.purpose).length}</span>
        <div class="field" style="min-width:220px"><label for="f-sort">Sort by</label><select id="f-sort" class="input" data-f="sort">${sel('sort',[['rec','Recommended'],['new','Newest checked'],['low','Price, low to high'],['high','Price, high to low'],['psf','Best value per sq ft']])}</select></div></div>
      ${dbNotice()}
      ${res.length ? `<div class="grid">${res.map(card).join('')}</div>` : (S.dbReady ? emptyState('Nothing matches yet','Try removing a filter, or check back soon. New properties go live every week.','<button class="btn btn-line" data-act="clear-filters">Clear filters</button>') : '')}
    </section>
  </div>`;
}

function vProp(){
  const l = S.listings.find(x => x.id === S.param);
  if (!l) return `<div class="wrap section">${S.dbReady ? emptyState('This property is no longer listed','It may have been sold or taken down by the owner.','<a class="btn btn-gold" href="#search">Browse properties</a>') : dbNotice()}</div>`;
  const mine = S.me.canEdit || (S.me.id && l.ownerId === S.me.id);
  if (l.status !== 'live' && !mine) return `<div class="wrap section">${emptyState('This property is waiting for its check','It goes live once our team verifies it.','<a class="btn btn-gold" href="#search">Browse live properties</a>')}</div>`;
  const ph = photos(l), p = psfOf(l), sv = !!S.saved[l.id], c = l.checks || {};
  const peers = live().filter(x => x.id !== l.id && x.locality === l.locality && psfOf(x)).map(psfOf);
  let fair = '';
  if (p && peers.length >= 1){
    const lo = Math.min(...peers, p), hi = Math.max(...peers, p), avg = peers.reduce((a,b)=>a+b,0)/peers.length, pos = hi===lo ? 50 : (p-lo)/(hi-lo)*100, diff = Math.round((p/avg-1)*100);
    fair = `<div class="panel"><span class="eyebrow">Price check</span><h2>Is the price fair?</h2>
      <p>This property asks <b class="num">${inr(p)} per sq ft</b>. ${peers.length===1?'The other sale listing':'The '+peers.length+' other sale listings'} in ${esc(l.locality)} average <b class="num">${inr(avg)}</b>, so this one is <b>${Math.abs(diff)}% ${diff>=0?'above':'below'}</b> the local average.</p>
      <div class="scale" aria-hidden="true"><i style="left:${pos.toFixed(1)}%"></i></div>
      <div class="row between small muted num"><span>${inr(lo)}</span><span>${inr(hi)}</span></div></div>`;
  }
  const similar = live().filter(x => x.id !== l.id && x.purpose === l.purpose && (x.locality === l.locality || x.type === l.type)).slice(0,3);
  const phd = digits(l.phone).slice(-10);
  const gal = ph.slice(0,3);
  return `<div class="wrap">
    <nav aria-label="Breadcrumb" class="small muted" style="padding-top:22px"><a href="#search">Properties</a> &nbsp;/&nbsp; <a href="#search" data-act="loc" data-v="${esc(l.locality)}">${esc(l.locality)}</a></nav>
    ${l.status !== 'live' ? `<div class="note" style="margin-top:12px">Only you and the Buy &amp; Sell Udaipur team can see this page. Status: ${esc(l.status)}.</div>` : ''}
    ${gal.length ? `<div class="gallery ${gal.length===1?'one':gal.length===2?'two':''}">${gal.map((src,i)=>`<div class="g"><img src="${esc(src)}" alt="${i?'':esc(l.title)}" ${i?'loading="lazy"':''}>${i===0?`<div class="badges">${featured(l)?'<span class="b b-feat">Featured</span>':''}${l.sample?'<span class="b b-sample">Sample</span>':''}</div>`:''}</div>`).join('')}</div>`
      : `<div class="gallery one"><div class="g">${photoBox(l)}</div></div>`}
    <div class="detail">
      <div class="detail-main">
        <div class="stack" style="gap:14px">
          <span class="eyebrow">${esc(l.locality)}, Udaipur · ${esc(TYPES[l.type]||'')}</span>
          <h1 style="font-size:clamp(2.1rem,4.4vw,3.4rem)">${esc(l.title)}</h1>
          <div class="tags">${l.lakeView?'<span class="tag">Lake view</span>':''}${l.patta&&l.patta!=='Not applicable'?`<span class="tag">${esc(l.patta)}</span>`:''}${l.video?'<span class="tag">Video walkthrough</span>':''}<span class="tag">${esc(LISTER[l.lister]||'Owner')}</span></div>
          <div class="row" style="margin-top:4px"><button class="btn btn-line btn-sm" data-act="save" data-id="${esc(l.id)}" aria-pressed="${sv}">${sv?'♥ Saved':'♡ Save'}</button>
            <a class="btn btn-line btn-sm" href="https://wa.me/?text=${encodeURIComponent(l.title + ' · ' + priceLabel(l) + ' · buyandselludaipur.in')}" target="_blank" rel="noopener">Share on WhatsApp</a></div>
        </div>
        <div class="facts num">
          ${[['Price',priceLabel(l)],['Per sq ft',p?inr(p):'—'],['Bedrooms',l.beds||'—'],['Bathrooms',l.baths||'—'],['Area',l.area?Number(l.area).toLocaleString('en-IN')+' sq ft':'—'],['Title',l.patta||'—']].map(([k,v])=>`<div class="fact"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}
        </div>
        ${l.description ? `<div class="stack"><span class="eyebrow">About the property</span><p style="white-space:pre-line;max-width:66ch;font-size:1.05rem">${esc(l.description)}</p></div>` : ''}
        <div class="panel"><div class="row between"><div><span class="eyebrow">Our verification</span><h2>Verified in person</h2></div><span class="muted small">${l.checkedAt ? 'Checked ' + dateStr(l.checkedAt) : 'Not checked yet'}</span></div>
          ${CHECKS.map(([k,t,d]) => `<div class="ck"><i class="${c[k]?'y':'n'}">${c[k]?'✓':'–'}</i><div><b style="font-weight:500">${t}</b><p class="muted small">${c[k] ? d : (k==='rera' && l.lister==='owner' ? 'Not needed for a resale home sold by its owner.' : 'Not confirmed for this listing.')}</p></div></div>`).join('')}
          ${l.rera && l.rera !== 'Resale' ? `<div class="kv"><span>RERA number</span><span class="num">${esc(l.rera)}</span></div>` : ''}
          <div class="row between" style="border-top:1px solid var(--line);padding-top:14px"><span class="muted small">Want a lawyer to review the papers before you pay a token amount?</span><button class="btn btn-line btn-sm" data-act="checkout" data-item="title" data-listing="${esc(l.id)}">Book a title check · ${inr(CATALOG.title.price)}</button></div>
        </div>
        ${fair}
        ${l.purpose==='sale' ? `<div class="panel" id="emi-panel">${emiBlock(l)}</div>` : ''}
        ${similar.length ? `<div class="stack" style="gap:20px"><span class="eyebrow">You may also like</span><div class="grid">${similar.map(card).join('')}</div></div>` : ''}
      </div>
      <aside class="detail-side">
        <div class="contact">
          <span class="eyebrow">${l.purpose==='rent'?'Monthly rent':'Asking price'}</span>
          <span class="price num">${priceLabel(l)}</span>
          ${l.purpose==='sale' ? `<span class="muted small num">EMI about ${inr(emi(l.price*0.8,8.5,20))} / month with 20% down</span>` : ''}
          <div style="border-top:1px solid var(--navy-line);padding-top:12px" class="stack">
            <span class="muted small">Listed by ${esc((LISTER[l.lister]||'owner').toLowerCase())}</span><b style="font-weight:500">${esc(l.contactName||'Lister')}</b>
            ${S.phoneShown[l.id] ? `<span class="num" style="font-size:1.25rem;user-select:all">+91 ${esc(phd)}</span><a class="btn btn-gold" href="https://wa.me/91${esc(phd)}?text=${encodeURIComponent('Hello, I saw "' + l.title + '" on buyandselludaipur.in.')}" target="_blank" rel="noopener">Message on WhatsApp</a>`
              : `<button class="btn btn-gold" data-act="show-phone" data-id="${esc(l.id)}">Show phone number</button>`}
          </div>
        </div>
        <div class="panel">
          ${S.sentEnq[l.id] ? `<h2>Request sent</h2><p class="muted">The ${esc((LISTER[l.lister]||'owner').toLowerCase())} sees your request in their dashboard and will call you.</p>`
          : `<h2 style="font-size:1.6rem">Arrange a visit</h2>
          <form class="stack" data-form="enquiry" data-id="${esc(l.id)}">
            <div class="field"><label for="e-name">Your name</label><input id="e-name" class="input" required maxlength="60" autocomplete="name"></div>
            <div class="field"><label for="e-phone">Mobile number</label><input id="e-phone" class="input" required inputmode="tel" maxlength="14" autocomplete="tel"></div>
            <div class="field"><label for="e-day">Preferred day</label><input id="e-day" class="input" type="date"></div>
            <div class="field"><label for="e-msg">Message</label><textarea id="e-msg" class="input" maxlength="400" style="min-height:80px" placeholder="Optional"></textarea></div>
            <p class="err" id="e-err" hidden></p>
            <button class="btn btn-ink" type="submit">Request a visit</button>
          </form>`}
        </div>
        <p class="small muted">Listed ${dateStr(l.createdAt)} · <span class="num">${l.views||0}</span> views</p>
      </aside>
    </div>
  </div>`;
}
function emiBlock(l){
  const c = S.emiCfg, loan = l.price*(1-c.down/100), m = emi(loan,c.rate,c.yrs), tot = m*c.yrs*12;
  return `<span class="eyebrow">Finance</span><h2>Your monthly EMI</h2>
    <div class="field"><div class="row between"><label for="emi-down">Down payment</label><b class="num">${c.down}% · ${shortInr(l.price*c.down/100)}</b></div><input id="emi-down" type="range" min="10" max="60" step="5" value="${c.down}" data-emi="down"></div>
    <div class="field"><div class="row between"><label for="emi-rate">Interest rate</label><b class="num">${c.rate}% a year</b></div><input id="emi-rate" type="range" min="7" max="12" step="0.1" value="${c.rate}" data-emi="rate"></div>
    <div class="field"><div class="row between"><label for="emi-yrs">Tenure</label><b class="num">${c.yrs} years</b></div><input id="emi-yrs" type="range" min="5" max="30" step="1" value="${c.yrs}" data-emi="yrs"></div>
    <div class="row num" style="gap:36px;border-top:1px solid var(--line);padding-top:16px">
      <div><span class="lbl">Monthly EMI</span><div style="font-family:var(--f-display);font-size:2.2rem;color:var(--gold-text);font-weight:600;line-height:1.1">${inr(m)}</div></div>
      <div><span class="lbl">Loan</span><div><b style="font-weight:500">${shortInr(loan)}</b></div></div>
      <div><span class="lbl">Total interest</span><div><b style="font-weight:500">${shortInr(tot-loan)}</b></div></div>
    </div>`;
}

const PLAN_COPY = {
  free:{name:'Essential', price:0, unit:'per listing', items:['Live for 30 days','One photo of your own','Visit requests to your dashboard and WhatsApp','In-person verification included']},
  spotlight:{name:'Spotlight', price:1499, unit:'per listing', ribbon:'Most chosen', items:['Live for 45 days','Featured at the top of your locality','Professional photo shoot','Featured mark on every card']},
  launch:{name:'Full Launch', price:4999, unit:'per listing', items:['Live for 90 days','Everything in Spotlight','Video walkthrough by our team','Reel for Udaipur\'s local audience','Home page placement for 7 days']}
};
function planCard(k, cur){ const p = PLAN_COPY[k]; return `<button type="button" class="plan" data-act="post-plan" data-v="${k}" aria-pressed="${cur===k}">${p.ribbon?`<span class="ribbon">${p.ribbon}</span>`:''}<h3>${p.name}</h3><div class="amt num">${p.price?inr(p.price):'Free'} <small>${p.price?p.unit:''}</small></div><ul>${p.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></button>`; }

function vPost(){
  const P = S.post, d = P.d, e = P.errors;
  if (P.doneId){
    const l = S.listings.find(x => x.id === P.doneId);
    return `${phead('Thank you','Your property is in for checking')}<div class="wrap section"><div class="panel" style="max-width:640px;margin:0 auto">
      <p>Our team will call ${esc(d.contactName || 'you')} to confirm ownership and fix a time for photographs. The listing goes live as soon as the check is done.</p>
      ${l && l.plan !== 'free' ? `<p><span class="pill p-plan">${esc(CATALOG[l.plan]?.name||'')} active</span></p>` : ''}
      <div class="row"><a class="btn btn-gold" href="#dashboard">Go to my listings</a><button class="btn btn-line" data-act="post-again">List another property</button></div></div></div>`;
  }
  const opt = (arr, v) => arr.map(([k,t]) => `<option value="${esc(k)}" ${String(v)===String(k)?'selected':''}>${esc(t)}</option>`).join('');
  const err = k => e[k] ? `<span class="err">${esc(e[k])}</span>` : '';
  let body = '';
  if (P.step === 1){
    body = `<div class="seg" role="group" aria-label="Sell or rent out"><button type="button" data-act="post-purpose" data-v="sale" aria-pressed="${d.purpose==='sale'}">Sell</button><button type="button" data-act="post-purpose" data-v="rent" aria-pressed="${d.purpose==='rent'}">Rent out</button></div>
    <div class="fields"><div class="field"><label for="p-type">Property type</label><select id="p-type" class="input" data-p="type">${opt(Object.entries(TYPES), d.type)}</select></div>
      <div class="field"><label for="p-loc">Locality</label><select id="p-loc" class="input" data-p="locality">${opt(LOCS.map(l=>[l.n,l.n]), d.locality)}</select></div></div>
    <div class="field"><label for="p-title">Listing title</label><input id="p-title" class="input" data-p="title" maxlength="80" value="${esc(d.title)}" placeholder="e.g. 3 BHK villa with terrace near Bhuwana main road">${err('title')}</div>
    <div class="fields">
      <div class="field"><label for="p-price">${d.purpose==='rent'?'Monthly rent (₹)':'Asking price (₹)'}</label><input id="p-price" class="input num" data-p="price" inputmode="numeric" value="${esc(d.price)}" placeholder="${d.purpose==='rent'?'18000':'6800000'}">${err('price')}<span class="muted small num" id="p-price-hint">${Number(digits(d.price)) ? shortInr(Number(digits(d.price))) : ''}</span></div>
      <div class="field"><label for="p-area">${['plot','farm'].includes(d.type)?'Plot area (sq ft)':'Built-up area (sq ft)'}</label><input id="p-area" class="input num" data-p="area" inputmode="numeric" value="${esc(d.area)}">${err('area')}</div>
      <div class="field"><label for="p-beds">Bedrooms</label><select id="p-beds" class="input" data-p="beds">${opt([['','Not applicable'],['1','1'],['2','2'],['3','3'],['4','4'],['5','5 or more']], d.beds)}</select></div>
      <div class="field"><label for="p-baths">Bathrooms</label><select id="p-baths" class="input" data-p="baths">${opt([['','Not applicable'],['1','1'],['2','2'],['3','3'],['4','4 or more']], d.baths)}</select></div>
    </div>`;
  } else if (P.step === 2){
    body = `<div class="fields">
      <div class="field"><label for="p-patta">Patta / title</label><select id="p-patta" class="input" data-p="patta">${opt(PATTA.map(x=>[x,x]), d.patta)}</select></div>
      <div class="field"><label for="p-lister">I am listing as</label><select id="p-lister" class="input" data-p="lister">${opt(Object.entries(LISTER), d.lister)}</select></div>
      <div class="field"><label for="p-rera">RERA number</label><input id="p-rera" class="input" data-p="rera" maxlength="40" value="${esc(d.rera)}" placeholder="${d.lister==='owner'?'Only for new projects':'RAJ/P/… or Resale'}">${err('rera')}</div></div>
    <label class="check"><input type="checkbox" data-pc="lakeView" ${d.lakeView?'checked':''}> The property has a lake view</label>
    <div class="field"><label for="p-desc">Description</label><textarea id="p-desc" class="input" data-p="description" maxlength="1200" placeholder="Floor, facing, parking, water supply, road width, distance to landmarks.">${esc(d.description)}</textarea></div>
    <div class="field"><label for="p-photo">Main photo (optional, our team photographs the rest)</label><input id="p-photo" type="file" accept="image/*" class="input" style="padding-top:10px">
      ${isPhoto(d.photo) ? `<div class="row"><img src="${d.photo}" alt="Selected photo" style="width:180px"><button type="button" class="btn btn-line btn-sm" data-act="post-photo-clear">Remove photo</button></div>` : ''}<span class="muted small" id="p-photo-msg"></span></div>
    <div class="fields"><div class="field"><label for="p-cname">Contact name</label><input id="p-cname" class="input" data-p="contactName" maxlength="60" value="${esc(d.contactName)}" autocomplete="name">${err('contactName')}</div>
      <div class="field"><label for="p-phone">WhatsApp number</label><input id="p-phone" class="input num" data-p="phone" inputmode="tel" maxlength="14" value="${esc(d.phone)}" autocomplete="tel" placeholder="10-digit mobile">${err('phone')}</div></div>`;
  } else if (P.step === 3){
    body = `<p class="muted">Start free and upgrade any time. Prices are per listing, plus 18% GST.</p><div class="plans">${planCard('free',d.plan)}${planCard('spotlight',d.plan)}${planCard('launch',d.plan)}</div>`;
  } else {
    const price = Number(digits(d.price));
    body = `<div class="row" style="gap:20px;align-items:flex-start;border:1px solid var(--line);padding:16px">
        <div style="flex:0 0 200px">${photoBox({...d, status:'pending'},{noBadges:true})}</div>
        <div class="stack" style="flex:1 1 240px;gap:4px"><span class="loc-line">${esc(d.locality)} · ${esc(TYPES[d.type])}</span><h3>${esc(d.title)}</h3>
          <span style="font-family:var(--f-display);font-size:1.8rem;font-weight:600" class="num">${d.purpose==='rent'?inr(price)+' / month':shortInr(price)}</span>
          <span class="muted small">${esc(LISTER[d.lister])} · ${esc(d.patta)}${d.rera?' · RERA '+esc(d.rera):''}</span>
          <span class="small">Plan: <b style="font-weight:500">${d.plan==='free'?'Essential (free)':esc(CATALOG[d.plan].name)+' · '+inr(CATALOG[d.plan].price*(1+GST))+' incl. GST'}</b></span></div></div>
      <label class="check" style="align-items:flex-start"><input type="checkbox" data-pc="agree" ${d.agree?'checked':''} style="margin-top:4px"> I own this property or am authorised by the owner to list it, and the details above are correct.</label>${err('agree')}
      ${!S.db ? '<div class="note">Online listing opens soon. Until then, email your property details to buyselludaipur@gmail.com.</div>' : ''}`;
  }
  const names = ['The basics','Details & photo','Choose a plan','Review'];
  return `${phead('List a property · free','Tell Udaipur what you\'re '+(d.purpose==='rent'?'renting out':'selling'),'Four short steps. Our team checks and photographs every property before it goes live.')}
  <div class="wrap section" style="max-width:920px;padding-top:40px">
    <div class="stack" style="gap:24px">
      <ol class="steps">${names.map((n,i)=>`<li ${P.step===i+1?'aria-current="step"':''} class="${P.step>i+1?'done':''}">${P.step>i+1?'✓ ':''}${i+1} · ${n}</li>`).join('')}</ol>
      <form class="panel" data-form="post" novalidate style="gap:18px">${body}
        <div class="row between" style="border-top:1px solid var(--line);padding-top:18px">
          ${P.step>1 ? '<button type="button" class="btn btn-line" data-act="post-back">Back</button>' : '<span></span>'}
          <button type="submit" class="btn ${P.step===4?'btn-gold':'btn-ink'}" ${P.busy?'disabled':''}>${P.step===4 ? (d.plan==='free'?'Submit for checking':'Submit and pay') : 'Continue'}</button>
        </div>
      </form>
    </div></div>`;
}

function vPricing(){
  const pc = (k, title, unit, items, cta, ribbon, dark) => `<div class="plan ${dark?'dark':''}">${ribbon?`<span class="ribbon">${ribbon}</span>`:''}<h3>${title}</h3><div class="amt num">${inr(CATALOG[k].price)} <small>${unit}</small></div><ul>${items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>${cta}</div>`;
  return `${phead('Pricing','Free to list. No brokerage, ever.','Buyers and tenants deal directly with the lister. Buy &amp; Sell Udaipur never takes a commission on a sale or rental. We earn from optional promotion, plans for professionals, and services. Prices exclude 18% GST.')}
  <div class="wrap section stack" style="gap:56px">
    <div class="stack" style="gap:20px"><div><span class="eyebrow">For property owners</span><h2>Sell or rent out your home</h2></div>
      <div class="plans">
        <div class="plan"><h3>Essential</h3><div class="amt">Free</div><ul>${PLAN_COPY.free.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul><a class="btn btn-line" href="#post">List free</a></div>
        ${pc('spotlight','Spotlight','per listing',PLAN_COPY.spotlight.items,'<a class="btn btn-gold" href="#post" data-act="post-with" data-v="spotlight">List with Spotlight</a>','Most chosen',true)}
        ${pc('launch','Full Launch','per listing',PLAN_COPY.launch.items,'<a class="btn btn-ink" href="#post" data-act="post-with" data-v="launch">List with Full Launch</a>')}
      </div></div>
    <div class="stack" style="gap:20px"><div><span class="eyebrow">For brokers and agencies</span><h2>Monthly plans</h2></div>
      <div class="plans">
        ${pc('agent','Agent','per month',['Up to 15 live listings','Verified agent mark with your RERA number','Lead dashboard with WhatsApp replies','One Spotlight credit a month'],'<button class="btn btn-ink" data-act="checkout" data-item="agent">Subscribe</button>')}
        ${pc('agency','Agency','per month',['Up to 50 live listings','Agency page with your team and listings','Four Spotlight credits a month','Priority in locality search','Monthly enquiry report'],'<button class="btn btn-gold" data-act="checkout" data-item="agency">Subscribe</button>','Best value',true)}
      </div></div>
    <div class="stack" style="gap:20px"><div><span class="eyebrow">For builders and local businesses</span><h2>Launches and sponsorship</h2></div>
      <div class="plans">
        ${pc('builder','Project launch','per project per month',['Project page with RERA number, floor plans and price list','Top banner in the project\'s locality','Two reels a month with Udaipur creators','Site-visit booking and lead export'],'<button class="btn btn-ink" data-act="checkout" data-item="builder">Start a launch</button>')}
        ${pc('adslot','Sponsored slot','per month',['For banks, interior studios, movers and furniture stores','One slot on property pages in chosen localities','Monthly report of views and clicks'],'<button class="btn btn-line" data-act="checkout" data-item="adslot">Book a slot</button>')}
      </div></div>
    <div class="stack" style="gap:20px"><div><span class="eyebrow">Add-ons</span><h2>Services, when you need them</h2></div>
      <div class="tbl-wrap"><table><thead><tr><th>Service</th><th>For</th><th class="r">Price</th><th></th></tr></thead><tbody>
      ${['boost','shoot','video','title'].map(k => `<tr><td>${esc(CATALOG[k].name)}</td><td class="muted">${esc(CATALOG[k].who)}</td><td class="r num">${inr(CATALOG[k].price)}</td><td class="r"><button class="btn btn-line btn-sm" data-act="checkout" data-item="${k}">Buy</button></td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="panel" style="flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:center"><div><span class="eyebrow">Questions about a plan?</span><h3>Write to us and we'll reply within a working day</h3></div><a class="btn btn-ink" href="mailto:buyselludaipur@gmail.com" style="user-select:all">buyselludaipur@gmail.com</a></div>
  </div>`;
}

function vDashboard(){
  if (!S.me.id) return `${phead('My listings','Sign in to see your listings')}<div class="wrap section">${emptyState('Your listings appear here','Owner accounts are coming soon. Until then, email buyselludaipur@gmail.com about your listing.','<a class="btn btn-gold" href="#post">List a property</a>')}</div>`;
  const mine = S.listings.filter(l => l.ownerId === S.me.id).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const ids = new Set(mine.map(l=>l.id));
  const enq = S.enquiries.filter(e => ids.has(e.listingId)).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const myOrders = S.orders.filter(o => o.buyerId === S.me.id).sort((a,b)=>b.createdAt-a.createdAt);
  return `${phead('My listings','How your properties are doing')}
  <div class="wrap section stack" style="gap:28px;padding-top:40px">
    <div class="kpis num">
      <div class="kpi"><span>Live</span><b>${mine.filter(l=>l.status==='live').length}</b></div>
      <div class="kpi"><span>Waiting for check</span><b>${mine.filter(l=>l.status==='pending').length}</b></div>
      <div class="kpi"><span>Total views</span><b>${mine.reduce((a,l)=>a+(l.views||0),0).toLocaleString('en-IN')}</b></div>
      <div class="kpi"><span>Visit requests</span><b>${enq.length}</b></div>
    </div>
    <div class="row between"><h2>Your properties</h2><a class="btn btn-gold" href="#post">List another property</a></div>
    ${mine.length ? `<div class="queue">${mine.map(l => { const ec = enq.filter(e=>e.listingId===l.id).length; return `<div class="qi">${photoBox(l)}<div class="body">
      <div class="row" style="gap:8px"><span class="pill p-${esc(l.status)}">${l.status==='live'?'Live':l.status==='pending'?'Waiting for check':'Not approved'}</span>${featured(l)?`<span class="pill p-plan">${(l.boostedUntil||0)>now() && !((l.featuredUntil||0)>now())?'Boosted':esc(CATALOG[l.plan]?.name||'Featured')} until ${dateStr(Math.max(l.featuredUntil||0,l.boostedUntil||0))}</span>`:''}</div>
      <a href="#p-${esc(l.id)}" style="text-decoration:none;color:var(--ink)"><h3>${esc(l.title)}</h3></a>
      <span class="muted small num">${priceLabel(l)} · ${esc(l.locality)} · listed ${dateStr(l.createdAt)}</span>
      <span class="small num">${l.views||0} views · ${ec} visit request${ec===1?'':'s'}</span>
      ${l.status==='rejected' && l.rejectNote ? `<span class="err">Reason: ${esc(l.rejectNote)}</span>` : ''}
      <div class="row" style="gap:8px;margin-top:6px">
        ${l.status==='live' ? `<button class="btn btn-line btn-sm" data-act="reconfirm" data-id="${esc(l.id)}">Still available</button>` : ''}
        ${!featured(l) ? `<button class="btn btn-gold btn-sm" data-act="checkout" data-item="spotlight" data-listing="${esc(l.id)}">Upgrade to Spotlight · ${inr(1499)}</button>` : ''}
        <button class="btn btn-line btn-sm" data-act="checkout" data-item="boost" data-listing="${esc(l.id)}">Boost 7 days · ${inr(299)}</button>
      </div>${l.confirmedAt ? `<span class="muted small">You confirmed availability ${ago(l.confirmedAt)}</span>` : ''}</div></div>`; }).join('')}</div>`
      : emptyState('You have no listings yet','List your first property free. Our team checks it and it goes live within a few days.','<a class="btn btn-gold" href="#post">List a property</a>')}
    <div class="stack"><h2>Visit requests</h2>
      ${enq.length ? `<div class="tbl-wrap"><table><thead><tr><th>When</th><th>Name</th><th>Phone</th><th>Property</th><th>Preferred day</th><th>Message</th></tr></thead><tbody>
        ${enq.map(e => { const l = mine.find(x=>x.id===e.listingId); const ph = digits(e.phone).slice(-10); return `<tr><td class="num">${ago(e.createdAt)}</td><td>${esc(e.name)}</td><td class="num"><a href="https://wa.me/91${esc(ph)}" target="_blank" rel="noopener">+91 ${esc(ph)}</a></td><td>${esc(l?.title||'')}</td><td class="num">${esc(e.day||'—')}</td><td>${esc(e.message||'')}</td></tr>`; }).join('')}
      </tbody></table></div>` : '<p class="muted">Requests from buyers and tenants show here.</p>'}</div>
    ${myOrders.length ? `<div class="stack"><h2>Payments</h2><div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Item</th><th class="r">Total</th><th>Status</th></tr></thead><tbody>
      ${myOrders.map(o=>`<tr><td class="num">${dateStr(o.createdAt)}</td><td>${esc(o.name)}</td><td class="r num">${inr(o.total)}</td><td><span class="pill p-pending">Test payment</span></td></tr>`).join('')}</tbody></table></div></div>` : ''}
  </div>`;
}

function vAdmin(){
  if (!S.me.canEdit) return `<div class="wrap section">${emptyState('Buy &amp; Sell Udaipur team only','This area is for the people who run Buy &amp; Sell Udaipur.','<a class="btn btn-gold" href="#home">Back to home</a>')}</div>`;
  const pend = S.listings.filter(l=>l.status==='pending').sort((a,b)=>(a.createdAt||0)-(b.createdAt||0));
  const rev = S.orders.reduce((a,o)=>a+(o.base||0),0), t = S.adminTab;
  const tab = (k,n) => `<button role="tab" aria-selected="${t===k}" data-act="admin-tab" data-v="${k}">${n}</button>`;
  let body = '';
  if (t === 'queue'){
    body = pend.length ? `<div class="queue">${pend.map(l => { const dr = S.checkDraft[l.id] || {}, ticked = CHECKS.filter(([k]) => dr[k]).length; return `<div class="qi">${photoBox(l)}<div class="body">
      <div class="row between"><h3>${esc(l.title)}</h3><span class="muted small">waiting ${ago(l.createdAt).replace(' ago','')}</span></div>
      <span class="small num">${priceLabel(l)} · ${esc(l.locality)} · ${esc(TYPES[l.type])} · ${esc(LISTER[l.lister])}${l.plan!=='free'?` · <span class="pill p-plan">${esc(CATALOG[l.plan]?.name||'')} paid</span>`:''}</span>
      <span class="small muted num">${esc(l.contactName)} · +91 ${esc(digits(l.phone).slice(-10))} · ${esc(l.patta)}${l.rera?' · RERA '+esc(l.rera):''}</span>
      <fieldset style="border:1px solid var(--line);padding:10px 14px;margin:4px 0" class="stack"><legend class="lbl">Verification check</legend>${CHECKS.map(([k,n]) => `<label class="check"><input type="checkbox" data-chk="${esc(l.id)}" data-k="${k}" ${dr[k]?'checked':''}> ${n}</label>`).join('')}</fieldset>
      <div class="field"><label for="rn-${esc(l.id)}">Note to lister if not approved</label><input id="rn-${esc(l.id)}" class="input" data-rn="${esc(l.id)}" maxlength="160" value="${esc(S.rejectNote[l.id]||'')}" placeholder="e.g. Patta copy does not match the owner's name"></div>
      <div class="row"><button class="btn btn-gold btn-sm" data-act="approve" data-id="${esc(l.id)}" ${ticked<3?'disabled':''}>Approve and publish (${ticked}/5)</button><button class="btn btn-danger btn-sm" data-act="reject" data-id="${esc(l.id)}">Don't approve</button><a class="btn btn-line btn-sm" href="#p-${esc(l.id)}">Preview</a></div>
      <span class="muted small">Tick at least three checks, including ownership papers, photos and availability.</span></div></div>`; }).join('')}</div>` : emptyState('The queue is clear','New properties from owners and brokers appear here for checking.');
  } else if (t === 'all'){
    const samples = S.listings.filter(l=>l.sample).length;
    body = `<div class="row between"><span class="muted small">${S.listings.length} listings in total</span>
      ${samples ? (S.confirmDel==='samples' ? `<span class="row" style="gap:8px"><span class="small">Delete ${samples} sample listings?</span><button class="btn btn-danger btn-sm" data-act="del-samples">Yes, delete</button><button class="btn btn-line btn-sm" data-act="cancel-del">Cancel</button></span>` : `<button class="btn btn-line btn-sm" data-act="ask-del" data-v="samples">Remove sample listings (${samples})</button>`) : ''}</div>
      <div class="tbl-wrap"><table><thead><tr><th>Property</th><th>Locality</th><th class="r">Price</th><th>Status</th><th>Plan</th><th class="r">Views</th><th></th></tr></thead><tbody>
      ${S.listings.slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(l => `<tr><td><a href="#p-${esc(l.id)}">${esc(l.title)}</a>${l.sample?' <span class="pill p-pending">Sample</span>':''}</td><td>${esc(l.locality)}</td><td class="r num">${priceLabel(l)}</td><td><span class="pill p-${esc(l.status)}">${esc(l.status)}</span></td><td>${featured(l)?'<span class="pill p-plan">Featured</span>':esc(CATALOG[l.plan]?.name||'Free')}</td><td class="r num">${l.views||0}</td>
        <td class="r" style="white-space:nowrap">${l.status==='live'?`<button class="btn btn-line btn-sm" data-act="unpublish" data-id="${esc(l.id)}">Unpublish</button>`:''} ${S.confirmDel===l.id ? `<button class="btn btn-danger btn-sm" data-act="del" data-id="${esc(l.id)}">Confirm delete</button>` : `<button class="btn btn-line btn-sm" data-act="ask-del" data-v="${esc(l.id)}">Delete</button>`}</td></tr>`).join('')}
      </tbody></table></div>`;
  } else if (t === 'orders'){
    const byItem = {}; S.orders.forEach(o => { byItem[o.item] = (byItem[o.item]||0) + (o.base||0); });
    body = `<div class="note">Payments are in test mode: no money moves. Connect Razorpay or Cashfree when the site goes live.</div>
      ${Object.keys(byItem).length ? `<div class="kpis num">${Object.entries(byItem).map(([k,v])=>`<div class="kpi"><span>${esc(CATALOG[k]?.name||k)}</span><b>${inr(v)}</b></div>`).join('')}</div>` : '<p class="muted">No orders yet.</p>'}
      ${S.orders.length ? `<div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Item</th><th>Listing</th><th>Method</th><th class="r">Amount</th><th class="r">GST</th><th class="r">Total</th></tr></thead><tbody>
      ${S.orders.slice().sort((a,b)=>b.createdAt-a.createdAt).map(o=>`<tr><td class="num">${dateStr(o.createdAt)}</td><td>${esc(o.name)}</td><td>${esc(S.listings.find(l=>l.id===o.listingId)?.title||'—')}</td><td>${esc(o.method)}</td><td class="r num">${inr(o.base)}</td><td class="r num">${inr(o.gst)}</td><td class="r num">${inr(o.total)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  } else {
    body = S.enquiries.length ? `<div class="tbl-wrap"><table><thead><tr><th>When</th><th>Name</th><th>Phone</th><th>Property</th><th>Day</th><th>Message</th></tr></thead><tbody>
      ${S.enquiries.slice().sort((a,b)=>b.createdAt-a.createdAt).map(e=>`<tr><td class="num">${ago(e.createdAt)}</td><td>${esc(e.name)}</td><td class="num">+91 ${esc(digits(e.phone).slice(-10))}</td><td>${esc(S.listings.find(l=>l.id===e.listingId)?.title||'—')}</td><td>${esc(e.day||'—')}</td><td>${esc(e.message||'')}</td></tr>`).join('')}</tbody></table></div>` : emptyState('No visit requests yet','Requests from property pages appear here.');
  }
  return `${phead('Buy &amp; Sell Udaipur team','Admin')}
  <div class="wrap section stack" style="gap:24px;padding-top:40px">
    <div class="kpis num"><div class="kpi"><span>Waiting for check</span><b>${pend.length}</b></div><div class="kpi"><span>Live listings</span><b>${live().length}</b></div><div class="kpi"><span>Visit requests</span><b>${S.enquiries.length}</b></div><div class="kpi"><span>Booked (test, ex-GST)</span><b>${inr(rev)}</b></div></div>
    <div class="tabs-line" role="tablist">${tab('queue','Verification ('+pend.length+')')}${tab('all','All listings')}${tab('orders','Orders')}${tab('enq','Visit requests')}</div>
    ${body}
  </div>`;
}

const SIM_ROWS = [['grp','Owners · per listing'],['spotlight','Spotlight upgrades a month'],['launch','Full Launch upgrades a month'],['grp','Professionals'],['agent','Agent subscribers'],['agency','Agency subscribers'],['builder','Builder projects running'],['grp','Add-ons and ads · a month'],['boost','Boosts sold'],['shoot','Photo shoots sold'],['video','Video tours sold'],['title','Title checks sold'],['adslot','Sponsored slots booked'],['grp','Costs'],['fixed','Fixed monthly costs (₹)']];
const UNIT_COST = {spotlight:400, launch:1800, agent:0, agency:300, builder:6000, boost:0, shoot:400, video:1200, title:2000, adslot:0};
function simCalc(){ const s = S.sim; let rev = 0, cost = 0; const rows = []; Object.keys(UNIT_COST).forEach(k => { const q = Math.max(0, Number(s[k])||0), r = q*CATALOG[k].price; rev += r; cost += q*UNIT_COST[k]; rows.push([k,r]); }); const fixed = Math.max(0, Number(s.fixed)||0); return {rows, rev, cost, fixed, profit: rev-cost-fixed}; }
function simOut(){
  const c = simCalc(), mx = Math.max(1, ...c.rows.map(r=>r[1]));
  return `<div class="kpis num"><div class="kpi"><span>Monthly revenue</span><b>${shortInr(c.rev)}</b></div><div class="kpi"><span>Annual run-rate</span><b>${shortInr(c.rev*12)}</b></div><div class="kpi"><span>Monthly profit</span><b style="color:${c.profit>=0?'var(--ok)':'var(--bad)'}">${c.profit<0?'−':''}${shortInr(Math.abs(c.profit))}</b></div></div>
    <div class="panel"><span class="eyebrow">Revenue by stream, per month (ex-GST)</span><div class="bars">${c.rows.slice().sort((a,b)=>b[1]-a[1]).map(([k,v]) => `<div class="bar"><span>${esc(CATALOG[k].name)}</span><span class="t"><i style="width:${(v/mx*100).toFixed(1)}%"></i></span><span class="v num">${inr(v)}</span></div>`).join('')}</div>
      <div class="kv num"><span>Direct costs (shoots, videos, partner fees)</span><span>${inr(c.cost)}</span></div><div class="kv num"><span>Fixed costs (team, office, hosting)</span><span>${inr(c.fixed)}</span></div><div class="kv num"><span><b style="font-weight:500">Profit before tax</b></span><span><b style="font-weight:500">${c.profit<0?'−':''}${inr(Math.abs(c.profit))}</b></span></div>
      <p class="muted small">GST of 18% is collected on top of every price and passed to the government, so it is left out here.</p></div>`;
}
function vBusiness(){
  if (!S.me.canEdit) return `<div class="wrap section">${emptyState('Buy &amp; Sell Udaipur team only','The revenue model is visible to the people who run Buy &amp; Sell Udaipur.','<a class="btn btn-gold" href="#home">Back to home</a>')}</div>`;
  const booked = S.orders.reduce((a,o)=>a+(o.base||0),0);
  const streams = [
    ['Owner promotion','Owners selling or renting','Spotlight ₹1,499 · Full Launch ₹4,999 per listing','Listing stays free. Owners pay once to be featured, get a shoot, or a video and reel. This is where the Shades of Udaipur audience turns into revenue.'],
    ['Broker & agency plans','Brokers and agencies','Agent ₹1,999 · Agency ₹4,999 a month','Recurring revenue. Brokers list most of any city\'s stock, so they are the base of supply and the steadiest income.'],
    ['Builder launches','Builders with RERA projects','₹24,999 per project a month','The biggest ticket: a project page, locality banner, creator reels and site-visit bookings while the project sells.'],
    ['Add-on services','Any lister, and buyers','Boost ₹299 · Shoot ₹999 · Video ₹2,499 · Title check ₹2,999','Pay-as-you-go extras. Title checks run with a partner advocate; Buy &amp; Sell Udaipur keeps the margin.'],
    ['Sponsored slots','Banks, interiors, movers, furniture','₹7,500 a month per slot','Local businesses reaching people who are about to move. Shown on property pages, clearly marked.'],
    ['Partner referrals','Lenders, lawyers, interior firms','Referral fee per closed lead','Home-loan and service referrals from visit requests. Rates are agreed with each partner, so they are not in the simulator.']
  ];
  const inp = ([k,label]) => k==='grp' ? `<span class="grp">${esc(label)}</span>` : `<label for="sim-${k}">${esc(label)}${CATALOG[k]?` <span class="muted small">· ${inr(CATALOG[k].price)}</span>`:''}</label><input id="sim-${k}" class="input num" type="number" min="0" step="${k==='fixed'?'5000':'1'}" value="${esc(S.sim[k])}" data-sim="${k}">`;
  return `${phead('Buy &amp; Sell Udaipur team · revenue model','How Buy &amp; Sell Udaipur makes money','Listing and searching stay free, and Buy &amp; Sell Udaipur never takes brokerage. Income comes from six streams priced for a Udaipur-sized market. Change the volumes to see what a month looks like.')}
  <div class="wrap section stack" style="gap:56px;padding-top:48px">
    <div class="streams">${streams.map(([t,w,p,d]) => `<div class="stream"><span class="who">${w}</span><h3>${t}</h3><b class="num">${p}</b><p class="muted small">${d}</p></div>`).join('')}</div>
    <div class="stack" style="gap:18px"><div><span class="eyebrow">Simulator</span><h2>A month at Buy &amp; Sell Udaipur</h2><p class="muted">Default volumes are a month-12 target, not a forecast. Booked so far on this site (test payments): <b class="num">${inr(booked)}</b>.</p></div>
      <div class="sim"><div class="sim-in">${SIM_ROWS.map(inp).join('')}<button class="btn btn-line btn-sm" data-act="sim-reset" style="grid-column:1/-1;justify-self:start">Reset to defaults</button></div><div class="sim-out" id="sim-out">${simOut()}</div></div></div>
    <div class="stack" style="gap:18px"><div><span class="eyebrow">Launch plan</span><h2>The first twelve months</h2></div><div class="phases">
      <div class="panel"><span class="eyebrow">Months 1–3 · supply</span><h3>Fill the collection</h3><p class="muted small">Everything free. Sign up owners and 20–30 active Udaipur brokers, check every listing in person, and photograph the best. Shades of Udaipur promotes the launch.</p></div>
      <div class="panel"><span class="eyebrow">Months 4–6 · first revenue</span><h3>Switch on promotion</h3><p class="muted small">Spotlight, Full Launch and boosts go live. Brokers with more than five listings move to the Agent plan. Locality price insights bring buyers back.</p></div>
      <div class="panel"><span class="eyebrow">Months 7–12 · scale</span><h3>Builders and sponsors</h3><p class="muted small">Sell project launches to builders with RERA projects, open sponsored slots, and sign referral deals with lenders and advocates.</p></div>
    </div></div>
  </div>`;
}

/* ---------- modal ---------- */
function openCheckout(item, listingId){ S.modal = {item, listingId: listingId || null, stage:'review', method:'UPI'}; renderModal(); }
function renderModal(){
  const root = document.getElementById('modal-root'), m = S.modal;
  if (!m){ root.innerHTML = ''; return; }
  const it = CATALOG[m.item], base = it.price, gst = Math.round(base*GST), total = base+gst;
  const l = m.listingId ? S.listings.find(x=>x.id===m.listingId) : null;
  const inner = m.stage === 'done'
    ? `<span class="eyebrow">Confirmed</span><h2 id="dlg-t">Payment recorded</h2>
       <p>${esc(it.name)}${l?` for <b style="font-weight:500">${esc(l.title)}</b>`:''} is active.${it.kind==='plan'?` Featured until ${dateStr(now()+it.days*DAY)}.`:it.days?` Boosted until ${dateStr(now()+it.days*DAY)}.`:' Our team will call you to schedule it.'}</p>
       <p class="muted small num">Order ${esc(m.orderId||'')} · ${inr(total)} incl. GST · test mode</p><button class="btn btn-gold" data-act="modal-close">Done</button>`
    : `<div class="row between"><div><span class="eyebrow">Checkout</span><h2 id="dlg-t">${esc(it.name)}</h2></div><button class="x" data-act="modal-close" aria-label="Close">✕</button></div>
       <p class="muted small">${esc(it.who)}${l?' · '+esc(l.title):''}</p>
       <div class="num"><div class="kv"><span>Price</span><span>${inr(base)}</span></div><div class="kv"><span>GST 18%</span><span>${inr(gst)}</span></div><div class="kv"><span><b style="font-weight:500">Total</b></span><span><b style="font-weight:500">${inr(total)}</b></span></div></div>
       <fieldset class="pay-opts" style="border:0;padding:0;margin:0"><legend class="lbl" style="margin-bottom:8px">Pay with</legend>${['UPI','Debit or credit card','Net banking'].map(x=>`<label><input type="radio" name="pm" value="${x}" data-act="pm" ${m.method===x?'checked':''}> ${x}</label>`).join('')}</fieldset>
       <div class="note">Test mode: no money is charged. This is the flow a customer will see once a payment gateway is connected.</div>
       ${!S.db ? '<p class="err">Online payments open soon. Email buyselludaipur@gmail.com to buy a plan.</p>' : ''}
       <button class="btn btn-gold" data-act="pay" ${m.stage==='processing'||!S.db?'disabled':''}>${m.stage==='processing'?'Processing…':'Pay '+inr(total)}</button>`;
  root.innerHTML = `<div class="scrim" data-act="scrim"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-t">${inner}</div></div>`;
  const b = root.querySelector('.dialog button, .dialog input'); if (b) b.focus();
}
async function pay(){
  const m = S.modal; if (!m || !S.db) return;
  m.stage = 'processing'; renderModal();
  const it = CATALOG[m.item], base = it.price, gst = Math.round(base*GST);
  try {
    const ref = await S.db.collection('orders').add({item:m.item, name:it.name, base, gst, total:base+gst, listingId:m.listingId, buyerId:S.me.id, method:m.method, status:'paid-test', createdAt:now()});
    if (m.listingId){
      const patch = {};
      if (it.kind === 'plan'){ patch.plan = m.item; patch.featuredUntil = now()+it.days*DAY; }
      if (m.item === 'boost') patch.boostedUntil = now()+it.days*DAY;
      if (m.item === 'video') patch.videoRequested = true;
      if (Object.keys(patch).length) await S.db.doc('listings/' + m.listingId).update(patch);
    }
    m.orderId = ref.id.slice(0,8).toUpperCase(); m.stage = 'done'; renderModal();
  } catch(e){ m.stage = 'review'; renderModal(); toast(e && e.code === 'quota_exceeded' ? 'Storage is full. Ask the admin team to clear old records.' : 'Payment could not be recorded. Try again.'); }
}

/* ---------- render ---------- */
const VIEWS = {home:vHome, search:vSearch, prop:vProp, post:vPost, pricing:vPricing, dashboard:vDashboard, admin:vAdmin, business:vBusiness};
function render(){
  const app = document.getElementById('app'), a = document.activeElement;
  if (a && app.contains(a) && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && !['checkbox','radio','range'].includes(a.type)){ S.pendingRender = true; return; }
  S.pendingRender = false;
  app.innerHTML = (VIEWS[S.route] || vHome)();
  document.querySelectorAll('[data-nav]').forEach(n => {
    const k = n.dataset.nav;
    const on = (k === 'search' && (S.route === 'search' || S.route === 'prop') && S.f.purpose === 'sale') || (k === 'rent' && S.route === 'search' && S.f.purpose === 'rent') || (k === S.route && k !== 'search');
    on ? n.setAttribute('aria-current','page') : n.removeAttribute('aria-current');
  });
  document.getElementById('nav-admin').hidden = !S.me.canEdit;
  document.getElementById('nav-biz').hidden = !S.me.canEdit;
  if (S.modal) renderModal();
}
function toast(msg){ const r = document.getElementById('toast-root'); r.innerHTML = `<div class="toast" role="status">${esc(msg)}</div>`; clearTimeout(toast.t); toast.t = setTimeout(() => { r.innerHTML = ''; }, 3200); }
function parse(){
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  if (h.startsWith('p-')){ S.route = 'prop'; S.param = h.slice(2); bumpView(S.param); }
  else { S.route = VIEWS[h] && h !== 'prop' ? h : 'home'; S.param = null; }
}
function bumpView(id){
  if (S.viewed[id] || !S.db) return;
  const l = S.listings.find(x => x.id === id); if (!l || l.status !== 'live') return;
  S.viewed[id] = true; S.db.doc('listings/' + id).update({views:(l.views||0)+1}).catch(()=>{});
}
function go(hash){ if (location.hash.slice(1) === hash){ render(); window.scrollTo(0,0); } else location.hash = hash; }

/* ---------- post flow ---------- */
function validate(step){
  const d = S.post.d, e = {};
  if (step === 1){
    if (d.title.trim().length < 8) e.title = 'Give the listing a title of at least 8 characters.';
    const p = Number(digits(d.price));
    if (!p) e.price = 'Enter the price in rupees, numbers only.';
    else if (d.purpose === 'sale' && p < 100000) e.price = 'That looks low for a sale price. Enter the full amount, e.g. 6800000.';
    if (d.area && !Number(digits(d.area))) e.area = 'Area should be a number in sq ft.';
  }
  if (step === 2){
    if (!d.contactName.trim()) e.contactName = 'Add the name buyers should ask for.';
    if (digits(d.phone).length < 10) e.phone = 'Enter a 10-digit mobile number.';
    if (d.lister !== 'owner' && !d.rera.trim()) e.rera = 'Brokers and builders add the RERA number, or "Resale" if it does not apply.';
  }
  if (step === 4 && !d.agree) e.agree = 'Please confirm you are allowed to list this property.';
  S.post.errors = e; return !Object.keys(e).length;
}
async function submitPost(){
  const P = S.post, d = P.d;
  if (!validate(4)){ render(); return; }
  if (!S.db){ toast('Online listing opens soon. Until then, email your property details to buyselludaipur@gmail.com.'); return; }
  P.busy = true; render();
  const doc = {title:d.title.trim(), purpose:d.purpose, type:d.type, locality:d.locality, price:Number(digits(d.price)), area:Number(digits(d.area))||0, beds:Number(d.beds)||0, baths:Number(d.baths)||0,
    lakeView:!!d.lakeView, video:false, patta:d.patta, lister:d.lister, rera:d.rera.trim(), description:d.description.trim(), photo:isPhoto(d.photo)?d.photo:null,
    contactName:d.contactName.trim(), phone:digits(d.phone).slice(-10), status:'pending', plan:'free', checks:{}, ownerId:S.me.id||null, createdAt:now(), views:0, sample:false};
  try {
    const ref = await S.db.collection('listings').add(doc);
    P.doneId = ref.id; P.busy = false; const plan = d.plan; render(); window.scrollTo(0,0);
    if (plan !== 'free') openCheckout(plan, ref.id);
  } catch(e){ P.busy = false; render(); toast(e && e.code === 'invalid_argument' ? 'The photo is too large. Remove it or choose a smaller one.' : e && e.code === 'quota_exceeded' ? 'Storage is full right now. Please try again later.' : 'Could not submit. Check your connection and try again.'); }
}
function readPhoto(file){
  const msg = document.getElementById('p-photo-msg');
  if (!file || !/^image\//.test(file.type)){ if (msg) msg.textContent = 'Choose an image file.'; return; }
  if (msg) msg.textContent = 'Preparing photo…';
  const fr = new FileReader();
  fr.onload = () => { const img = new Image(); img.onload = () => {
      const s = Math.min(1, 1100/Math.max(img.width,img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width*s); c.height = Math.round(img.height*s);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      let q = .8, out = c.toDataURL('image/jpeg',q); while (out.length > 190000 && q > .3){ q -= .08; out = c.toDataURL('image/jpeg',q); }
      if (out.length > 240000){ if (msg) msg.textContent = 'This photo is too detailed to store. Try another one.'; return; }
      S.post.d.photo = out; render(); };
    img.onerror = () => { if (msg) msg.textContent = 'That image could not be read. Try a JPG or PNG.'; };
    img.src = fr.result; };
  fr.readAsDataURL(file);
}

/* ---------- events ---------- */
const CLEAR_F = () => ({type:'', loc:'', max:'', beds:'', lake:false, owner:false, video:false, uda:false, heritage:false, sort:'rec'});
document.addEventListener('click', async ev => {
  const t = ev.target.closest('[data-act]'); if (!t) return;
  const act = t.dataset.act, id = t.dataset.id, v = t.dataset.v;
  if (act === 'scrim'){ if (ev.target === t){ S.modal = null; renderModal(); } return; }
  switch (act){
    case 'save': ev.preventDefault(); if (S.saved[id]) delete S.saved[id]; else S.saved[id] = true; store('basera-saved', S.saved); toast(S.saved[id] ? 'Saved to your shortlist on this device' : 'Removed from your shortlist'); render(); break;
    case 'nav-purpose': S.f = {...CLEAR_F(), purpose:v}; if (location.hash === '#search'){ ev.preventDefault(); render(); window.scrollTo(0,0); } break;
    case 'hero-purpose': S.heroPurpose = v; render(); break;
    case 'collection': S.f = {...CLEAR_F(), purpose:'sale'}; if (v==='lake') S.f.lake = true; if (v==='heritage') S.f.heritage = true; if (v==='villa') S.f.type = 'villa'; if (v==='land') S.f.type = 'land'; go('search'); break;
    case 'loc': ev.preventDefault(); S.f = {...CLEAR_F(), purpose:S.f.purpose||'sale', loc:v}; go('search'); break;
    case 'purpose': S.f.purpose = v; S.f.max = ''; render(); break;
    case 'clear-filters': S.f = {...CLEAR_F(), purpose:S.f.purpose}; render(); break;
    case 'show-phone': S.phoneShown[id] = true; render(); break;
    case 'post-purpose': S.post.d.purpose = v; S.post.d.price = ''; render(); break;
    case 'post-plan': S.post.d.plan = v; render(); break;
    case 'post-with': S.post.step = 1; S.post.doneId = null; S.post.d.plan = v; break;
    case 'post-back': S.post.step = Math.max(1, S.post.step-1); S.post.errors = {}; render(); window.scrollTo(0,0); break;
    case 'post-photo-clear': S.post.d.photo = null; render(); break;
    case 'post-again': S.post.step = 1; S.post.doneId = null; S.post.d = {...S.post.d, title:'', price:'', area:'', description:'', photo:null, plan:'free', agree:false}; render(); break;
    case 'checkout': ev.preventDefault(); openCheckout(t.dataset.item, t.dataset.listing); break;
    case 'modal-close': S.modal = null; renderModal(); break;
    case 'pm': S.modal.method = t.value; break;
    case 'pay': pay(); break;
    case 'admin-tab': S.adminTab = v; S.confirmDel = null; render(); break;
    case 'approve': try { await S.db.doc('listings/' + id).update({status:'live', checks:{...(S.checkDraft[id]||{})}, checkedAt:now()}); delete S.checkDraft[id]; toast('Published'); } catch(e){ toast('Could not publish. Try again.'); } break;
    case 'reject': try { await S.db.doc('listings/' + id).update({status:'rejected', rejectNote:(S.rejectNote[id]||'').slice(0,160)}); toast('Marked as not approved'); } catch(e){ toast('Could not update. Try again.'); } break;
    case 'unpublish': try { await S.db.doc('listings/' + id).update({status:'pending'}); toast('Moved back to the queue'); } catch(e){ toast('Could not update.'); } break;
    case 'ask-del': S.confirmDel = v; render(); break;
    case 'cancel-del': S.confirmDel = null; render(); break;
    case 'del': try { await S.db.doc('listings/' + id).delete(); S.confirmDel = null; toast('Deleted'); } catch(e){ toast('Could not delete.'); } break;
    case 'del-samples': { const ids = S.listings.filter(l=>l.sample).map(l=>l.id); S.confirmDel = null; for (const x of ids){ try { await S.db.doc('listings/' + x).delete(); } catch(e){} } toast('Sample listings removed'); break; }
    case 'reconfirm': try { await S.db.doc('listings/' + id).update({confirmedAt:now()}); toast('Thank you. Marked as still available.'); } catch(e){ toast('Could not update.'); } break;
    case 'sim-reset': S.sim = {...DEF_SIM}; store('basera-sim', S.sim); render(); break;
  }
});
document.addEventListener('submit', ev => {
  const f = ev.target, kind = f.dataset.form; if (!kind) return;
  ev.preventDefault();
  if (kind === 'hero'){ S.f = {...CLEAR_F(), purpose:S.heroPurpose, loc:f.querySelector('#h-loc').value, type:f.querySelector('#h-type').value, max:f.querySelector('#h-max').value}; go('search'); }
  else if (kind === 'post'){
    const st = S.post.step; if (document.activeElement) document.activeElement.blur();
    if (st < 4){ if (validate(st)) S.post.step = st+1; render(); window.scrollTo(0,0); } else submitPost();
  } else if (kind === 'enquiry'){
    const id = f.dataset.id, name = f.querySelector('#e-name').value.trim(), phone = digits(f.querySelector('#e-phone').value), err = f.querySelector('#e-err');
    if (!name || phone.length < 10){ err.textContent = 'Add your name and a 10-digit mobile number.'; err.hidden = false; return; }
    if (!S.db){ err.textContent = 'Online visit requests open soon. Email buyselludaipur@gmail.com with the property name.'; err.hidden = false; return; }
    S.db.collection('enquiries').add({listingId:id, name:name.slice(0,60), phone:phone.slice(-10), day:f.querySelector('#e-day').value, message:f.querySelector('#e-msg').value.trim().slice(0,400), createdAt:now()})
      .then(() => { S.sentEnq[id] = true; if (document.activeElement) document.activeElement.blur(); render(); toast('Visit request sent'); })
      .catch(() => { err.textContent = 'Could not send. Try again.'; err.hidden = false; });
  }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.p){ S.post.d[t.dataset.p] = t.value; if (t.dataset.p === 'price'){ const h = document.getElementById('p-price-hint'), n = Number(digits(t.value)); if (h) h.textContent = n ? shortInr(n) : ''; } }
  else if (t.dataset.emi){ S.emiCfg[t.dataset.emi] = Number(t.value); const l = S.listings.find(x => x.id === S.param), p = document.getElementById('emi-panel'); if (l && p){ p.innerHTML = emiBlock(l); const r = document.getElementById(t.id); if (r) r.focus(); } }
  else if (t.dataset.sim){ S.sim[t.dataset.sim] = t.value === '' ? 0 : Number(t.value); store('basera-sim', S.sim); const o = document.getElementById('sim-out'); if (o) o.innerHTML = simOut(); }
  else if (t.dataset.rn){ S.rejectNote[t.dataset.rn] = t.value; }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.f){ S.f[t.dataset.f] = t.value; render(); }
  else if (t.dataset.fc){ S.f[t.dataset.fc] = t.checked; render(); }
  else if (t.dataset.pc){ S.post.d[t.dataset.pc] = t.checked; if (t.dataset.pc === 'agree') S.post.errors = {}; }
  else if (t.dataset.p && t.tagName === 'SELECT'){ S.post.d[t.dataset.p] = t.value; if (t.dataset.p === 'type' || t.dataset.p === 'lister') render(); }
  else if (t.dataset.chk){ S.checkDraft[t.dataset.chk] = {...(S.checkDraft[t.dataset.chk]||{}), [t.dataset.k]: t.checked}; render(); }
  else if (t.id === 'p-photo'){ readPhoto(t.files && t.files[0]); }
});
document.addEventListener('focusout', () => { setTimeout(() => { if (S.pendingRender) render(); }, 0); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && S.modal){ S.modal = null; renderModal(); } });
window.addEventListener('hashchange', () => { parse(); S.pendingRender = false; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); render(); window.scrollTo(0,0); });

/* ---------- boot ---------- */
parse(); render();
(async () => {
  if (!window.claude || typeof window.claude.use !== 'function'){
    // Static site (e.g. Vercel): load published listings from /data/listings.json, read-only.
    try {
      const r = await fetch('/data/listings.json', {cache:'no-cache'});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      S.listings = Array.isArray(data) ? data : [];
      S.dbReady = true;
    } catch(e){ S.dbFailed = true; }
    render(); return;
  }
  const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
  if (user){ try { const me = await user.me(); S.me = {id:me.id, canEdit:!!me.canEdit, isOwner:!!me.isOwner}; } catch(e){} }
  if (!db){ S.dbFailed = true; render(); return; }
  S.db = db;
  const snap = (col, key) => db.collection(col).limit(1000).onSnapshot(qs => {
    S[key] = qs.docs.filter(d => d.exists).map(d => ({id:d.id, ...d.data()}));
    if (key === 'listings'){ S.dbReady = true; if (S.route === 'prop') bumpView(S.param); }
    render();
  }, () => { if (key === 'listings'){ S.dbFailed = true; render(); } });
  snap('listings','listings'); snap('enquiries','enquiries'); snap('orders','orders');
})();
})();
