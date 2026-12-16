(()=>{
const G=window.GOH, ROOT=document.documentElement.dataset.root||'', PAGE=document.body.dataset.page||'';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TRX=(window.GOH&&GOH.tr)||{};
const LC=['fr','de','ti','om','so'];
const TE=e=>{const t=TRX[e]||[];return `<span class="t-en">${e}</span>`+LC.map((c,i)=>`<span class="${c}">${t[i]??e}</span>`).join('')};
const BADGE=b=>{const [a,e]=String(b).split(' · ');return e?`${esc(a)} · ${TE(esc(e))}`:esc(b)};
const L=(a,e)=>{const t=TRX[e]||[];return `<span class="am">${a}</span><span class="en">${e}</span>`+LC.map((c,i)=>`<span class="${c}">${t[i]??e}</span>`).join('')};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const SUB='https://www.youtube.com/@GOHEntertainmentET?sub_confirmation=1';
const T=G.titles, SH=G.shorts, byId=id=>T.find(t=>t.id===id), bySlug=s=>T.find(t=>t.slug===s);
const url=t=>`${ROOT}film/${t.slug}/`, img=p=>ROOT+p;

/* language */
const LANGS=[['am','አማርኛ','አማ'],['en','English','EN'],['fr','Français','FR'],['de','Deutsch','DE'],['ti','ትግርኛ','ትግ',1],['om','Afaan Oromoo','OM',1],['so','Soomaali','SO',1]];
/* languages marked 1 are drafts awaiting native review: hidden from the menu unless opened with ?lang=xx or ?preview=1 */
const QS=new URLSearchParams(location.search);if(QS.get('preview')==='1')store.set('goh-preview',1);
const PH={am:'ፊልም ይፈልጉ… / Search titles',en:'Search titles…',fr:'Rechercher un titre…',de:'Titel suchen …',ti:'ፊልም ድለዩ…',om:'Fiilmii barbaadaa…',so:'Raadi filim…'};
let lang=store.get('goh-lang','am');const ql=QS.get('lang');if(ql&&LANGS.some(x=>x[0]===ql)){lang=ql;if(LANGS.find(x=>x[0]===ql)[3])store.set('goh-preview',1)}if(!LANGS.some(x=>x[0]===lang))lang='am';
const showLang=x=>!x[3]||store.get('goh-preview',0)||x[0]===lang;
const setLang=l=>{lang=l;const h=document.documentElement;h.dataset.lang=l;h.lang=l;const cur=LANGS.find(x=>x[0]===l);
 $$('[data-lang-btn]').forEach(b=>{b.textContent=cur[2]+' ▾';b.setAttribute('aria-haspopup','menu')});
 const q=document.getElementById('q');if(q)q.placeholder=PH[l];store.set('goh-lang',l)};
setLang(lang);
const closeLM=()=>{const m=document.querySelector('.langmenu');if(m)m.remove()};
document.addEventListener('click',e=>{
 const pick=e.target.closest('[data-pick-lang]');if(pick){setLang(pick.dataset.pickLang);closeLM();return}
 const b=e.target.closest('[data-lang-btn]');if(!b){closeLM();return}
 if(document.querySelector('.langmenu')){closeLM();return}
 const m=document.createElement('div');m.className='langmenu';m.setAttribute('role','menu');
 m.innerHTML=LANGS.filter(showLang).map(([k,n])=>`<button role="menuitem" data-pick-lang="${k}"${k===lang?' aria-current="true"':''} lang="${k}">${n}</button>`).join('');
 document.body.append(m);const r=b.getBoundingClientRect();m.style.top=(r.bottom+6)+'px';m.style.right=Math.max(8,innerWidth-r.right)+'px'});
const hdr=$('#hdr');if(hdr)addEventListener('scroll',()=>hdr.classList.toggle('solid',scrollY>40),{passive:true});

/* toast */
const toast=m=>{let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.innerHTML=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2200)};

/* modals */
const modal=(id,cls='sheet')=>{let m=$('#'+id);if(!m){m=document.createElement('div');m.className='modal';m.id=id;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.innerHTML=`<div class="${cls}"></div>`;document.body.append(m);m.addEventListener('click',e=>{if(e.target===m)closeM(m)})}return m};
const openM=m=>{m.classList.add('open');document.body.style.overflow='hidden'};
const closeM=m=>{if(!m)return;m.classList.remove('open');const p=m.querySelector('.player');if(p)p.innerHTML='';if(!$('.modal.open,.search.open'))document.body.style.overflow=''};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$$('.modal.open').forEach(closeM);const s=$('#searchM');if(s)closeSearch()}});

