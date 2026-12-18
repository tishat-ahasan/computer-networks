/* Shared course engine: the route bar, progress, quiz, and next/prev links */
const LECTURES = [
  {n:1, file:'l1-foundations.html', title:'Why networks exist', sum:'What a network is, what it is for, and the two ways machines can talk: client–server and peer-to-peer.'},
  {n:2, file:'l2-media.html', title:'How bits travel', sum:'Transmission modes, cables, radio, microwave, infrared, and how multiplexing shares one channel.'},
  {n:3, file:'l3-topology.html', title:'Shapes of a network', sum:'Bus, ring, star, mesh, tree and hybrid: what breaks, what it costs, and why.'},
  {n:4, file:'l4-scale.html', title:'Networks by size and purpose', sum:'PAN to WAN, plus SAN, enterprise networks, VPN tunnels and wireless networks.'},
  {n:5, file:'l5-devices.html', title:'The boxes that move data', sum:'NIC, repeater, hub, bridge, switch, router and gateway, and how each decides where data goes.'},
  {n:6, file:'l6-hardware.html', title:'Meet the hardware', sum:'Real photos of routers, modems, switches, hubs, repeaters, NICs, access points and cables, and how to tell them apart.'},
  {n:7, file:'l7-mobile.html', title:'1G to 6G', sum:'Fifty years of mobile networks, from analog voice to terabit research.'},
  {n:8, file:'l8-layers.html', title:'Layers tie it together', sum:'OSI and TCP/IP, encapsulation, and where every earlier idea fits.'}
];
const store = {
  get(k, d){ try{ const v = localStorage.getItem('cn8:'+k); return v==null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('cn8:'+k, JSON.stringify(v)); }catch(e){} }
};
function doneSet(){ return new Set(store.get('done', [])); }
function markDone(n){ const s = doneSet(); s.add(n); store.set('done', [...s]); renderBar(window.CUR||0); }

function renderBar(cur){
  const el = document.getElementById('bar'); if(!el) return;
  const d = doneSet(), L = LECTURES[cur-1], p = LECTURES[cur-2], n = cur ? LECTURES[cur] : LECTURES[0];
  const list = '<div class="list" role="list"><div class="head">Click a lecture to open it</div>' +
    LECTURES.map(l => `<a role="listitem" class="${l.n===cur?'cur':''}${d.has(l.n)?' done':''}" href="${l.file}"${l.n===cur?' aria-current="page"':''}><i>${l.n}</i><span>${l.title}</span><small>${l.n===cur?'You are here':d.has(l.n)?'Done ✓':''}</small></a>`).join('') +
    '<a href="index.html"><i>⌂</i><span>Course map</span><small></small></a></div>';
  el.innerHTML = '<div class="wrap"><a class="brand" href="index.html" title="Back to the course map" aria-label="Computer Networks course map"><span class="bt">Computer Networks</span></a>' +
    `<div class="where">${L ? `Lecture ${L.n} of ${LECTURES.length}<b>${L.title}</b>` : `Course map<b>${LECTURES.length} lectures</b>`}</div>` +
    '<nav class="navb" aria-label="Lectures">' +
    (cur ? `<a href="${p?p.file:'index.html'}" title="${p?'Lecture '+p.n+': '+p.title:'Course map'}">← <span class="t">${p?'Previous':'Map'}</span></a>` : '') +
    `<details class="menu"><summary>All lectures</summary>${list}</details>` +
    (n ? `<a class="go" href="${n.file}" title="Lecture ${n.n}: ${n.title}"><span class="t">${cur?'Next':'Start Lecture 1'}</span> →</a>` : '') +
    '</nav></div>';
}
document.addEventListener('click', e=>{ document.querySelectorAll('details.menu[open]').forEach(m=>{ if(!m.contains(e.target)) m.removeAttribute('open'); }); });
document.addEventListener('keydown', e=>{ if(e.key==='Escape') document.querySelectorAll('details.menu[open]').forEach(m=>{ m.removeAttribute('open'); m.querySelector('summary').focus(); }); });

function renderNext(cur){
  const el = document.getElementById('next'); if(!el) return;
  const p = LECTURES[cur-2], n = LECTURES[cur];
  el.innerHTML = '<div class="wrap"><div class="row">' +
    (p ? `<a href="${p.file}"><small>← Back to Lecture ${p.n}</small><strong>${p.title}</strong><span>${p.sum}</span></a>` : '<a href="index.html"><small>← Course map</small><strong>All eight lectures</strong><span>See how the lectures connect.</span></a>') +
    (n ? `<a href="${n.file}"><small>Next: Lecture ${n.n} →</small><strong>${n.title}</strong><span>${n.sum}</span></a>` : '<a href="index.html"><small>Finished →</small><strong>Back to the course map</strong><span>Every station visited. Review any lecture from the map.</span></a>') +
    '</div></div>';
}

/* Quiz: [{q, o:[...], a:index, why}] */
function renderQuiz(id, qs, lectureN){
  const box = document.getElementById(id); if(!box) return;
  const saved = store.get('quiz'+lectureN, {});
  box.innerHTML = qs.map((x,i)=>`<div class="q" data-i="${i}"><p>${i+1}. ${x.q}</p><div class="opts">${x.o.map((o,j)=>`<button data-j="${j}">${o}</button>`).join('')}</div><div class="why">${x.why}</div></div>`).join('') +
    `<div class="score" aria-live="polite"><span>Score: <b id="${id}-s">0 / ${qs.length}</b></span><span id="${id}-m" class="small">Answer every question. 80% marks this lecture done on the course map.</span><button id="${id}-r" style="border-color:#fff;background:transparent;color:#fff">Reset quiz</button></div>`;
  function answer(i, j, save){
    const card = box.querySelector(`.q[data-i="${i}"]`); if(card.classList.contains('done')) return;
    card.classList.add('done');
    card.querySelectorAll('button').forEach((b,k)=>{ if(k===qs[i].a) b.classList.add('right'); else if(k===j) b.classList.add('wrong'); b.disabled = true; });
    if(save){ saved[i]=j; store.set('quiz'+lectureN, saved); }
    tally();
  }
  function tally(){
    const keys = Object.keys(saved), right = keys.filter(k=>saved[k]===qs[k].a).length;
    document.getElementById(id+'-s').textContent = `${right} / ${qs.length}`;
    if(keys.length===qs.length){
      const ok = right/qs.length >= .8;
      document.getElementById(id+'-m').textContent = ok ? 'Lecture complete. Its stop is now filled in on the route bar.' : 'Under 80%. Reset and try again; the explanations are your hints.';
      if(ok) markDone(lectureN);
    }
  }
  box.addEventListener('click', e=>{
    const b = e.target.closest('.opts button'); if(b){ answer(+b.closest('.q').dataset.i, +b.dataset.j, true); return; }
    if(e.target.id===id+'-r'){ for(const k in saved) delete saved[k]; store.set('quiz'+lectureN, {}); renderQuiz(id, qs, lectureN); }
  });
  Object.keys(saved).forEach(i=>answer(+i, saved[i], false));
}

/* Click-to-reveal cards */
document.addEventListener('click', e=>{
  const f = e.target.closest('.flip'); if(f){ f.classList.toggle('open'); f.setAttribute('aria-expanded', f.classList.contains('open')); }
});

function boot(n){ window.CUR = n; renderBar(n); renderNext(n); }
