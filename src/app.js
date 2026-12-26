'use strict';
const $ = s => document.querySelector(s);
const ICONS = {
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M12 7c0-2 1.5-3.5 4-3.5 0 2.5-1.5 4-4 3.5zM12 7c0-2-1.5-3.5-4-3.5 0 2.5 1.5 4 4 3.5z"/>',
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  library:'<path d="M5 3h3v18H5zM10.5 3h3v18h-3z"/><path d="m16.5 4.5 2.8-.8 4 16.5-2.8.8z"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21c1.5-4 4.5-6 7.5-6s6 2 7.5 6"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  column:'<path d="M4 21h16M5 18h14M7 18v-8M11 18v-8M15 18v-8M19 18v-8M3 10l9-6 9 6z"/>',
  flask:'<path d="M10 3h4M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>',
  palette:'<path d="M12 21a9 9 0 1 1 9-9c0 2-1.6 3-3.5 3H15a2.5 2.5 0 0 0-1.8 4.2c.4.6.1 1.8-1.2 1.8z"/><circle cx="7.5" cy="10.5" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1.3" fill="currentColor"/>',
  letter:'<path d="M5 20 12 4l7 16M7.8 14h8.4"/>',
  leaf:'<path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-14 15"/><path d="M5 19c3-6 7-10 12-12"/>',
  flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-5 .7 1.2 1.5 2 2.5 2.5C11 8 11.3 5.5 12 3z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  bookmark:'<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  shuffle:'<path d="M4 6h4l10 12h2M4 18h4l2.5-3M13.5 9 18 6h2"/><path d="m17 3 3 3-3 3M17 15l3 3-3 3"/>',
  check:'<path d="m4.5 12.5 5 5 10-11"/>',
  thermo:'<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="18" r="2" fill="currentColor"/>',
  spark:'<path d="M12 3l1.8 5.7L19.5 10l-5.7 1.8L12 17.5l-1.8-5.7L4.5 10l5.7-1.3z"/>'
};
const icon = (n, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w||1.8}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