/* player */
let prog=store.get('goh-progress',{});
const embed=(id,mute)=>`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1${mute?'&mute=1':''}`;
function play(id,vert){const m=modal('playM','player');const p=m.querySelector('.player');p.className='player'+(vert?' vert':'');
 p.innerHTML=`<iframe src="${embed(id)}" title="GOH Films player" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
 if(!m.querySelector('.x')){const x=document.createElement('button');x.className='x';x.style.position='fixed';x.ariaLabel='Close';x.textContent='✕';x.onclick=()=>closeM(m);m.prepend(x)}
 const t=byId(id);if(t&&t.type==='film'){prog[id]=Date.now();store.set('goh-progress',prog)}
 openM(m)}

/* share */
function share(t){const link=t.link||('https://gohfilms.com/'+(t.slug?`film/${t.slug}/`:''));
 const text=t.text||`${t.am} — ${t.en} 🎬 GOH Films`;
 if(navigator.share&&matchMedia('(hover:none)').matches){navigator.share({title:t.am,text,url:link}).catch(()=>{});return}
 const m=modal('shareM');const enc=encodeURIComponent;
 m.querySelector('.sheet').innerHTML=`<button class="x" aria-label="Close">✕</button><div class="share"><h3>${L('ለወዳጅዎ ያጋሩ','Share with friends')}</h3><p style="color:var(--mute);margin-top:-8px">${esc(t.am)}</p><div class="opts">
 <a target="_blank" rel="noopener" href="https://wa.me/?text=${enc(text+' '+link)}"><i style="background:#25d366">W</i>WhatsApp</a>
 <a target="_blank" rel="noopener" href="https://t.me/share/url?url=${enc(link)}&text=${enc(text)}"><i style="background:#229ed9">T</i>Telegram</a>
 <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${enc(link)}"><i style="background:#1b5fd6">f</i>Facebook</a>
 <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(link)}"><i style="background:#000;border:1px solid #444">X</i>X</a>
 <button data-copy="${esc(link)}"><i style="background:var(--sun)">⧉</i>${L('ሊንክ ቅዳ','Copy link')}</button></div></div>`;
 m.querySelector('.x').onclick=()=>closeM(m);openM(m)}
document.addEventListener('click',e=>{const c=e.target.closest('[data-copy]');if(!c)return;
 const v=c.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast(L('ተቀድቷል ✓','Link copied ✓'))).catch(()=>{prompt('Copy',v)})});

/* my list */
let list=store.get('goh-list',[]);
const inList=s=>list.includes(s);
function toggleList(s,btn){list=inList(s)?list.filter(x=>x!==s):[...list,s];store.set('goh-list',list);
 if(btn)paintList(btn,s);toast(inList(s)?L('ወደ ዝርዝሬ ተጨመረ ✓','Added to My List ✓'):L('ከዝርዝሬ ተወገደ','Removed from My List'))}
const paintList=(b,s)=>{b.classList.toggle('on',inList(s));b.innerHTML=inList(s)?`✓ ${L('በዝርዝሬ','In My List')}`:`＋ ${L('ዝርዝሬ','My List')}`};

/* ratings */
const rate=(t,big)=>{const r=t.rating&&G.ratings[t.rating];if(!r)return t.rating===null?`<span class="rate${big?' big':''}" style="--c:#7d8496">NR</span>`:'';return `<span class="rate${big?' big':''}" style="--c:${r.color}">${r.am===r.en?r.am:L(r.am,r.en)}</span>`};
/* tiles */
const meta=t=>[t.min?t.min+' min':'',t.type==='soon'?L('በቅርቡ','Soon'):''].filter(Boolean).join(' · ');
const tile=(t,tall)=>`<a class="tile" href="${url(t)}" style="background-image:url('${img(tall?(t.poster||t.img):t.img)}')" aria-label="${esc(t.am)} — ${esc(t.en)}">${t.badge?`<span class="tag">${BADGE(t.badge)}</span>`:''}${t.type==='film'?'<span class="pl">▶</span>':''}${rate(t)}<div class="cap"><b>${esc(t.am)}</b><span>${esc(t.en)}${t.min?' · '+t.min+' min':''}</span></div>${t.type==='film'&&prog[t.id]?'<div class="bar"><i style="width:35%"></i></div>':''}</a>`;
const shortTile=s=>`<a class="tile" href="${ROOT}shorts/#${s.id}" style="background-image:url('https://i.ytimg.com/vi/${s.id}/oar2.jpg'),linear-gradient(160deg,#ff7a1a,#3a1a10)" aria-label="${esc(s.am)}"><span class="pl">▶</span><div class="cap"><b>${esc(s.am)}</b><span>${TE(esc(s.en))}</span></div></a>`;
const row=(id,h,kind,html,sm,more)=>`<section class="row ${kind}" id="row-${id}"><h2 class="px">${h}${sm?`<small>${sm}</small>`:''}${more||''}</h2><div class="rowwrap"><button class="arrow l" data-scroll="-1" aria-label="Previous">‹</button><div class="track px">${html}</div><button class="arrow r" data-scroll="1" aria-label="Next">›</button></div></section>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-scroll]');if(b){const tr=b.parentElement.querySelector('.track');tr.scrollBy({left:tr.clientWidth*.85*b.dataset.scroll,behavior:'smooth'})}
 const p=e.target.closest('[data-play]');if(p){e.preventDefault();play(p.dataset.play,p.dataset.vert)}
 const s=e.target.closest('[data-share]');if(s){e.preventDefault();const t=bySlug(s.dataset.share)||{am:'GOH Films',en:'Ethiopian movies',slug:''};share(t)}
 const l=e.target.closest('[data-list]');if(l){e.preventDefault();toggleList(l.dataset.list,l)}});
