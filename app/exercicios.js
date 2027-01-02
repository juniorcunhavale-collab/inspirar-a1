/* Motor dos exercícios e das palavras. Os textos vêm de exercicios-<módulo>.json (área privada do Supabase); as fotos, de img/<módulo>. */
let MOD='a1';
const I={bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500a2.200 2.200 0 0 0 4 0"/>',home:'<path d="M3 11 12 4l9 7M6 9.5V20h12V9.5"/>',book:'<path d="M12 6c-2.5-1.600-5-2-9-2v14c4 0 6.5.4 9 2 2.5-1.600 5-2 9-2V4c-4 0-6.5.4-9 2zM12 6v14"/>',pen:'<path d="M4 20l1-4L16.5 4.5l3 3L8 19zM14 7l3 3"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',pause:'<path d="M8.5 5v14M15.5 5v14" stroke-width="3.5"/>',back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',sound:'<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',cards:'<rect x="3" y="7" width="14" height="12" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.300c-.7.4-1 .8-1 1.700M12 16.800v.1"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',up:'<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',phone:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',msg:'<path d="M4 5h16v11H9l-5 4z"/>',star:'<path d="M12 4l2.4 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z"/>',redo:'<path d="M5 12a7 7 0 1 0 2-5M5 4v4h4"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let EX=null;
const KID=()=>MOD==='k1'||MOD==='pk';
/* Adultos e Teens: uma tentativa por item. Errou, fica marcado como errado, aparece a resposta certa e o resultado sai no final. Kids e Pré-Kids continuam podendo tentar de novo. */
const UMA=()=>!KID();
const imgURL=k=>'img/'+MOD+'/'+(EX.img[k]||k)+'.webp',audURL=i=>'../'+({k1:'kids-a1',kb:'kids-b1',t1:'teens-a1',pk:'pre-kids',be:'b2-beyond'}[MOD]||MOD)+'/'+i+'/audio.mp3';
const lessonOf=n=>EX.lessons.find(l=>String(l.n)===String(n));
function exOf(id){for(const l of EX.lessons){for(const L of[l.ex,l.xs||[]]){const k=L.findIndex(e=>e.id===id);if(k>=0)return{l,L,e:L[k],k,x:L===l.xs}}}return null}

/* ---------- Som ---------- */
const snd=new Audio();snd.preload='auto';let sndT=null,sndBtn=null;
function sndStop(){clearInterval(sndT);snd.pause();if(sndBtn){sndBtn.innerHTML=ic(sndBtn.dataset.ic||'sound');sndBtn=null}}
/* Quanto dura um trecho, em ms */
const clipMs=c=>c?c.slice(1).reduce((t,k)=>t+(EX.clip[c[0]][k][1]-EX.clip[c[0]][k][0])*1000,0):0;
/* Toca só a palavra: cada uma é um trecho do áudio da apostila. */
function clip(c,btn){
 const [i,...ks]=c,u=audURL(i),run=k=>{const [a,b]=EX.clip[i][k];snd.currentTime=a;snd.play().catch(()=>{});
  clearInterval(sndT);sndT=setInterval(()=>{if(snd.currentTime>=b||snd.ended){clearInterval(sndT);snd.pause();if(ks.length)setTimeout(()=>run(ks.shift()),250);else sndStop()}},30)};
 document.querySelectorAll('audio').forEach(a=>a.pause());sndStop();
 if(btn){sndBtn=btn}
 const go=()=>{if(sndTok!==tk)return;if(snd.dataset.u===u)return run(ks.shift());snd.dataset.u=u;snd.src=BL[u];snd.addEventListener('loadedmetadata',()=>{if(sndTok===tk)run(ks.shift())},{once:true});snd.load()};
 const tk=sndTok=Symbol();
 if(BL[u])return go();
 /* ainda baixando: libera o som no toque (exigência do iPhone) e toca assim que chegar */
 snd.dataset.u='';snd.src=MUTE;snd.play().catch(()=>{});getAud(u).then(go).catch(()=>sndStop());
}
let sndTok=null;const BL={},BP={},MUTE='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
/* Baixa o áudio inteiro uma vez; assim dá para tocar só um trecho em qualquer aparelho. */
function getAud(u){return BP[u]||(BP[u]=fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(b=>BL[u]=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(e=>{delete BP[u];throw e}))}
const preAud=ids=>[...new Set(ids)].forEach(i=>getAud(audURL(i)).catch(()=>{}));
const mmss=t=>isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
function audBar(a,t){return `<div class="aud" data-aud="${esc(a[0])}"${a[3]?` data-st="${a[3]}"`:''}${a[4]?` data-en="${a[4]}"`:''}><button class="pl" aria-label="Ouvir">${ic('play')}</button><div><b>Áudio ${esc(a[1])}</b><span class="mut sm tm"></span><input type="range" min="0" max="1000" value="0" aria-label="Posição do áudio"></div><button class="bk5" aria-label="Voltar 5 segundos">− 5 s</button></div>`}
function wireAud(root){root.querySelectorAll('[data-aud]').forEach(d=>{
 /* o mesmo áudio segue tocando quando o aluno vira a página */
 const id=d.dataset.aud,K=KEEP&&KEEP._id===id?KEEP:null,a=K||new Audio(),p=d.querySelector('.pl'),r=d.querySelector('input'),t=d.querySelector('.tm'),U=audURL(id),en=+d.dataset.en||0;let st=K?0:+d.dataset.st||0;LIVE.push(a);if(K)KEEP=null;else{a._id=id;a.preload='none';a.src=BL[U]||U}if(!K&&!BL[U])getAud(U).then(b=>{if(a.paused&&!a.currentTime)a.src=b}).catch(()=>{});
 const u=()=>{t.textContent=a.duration?'  '+mmss(a.currentTime)+' de '+mmss(a.duration):'';if(a.duration)r.value=a.currentTime/a.duration*1000;const q=d.nextElementSibling;if(en&&q&&q.matches('.vira'))q.hidden=a.currentTime<en-1};
 p.onclick=()=>{if(a.paused){sndStop();LIVE.forEach(x=>x!==a&&x.pause());a.play().catch(()=>{t.textContent='  Sem conexão com o áudio.'})}else a.pause()};
 a.onplay=()=>{p.innerHTML=ic('pause');p.setAttribute('aria-label','Pausar')};a.onpause=()=>{p.innerHTML=ic('play');p.setAttribute('aria-label','Ouvir')};a.ontimeupdate=u;a.onloadedmetadata=()=>{if(st){a.currentTime=st;st=0}u()};a.onplaying=()=>{a._pl=1};if(K){if(a.paused&&en&&a.currentTime>=en)a.currentTime=0;u();if(!a.paused)a.onplay()}
 r.oninput=()=>{st=0;if(a.duration)a.currentTime=r.value/1000*a.duration};d.querySelector('.bk5').onclick=()=>{a.currentTime=Math.max(0,a.currentTime-5)}})}
let LIVE=[],KEEP=null;
function quiet(){LIVE.forEach(a=>{a.pause()});LIVE=[];sndStop()}

/* ---------- Conferência das respostas escritas ----------
   Ignora maiúsculas e pontuação e aceita forma curta ou longa (I'm = I am). */
const exApos=s=>String(s).replace(/[’‘`´]/g,"'");
const exNorm=(s,h)=>exApos(s).toLowerCase().replace(/\bcan ?not\b/g,"can't").replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'can not').replace(/\blet's\b/g,'let us')
 .replace(/\b(is|are|was|were|do|does|did|have|has|had|would|could|should|must|might)n't\b/g,'$1 not').replace(/(^|\s|\w)'m\b/g,'$1 am').replace(/(^|\s|\w)'re\b/g,'$1 are').replace(/(^|\s|\w)'ve\b/g,'$1 have').replace(/(^|\s|\w)'ll\b/g,'$1 will')
 .replace(/(^|\s|\w)'d\b/g,h&1?'$1 had':'$1 would').replace(/(^|\s)'s\b/g,h&2?'$1 has':'$1 is').replace(/\b(he|she|it|that|there|what|where|who|how|when)'s\b/g,h&2?'$1 has':'$1 is')
 .replace(/[^a-z0-9à-ÿ' ]+/g,' ').replace(/\s+/g,' ').trim();
const exSame=(a,b)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(exNorm(a,i)===exNorm(b,j))return true;return false};
const exKey=(v,k)=>[0,1,2,3].some(h=>{const n=' '+exNorm(v,h)+' ';return k.split('|').some(g=>g.split('&').every(w=>n.includes(' '+w+' ')))});
const exBare=s=>exApos(s).toLowerCase().replace(/[^a-z0-9à-ÿ]+/g,'');
function exCheck(v,list){
 if(list.some(a=>/^\S(-\S)+$/.test(a)))return list.some(a=>exBare(a)===exBare(v))?1:0;
 if(list.some(a=>exSame(a,v)))return 1;
 return list.some(a=>exBare(a)===exBare(v))?2:0;
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const box=(t,h,open)=>`<details class="rd"${open?' open':''}><summary>${esc(t)}</summary><div>${h}</div></details>`;
const artHTML=a=>box(a.open?a.h:'Ler o texto: '+a.h,a.p.map((x,i)=>`<p>${a.num?`<b class="pn">${i+1}</b>`:''}${esc(x)}</p>`).join('')+(a.help?`<h3>Word Help</h3><p class="gl">${a.help.map(([x,y])=>`<b>${esc(x)}</b> ${esc(y)}`).join('<br>')}</p>`:''),a.open);
const dlgHTML=d=>`<div class="dlg">${d.map(([w,t])=>`<p><span class="who">${esc(w)}:</span> ${esc(t)}</p>`).join('')}</div>`;
const star=t=>esc(t).replace(/\*(.+?)\*/g,'<b>$1</b>');
const YES=['Isso mesmo!','Certo!','Muito bem!','É isso aí!'],NO=['Ainda não. Tente outra vez.','Quase. Olhe de novo e tente outra.','Não é essa. Tente mais uma vez.'],NOA=['Ainda não. Ouça de novo e tente outra vez.','Não é essa. Vale ouvir mais uma vez.'];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const NAO=['Não foi dessa vez.','Essa não.','Não é essa.'],cert=a=>`<div class="key">Resposta certa: <b>${esc(a)}</b></div>`;
const fbHTML=(ok,t)=>`<div class="fb ${ok?'g':'r'}" role="status">${ic(ok?'ok':'x')}<span>${esc(t)}</span></div>`;
function clockSVG(h,m){const P=(a,r)=>[60+r*Math.sin(a),60-r*Math.cos(a)].map(x=>x.toFixed(1)),H=(h%12+m/60)*Math.PI/6,Mn=m*Math.PI/30;let s='';
 for(let i=1;i<=12;i++){const [x,y]=P(i*Math.PI/6,42);s+=`<text x="${x}" y="${+y+4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#17303A">${i}</text>`}
 const l=(p,w,c)=>`<path d="M60 60L${p.join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 return `<svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="Relógio" style="display:block;margin:6px 0"><circle cx="60" cy="60" r="55" fill="#FFFDF6" stroke="#EBB21E" stroke-width="6"/>${s}${l(P(H,22),5,'#155B73')}${l(P(Mn,33),3.5,'#D8573C')}<circle cx="60" cy="60" r="4" fill="#155B73"/></svg>`}

/* ---------- Tela do exercício ---------- */
function exView(id){
 const f=exOf(id);if(!f)return go('exercicios',1);const{l,L,e,k,x}=f,volta=(x?'extra-':'licao-')+l.n;quiet();
 if(!x){S.last={n:l.n,id};save()}
 head(l.title+' · '+e.sec,volta,(k+1)+' de '+L.length,(k+1)/L.length);nav(x?'extras':'exercicios');
 app.innerHTML=`<h1>${esc(e.title)}</h1><p class="ins">${star(e.ins)}</p>
 ${e.audio&&e.type!=='tap'&&!e.items?.some(q=>q.clip)?audBar(e.audio):''}${e.fig?`<p class="mut sm" style="margin-top:12px">Toque na figura para ampliar.</p><div class="fig"><img src="${imgURL(e.fig)}" alt="Figura da apostila, p. ${e.page}"></div>`:''}${e.passage?`<div class="pass">${esc(e.passage)}</div>`:''}${e.intro?`<p class="mut" style="margin-top:12px">${esc(e.intro)}</p>`:''}${e.art?artHTML(e.art):''}${e.comic?`<div class="comic">${e.comic.map((c,i)=>`<img src="${imgURL(c)}" alt="Quadrinho ${i+1} da história" loading="lazy">`).join('')}</div>`:''}${e.dialog?box(e.dopen?'Ler a cena':'Ler o diálogo modelo',dlgHTML(e.dialog),e.dopen):''}
 ${e.groups?`<div class="grp">${e.groups.map(([t,l])=>`<div><h3>${esc(t)}</h3>${l.map(x=>`<p>${star(x)}</p>`).join('')}</div>`).join('')}</div>`:''}${e.model?`<div class="key"><b>Model:</b> ${esc(e.model)}</div>`:''}${e.parts?`<div class="pass">${e.parts.map(([t,x],i)=>`<p style="padding:5px 0"><b>${i+1}. ${esc(t)}</b><br>${esc(x)}</p>`).join('')}</div>`:''}
 <div id="bd"></div><div id="fim"></div>
 <div class="pg">${k?`<button class="sec" id="pv">${ic('back')}Anterior</button>`:''}${k<L.length-1?`<button class="sec" id="nx">Pular${ic('next')}</button>`:''}</div>
 <p style="text-align:center;margin-top:8px"><button class="lnk" id="vb">Ver na apostila, p. ${e.page}</button></p>`;
 wireAud(app);const fg=app.querySelector('.fig');if(fg)fg.onclick=()=>fg.classList.toggle('z');
 if($('#pv'))$('#pv').onclick=()=>go('ex-'+L[k-1].id,1);if($('#nx'))$('#nx').onclick=()=>go('ex-'+L[k+1].id,1);
 $('#vb').onclick=()=>go('livro-'+e.page);
 preAud((e.items||[]).flatMap(q=>[q.clip,q.say]).concat((e.story||[]).map(x=>x[1])).filter(Boolean).map(c=>c[0]));
 const first={},texts={};let N=0;
 const api={e,first,texts,
  mark(j,ok){if(!(j in first))first[j]=!!ok},
  fin(n,free){
   if($('#fim').innerHTML)return;N=n;const r=Object.values(first).filter(Boolean).length,all=r===n;
   record(e.id,free?null:r,free?null:n,Object.keys(texts).length?texts:null);
   const nx=L[k+1],u=UMA()&&!free,p=r/n;
   $('#fim').innerHTML=`<div class="done${u?' u':''}">${KID()?`<div class="yay"><img src="${imgURL(k%2?'liv':'leo')}" alt=""><span aria-label="Estrelas">${[.01,.6,.95].map(x=>`<i class="${free||r/n>=x?'on':''}">★</i>`).join('')}</span></div>`:''}${u?`<div class="res ${p>=.8?'a':p>=.6?'b':'c'}"><b>${r}</b><span>de ${n}</span></div>`:''}<h2>${u?(all?'Excelente!':p>=.8?'Muito bom!':p>=.6?'Bom!':'Você pode melhorar'):free?'Exercício concluído':all?'Tudo certo de primeira!':'Exercício concluído'}</h2>
   <p style="margin-top:6px">${free?(cloudOK?'O professor pode ler o que você escreveu.':'Leia em voz alta o que você escreveu.')+(e.chk?' Confira se não faltou: '+esc(e.chk.join('; '))+'.':''):u?(all?'Você acertou tudo.':`Você acertou ${r} de ${n}. ${p>=.6?'Se quiser, repita para tentar acertar tudo.':'Reveja as respostas certas e tente de novo.'}`):`Você acertou ${r} de ${n} na primeira tentativa.`}${!u&&!free&&r<n*.7?MOD==='pk'?' Brinquem de novo juntos: repetir ajuda.':' Vale refazer: a repetição fixa o conteúdo.':''}</p>
   ${!all&&!free&&e.tip?`<div class="key"><b>Para lembrar:</b> ${esc(e.tip)}${e.gram?`<br><button class="lnk" id="gr">Rever a explicação na p. ${e.gram}</button>`:''}</div>`:''}
   <div class="row"><button class="sec" id="rd">${ic('redo')}${u&&!all?'Tentar de novo':'Refazer'}</button>${nx?`<button id="go2">Próximo${ic('next')}</button>`:`<button id="go2">${l.rec&&!x?'Gravar minha voz':'Voltar à lista'}${ic('next')}</button>`}</div></div>`;
   $('#rd').onclick=()=>{exView(id);scrollTo(0,0)};$('#go2').onclick=()=>nx?go('ex-'+nx.id,1):go(l.rec&&!x?'gravar-'+l.rec.id:volta);
   if($('#gr'))$('#gr').onclick=()=>go('livro-'+e.gram);
   if($('#nx'))$('#nx').remove();
   if(EX.yay&&r/n>=.6)setTimeout(()=>{if($('#fim')&&$('#fim').innerHTML)clip(EX.yay)},500);
   $('#fim').scrollIntoView({behavior:'smooth',block:'center'})}};
 ({list:exList,match:exMatch,bank:exBank,seq:exSeq,build:exBuild,fix:exFix,cloze:exCloze,tap:exTap})[e.type]($('#bd'),api);
}
/* Marcar, escrever e escrita livre, um item embaixo do outro */
function exList(root,{e,mark,fin,texts}){
 const ok={},N=e.items.length,free=e.items.every(q=>q.free),done=()=>{if(Object.keys(ok).length===N)fin(N,free)};
 root.innerHTML=e.items.map((q,j)=>{
  const g='<span class="bl">&nbsp;</span>',punct=/^[.,?!]/.test(q.post||'');let s;
  if(q.pre!=null)s=(q.pre||q.post)?`${esc(q.pre)} ${q.ops&&!q.post?'':g}${punct?'':' '}${esc(q.post||'')}`:'';
  else if(q.bad)s=`<span class="bad">✗ ${esc(q.bad)}</span>`;
  else s=(q.who?`<span class="who">${esc(q.who)}:</span> `:'')+star(q.t).replace(/___/g,g);
  if(q.pre!=null&&(q.ops||q.pics)&&!q.post)s=esc(q.pre);
  const old=q.free&&S.txt[e.id]?S.txt[e.id][j]||'':'';
  return `<div class="q" data-j="${j}">${q.img?`<img class="qi" src="${imgURL(q.img)}" alt="" loading="lazy">`:''}${q.ctx?`<p class="mut">${esc(q.ctx).replace(/___/g,g)}</p>`:''}${q.clock?clockSVG(...q.clock):''}<div class="st">${N>1?`<span class="no">${j+1}.</span> `:''}${s}${q.clip?` <button class="sec cl" style="min-height:46px">${ic('sound')}Ouvir</button>`:''}</div>${q.hint?`<p class="mut sm">${esc(q.hint)}</p>`:''}
  ${q.pics?`<div class="pics n${q.pics.length}">${q.pics.map(([i,t,v],k)=>`<button class="op" data-v="${esc(v||t)}" aria-label="${esc(t||'Figura '+(k+1))}"><img src="${imgURL(i)}" alt="" loading="lazy">${t?`<span>${esc(t)}</span>`:''}</button>`).join('')}</div>`:
   q.ops?`<div class="ops">${q.ops.map(o=>`<button class="op" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:
   q.free?`<div class="wr ta${q.big?' big':''}"><textarea aria-label="Sua resposta ${j+1}" placeholder="${q.tr?'Escreva em português':q.pt?'Escreva aqui':'Escreva em inglês'}" id="t${j}">${esc(old)}</textarea><button class="sec cf">${q.tr?'Ver tradução sugerida':'Pronto'}</button></div>`:
   `<div class="wr"><input id="t${j}" aria-label="Sua resposta ${j+1}" placeholder="${q.pt?'Escreva aqui':'Escreva em inglês'}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="sentences"><button class="sec cf">Conferir</button></div>`}
  <div class="r"></div></div>`}).join('');
 root.querySelectorAll('.q').forEach(d=>{const j=+d.dataset.j,q=e.items[j],R=d.querySelector('.r');
  const say=(o,t,x='')=>{d.classList.toggle('good',!!o);d.classList.toggle('wrong',!o);R.innerHTML=fbHTML(o,t)+x};
  const cl=d.querySelector('.cl');if(cl)cl.onclick=()=>clip(q.clip);
  d.querySelectorAll('.op').forEach(b=>b.onclick=()=>{if(ok[j])return;const r=!!q.any||b.dataset.v===q.a;mark(j,r);b.classList.add(r?'g':'r');b.disabled=true;
   if(r){ok[j]=1;d.querySelectorAll('.op').forEach(x=>x.disabled=true);say(1,(q.any?'Muito bem! Agora diga em voz alta.':pick(YES))+(q.why?' '+q.why:''));done()}else if(UMA()){ok[j]=1;d.querySelectorAll('.op').forEach(x=>{x.disabled=true;if(x.dataset.v===q.a)x.classList.add('g')});say(0,pick(NAO)+' A resposta certa está em verde.'+(q.why?' '+q.why:''));done()}else say(0,pick(e.audio?NOA:NO))});
  const c=d.querySelector('.cf'),t=d.querySelector('input,textarea');if(!c)return;
  let miss=0;
  const conf=()=>{const v=t.value.trim();if(!v){t.focus();return}
   if(q.free){texts[j]=v;mark(j,1);ok[j]=1;if(!q.a.length||q.key||q.big){R.innerHTML=q.a.length?`<div class="key">${q.big?'Um exemplo':'Resposta do livro'}: <b>${esc(q.a[0])}</b><br><span class="sm">${q.big?'O seu texto pode ser bem diferente.':'A sua pode ter outras palavras. Compare a ideia.'}</span></div>`:'<div class="key">Anotado. Agora leia em voz alta.</div>';return done()}R.innerHTML=`<div class="key">${q.tr?'Tradução sugerida':'Um exemplo'}: <b>${esc(q.a[0])}</b>${q.tr?'<br><span class="sm">A sua pode ser diferente. Compare o sentido.</span>':'<br><span class="sm">Aqui não tem certo ou errado: vale a sua informação.</span>'}</div>`;return done()}
   if(ok[j])return;const kw=q.k&&exKey(v,q.k),r=kw?1:exCheck(v,q.a);mark(j,r===1);
   if(r===1){ok[j]=1;t.disabled=true;c.remove();say(1,pick(YES)+(exBare(v)===exBare(q.a[0])?'':(kw?' Resposta do livro: ':' Também dá para dizer: ')+q.a[0]));return done()}
   if(UMA()){ok[j]=1;t.disabled=true;c.remove();say(0,r===2?"Faltou pouco: era só o apóstrofo (') ou o espaço.":pick(NAO),cert(q.a[0]));return done()}
   miss++;say(0,r===2?"Falta pouco: confira o apóstrofo (') e os espaços.":pick(e.audio?NOA:NO),miss>=1?'<button class="lnk vr">Ver resposta</button>':'');
   const vr=R.querySelector('.vr');if(vr)vr.onclick=()=>{ok[j]=1;t.disabled=true;c.remove();d.classList.remove('wrong');R.innerHTML=`<div class="key">Resposta: <b>${esc(q.a[0])}</b></div>`;done()}};
  c.onclick=conf;if(t.tagName==='INPUT')t.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();conf()}}});
}
/* Uma pergunta por vez, com as opções embaixo */
function exMatch(root,{e,mark,fin}){
 let j=0,lock=false;const ops=e.ops,grid=e.grid||ops.every(o=>o.img);
 root.innerHTML=`<div class="ask" id="aw"><div class="in" id="ask"></div><div id="mf"></div></div><div class="${ops.some(o=>o.img)?'grid':'list'}">${ops.map((o,i)=>`<button class="tile" data-i="${i}">${o.img?`<img src="${imgURL(o.img)}" alt="${esc(o.t||'Imagem '+o.v)}" loading="lazy">`:''}${o.t?`<span>${esc(o.t)}</span>`:''}</button>`).join('')}</div>`;
 const ask=auto=>{const q=e.items[j];$('#ask').innerHTML=q?`${q.clip?`<button class="pl" id="pc" aria-label="Ouvir a palavra">${ic('sound')}</button>`:''}<div class="w">${q.t?esc(q.t):ops.some(o=>/ .* /.test(o.t||''))?'Qual você ouviu?':'Qual palavra você ouviu?'}<small>${j+1} de ${e.items.length}${q.clip?' · toque no som para ouvir':''}</small></div>`:'';
  if(q&&q.clip){$('#pc').onclick=()=>clip(q.clip);if(auto)clip(q.clip)}};
 ask(false);
 root.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const q=e.items[j];if(!q||lock||b.classList.contains('g'))return;const o=ops[+b.dataset.i],r=o.v===q.a;mark(j,r);
  root.querySelectorAll('.tile.r').forEach(x=>x.classList.remove('r','shk'));
  const seg=t=>{j++;if(j>=e.items.length){$('#ask').style.display='none';$('#aw').style.position='static';return fin(e.items.length)}lock=true;setTimeout(()=>{lock=false;if(document.contains(b)){root.querySelectorAll('.tile.r').forEach(x=>x.classList.remove('r','shk'));ask(true)}},t)};
  if(!r&&UMA()){b.classList.add('r');const c=[...root.querySelectorAll('.tile')].find(x=>ops[+x.dataset.i].v===q.a&&!x.classList.contains('g')),co=ops[+c.dataset.i];c.classList.add('g','m');c.insertAdjacentHTML('afterbegin',`<i class="bd" style="font-style:normal">${j+1}</i>`);$('#mf').innerHTML=fbHTML(0,pick(NAO)+' Resposta certa: '+(co.t?(q.t?q.t+(q.q?': ':' = '):'')+co.t:q.a));return seg(1900)}
  if(!r){b.classList.add('r','shk');$('#mf').innerHTML=fbHTML(0,q.clip?pick(NOA):pick(NO));return}
  b.classList.add('g');b.insertAdjacentHTML('afterbegin',`<i class="bd" style="font-style:normal">${j+1}</i>`);$('#mf').innerHTML=fbHTML(1,(q.t?q.t+(o.t?(q.q?': ':' = ')+o.t:''):q.a).replace(/[.?!]$/,'')+'. '+pick(YES));
  seg(750)});
}
/* Completar com as palavras do quadro */
function exBank(root,{e,mark,fin}){
 const G=[];const L=e.lines.map(([w,t])=>`<p>${w?`<span class="who">${esc(w)}:</span> `:''}${t.split(/(\{.*?\})/).map(x=>x[0]==='{'?(G.push(x.slice(1,-1)),`<button class="tok gap" data-g="${G.length-1}">&nbsp;</button>`):esc(x)).join('')}</p>`).join('');
 root.innerHTML=`${e.gloss?box('Ver o significado das expressões',`<p class="gl">${e.gloss.map(([x,y])=>`<b>${esc(x)}</b> ${esc(y)}`).join('<br>')}</p>`):''}<div class="dlg">${L}</div><div class="bank"><div id="bf" class="sm mut">Toque na palavra que completa o espaço amarelo.</div><div class="ops">${e.bank.map(w=>`<button class="op" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`;
 const gs=[...root.querySelectorAll('.gap')],ok={};let cur=0;
 const sel=i=>{cur=i;gs.forEach((g,k)=>g.classList.toggle('on',k===i))};sel(0);
 gs.forEach((g,i)=>g.onclick=()=>{if(!ok[i])sel(i)});
 root.querySelectorAll('.op').forEach(b=>b.onclick=()=>{const r=b.dataset.w===G[cur];mark(cur,r);const er=!r&&UMA();if(er){b.classList.add('shk');setTimeout(()=>b.classList.remove('shk'),350)}
  if(!r&&!er){b.classList.add('shk');setTimeout(()=>b.classList.remove('shk'),350);$('#bf').innerHTML=fbHTML(0,pick(e.audio?NOA:NO));return}
  ok[cur]=1;const g=gs[cur];g.textContent=G[cur];g.classList.add(er?'m':'g');g.classList.remove('on');(er?[...root.querySelectorAll('.op')].find(x=>x.dataset.w===G[cur]&&!x.disabled)||b:b).disabled=true;$('#bf').innerHTML=er?fbHTML(0,`${pick(NAO)} Resposta certa: ${G[cur]}`):fbHTML(1,pick(YES));
  const n=G.findIndex((_,i)=>!ok[i]);if(n<0){root.querySelector('.bank').remove();return fin(G.length)}sel(n);
  const y=gs[n].getBoundingClientRect();if(y.bottom>innerHeight-260||y.top<150)gs[n].scrollIntoView({behavior:'smooth',block:'center'})});
}
/* Colocar as falas em ordem */
function exSeq(root,{e,mark,fin}){
 let n=1;root.innerHTML=`<div id="sf" style="min-height:44px"><p class="mut" style="margin-top:12px">${e.what?'O que aconteceu primeiro?':'Qual é a primeira fala?'}</p></div><div class="list">${e.items.map((q,i)=>`<button class="tile" data-i="${i}"><span>${esc(q.t)}</span></button>`).join('')}</div>`;
 root.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{if(b.classList.contains('g'))return;const r=e.items[+b.dataset.i].n===n;mark(n,r);root.querySelectorAll('.r').forEach(x=>x.classList.remove('r','shk'));
  if(!r&&UMA()){b.classList.add('r');const c=[...root.querySelectorAll('.tile')].find(x=>e.items[+x.dataset.i].n===n);c.classList.add('g','m');c.insertAdjacentHTML('afterbegin',`<i class="bd" style="font-style:normal">${n}</i>`);$('#sf').innerHTML=fbHTML(0,`${pick(NAO)} Marquei ${e.what?'o acontecimento':'a fala'} ${n} para você.${n<e.items.length?` Qual é ${e.what?'o':'a'} ${n+1}?`:''}`);n++;if(n>e.items.length){b.classList.remove('r');fin(e.items.length)}return}
  if(!r){b.classList.add('r','shk');$('#sf').innerHTML=fbHTML(0,e.what?`Esse não é o acontecimento ${n}. Confira no texto.`:`Essa não é a fala ${n}. Ouça de novo.`);return}
  b.classList.add('g');b.insertAdjacentHTML('afterbegin',`<i class="bd" style="font-style:normal">${n}</i>`);n++;
  $('#sf').innerHTML=n>e.items.length?'':fbHTML(1,e.what?`${pick(YES)} E depois?`:`${pick(YES)} E qual é a fala ${n}?`);if(n>e.items.length)fin(e.items.length)});
}
/* Texto com espaços para escrever */
function exCloze(root,{e,mark,fin}){
 const G=[],ok={};root.innerHTML=`<div class="clz">${e.mh?`<p class="mh">${esc(e.mh)}</p>`:''}${e.text.map(t=>`<p>${t.split(/(\{.*?\})/).map(x=>{if(x[0]!=='{')return star(x);const[a,h]=x.slice(1,-1).split('|'),i=G.push([a,h||''])-1;return`<span class="cg" data-i="${i}"><span class="ng"><b>${i+1}</b><input id="t${i}" size="${Math.min(22,Math.max(7,a.length+1))}" aria-label="Espaço ${i+1}${h?': '+esc(h):''}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off"></span>${h?`<i>(${esc(h)})</i>`:''}</span>`}).join('')}</p>`).join('')}</div>
 <div id="cr"></div><button class="full" id="cc" style="margin-top:14px">Conferir</button>`;
 const S=[...root.querySelectorAll('.cg')],inp=i=>S[i].querySelector('input'),left=()=>G.map((_,i)=>i).filter(i=>!ok[i]);
 let viu=0;const put=(i,shown)=>{ok[i]=1;const t=inp(i);if(shown&&UMA()){const v=t.value.trim();if(v)t.closest('.ng').insertAdjacentHTML('beforebegin',`<s class="foi">${esc(v)}</s> `)}if(shown)t.value=G[i][0];t.disabled=true;S[i].classList.remove('w');S[i].classList.add(shown?UMA()?'m':'s':'g')};
 S.forEach((d,i)=>{const t=inp(i);t.oninput=()=>d.classList.remove('w');t.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();const n=left().find(j=>j>i);n!=null?inp(n).focus():$('#cc').click()}}});
 const end=()=>{if(left().length)return;$('#cr').innerHTML='';$('#cc').remove();fin(G.length)};
 $('#cc').onclick=()=>{const L=left(),f=L.filter(i=>inp(i).value.trim());if(!f.length){inp(L[0]).focus();$('#cr').innerHTML='<p class="msg">Escreva pelo menos uma resposta e toque em Conferir.</p>';return}
  if(UMA()){const v=L.length-f.length;if(v&&viu!==v){viu=v;$('#cr').innerHTML=`<p class="msg">${v===1?'Falta um espaço':'Faltam '+v+' espaços'}. Complete, ou toque de novo em Conferir para terminar assim.</p>`;inp(L.find(i=>!inp(i).value.trim())).focus();return}
   L.forEach(i=>{const t=inp(i).value.trim(),r=!!t&&exCheck(t,[G[i][0]])===1;mark(i,r);put(i,!r)});return end()}
  let bad=0;f.forEach(i=>{const r=exCheck(inp(i).value.trim(),[G[i][0]])===1;mark(i,r);if(r)put(i);else{bad++;S[i].classList.add('w')}});
  if(!left().length)return end();const e0=left().length-bad;
  $('#cr').innerHTML=fbHTML(!bad,bad?`${bad===1?'Uma resposta ainda não está certa':bad+' respostas ainda não estão certas'}. Tente outra vez.${e0?` ${e0===1?'Falta um espaço':'Faltam '+e0+' espaços'}.`:''}`:`Tudo certo até aqui. ${e0===1?'Falta um espaço':'Faltam '+e0+' espaços'}.`)+(bad?'<button class="lnk" id="cv2">Ver as respostas que errei</button>':'');
  if($('#cv2'))$('#cv2').onclick=()=>{S.forEach((d,i)=>{if(d.classList.contains('w'))put(i,1)});$('#cr').innerHTML='';end()}};
}
/* Montar a frase */
function exBuild(root,{e,mark,fin}){
 const ok={};root.innerHTML=e.items.map((q,j)=>`<div class="q${q.sp?' sp':''}" data-j="${j}">${q.img?`<img class="qi" src="${imgURL(q.img)}" alt="" loading="lazy">`:''}<span class="no">${j+1}.</span>${q.pt?` <span class="mut">${esc(q.pt)}</span>`:''}<div class="sent" aria-live="polite"></div><div class="ops"></div><div class="r"></div></div>`).join('');
 root.querySelectorAll('.q').forEach(d=>{const j=+d.dataset.j,q=e.items[j],right=q.a.split(' ');let tk=shuffle(right.map((w,i)=>({w,i})));if(tk.map(x=>x.w).join(' ')===q.a)tk.reverse();
  const put=[],Sx=d.querySelector('.sent'),O=d.querySelector('.ops'),R=d.querySelector('.r');
  const draw=()=>{Sx.innerHTML=put.map((x,k)=>`<button class="op${ok[j]?ok[j]===2?' r':' g':''}" data-k="${k}" ${ok[j]?'disabled':''}>${esc(x.w)}</button>`).join('');O.innerHTML=ok[j]?'':tk.filter(x=>!put.includes(x)).map(x=>`<button class="op" data-i="${x.i}">${esc(x.w)}</button>`).join('');
   Sx.querySelectorAll('.op').forEach(b=>b.onclick=()=>{put.splice(+b.dataset.k,1);R.innerHTML='';draw()});
   O.querySelectorAll('.op').forEach(b=>b.onclick=()=>{put.push(tk.find(x=>x.i==b.dataset.i));if(put.length===tk.length&&!UMA())test();draw()});
   if(UMA()&&!ok[j]){R.innerHTML=put.length===tk.length?'<button class="sec cf">Conferir</button>':'';const c=R.querySelector('.cf');if(c)c.onclick=()=>{test();draw()}}};
  const end=v=>{ok[j]=v||1;if(Object.keys(ok).length===e.items.length)fin(e.items.length)};
  const test=()=>{const r=put.map(x=>x.w).join(' ')===q.a;mark(j,r);if(r){R.innerHTML=fbHTML(1,pick(YES));end();return}
   if(UMA()){R.innerHTML=fbHTML(0,pick(NAO))+cert(q.a);end(2);return}
   R.innerHTML=fbHTML(0,q.sp?'Ainda não. Toque em uma letra para tirar e tente de novo.':'A ordem ainda não é essa. Toque em uma palavra para tirar e tente de novo.')+'<button class="lnk vr">Ver resposta</button>';
   R.querySelector('.vr').onclick=()=>{put.length=0;right.forEach((w,i)=>put.push(tk.find(x=>x.i===i)));R.innerHTML='';end();draw()}};
  draw()});
}
/* Achar a palavra errada e escrever a certa */
function exFix(root,{e,mark,fin}){
 const B=[];root.innerHTML=`<div class="dlg">${e.lines.map(([w,t])=>`<p><span class="who">${esc(w)}:</span> ${t.split(/(\{.*?\})/).map(x=>x[0]==='{'?(B.push(x.slice(1,-1).split('|')),`<button class="tok" data-b="${B.length-1}">${esc(B[B.length-1][0])}</button>`):x.split(' ').map(y=>/[a-z]/i.test(y)?`<button class="tok" data-b="-1">${esc(y)}</button>`:esc(y)).join(' ')).join('')}</p>`).join('')}</div><div id="ff"><p class="mut">Toque em uma palavra errada.</p></div><div id="fr"></div>`;
 const ok={};root.querySelectorAll('.tok').forEach(b=>b.onclick=()=>{const i=+b.dataset.b;if(i<0&&UMA()){const k=B.findIndex((_,x)=>!ok[x]&&!root.querySelector('#x'+x));if(k<0||b.classList.contains('nao'))return;b.classList.add('nao');mark(k,false);ok[k]=1;const g=root.querySelector(`.tok[data-b="${k}"]`);g.textContent=B[k][1];g.className='tok gap m';const n=Object.keys(ok).length;$('#ff').innerHTML=fbHTML(0,`“${b.textContent.replace(/[.,?!]/g,'')}” está certa no áudio. O erro era “${B[k][0]}”: o certo é “${B[k][1]}”.`);if(n===B.length)fin(n);return}
  if(i<0){$('#ff').innerHTML=fbHTML(0,`“${b.textContent.replace(/[.,?!]/g,'')}” está certa no áudio. Procure outra.`);return}
  if(ok[i]||root.querySelector(`#x${i}`))return;b.classList.add('x');$('#ff').innerHTML=fbHTML(1,'Você achou! Agora escreva a palavra certa.');
  $('#fr').insertAdjacentHTML('beforeend',`<div class="q" id="x${i}"><div class="st"><span class="bad">${esc(B[i][0])}</span> → </div><div class="wr"><input aria-label="Palavra certa" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" placeholder="Palavra que você ouviu"><button class="sec">Conferir</button></div><div class="r"></div></div>`);
  const d=$('#x'+i),t=d.querySelector('input'),R=d.querySelector('.r');t.focus({preventScroll:true});d.scrollIntoView({block:'center',behavior:'smooth'});
  const end=v=>{ok[i]=v||1;t.disabled=true;d.querySelector('.wr button').remove();b.textContent=B[i][1];b.className='tok gap '+(ok[i]===2?'m':'g');const n=Object.keys(ok).length;$('#ff').innerHTML=n<B.length?`<p class="mut">Faltam ${B.length-n}. Toque em outra palavra errada.</p>`:'';if(n===B.length)fin(n)};
  const conf=()=>{const v=t.value.trim();if(!v)return t.focus();const r=exCheck(v,[B[i][1]])===1;mark(i,r);d.classList.toggle('good',r);d.classList.toggle('wrong',!r);
   if(r){R.innerHTML=fbHTML(1,pick(YES));end()}else if(UMA()){R.innerHTML=fbHTML(0,pick(NAO))+cert(B[i][1]);end(2)}else{R.innerHTML=fbHTML(0,pick(NOA))+'<button class="lnk vr">Ver resposta</button>';R.querySelector('.vr').onclick=()=>{R.innerHTML=`<div class="key">Resposta: <b>${esc(B[i][1])}</b></div>`;end()}}};
  d.querySelector('.wr button').onclick=conf;t.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();conf()}}});
}

/* Pré-Kids: uma pergunta por tela, só ouvir e tocar. A criança ainda não lê. */
function exTap(root,{e,mark,fin}){
 let j=0,lock=false,tm=null;const N=e.items.length,alive=()=>document.contains(root);
 const story=()=>{root.innerHTML=`<div class="tst">${e.story.map((x,i)=>`<button class="tp" data-i="${i}" aria-label="Ouvir o quadro ${i+1}"><img src="${imgURL(x[0])}" alt="Quadro ${i+1}"><i>${i+1}</i><span class="g"><span>${esc(x[3])}</span><b>${ic('sound')}${esc(x[2])}</b></span></button>`).join('')}</div><button class="yel full" id="tg" style="margin-top:16px">Agora é a vez da criança${ic('next')}</button>`;
  root.querySelectorAll('.tp').forEach(b=>b.onclick=()=>clip(e.story[+b.dataset.i][1]));$('#tg').onclick=()=>{$('.ins').textContent='Ouça a frase e toque no quadro certo.';ask(true);root.scrollIntoView({block:'center'})}};
 const ask=auto=>{const q=e.items[j],im=q.ops[0].i;lock=false;
  root.innerHTML=`<div class="tdots" aria-label="Pergunta ${j+1} de ${N}">${e.items.map((_,k)=>`<i class="${k<j?'d':k===j?'on':''}"></i>`).join('')}</div>
  <div class="task">${q.show?`<div class="tsh${q.q?' sq':''}">${q.show.map(k=>`<img src="${imgURL(k)}" alt="">`).join('')}${q.q?'<b>?</b>':''}</div>`:''}${q.clip?`<button class="tpl" id="tp" aria-label="Ouvir">${ic('sound')}</button>`:''}</div>
  <div class="tops n${q.ops.length}${im?q.show?'':' bg':' tx'}">${q.ops.map((o,k)=>`<button class="top" data-k="${k}" aria-label="${o.t?esc(o.t):'Figura '+(k+1)}">${o.i?`<img src="${imgURL(o.i)}" alt="">`:`<b>${esc(o.t)}</b>`}</button>`).join('')}</div>`;
  if(q.clip){$('#tp').onclick=()=>clip(q.clip);if(auto)clip(q.clip)}
  const nx=e.items[j+1];if(nx)[...(nx.show||[]),...nx.ops.map(o=>o.i)].filter(Boolean).forEach(k=>{new Image().src=imgURL(k)});
  root.querySelectorAll('.top').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('r'))return;const ok=q.ops[+b.dataset.k].v===q.a;mark(j,ok);clearTimeout(tm);
   if(!ok){b.classList.add('r','shk');if(q.clip)tm=setTimeout(()=>alive()&&!lock&&clip(q.clip),450);return}
   lock=true;b.classList.add('g');b.insertAdjacentHTML('beforeend','<i class="ts">★</i>');root.querySelectorAll('.top').forEach(x=>x!==b&&x.classList.add('o'));
   const s=q.say||(q.clip&&!q.ops[0].v.match(/^\d$/)?q.clip:null);if(s)clip(s);else sndStop();
   setTimeout(()=>{if(!alive()||!b.isConnected)return;j++;if(j<N)return ask(true);root.querySelector('.tdots').innerHTML=e.items.map(()=>'<i class="d"></i>').join('');fin(N)},Math.max(1000,s?clipMs(s)+500:0))})};
 e.story?story():ask(false);
}

/* ---------- Palavras (cartões) ---------- */
const wkey=(n,w)=>n+':'+w.en;
function wordsView(n){
 const l=lessonOf(n);if(!l||!l.words.length)return go('exercicios',1);quiet();
 head(l.title+' · Palavras','licao-'+n);nav('exercicios');
 let Q=shuffle(l.words.filter(w=>!S.words[wkey(n,w)]));if(!Q.length)Q=shuffle(l.words);let i=0,again=[],round=Q.length;
 preAud(l.words.filter(w=>w.clip).map(w=>w.clip[0]));
 const known=()=>l.words.filter(w=>S.words[wkey(n,w)]).length;
 app.innerHTML=`<div class="tabs" role="tablist"><button role="tab" id="t1" aria-selected="true">Treinar</button><button role="tab" id="t2" aria-selected="false">Ver a lista</button></div><div id="wv"></div>`;
 const vis=(w,big)=>w.img?`<img class="im${KID()||MOD==='kb'||(MOD==='t1'&&!/^v02/.test(w.img))||/^(02a|07a|15a)/.test(w.img)?' ct':''}" src="${imgURL(w.img)}" alt="">`:w.df?`<div class="big def">${esc(w.df)}</div>`:w.sw&&w.sw!=='#num'?`<div class="big" style="background:${w.sw};${w.sw==='#FFFFFF'?'border-bottom:1px solid var(--line)':''}"></div>`:`<div class="big">${esc(big)}</div>`;
 const card=()=>{const w=Q[i];
  if(!w){if(again.length){Q=again;again=[];i=0;return card()}
   practiced();$('#wv').innerHTML=`<div class="done"><h2>Você passou por todas as palavras</h2><p style="margin-top:6px">${known()} de ${l.words.length} já aprendidas nesta lesson. Volte daqui a uns três dias: rever com intervalo ajuda a fixar.</p><div class="row"><button class="sec" id="wr">${ic('redo')}Treinar de novo</button><button id="wx">Fazer os exercícios${ic('next')}</button></div></div>`;
   $('#wr').onclick=()=>{Q=shuffle(l.words);i=0;card()};$('#wx').onclick=()=>go('ex-'+(nextEx(l)||l.ex[0]).id);return}
  $('#wv').innerHTML=`<p class="mut">Palavra ${Math.min(i+1,Q.length)} de ${Q.length}. ${w.df?'Qual palavra tem este significado?':'Você sabe como se diz em inglês?'}</p><div class="card">${vis(w,w.pt)}<div class="bx" id="cb"><button class="full" id="sh">${w.df?'Mostrar a palavra':'Mostrar em inglês'}</button></div></div>`;
  $('#sh').onclick=()=>{$('#cb').innerHTML=`<div class="en">${esc(w.en)}</div><div class="pt" id="pt">${w.img||w.df||(w.sw&&w.sw!=='#num')?'<button class="lnk" id="tr">Ver a tradução</button>':esc(w.pt)}</div>
   <button class="sec" style="margin:12px 0 18px" id="hr">${ic('sound')}Ouvir e repetir</button><div class="row"><button class="sec" id="n0">Ainda não sei</button><button id="n1">Já sei</button></div>`;
   if($('#tr'))$('#tr').onclick=()=>{$('#pt').textContent=w.pt};
   if(w.clip){$('#hr').onclick=()=>clip(w.clip);clip(w.clip)}else $('#hr').remove();
   $('#n0').onclick=()=>{delete S.words[wkey(n,w)];again.push(w);i++;save();card()};$('#n1').onclick=()=>{S.words[wkey(n,w)]=1;i++;save();card()}}};
 const list=()=>{$('#wv').innerHTML=l.words.map((w,k)=>`<div class="wl">${w.clip?`<button class="sec" data-k="${k}" aria-label="Ouvir ${esc(w.en)}">${ic('sound')}</button>`:''}<div class="g"><b>${esc(w.en)}</b>${w.df?`<span>${esc(w.df)}</span>`:''}<span class="mut">${esc(w.pt)}</span></div>${S.words[wkey(n,w)]?`<span class="ck d">${ic('ok')}</span>`:''}</div>`).join('');
  $('#wv').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>clip(l.words[+b.dataset.k].clip))};
 $('#t1').onclick=()=>{$('#t1').setAttribute('aria-selected',true);$('#t2').setAttribute('aria-selected',false);card()};$('#t2').onclick=()=>{$('#t2').setAttribute('aria-selected',true);$('#t1').setAttribute('aria-selected',false);sndStop();list()};
 card();
}