const I18N = {
  vi:{brand:'Mỗi ngày',brandSub:'một kiến thức',home:'Trang chủ',library:'Thư viện',learned:'Đã học',profile:'Cá nhân',
    title:'Hôm nay bạn <span class="hl">học gì?</span>',sub:'Một kiến thức mới mỗi ngày — nhẹ nhàng, đều đặn, nhớ lâu hơn.',
    search:'Tìm kiến thức...',today:'KIẾN THỨC HÔM NAY',read:'phút đọc',easy:'Mức dễ',save:'Lưu vào Thư viện',saved:'Đã lưu',
    done:'Đã học xong',doneAlready:'Đã học hôm nay',shuffle:'Đổi chủ đề khác',viewing:'ĐANG XEM',backToday:'Về kiến thức hôm nay',progress:'Ngày đã học',
    streak:'ngày liên tiếp',keepStreak:'Giữ chuỗi học nhé!',thisWeek:'Tuần này',topics:'Chủ đề',viewAll:'Xem tất cả',
    randomNote:'Mỗi ngày app tự <b>random</b> một chủ đề',learnedCount:n=>`Đã học ${n} kiến thức`,
    goalSub:'Mỗi ngày một chút, đủ 365 kiến thức trong năm.',libraryTitle:'Thư viện <span class="hl">kiến thức</span>',
    librarySub:'Tất cả kiến thức trong tủ, tìm và lưu lại những điều bạn thích.',learnedTitle:'Kiến thức <span class="hl">đã học</span>',
    learnedSub:'Những điều bạn đã mở khóa. Ôn lại bất cứ lúc nào.',profileTitle:'Cá nhân',profileSub:'Tiến độ học của bạn.',
    all:'Tất cả',savedOnly:'Đã lưu',emptySaved:'Chưa có kiến thức nào được lưu. Bấm “Lưu vào Thư viện” ở thẻ hôm nay nhé!',
    emptyLearned:'Chưa học kiến thức nào. Quay lại Trang chủ và bấm “Đã học xong” sau khi đọc nhé!',
    emptySearch:'Không tìm thấy kiến thức nào khớp. Thử từ khóa khác nhé!',openToday:'Mở kiến thức này',
    toastDone:'Giỏi lắm! Đã ghi nhận kiến thức hôm nay.',toastSaved:'Đã lưu vào Thư viện.',toastUnsaved:'Đã bỏ lưu.',
    toastShuffle:'Đã đổi sang một chủ đề khác.',totalLearned:'kiến thức đã học',currentStreak:'ngày liên tiếp',
    savedCount:'kiến thức đã lưu',reset:'Xóa toàn bộ tiến độ',resetConfirm:'Xóa hết tiến độ, chuỗi ngày và mục đã lưu?',
    langNote:'Ngôn ngữ giao diện và nội dung',month:m=>`Tháng ${m}`,weekdays:['T2','T3','T4','T5','T6','T7','CN'],
    dateFmt:d=>d.toLocaleDateString('vi-VN',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'}),
    learnedOn:'Đã học',statLabel:'Điểm nhấn'},
  en:{brand:'Daily',brandSub:'knowledge',home:'Home',library:'Library',learned:'Learned',profile:'Profile',
    title:'What will you <span class="hl">learn today?</span>',sub:'One new piece of knowledge a day — light, steady, memorable.',
    search:'Search knowledge...',today:"TODAY'S KNOWLEDGE",read:'min read',easy:'Easy level',save:'Save to Library',saved:'Saved',
    done:'Mark as learned',doneAlready:'Learned today',shuffle:'Shuffle topic',viewing:'NOW VIEWING',backToday:"Back to today's piece",progress:'Days learned',
    streak:'day streak',keepStreak:'Keep your streak going!',thisWeek:'This week',topics:'Topics',viewAll:'View all',
    randomNote:'The app <b>randomises</b> a topic every day',learnedCount:n=>`${n} piece${n===1?'':'s'} learned`,
    goalSub:'A little each day adds up to 365 in a year.',libraryTitle:'Knowledge <span class="hl">library</span>',
    librarySub:'Every piece in the cabinet — search and save what you love.',learnedTitle:'<span class="hl">Learned</span> knowledge',
    learnedSub:'Everything you have unlocked. Revisit any time.',profileTitle:'Profile',profileSub:'Your learning progress.',
    all:'All',savedOnly:'Saved',emptySaved:'Nothing saved yet. Tap “Save to Library” on today’s card!',
    emptyLearned:'Nothing learned yet. Head Home and mark today’s piece as learned after reading!',
    emptySearch:'No matching knowledge found. Try another keyword!',openToday:'Open this piece',
    toastDone:'Well done! Today’s knowledge recorded.',toastSaved:'Saved to Library.',toastUnsaved:'Removed from saved.',
    toastShuffle:'Shuffled to a different topic.',totalLearned:'pieces learned',currentStreak:'day streak',
    savedCount:'pieces saved',reset:'Reset all progress',resetConfirm:'Delete all progress, streak and saved items?',
    langNote:'Interface and content language',month:m=>['January','February','March','April','May','June','July','August','September','October','November','December'][m-1],
    weekdays:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    dateFmt:d=>d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),
    learnedOn:'Learned',statLabel:'Highlight'}
};