$$('[data-list]').forEach(b=>paintList(b,b.dataset.list));

/* countdown */
function countdown(el,iso){const end=new Date(iso).getTime();const tick=()=>{let d=Math.max(0,end-Date.now())/1000;
 const u=[[Math.floor(d/86400),'ቀን','days'],[Math.floor(d%86400/3600),'ሰዓት','hrs'],[Math.floor(d%3600/60),'ደቂቃ','min'],[Math.floor(d%60),'ሰከንድ','sec']];
 el.innerHTML=u.map(([n,a,e])=>`<div><b>${String(n).padStart(2,'0')}</b><small>${L(a,e)}</small></div>`).join('')};tick();setInterval(tick,1000)}
$$('[data-countdown]').forEach(el=>countdown(el,el.dataset.countdown));

/* search */
const sm=$('#searchM'),q=$('#q');
function closeSearch(){if(sm){sm.classList.remove('open');if(!$('.modal.open'))document.body.style.overflow=''}}
if(sm){const run=()=>{const s=q.value.trim().toLowerCase();
  const hits=T.filter(t=>t.type!=='trailer'&&(!s||(t.am+' '+t.en+' '+t.genre.join(' ')+' '+(t.tags||[]).join(' ')).toLowerCase().includes(s)));
  const sh=SH.filter(x=>s&&(x.am+' '+x.en).toLowerCase().includes(s));
  $('#results').innerHTML=hits.map(t=>tile(t)).join('')+sh.map(x=>`<a class="tile" href="${ROOT}shorts/#${x.id}" style="background-image:url('https://i.ytimg.com/vi/${x.id}/oar2.jpg'),linear-gradient(160deg,#ff7a1a,#3a1a10)"><div class="cap"><b>${esc(x.am)}</b><span>${TE('Short')} · ${TE(esc(x.en))}</span></div></a>`).join('')||`<p style="color:var(--mute)">${L('ምንም አልተገኘም','No results')}</p>`};
 $$('[data-search]').forEach(b=>b.onclick=e=>{e.preventDefault();sm.classList.add('open');document.body.style.overflow='hidden';q.value='';run();setTimeout(()=>q.focus(),50)});
 $('#closeSearch').onclick=closeSearch;q.oninput=run;
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!sm.classList.contains('open')&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();$('[data-search]').click()}})}

/* HOME */
if(PAGE==='home'){
 const films=T.filter(t=>t.type==='film');
 const feats=G.featured.map(bySlug);let fi=0,timer;
 const bill=i=>{fi=i;const f=feats[i];$('#billBg').style.backgroundImage=`url('${img(f.hero||f.img)}')`;
  $('#billIn').innerHTML=`<div class="badge"><i>G</i>${f.type==='film'?L('ሙሉ ፊልም','FILM'):L('በቅርቡ','COMING SOON')}</div>
  <h1>${esc(f.am)}</h1><div class="sub">${esc(f.en)}</div>
  <div class="meta"><span class="match">${f.type==='film'?L('አዲስ','New'):L('በቅርቡ','Soon')}</span>${rate(f)}<span>${f.year}</span>${f.min?`<span>${f.min} min</span>`:''}<span class="hd">HD</span><span>${f.subs===false?L('አማርኛ','Amharic'):L('የእንግሊዝኛ ትርጉም','English subtitles')}</span><span>${L(f.genre[0],f.genre[1])}</span></div>
  <p>${L(esc(f.dam),esc(f.den))}</p>
  <div class="ctas">${f.id?`<button class="btn play" data-play="${f.id}">▶ ${f.type==='film'?L('አጫውት','Play'):L('ትሬለር','Trailer')}</button>`:''}<a class="btn info" href="${url(f)}">ⓘ ${L('ተጨማሪ','More info')}</a></div>`;
  $('#dots').innerHTML=feats.map((_,k)=>`<button aria-label="Feature ${k+1}" class="${k===i?'on':''}" data-dot="${k}"></button>`).join('');
  clearTimeout(timer);timer=setTimeout(()=>bill((fi+1)%feats.length),9000)};
 document.addEventListener('click',e=>{const d=e.target.closest('[data-dot]');if(d)bill(+d.dataset.dot)});
 bill(0);
 const R=[];const nx=T.find(t=>t.premiere&&new Date(t.premiere)>Date.now());
 const cont=films.filter(f=>prog[f.id]).sort((a,b)=>prog[b.id]-prog[a.id]);
 if(cont.length)R.push(row('cont',L('መመልከት ይቀጥሉ','Continue watching'),'wide',cont.map(f=>tile(f)).join('')));
 R.push(row('films',L('ሙሉ ፊልሞች','Full movies'),'wide',films.map(f=>tile(f)).join(''),L('ነፃ · የእንግሊዝኛ ትርጉም','Free · English subtitles')));
 if(nx)R.push(`<section class="prem" style="--img:url('${img(nx.hero||nx.img)}')"><div><div class="badge"><i>G</i>${L('ቀጣዩ ፕሪሚየር','NEXT PREMIERE')}</div><h3>${esc(nx.am)}</h3><div class="sub" style="font-size:15px">${esc(nx.en)}</div><div class="ctas" style="margin-top:12px"><a class="btn sun" href="${SUB}">🔔 ${L('አሳውቀኝ','Remind me')}</a><a class="btn ghost" href="${url(nx)}">${L('ዝርዝር','Details')}</a></div></div><div class="cd" data-countdown="${nx.premiere}"></div></section>`);
 const mine=list.map(bySlug).filter(Boolean);
 if(mine.length)R.push(row('mine',L('የእኔ ዝርዝር','My List'),'wide',mine.map(t=>tile(t)).join('')));
 R.push(row('shorts','Shorts','tall',SH.map(shortTile).join(''),L('አጫጭር ትዕይንቶች','Short scenes'),`<a class="more" href="${ROOT}shorts/">${L('ሁሉንም ይመልከቱ ›','Watch all ›')}</a>`));
 R.push(row('soon',L('በቅርቡ','Coming soon'),'wide',T.filter(t=>t.type==='soon').map(t=>tile(t)).join('')));
 const fam=T.filter(t=>t.type!=='trailer'&&['all','pg'].includes(t.rating));
 if(fam.length)R.push(row('family',L('ለቤተሰብ ሁሉ','Watch with the whole family'),'wide',fam.map(t=>tile(t)).join(''),`<a href="${ROOT}ratings/" style="color:var(--mute)">${L('የዕድሜ ደረጃዎች','Age ratings')}</a>`));
 G.collections.forEach(c=>{const items=c.slugs.map(bySlug).filter(Boolean);if(items.length)R.push(row(c.id,L(c.am,c.en),'wide',items.map(t=>tile(t)).join('')))});
 R.push(row('trailers',L('ትሬለሮችና ቅንጭቦች','Trailers & clips'),'wide',T.filter(t=>t.trailer||t.type==='trailer').map(t=>`<button class="tile" style="background-image:url('${img(t.clipImg||t.img)}')" data-play="${t.trailer||t.id}" aria-label="${esc(t.am)}"><span class="pl">▶</span><div class="cap"><b>${esc(t.am)}</b><span>${t.type==='trailer'?TE(esc(t.en)):L('ትሬለር','Trailer')}</span></div></button>`).join('')));
 R.push(row('all',L('ሁሉም የጎህ ስራዎች','All of GOH'),'tall',T.filter(t=>t.type!=='trailer').map(t=>tile(t,1)).join('')));
 $('#rows').innerHTML=R.join('');
 $$('#rows [data-countdown]').forEach(el=>countdown(el,el.dataset.countdown));
}