const store = {
  get(k, d){ try{ const v = localStorage.getItem('dk_'+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ localStorage.setItem('dk_'+k, JSON.stringify(v)); }
};
let lang = store.get('lang', 'vi');
let view = 'home';
let filterTopic = 'all';
let query = '';
let learned = store.get('learned', {});   // id -> [dateKey,...]
for (const k in learned) if (!Array.isArray(learned[k])) learned[k] = [learned[k]];
const learnedDates = () => new Set(Object.values(learned).flat());
const learnedCount = () => Object.keys(learned).length;
let saved = store.get('saved', []);       // [id]
let overrides = store.get('overrides', {}); // dateKey -> id

const t = () => I18N[lang];
const dateKey = (d=new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function hashStr(s){ let h = 2166136261; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function dailyItem(){
  const key = dateKey();
  if (overrides[key] != null && KNOWLEDGE[overrides[key]]) return KNOWLEDGE[overrides[key]];
  return KNOWLEDGE[hashStr('daily-' + key) % KNOWLEDGE.length];
}
let currentId = dailyItem().id;
const item = () => KNOWLEDGE[currentId];

function streakDays(){
  const days = learnedDates();
  let n = 0; const d = new Date();
  if (!days.has(dateKey(d))) d.setDate(d.getDate()-1);
  while (days.has(dateKey(d))){ n++; d.setDate(d.getDate()-1); }
  return n;
}
function toast(msg){ const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(()=>el.hidden = true, 2600); }

function illustration(k){
  const c = TOPICS[k.topic].color, soft = TOPICS[k.topic].soft;
  const motifs = {
    science:`<circle cx="215" cy="185" r="105" fill="#f4b266"/><path d="M125 150q90-45 180 0M118 205q97 50 194 0M150 105q65 80 0 165M280 105q-65 80 0 165" stroke="#e08a3c" stroke-width="7" fill="none" opacity=".55"/><ellipse cx="215" cy="195" rx="185" ry="42" fill="none" stroke="#d9b96a" stroke-width="4" stroke-dasharray="3 10" transform="rotate(-14 215 195)"/><circle cx="368" cy="268" r="9" fill="#e08a3c"/><circle cx="70" cy="80" r="5" fill="#d9b96a"/><path d="M88 250l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#e9c96a"/>`,
    history:`<path d="M80 300V170M140 300V170M200 300V170M260 300V170M320 300V170" stroke="${c}" stroke-width="17" stroke-linecap="round"/><path d="M45 170 215 80l170 90z" fill="${c}" opacity=".85"/><rect x="45" y="300" width="340" height="18" rx="8" fill="${c}"/><circle cx="215" cy="138" r="17" fill="#fff7e0"/>`,
    art:`<path d="M215 70a115 115 0 1 0 0 230c22 0 26-16 18-30-9-16 3-32 22-32h28a52 52 0 0 0 47-52c0-64-52-116-115-116z" fill="${soft}" stroke="${c}" stroke-width="7"/><circle cx="160" cy="140" r="22" fill="#e07856"/><circle cx="225" cy="112" r="22" fill="#e9c96a"/><circle cx="285" cy="155" r="22" fill="#6aa75c"/><circle cx="150" cy="215" r="22" fill="#4a7fc9"/>`,
    language:`<rect x="85" y="85" width="260" height="190" rx="34" fill="${soft}" stroke="${c}" stroke-width="7"/><path d="M145 245 215 120l70 125M172 205h86" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="345" cy="90" r="26" fill="#e9c96a"/><path d="M333 90h24M345 78v24" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    nature:`<path d="M215 305C215 190 275 95 380 70c8 115-62 205-165 235z" fill="#a8cc8a"/><path d="M215 305c28-95 82-170 150-215" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M215 305c-8-70-48-125-115-150-4 78 42 140 115 150z" fill="#cfe3b4"/><circle cx="90" cy="95" r="30" fill="#f6d98b"/>`
  };
  return `<svg viewBox="0 0 430 360" role="img" aria-label="${TOPICS[k.topic][lang]}">
    <circle cx="215" cy="185" r="158" fill="${soft}" opacity=".65"/>
    <circle cx="215" cy="185" r="128" fill="#fff8e8" opacity=".8"/>${motifs[k.topic]}
    <ellipse cx="215" cy="322" rx="150" ry="17" fill="#eadfc2"/></svg>`;
}

function renderChrome(){
  const L = t();
  document.documentElement.lang = lang;
  document.title = lang==='vi' ? 'Mỗi ngày một kiến thức' : 'Daily Knowledge';
  $('#logo').innerHTML = icon('book', 1.7);
  $('#brandTitle').textContent = L.brand; $('#brandSub').textContent = L.brandSub;
  $('#globeIcon').innerHTML = icon('globe');
  $('#searchIcon').innerHTML = icon('search');
  $('#searchInput').placeholder = L.search;
  $('#langEn').classList.toggle('on', lang === 'en');
  $('#langVi').classList.toggle('on', lang === 'vi');
  const navItems = [['home','home',L.home],['library','library',L.library],['learned','checkCircle',L.learned],['profile','user',L.profile]];
  $('#nav').innerHTML = navItems.map(([v,ic,label]) =>
    `<button data-view="${v}" class="${view===v?'active':''}">${icon(ic)}${label}</button>`).join('');
  document.querySelectorAll('#nav button').forEach(b => b.onclick = () => { view = b.dataset.view; render(); });
  $('#dateLine').textContent = L.dateFmt(new Date());
  const heads = { home:[L.title,L.sub], library:[L.libraryTitle,L.librarySub], learned:[L.learnedTitle,L.learnedSub], profile:[L.profileTitle,L.profileSub] };
  $('#pageTitle').innerHTML = heads[view][0]; $('#pageSub').textContent = heads[view][1];
}

function renderRight(){
  const L = t(), now = new Date(), learnedDays = learnedDates();
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay()+6)%7));
  let week = '';
  for (let i=0;i<7;i++){
    const d = new Date(monday); d.setDate(monday.getDate()+i);
    const isToday = dateKey(d) === dateKey(now), isLearned = learnedDays.has(dateKey(d));
    week += `<div><div class="wd">${L.weekdays[i]}</div><div class="day ${isLearned?'learned':''} ${isToday?'today':''}">${d.getDate()}</div><div class="tick">${isLearned?'✓':''}</div></div>`;
  }
  const monthLabel = lang === 'vi' ? L.month(now.getMonth()+1) : now.toLocaleDateString('en-GB',{month:'long'});
  const learnedN = learnedDates().size;
  const pct = Math.min(100, Math.round(learnedN/365*100));
  const ring = `<svg class="ring" width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="30" fill="none" stroke="#eee4cb" stroke-width="8"/><circle cx="36" cy="36" r="30" fill="none" stroke="#3e7d3a" stroke-width="8" stroke-linecap="round" stroke-dasharray="${2*Math.PI*30}" stroke-dashoffset="${2*Math.PI*30*(1-pct/100)}" transform="rotate(-90 36 36)"/><text x="36" y="41" text-anchor="middle" font-size="16" font-weight="800" fill="#2f612c">${pct}%</text></svg>`;
  $('#rightbar').innerHTML = `
    <div class="panel streak"><div class="flame">${icon('flame',1.6)}</div>
      <div><strong>${streakDays()}</strong><div class="slabel">${L.streak}</div><div class="ssub">${L.keepStreak}</div></div></div>
    <div class="panel"><h3>${L.thisWeek}<span style="color:var(--muted);font-size:13.5px">${monthLabel}</span></h3><div class="week">${week}</div></div>
    <div class="panel"><h3>${L.topics}<button id="viewAll">${L.viewAll} ›</button></h3>
      <div class="topics">${Object.entries(TOPICS).map(([key,tp]) => `
        <button class="topic-tile ${item().topic===key?'selected':''}" data-topic="${key}" style="background:${tp.soft};color:${tp.color}">
          ${item().topic===key?`<span class="check">${icon('check',3)}</span>`:''}${icon(tp.icon,1.7)}<span>${tp[lang]}</span></button>`).join('')}
      </div><div class="random-note">${icon('shuffle')}<span>${L.randomNote}</span></div></div>
    <div class="panel goal"><div class="gicon">${icon('book')}</div>
      <div><strong>${L.learnedCount(learnedN)}</strong><p>${L.goalSub}</p></div>${ring}</div>`;
  $('#viewAll').onclick = () => { view = 'library'; filterTopic = 'all'; render(); };
  document.querySelectorAll('.topic-tile').forEach(b => b.onclick = () => { view = 'library'; filterTopic = b.dataset.topic; render(); });
}

function heroHTML(){
  const L = t(), k = item(), tp = TOPICS[k.topic];
  const isSaved = saved.includes(k.id), isDone = (learned[k.id]||[]).includes(dateKey());
  const learnedN = learnedDates().size;
  const statParts = k.stat[lang].split('·').map(s => s.trim());
  return `<div class="hero"><div class="hero-grid"><div>
    <div class="chip-row"><span class="topic-chip" style="background:${tp.soft};color:${tp.color}">${icon(tp.icon)}${tp[lang]}</span>
      <span class="today-label">· ${currentId===dailyItem().id?L.today:L.viewing}</span><span class="hero-date">${new Date().toLocaleDateString(lang==='vi'?'vi-VN':'en-GB')}</span></div>
    <h2>${k.title[lang]}</h2><p class="body">${k.body[lang]}</p><div class="extra">${k.extra[lang]}</div>
    <div class="meta-row"><span class="meta">${icon('clock')}${k.minutes} ${L.read}</span>
      <span class="meta">${icon('spark')}${L.easy}</span>
      <button class="meta ${isSaved?'saved':''}" id="saveBtn">${icon('bookmark')}${isSaved?L.saved:L.save}</button></div>
    <div class="actions">
      <button class="btn btn-primary ${isDone?'done':''}" id="doneBtn">${icon('checkCircle',2)}${isDone?L.doneAlready:L.done}</button>
      <button class="btn btn-ghost" id="shuffleBtn">${icon('shuffle')}${currentId===dailyItem().id?L.shuffle:L.backToday}</button></div>
    <div class="progress-line"><div class="plabel">${L.progress} &nbsp;<b>${learnedN} / 365</b></div>
      <div class="bar"><i style="width:${Math.min(100,learnedN/365*100)}%"></i></div></div>
    </div><div class="illustration">${illustration(k)}
    <div class="stat-badge">${icon(tp.icon)}<div><strong>${statParts[0]}</strong><span>${statParts[1]||L.statLabel}</span></div></div></div></div></div>`;
}

function cardHTML(k){
  const L = t(), tp = TOPICS[k.topic];
  return `<article class="kcard" data-open="${k.id}">
    <span class="topic-chip" style="background:${tp.soft};color:${tp.color};font-size:13px;padding:6px 12px">${icon(tp.icon)}${tp[lang]}</span>
    <h4>${k.title[lang]}</h4><p>${k.body[lang]}</p>
    <div class="kfoot"><span>${k.minutes} ${L.read}</span>${learned[k.id]?`<span style="color:var(--green);font-weight:700">✓ ${L.learnedOn}</span>`:''}
    <span class="sp"><button class="icon-btn ${saved.includes(k.id)?'on':''}" data-save="${k.id}" title="${saved.includes(k.id)?L.saved:L.save}">${icon('bookmark')}</button></span></div></article>`;
}
function bindCards(){
  document.querySelectorAll('[data-open]').forEach(c => c.onclick = e => {
    if (e.target.closest('[data-save]')) return;
    currentId = +c.dataset.open; view = 'home'; render(); $('.main').scrollTop = 0;
  });
  document.querySelectorAll('[data-save]').forEach(b => b.onclick = e => { e.stopPropagation(); toggleSave(+b.dataset.save); });
}
function toggleSave(id){
  if (saved.includes(id)){ saved = saved.filter(x => x !== id); toast(t().toastUnsaved); }
  else { saved.push(id); toast(t().toastSaved); }
  store.set('saved', saved); render();
}
function matches(k){
  if (!query) return true;
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const q = norm(query);
  return [k.title.vi,k.title.en,k.body.vi,k.body.en,k.extra.vi,k.extra.en,k.stat.vi,k.stat.en,TOPICS[k.topic].vi,TOPICS[k.topic].en].some(s => norm(s).includes(q));
}

function renderView(){
  const L = t(), el = $('#view');
  if (view === 'home'){
    el.innerHTML = heroHTML();
    $('#saveBtn').onclick = () => toggleSave(currentId);
    $('#doneBtn').onclick = () => {
      if ((learned[currentId]||[]).includes(dateKey())){
        learned[currentId] = learned[currentId].filter(d => d !== dateKey());
        if (!learned[currentId].length) delete learned[currentId];
      } else {
        learned[currentId] = [...(learned[currentId]||[]), dateKey()];
        toast(L.toastDone);
      }
      store.set('learned', learned);
      render();
    };
    $('#shuffleBtn').onclick = () => {
      if (currentId !== dailyItem().id){ currentId = dailyItem().id; render(); return; }
      let next; do { next = KNOWLEDGE[Math.floor(Math.random()*KNOWLEDGE.length)]; } while (next.topic === item().topic);
      currentId = next.id; overrides[dateKey()] = next.id; store.set('overrides', overrides);
      toast(L.toastShuffle); render();
    };
  } else if (view === 'library'){
    const list = KNOWLEDGE.filter(k => (filterTopic==='all' || k.topic===filterTopic || (filterTopic==='saved' && saved.includes(k.id))) && matches(k));
    el.innerHTML = `<div class="filters">
      <button class="filter ${filterTopic==='all'?'on':''}" data-f="all">${L.all}</button>
      ${Object.entries(TOPICS).map(([key,tp])=>`<button class="filter ${filterTopic===key?'on':''}" data-f="${key}">${tp[lang]}</button>`).join('')}
      <button class="filter ${filterTopic==='saved'?'on':''}" data-f="saved">${L.savedOnly} (${saved.length})</button></div>
      ${list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>`
        : `<div class="empty">${query ? L.emptySearch : L.emptySaved}</div>`}`;
    document.querySelectorAll('.filter').forEach(b => b.onclick = () => { filterTopic = b.dataset.f; render(); });
    bindCards();
  } else if (view === 'learned'){
    const list = KNOWLEDGE.filter(k => learned[k.id] && matches(k));
    el.innerHTML = list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>` : `<div class="empty">${query ? L.emptySearch : L.emptyLearned}</div>`;
    bindCards();
  } else {
    el.innerHTML = `<div class="profile-card">
      <div class="stat-grid">
        <div class="stat-box"><strong>${learnedCount()}</strong><span>${L.totalLearned}</span></div>
        <div class="stat-box"><strong>${streakDays()}</strong><span>${L.currentStreak}</span></div>
        <div class="stat-box"><strong>${saved.length}</strong><span>${L.savedCount}</span></div></div>
      <p style="color:var(--muted);margin-bottom:16px">${L.langNote}: <b>${lang==='vi'?'Tiếng Việt':'English'}</b> — EN | VI</p>
      <button class="btn danger" id="resetBtn">${L.reset}</button></div>`;
    $('#resetBtn').onclick = () => {
      if (!confirm(L.resetConfirm)) return;
      learned = {}; saved = []; overrides = {};
      store.set('learned', learned); store.set('saved', saved); store.set('overrides', overrides);
      currentId = dailyItem().id; render();
    };
  }
}
function render(){ renderChrome(); renderView(); renderRight(); }

$('#langEn').onclick = () => { lang = 'en'; store.set('lang', lang); render(); };
$('#langVi').onclick = () => { lang = 'vi'; store.set('lang', lang); render(); };
$('#searchInput').addEventListener('input', e => {
  query = e.target.value.trim();
  if (query && view !== 'library' && view !== 'learned'){ view = 'library'; }
  render();
  const inp = $('#searchInput'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
});
render();

let _lastDay = dateKey();
setInterval(() => { if (dateKey() !== _lastDay){ _lastDay = dateKey(); currentId = dailyItem().id; render(); } }, 30000);