/* FILM page */
if(PAGE==='film'){const t=bySlug(document.body.dataset.slug);
 const ip=$('#ip');if(ip)ip.querySelector('button.big').onclick=()=>{ip.innerHTML=`<iframe src="${embed(ip.dataset.id)}" title="${esc(t.am)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;if(t.type==='film'){prog[t.id]=Date.now();store.set('goh-progress',prog)}};
 const more=$('#more');if(more){const others=T.filter(x=>x.type!=='trailer'&&x.slug!==t.slug);more.innerHTML=others.map(x=>tile(x)).join('')}
 const fs=$('#fshorts');if(fs){let s=SH.filter(x=>x.film===t.slug);if(!s.length)s=SH.slice(0,8);fs.innerHTML=s.map(shortTile).join('')}
}

/* SHORTS feed */
if(PAGE==='shorts'){const main=$('#feed');
 const order=[...SH];const start=location.hash.slice(1);const k=order.findIndex(s=>s.id===start);if(k>0)order.unshift(...order.splice(k,1));
 main.innerHTML=order.map(s=>{const f=bySlug(s.film);return `<section class="slide" data-id="${s.id}"><div class="vid" style="background-image:url('https://i.ytimg.com/vi/${s.id}/oar2.jpg')"><button class="tap" aria-label="Play"><span>▶</span></button>
 <div class="over"><b>${esc(s.am)}</b><small>${TE(esc(s.en))}</small><br>${f?`<a class="full" href="${url(f)}">🎬 ${L('ሙሉ ፊልሙን ይመልከቱ','Watch the full movie')}</a>`:`<a class="full" href="${ROOT}#row-films">🎬 ${L('ሙሉ ፊልሞች','Full movies')}</a>`}</div>
 <div class="side"><a href="${SUB}" aria-label="Subscribe" title="Subscribe">🔔</a><button data-share-short="${s.id}" aria-label="Share">↗</button><a href="https://www.youtube.com/shorts/${s.id}" target="_blank" rel="noopener" aria-label="Open on YouTube" title="YouTube">▶</a></div></div></section>`}).join('');
 let cur=null;const load=(sl,auto)=>{const v=sl.querySelector('.vid');if(v.querySelector('iframe'))return;v.querySelector('.tap').remove();
  const f=document.createElement('iframe');f.src=embed(sl.dataset.id,!auto)+'&loop=1&playlist='+sl.dataset.id;f.allow='autoplay; encrypted-media; fullscreen';f.title='GOH Short';v.prepend(f)};
 const unload=sl=>{const v=sl.querySelector('.vid'),f=v.querySelector('iframe');if(f){f.remove();const b=document.createElement('button');b.className='tap';b.ariaLabel='Play';b.innerHTML='<span>▶</span>';v.prepend(b)}};
 let interacted=false;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.6){if(cur&&cur!==e.target)unload(cur);cur=e.target;history.replaceState(null,'','#'+cur.dataset.id);if(interacted)load(cur,true)}}),{root:main,threshold:[.6]});
 $$('.slide').forEach(s=>io.observe(s));
 main.addEventListener('click',e=>{const tp=e.target.closest('.tap');if(tp){interacted=true;load(tp.closest('.slide'),true)}
  const sh=e.target.closest('[data-share-short]');if(sh){const s=SH.find(x=>x.id===sh.dataset.shareShort);share({am:s.am,en:s.en,link:`https://gohfilms.com/shorts/#${s.id}`,text:`${s.am} 🎬 GOH Films`})}});
 document.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();main.scrollBy({top:(e.key==='ArrowDown'?1:-1)*innerHeight,behavior:'smooth'})}});
}

/* KIDS */
if(PAGE==='kids'){const K=G.kids;
 try{localStorage.setItem('goh-kidlock','1')}catch(e){}
 const unlock=()=>{try{localStorage.removeItem('goh-kidlock')}catch(e){}};
 /* trap Back button */
 history.pushState({k:1},'',location.href);
 addEventListener('popstate',()=>{history.pushState({k:1},'',location.href);const g=$('[data-gate]');if(g&&!$('#gateM.open'))g.click()});
 /* full screen on first tap where supported */
 const fs=()=>{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen&&!matchMedia('(display-mode: standalone)').matches)d.requestFullscreen().catch(()=>{});removeEventListener('pointerdown',fs)};
 addEventListener('pointerdown',fs,{once:true});
 const safe=K.videos.filter(v=>['all','pg'].includes(v.rating));
 if(!safe.length){$('#kids').innerHTML=`<div class="kcards">${K.cats.map(c=>`<${c.id==='fidel'?'a href="https://fidellielearn.com" target="_blank" rel="noopener"':'div'} class="kcard" style="--c:${c.color}"><span class="ico">${c.icon}</span><b>${L(c.am,c.en)}</b><em>${c.id==='fidel'?'Fidellie app ›':L('በቅርቡ!','Coming soon!')}</em></${c.id==='fidel'?'a':'div'}>`).join('')}</div>`}
 else $('#kids').innerHTML=K.cats.map(c=>{const vs=safe.filter(v=>v.cat===c.id);if(!vs.length)return '';
  return `<section class="kcat" style="--c:${c.color}"><h2><span class="ico">${c.icon}</span>${L(c.am,c.en)}</h2><div class="kgrid">${vs.map(v=>`<button class="ktile" style="--c:${c.color};background-image:url('https://i.ytimg.com/vi/${v.id}/hqdefault.jpg')" data-kplay="${v.id}" aria-label="${esc(v.am)}">${rate(v)}<div class="cap"><b>${esc(v.am)}</b><small>${esc(v.en)}</small></div></button>`).join('')}</div></section>`}).join('');
 document.addEventListener('click',e=>{const k=e.target.closest('[data-kplay]');if(!k)return;const m=modal('kplayM','kplayer');
  m.querySelector('.kplayer').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${k.dataset.kplay}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="GOH Kids" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
  if(!m.querySelector('.x')){const x=document.createElement('button');x.className='x';x.style.position='fixed';x.ariaLabel='Close';x.textContent='✕';x.onclick=()=>closeM(m);m.prepend(x)}openM(m)});
 /* grown-up gate */
 document.addEventListener('click',e=>{const a=e.target.closest('[data-gate]');if(!a)return;e.preventDefault();
  const x=6+Math.floor(Math.random()*7),y=5+Math.floor(Math.random()*8);const m=modal('gateM','gate');
  m.querySelector('.gate').innerHTML=`<h3>👤 ${L('ለወላጆች ብቻ','Grown-ups only')}</h3><p style="margin:0;color:#666">${L('ለመቀጠል ይህን ይመልሱ','Answer to continue')}</p><div class="q">${x} × ${y} = ?</div><input inputmode="numeric" aria-label="Answer" autocomplete="off"><div class="row2"><button class="no">${L('ተመለስ','Back')}</button><button class="ok">${L('ቀጥል','Continue')}</button></div>`;
  const inp=m.querySelector('input'),go=()=>{if(+inp.value===x*y){unlock();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});location.href=a.href}else{inp.value='';inp.style.borderColor='#E74C4C';inp.focus()}};
  m.querySelector('.ok').onclick=go;inp.onkeydown=ev=>{if(ev.key==='Enter')go()};m.querySelector('.no').onclick=()=>closeM(m);openM(m);setTimeout(()=>inp.focus(),50)});
}

/* install as app */
let deferred;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$$('[data-install]').forEach(b=>b.hidden=false)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-install]');if(!b)return;if(deferred){deferred.prompt();deferred=null}else toast(L('በስልክዎ Share → "Add to Home Screen"','Tap Share → "Add to Home Screen"'))});
if('serviceWorker' in navigator&&location.protocol==='https:'&&/gohfilms\.com$/.test(location.hostname)){navigator.serviceWorker.register(ROOT+'sw.js').catch(()=>{})}
})();
