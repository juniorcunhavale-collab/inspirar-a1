/* App Inspirar: telas, navegação, conta, gravações, apostila e painel do professor. */
const sb=supabase.createClient('https://kasjjuaznbmhalddcndd.supabase.co','sb_publishable_QFSWzkq-VUjVBMtAJEyODw_AuEBGh5K');
const PREVIEW=window.PREVIEW||null;
/* Módulos. O professor marca o módulo de cada aluno no painel (tabela student_modules); sem marcação, A1.
   LIVRE=true: todo aluno abre todos os módulos e escolhe o nível. LIVRE=false: abre o módulo marcado e os anteriores. */
const LIVRE=true;
const MODS={a1:{n:'A1',c:'A1',tot:223,nm:'Beginner',d:'Para quem está começando: apresentar-se, falar da família e da rotina.'},a2:{n:'A2',c:'A2',tot:228,nm:'Elementary',d:'Para contar o que fez, falar de planos e comparar lugares.'},b1:{n:'B1',c:'B1',tot:269,nm:'Intermediate',d:'Para contar histórias, dar opinião e conversar com mais detalhes.'},k1:{n:'A1 Kids',c:'K1',tot:235,nm:'Kids · Beginner',d:'Para crianças: histórias, palavras e brincadeiras com o Leo e a Liv.'}},pode=m=>LIVRE||asStudent||(m==='k1'||MARK==='k1'?m===MARK:Object.keys(MODS).indexOf(m)<=Object.keys(MODS).indexOf(MARK||'a1')),exFile=m=>`exercicios-${m}.json`,bookFile=m=>`apostila-${m}.pdf`;
const inMod=(id,m)=>m==='a1'?!/^(a2|b1|k1)\.|^_estado-/.test(id):id.startsWith(m+'.')||id==='_estado-'+m,stKey=()=>MOD==='a1'?'_estado':'_estado-'+MOD;
const recMod=x=>/^(A2|B1|K1)-/.test(x)?x.slice(0,2).toLowerCase():'a1';
let user=null,profile=null,asStudent=false,cloudOK=false,recovering=/type=recovery/.test(location.hash),installEvt=null,goodEvt=false,MARK='',ESCOLHEU=false;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
const teacher=()=>profile&&profile.role==='teacher'&&!asStudent;
const today=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fmt=d=>new Date(d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function msg(t,c){const m=$('#msg');if(m){m.textContent=t;m.className='msg '+(c||'')}}

/* ---------- Progresso: fica no aparelho e, quando a tabela "progress" existe, também na conta ---------- */
const blank=()=>({ex:{},words:{},days:{},txt:{},last:null,notes:'',intro:0});
let S=blank();
const skey=()=>'inspirar-'+MOD+'-'+(user?user.id:'')+(asStudent?'-prof':'');
function load(){S=blank();try{Object.assign(S,JSON.parse(localStorage.getItem(skey()))||{})}catch(e){}}
let saveT=null;
function save(){try{localStorage.setItem(skey(),JSON.stringify(S))}catch(e){}
 if(cloudOK&&!asStudent&&!PREVIEW){clearTimeout(saveT);saveT=setTimeout(()=>push(stKey(),{answers:{words:S.words,days:S.days,last:S.last}}),1500)}}
async function push(id,o){if(!cloudOK||asStudent)return;try{await sb.from('progress').upsert({user_id:user.id,ex_id:id,updated_at:new Date().toISOString(),...o},{onConflict:'user_id,ex_id'})}catch(e){}}
function practiced(){S.days[today()]=1;save()}
function record(id,right,total,texts){
 const o=S.ex[id]||{n:0,b:0};o.n++;o.t=Date.now();if(total){o.tot=total;o.r=right;o.b=Math.max(o.b||0,right)}S.ex[id]=o;if(texts)S.txt[id]=texts;S.days[today()]=1;save();
 push(id,{right_count:total?o.b:null,total:total||null,tries:o.n,answers:texts?{txt:texts}:null})}
async function syncDown(){
 cloudOK=false;if(!user)return;
 const{data,error}=await sb.from('progress').select('*').eq('user_id',user.id);if(error)return;cloudOK=true;
 const have={};for(const r of data||[]){if(r.ex_id.startsWith('_estado'))Object.assign(S.days,(r.answers||{}).days||{});if(!inMod(r.ex_id,MOD))continue;have[r.ex_id]=1;if(r.ex_id[0]==='_'){const a=r.answers||{};Object.assign(S.words,a.words||{});Object.assign(S.days,a.days||{});if(!S.last)S.last=a.last;continue}
  const o=S.ex[r.ex_id]||{n:0};S.ex[r.ex_id]={n:Math.max(o.n,r.tries||1),b:Math.max(o.b||0,r.right_count||0),tot:r.total||o.tot,t:Math.max(o.t||0,Date.parse(r.updated_at))};if(r.answers&&r.answers.txt&&!S.txt[r.ex_id])S.txt[r.ex_id]=r.answers.txt}
 for(const id in S.ex)if(!have[id]){const o=S.ex[id];push(id,{right_count:o.tot?o.b:null,total:o.tot||null,tries:o.n,answers:S.txt[id]?{txt:S.txt[id]}:null})}
 save()}
const doneN=l=>l.ex.filter(e=>S.ex[e.id]).length,nextEx=l=>l.ex.find(e=>!S.ex[e.id]);
function streak(){const d=new Date(),h=!!S.days[today(d)];if(!h)d.setDate(d.getDate()-1);let n=0;while(S.days[today(d)]){n++;d.setDate(d.getDate()-1)}return{n,h}}

/* ---------- Moldura: topo, menu e rotas (o botão Voltar do celular funciona) ---------- */
function head(t,back,small,prog){
 $('#top').innerHTML=`<div class="in">${back?`<button id="hb" aria-label="Voltar">${ic('back')}</button>`:'<img src="icons/icon-192.png" alt="">'}<b>${esc(t)}${small?`<small>${esc(small)}</small>`:''}</b>${back?'':user?`<button id="hp" aria-label="Minha conta">${ic('user')}</button>`:''}</div>${prog!=null?`<div class="bar"><i style="width:${Math.round(prog*100)}%"></i></div>`:''}${asStudent?'<div class="asst" style="color:var(--ink)">Você está vendo o app como aluno. <button class="lnk" id="hs">Voltar ao painel</button></div>':''}`;
 if(back)$('#hb').onclick=()=>go(back);if($('#hp'))$('#hp').onclick=()=>go('conta');if($('#hs'))$('#hs').onclick=()=>{asStudent=false;load();go('p-gravacoes')};
}
const TAB={inicio:['Início','home'],apostila:['Material','book'],exercicios:['Exercícios','pen'],gravar:['Gravar','mic']},PTAB={'p-gravacoes':['Gravações','mic'],'p-alunos':['Alunos','user'],'p-conteudo':['Conteúdo','book']};
function nav(cur){const n=$('#nav'),T=teacher()?PTAB:TAB;document.body.classList.toggle('nonav',!cur);n.hidden=!cur;
 n.innerHTML=Object.entries(T).map(([k,[t,i]])=>`<button data-k="${k}" ${k===cur?'aria-current="page"':''}>${ic(i)}${t}</button>`).join('');n.querySelectorAll('button').forEach(b=>b.onclick=()=>go(b.dataset.k))}
function go(r,rep){if(location.hash.slice(1)===r)return route();if(rep)history.replaceState(null,'','#'+r),route();else location.hash=r}
addEventListener('hashchange',()=>{if(user&&!recovering)route()});
async function route(){
 stopRec();quiet();scrollTo(0,0);const r=decodeURIComponent(location.hash.slice(1)),[a,...x]=r.split('-'),p=x.join('-');
 if(a==='conta')return accountView();if(a==='ajuda')return helpView();
 if(teacher()){if(r==='p-alunos')return pStudents();if(r.startsWith('p-aluno_'))return pStudent(r.slice(8));if(r==='p-conteudo')return pContent();if(a==='livro')return bookView(+p||1);return pRecs()}
 if(a==='nivel')return levelView();if(a==='apostila')return bookHome();if(a==='livro')return bookView(+p||1);if(a==='gravar')return recView(p);
 if(['exercicios','licao','palavras','ex'].includes(a)||!a||a==='inicio'){if(!await needEX(a==='exercicios'||a==='licao'||a==='palavras'||a==='ex'))return;
  if(a==='exercicios')return lessonsView();if(a==='licao')return lessonView(p);if(a==='palavras')return wordsView(p);if(a==='ex')return exView(p)}
 homeView()}
const EXS={};
async function loadEx(m){if(EXS[m])return EXS[m];const{data,error}=await sb.storage.from('apostila').download(exFile(m));if(error||!data)throw 0;const d=JSON.parse(await data.text());if(d.v!==2)throw 0;MODS[m].tot=d.lessons.reduce((s,l)=>s+l.ex.length,0);return EXS[m]=d}
function setMod(m){MOD=MODS[m]?m:'a1';document.body.classList.toggle('kids',MOD==='k1');EX=EXS[MOD]||null}
const A1META=()=>({pages:209,start:START,end:196,extra:[[99,'Review 1','Revisão das Lessons 1 a 9'],[196,'Review 2','Revisão das Lessons 10 a 18'],[202,'Word List','Todas as palavras do livro']],aud:AUD});
const META=()=>EX&&EX.meta||A1META();
const recIds=()=>MOD==='a1'||!EX?LES:EX.lessons.filter(l=>l.rec).map(l=>l.rec.id);
const recPage=id=>MOD==='a1'?PAGES[id]:((EX?EX.lessons:[]).find(l=>l.rec&&l.rec.id===id)||{rec:{}}).rec.page;
async function needEX(must){
 if(EX)return true;app.innerHTML='<p class="load">Abrindo os exercícios…</p>';const m=MOD;
 try{const d=await loadEx(m);if(m===MOD)EX=d;return true}catch(e){
  if(!must)return true;head('Meus exercícios');nav('exercicios');app.innerHTML=`<h1>Não consegui abrir os exercícios</h1><p style="margin:10px 0 18px">Confira a internet e tente de novo. Se continuar, avise o professor.</p><button class="full" id="rt">Tentar de novo</button>`;$('#rt').onclick=()=>route();return false}}

/* ---------- Entrada ---------- */
function loginView(tab='in'){
 head('Inspirar Idiomas');nav(null);const p=tab==='prof',c=tab==='new';
 app.innerHTML=`<div class="log"><div class="lg"><img src="icons/icon-192.png" alt=""><div><h1>${p?'Acesso do professor':c?'Criar minha conta':'Entrar'}</h1><p class="mut">Material, exercícios e gravações do seu módulo.</p></div></div>
 ${p?'':`<div class="tabs"><button id="ta" aria-selected="${!c}">Já tenho conta</button><button id="tb" aria-selected="${c}">Primeiro acesso</button></div>`}
 <form id="fm">${c?'<label class="f" for="n">Seu nome completo</label><input id="n" autocomplete="name">':''}
 <label class="f" for="e">E-mail</label><input id="e" type="email" autocomplete="email" inputmode="email">
 <label class="f" for="p">Senha${c?' (pelo menos 6 caracteres)':''}</label><input id="p" type="password" autocomplete="${c?'new-password':'current-password'}">
 <button type="button" class="lnk" id="sw">Mostrar a senha</button>
 ${c?'<label class="ckb"><input type="checkbox" id="ck"><span>Li e aceito a <a href="privacidade/" target="_blank">Política de Privacidade</a> e concordo que o professor ouça minhas gravações e veja meus exercícios para acompanhar meu aprendizado.</span></label>':''}
 <button class="full" style="margin-top:8px">${c?'Criar minha conta':'Entrar'}</button></form><div id="msg" class="msg" role="status"></div>
 ${c?'':'<button class="lnk full" id="fp">Esqueci minha senha</button>'}<button class="lnk full" id="pr">${p?'Sou aluno':'Sou professor'}</button></div>`;
 if(!p){$('#ta').onclick=()=>loginView('in');$('#tb').onclick=()=>loginView('new')}
 $('#pr').onclick=()=>loginView(p?'in':'prof');$('#sw').onclick=()=>{const i=$('#p'),s=i.type==='password';i.type=s?'text':'password';$('#sw').textContent=s?'Esconder a senha':'Mostrar a senha'};
 const back=location.origin+location.pathname;
 if($('#fp'))$('#fp').onclick=async()=>{const e=$('#e').value.trim();if(!e){$('#e').focus();return msg('Escreva o seu e-mail no campo acima e toque de novo.','err')}msg('Enviando…');const{error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:back});msg(error?'Não consegui enviar: '+error.message:'Enviei um link para o seu e-mail. Abra e escolha uma senha nova.',error?'err':'ok')};
 $('#fm').onsubmit=async v=>{v.preventDefault();const email=$('#e').value.trim(),password=$('#p').value;
  if(!c){msg('Entrando…');const{error}=await sb.auth.signInWithPassword({email,password});
   if(error)return msg(/fetch|network/i.test(error.message||'')?'Sem conexão com o servidor. Confira a internet e tente de novo.':/confirm/i.test(error.message||'')?'Falta confirmar o seu e-mail. Abra o link que enviamos quando você criou a conta.':'E-mail ou senha não conferem.','err');
   if(p){const{data:{user:u}}=await sb.auth.getUser();const{data:q}=await sb.from('profiles').select('role').eq('id',u.id).single();if(!q||q.role!=='teacher'){await sb.auth.signOut();return msg('Esta conta não é de professor.','err')}}
   return start()}
  const name=$('#n').value.trim();if(!name)return msg('Escreva o seu nome.','err');if(!$('#ck').checked)return msg('Marque a caixa para aceitar a Política de Privacidade.','err');msg('Criando a sua conta…');
  const{data,error}=await sb.auth.signUp({email,password,options:{data:{name},emailRedirectTo:back}});
  if(error){const m=(error.message||'').toLowerCase();return msg(m.includes('at least')||m.includes('weak')?'A senha precisa ter pelo menos 6 caracteres.':m.includes('already')?'Este e-mail já tem conta. Toque em “Já tenho conta”.':m.includes('rate')||m.includes('seconds')?'Muitas tentativas. Espere alguns minutos e tente de novo.':m.includes('valid')?'Esse e-mail não parece certo. Confira se está bem escrito.':m.includes('database')?'Não consegui criar a conta agora. Avise o professor. ('+error.message+')':'Não deu certo: '+error.message,'err')}
  if(data.user&&data.user.identities&&!data.user.identities.length)return msg('Este e-mail já tem conta. Toque em “Já tenho conta”.','err');
  if(!data.session){loginView('in');$('#e').value=email;msg('Conta criada! Abra o link que enviamos para o seu e-mail e depois entre aqui.','ok')}else start()}}
function newPassView(){head('Inspirar Idiomas');nav(null);app.innerHTML=`<div class="log"><h1>Escolha uma senha nova</h1><label class="f" for="np">Senha (pelo menos 6 caracteres)</label><input id="np" type="password" autocomplete="new-password"><button id="sp" class="full" style="margin-top:14px">Salvar senha</button><div id="msg" class="msg"></div></div>`;
 $('#sp').onclick=async()=>{const{error}=await sb.auth.updateUser({password:$('#np').value});if(error)return msg('Não deu certo: '+error.message,'err');msg('Senha salva!','ok');setTimeout(()=>{recovering=false;history.replaceState(null,'',location.pathname+location.search);start()},800)}}
sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){recovering=true;newPassView()}});
/* Módulo do aluno: vale o que ele escolheu neste aparelho; sem escolha, o que o professor marcou. Se o professor muda a marcação, ela volta a valer. */
const nvKey=()=>'inspirar-nivel-'+user.id;
async function myMod(){let c={};try{c=JSON.parse(localStorage.getItem(nvKey()))||{}}catch(e){}
 const{data,error}=await sb.from('student_modules').select('*').eq('user_id',user.id);MARK=error?c.t||'':data&&data[0]?data[0].module:'';
 ESCOLHEU=!!(c.m&&MODS[c.m]&&(c.t||'')===MARK&&pode(c.m));setMod(ESCOLHEU?c.m:MARK||'a1')}
async function pickMod(m,to){if(!MODS[m]||!pode(m))return;
 if(saveT){clearTimeout(saveT);saveT=null;push(stKey(),{answers:{words:S.words,days:S.days,last:S.last}})}
 const seen=S.intro;app.innerHTML='<p class="load">Abrindo o Módulo '+MODS[m].n+'…</p>';setMod(m);load();
 if(!asStudent){try{localStorage.setItem(nvKey(),JSON.stringify({m,t:MARK}))}catch(e){}ESCOLHEU=true;await syncDown();await recDays()}
 if(seen||asStudent){S.intro=1;save()}if(to!==false)return S.intro?go(to||'inicio',1):(S.intro=1,save(),helpView(true))}
function levelView(){const first=!ESCOLHEU&&!asStudent;head(first?'Inspirar Idiomas':'Escolher o nível',first?'':'inicio');nav(null);
 app.innerHTML=`<h1>Qual é o seu nível?</h1><p class="mut" style="margin-top:8px">Escolha o módulo que você quer estudar agora. Você pode trocar quando quiser, e o que já fez fica guardado.</p>
 <div class="lvs">${Object.entries(MODS).filter(([k])=>pode(k)).map(([k,m])=>`<button class="lv" data-n="${k}"${!first&&k===MOD?' aria-current="true"':''}>${k==='k1'?'<span class="ln kd"><img src="img/k1/head-l-happy.webp" alt=""></span>':`<span class="ln ad"><img src="img/nivel-${k}.webp" alt=""></span>`}<span class="g"><b>${k==='k1'?'A1 Kids':m.n+' · '+m.nm}</b><span class="mut sm">${m.d}</span>${!first&&k===MOD?'<span class="tag">Você está aqui</span>':''}${k===MARK?'<span class="tag y">Indicado pelo professor</span>':''}</span>${ic('next')}</button>`).join('')}</div>${MARK?'':'<p class="mut sm" style="margin-top:16px">Ficou em dúvida? Pergunte ao professor em qual módulo está a sua turma.</p>'}`;
 /* O Kids só aparece quando os arquivos dele já estão no app. */
 sb.storage.from('apostila').list('').then(({data})=>{const b=$('[data-n="k1"]');if(b&&data&&data.length&&!data.some(x=>x.name===exFile('k1')))b.remove()}).catch(()=>{});
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>pickMod(b.dataset.n))}
async function start(){
 if(recovering)return newPassView();const{data:{session}}=await sb.auth.getSession();
 if(!session){user=profile=null;return loginView()}
 user=session.user;const{data}=await sb.from('profiles').select('*').eq('id',user.id).single();profile=data||{name:'',role:'student'};if(profile.role!=='teacher')await myMod();load();
 if(profile.role!=='teacher'){await syncDown();await recDays()}
 const qs=new URLSearchParams(location.search),l=qs.get('l'),qm=(qs.get('m')||'a1').toLowerCase();
 if(l&&!goodEvt){goodEvt=true;if(profile.role!=='teacher'){if(qm!==MOD){history.replaceState(null,'',location.pathname);if(!MODS[qm]||!pode(qm))return otherMod(qm);await pickMod(qm,false)}history.replaceState(null,'',location.pathname+'#gravar-'+(MOD==='a1'?'':MODS[MOD].c+'-')+l);return route()}}
 if(profile.role!=='teacher'&&!ESCOLHEU&&Object.keys(MODS).filter(pode).length>1)return levelView();
 if(profile.role!=='teacher'&&!S.intro){S.intro=1;save();return helpView(true)}
 route()}
function otherMod(m){head('Inspirar Idiomas');nav('inicio');app.innerHTML=`<h1>Este QR Code é de outro módulo</h1><p style="margin:10px 0 18px">Ele é do Módulo ${MODS[m]?MODS[m].n:esc(m)}, e o seu acesso está no Módulo ${MODS[MOD].n}. Se você mudou de turma, avise o professor.</p><button class="full" id="ok">Ir para o início</button>`;$('#ok').onclick=()=>go('inicio',1)}
let MYREC=[],ALLREC=[];
async function recDays(){const{data}=await sb.from('recordings').select('*').eq('student_id',user.id).order('created_at',{ascending:false});const all=ALLREC=data||[];MYREC=all.filter(r=>recMod(r.lesson)===MOD);all.forEach(r=>S.days[today(new Date(r.created_at))]=1)}

/* ---------- Aluno: início ---------- */
const lidas=()=>{try{return JSON.parse(localStorage.getItem('inspirar-lidas-'+user.id))||[]}catch(e){return[]}};
function homeView(){
 head('Inspirar Idiomas');nav('inicio');const st=streak(),nm=(profile.name||'').trim().split(' ')[0],d0=new Date();
 const wk=[...Array(7)].map((_,i)=>{const d=new Date(d0);d.setDate(d0.getDate()-6+i);return`<span class="${S.days[today(d)]?'on ':''}${i===6?'td':''}">${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][d.getDay()]}<i>${S.days[today(d)]?ic('ok'):''}</i></span>`}).join('');
 let c='';if(EX){let l=S.last&&lessonOf(S.last.n)||EX.lessons[0];if(!nextEx(l))l=EX.lessons.find(nextEx)||l;const e=nextEx(l)||l.ex[0],n=doneN(l);
  c=`<div class="cont"><div class="ph" style="background-image:url(${imgURL(l.cover)})"></div><div class="tx"><p class="mut sm">${n?'Continue de onde parou':'Comece por aqui'}</p><h2>${esc(l.title)} · ${esc(l.theme)}</h2><p class="mut sm" style="margin-top:4px">${n} de ${l.ex.length} exercícios feitos</p><div class="pb"><i style="width:${n/l.ex.length*100}%"></i></div><button class="yel full" id="co">${n?'Continuar':'Começar'}${ic('next')}</button></div></div>`;c=[c,e.id,l.n]}
 const note=(asStudent?[]:ALLREC).filter(r=>r.teacher_note).sort((a,b)=>b.created_at<a.created_at?-1:1)[0],fresh=note&&(recMod(note.lesson)===MOD||pode(recMod(note.lesson)))&&!lidas().includes(note.id+note.teacher_note)&&S.notes!==note.id+note.teacher_note;
 const inst=!PREVIEW&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone;
 app.innerHTML=`<section class="hero">${MOD==='k1'?'<div class="duo"><img src="img/k1/leo.webp" alt="Leo"><img src="img/k1/liv.webp" alt="Liv"></div>':''}<button class="mtag" id="nv">Módulo ${MODS[MOD].n}<span>Trocar</span></button><h1>Olá${nm?', '+esc(nm):''}!</h1><p style="margin-top:6px">${st.n?`${st.n} ${st.n===1?'dia seguido':'dias seguidos'} de prática.${st.h?' Hoje já está feito.':' Pratique hoje para continuar.'}`:'Um pouco por dia já faz diferença.'}</p><div class="week">${wk}</div></section>
 ${fresh?`<div class="note b"><h3>O professor respondeu à sua gravação ${esc(note.lesson.replace(/^(A2|B1|K1)-/,''))}${recMod(note.lesson)===MOD?'':' do Módulo '+MODS[recMod(note.lesson)].n}</h3><p style="margin-top:4px">${esc(note.teacher_note)}</p><button class="lnk" id="nr">Ver minhas gravações</button></div><div style="height:14px"></div>`:''}
 ${c?c[0]:'<div class="note">Os exercícios ainda não estão disponíveis. Avise o professor.</div>'}
 <div class="menu">${[['apostila','book','Meu material','Leia a apostila e ouça os áudios de cada página'],['exercicios','pen','Meus exercícios','Pratique e veja na hora se acertou'],['gravar','mic','Gravar minha voz','Grave e receba o comentário do professor'],['ajuda','help','Como usar o app','Veja os três passos']].map(x=>`<button class="it" data-g="${x[0]}"><span class="ic">${ic(x[1])}</span><span class="g"><b>${x[2]}</b><span class="mut sm">${x[3]}</span></span>${ic('next')}</button>`).join('')}
 ${inst?`<button class="it" id="in"><span class="ic">${ic('phone')}</span><span class="g"><b>Instalar no celular</b><span class="mut sm">Deixe o ícone do app na tela inicial</span></span>${ic('next')}</button>`:''}</div>`;
 app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>go(b.dataset.g));$('#nv').onclick=()=>go('nivel');if(c)$('#co').onclick=()=>go('ex-'+c[1]);
 if($('#nr'))$('#nr').onclick=()=>{S.notes=note.id+note.teacher_note;save();try{localStorage.setItem('inspirar-lidas-'+user.id,JSON.stringify([...lidas(),S.notes].slice(-30)))}catch(e){}const m=recMod(note.lesson);m===MOD?go('gravar'):pickMod(m,'gravar')};
 if($('#in'))$('#in').onclick=async()=>{if(installEvt){installEvt.prompt();installEvt=null}else location.href='instalar/'}}
function helpView(first){
 head('Como usar o app',first?'':'inicio');nav(first?null:'inicio');
 app.innerHTML=`<h1>${first?'Bem-vindo! É simples de usar':'Como usar o app'}</h1><p class="mut" style="margin-top:8px">O app acompanha a sua apostila. A cada lesson da aula, faça estes três passos em casa:</p>
 <ol class="steps"><li><div><h3>Treine as palavras</h3><p>Veja a imagem, tente dizer em inglês, ouça e repita.</p></div></li><li><div><h3>Faça os exercícios</h3><p>O app mostra na hora se você acertou. Pode refazer quantas vezes quiser.</p></div></li><li><div><h3>Grave a sua voz</h3><p>Só o professor ouve. Ele responde com um comentário, aqui mesmo no app.</p></div></li></ol>
 <h2>O menu de baixo</h2><div class="menu" style="margin-top:8px">${[['home','Início','continua de onde você parou'],['book','Material','a apostila, com os áudios de cada página'],['pen','Exercícios','todas as lessons, para fazer e refazer'],['mic','Gravar','as gravações e os comentários do professor']].map(x=>`<div class="it"><span class="ic">${ic(x[0])}</span><span class="g"><b>${x[1]}</b><span class="mut sm">${x[2]}</span></span></div>`).join('')}</div>
 <div class="note">Errar faz parte. Ninguém da turma vê as suas respostas.</div><button class="full" style="margin-top:18px" id="ok">${first?'Entendi, vamos começar':'Voltar ao início'}</button>`;
 $('#ok').onclick=()=>go('inicio')}
function accountView(){head('Minha conta',teacher()?'p-gravacoes':'inicio');nav(null);
 app.innerHTML=`<h1>${esc(profile.name||'Minha conta')}</h1><p class="mut">${esc(user.email||'')}</p><div class="menu">${teacher()?'':`<button class="it" id="nv2"><span class="ic">${ic('book')}</span><span class="g"><b>Trocar de nível</b><span class="mut sm">Você está no Módulo ${MODS[MOD].n}</span></span>${ic('next')}</button><button class="it" id="hp2"><span class="ic">${ic('help')}</span><span class="g"><b>Como usar o app</b></span>${ic('next')}</button>`}<a class="it btn" href="privacidade/" target="_blank"><span class="ic">${ic('user')}</span><span class="g"><b>Política de Privacidade</b></span>${ic('next')}</a></div><button class="sec full" style="margin-top:22px" id="so">Sair da conta</button>`;
 if($('#nv2'))$('#nv2').onclick=()=>go('nivel');if($('#hp2'))$('#hp2').onclick=()=>go('ajuda');$('#so').onclick=async()=>{asStudent=false;await sb.auth.signOut();user=null;EX=null;for(const k in EXS)delete EXS[k];history.replaceState(null,'',location.pathname);start()}}

/* ---------- Aluno: lessons ---------- */
function lessonsView(){head('Meus exercícios');nav('exercicios');
 app.innerHTML=`<h1>Escolha a lesson</h1><p class="mut" style="margin-top:6px">Siga a ordem das suas aulas. Nada fica bloqueado: você pode refazer quando quiser.</p><div class="menu" style="margin-top:14px">${EX.lessons.map(l=>{const n=doneN(l),f=n===l.ex.length;return`<button class="it les" data-n="${l.n}"><img src="${imgURL(l.cover)}" alt="" loading="lazy"><span class="g"><b>${esc(l.title)}</b><span class="mut sm">${esc(l.theme)}</span><span class="pb" style="display:block"><i class="${f?'f':''}" style="width:${n/l.ex.length*100}%"></i></span></span><span class="mut sm">${f?'<span class="ck d">'+ic('ok')+'</span>':n+' de '+l.ex.length}</span></button>`}).join('')}</div>`;
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>go('licao-'+b.dataset.n))}
const SECPT={'Warm-up':'Aquecimento','Vocabulary':'Vocabulário','Grammar':'Gramática','Listening':'Ouvir','Homework':'Lição de casa','Flashback':'Revisão','Reading':'Leitura','Writing':'Escrita','Conversation':'Conversa','Read':'Leitura','Discover':'Descubra a regra','Practice':'Prática','Listen':'Ouvir','Words':'Palavras','Story':'História','Puzzle':'Brincadeira','Sentences':'Frases'};
function lessonView(n){const l=lessonOf(n);if(!l)return go('exercicios',1);head(l.title,'exercicios');nav('exercicios');
 const nx=nextEx(l),kw=l.words.filter(w=>S.words[wkey(l.n,w)]).length;let sec='',st=0;const sh=t=>`<div class="sech"><span class="n">${++st}</span><h2>${t}</h2></div>`;
 const rec=l.rec&&MYREC.find(r=>r.lesson===l.rec.id);
 app.innerHTML=`<div class="cover" style="background-image:url(${imgURL(l.cover)})"></div><h1 style="margin-top:18px">${esc(l.theme)}</h1>${l.str?`<p class="mut" style="margin-top:4px">${esc(l.str)}</p>`:''}<button class="lnk" id="lb">Abrir na apostila, p. ${l.page}</button>
 ${l.words.length?sh('Treine as palavras')+`<p class="mut">${l.words.length} ${MOD==='a1'?'palavras':'palavras e expressões'}${kw?`, ${kw} já aprendidas`:''}</p><button class="${kw||doneN(l)?'sec':''} full" style="margin-top:10px" id="lw">${ic('cards')}Treinar palavras</button>`:''}
 ${sh('Faça os exercícios')}<p class="mut">${doneN(l)} de ${l.ex.length} feitos</p>${nx?`<button class="yel full" style="margin-top:10px" id="ln">${doneN(l)?'Continuar':'Começar'}${ic('next')}</button>`:''}
 ${l.ex.map(e=>{const o=S.ex[e.id],h=e.sec!==sec?`<p class="sub">${esc(sec=e.sec)} · ${SECPT[e.sec]}</p>`:'';return h+`<button class="it" data-e="${e.id}"><span class="ck ${o?'d':''}">${ic('ok')}</span><span class="g"><b style="font-weight:600">${esc(e.title)}</b><span class="mut sm">${[e.audio?'Com áudio':'',o&&o.tot?`melhor resultado: ${o.b} de ${o.tot}`:''].filter(Boolean).join(' · ')}</span></span>${ic('next')}</button>`}).join('')}
 ${l.rec?sh('Grave a sua voz')+`<p class="mut">${rec?(rec.teacher_note?'O professor já respondeu.':rec.listened?'O professor já ouviu.':'Enviada. O professor ainda vai ouvir.'):l.rec.task?esc(l.rec.task):'Fale o diálogo da lesson com as suas informações.'}</p><button class="sec full" style="margin-top:10px" id="lr">${ic('mic')}${rec?'Ver ou gravar de novo':'Gravar minha voz'}</button>`:''}`;
 $('#lb').onclick=()=>go('livro-'+l.page);if($('#lw'))$('#lw').onclick=()=>go('palavras-'+l.n);if($('#ln'))$('#ln').onclick=()=>go('ex-'+nx.id);if($('#lr'))$('#lr').onclick=()=>go('gravar-'+l.rec.id);
 app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>go('ex-'+b.dataset.e))}

/* ---------- Gravação ---------- */
const LES=['1.7','2.7','3.9','4.8','5.7','6.7','7.7','8.8','9.7','10.7','11.8','12.8','13.7','14.7','15.7','16.8','17.7','18.7'];
const PAGES={'1.7':13,'2.7':23,'3.9':35,'4.8':44,'5.7':55,'6.7':66,'7.7':78,'8.8':88,'9.7':97,'10.7':113,'11.8':124,'12.8':134,'13.7':145,'14.7':155,'15.7':165,'16.8':175,'17.7':185,'18.7':194};
const recTitle=(x,full)=>{const m=recMod(x),y=x.replace(/^(A2|B1|K1)-/,''),n=y.split('.')[0];return(full&&m!=='a1'?MODS[m].n+' · ':full?'A1 · ':'')+(n[0]==='R'?'Review '+n.slice(1):'Lesson '+n)+' · '+y};
let REC=null;function stopRec(){if(REC){REC();REC=null}}
/* Um só gravador, usado na tela Gravar e embaixo da apostila */
function recorder(root,getL,after){
 root.innerHTML=`<button class="rec full" data-r>${ic('mic')}Gravar</button><audio controls hidden></audio><div class="row" data-a hidden style="margin-top:10px"><button class="sec" data-n>Gravar de novo</button><button data-u>${ic('up')}Enviar</button></div><div class="msg" data-m role="status" style="margin-top:6px"></div>`;
 const q=s=>root.querySelector(s),R=q('[data-r]'),A=q('audio'),B=q('[data-a]'),m=(t,c)=>{const e=q('[data-m]');e.textContent=t;e.className='msg '+(c||'')};
 let mr,ch=[],blob=null,t0,tm,ext='webm',secs=0;const reset=()=>{blob=null;A.hidden=B.hidden=true;R.hidden=false;m('');const w=root.closest('.rb');if(w)w.classList.remove('w')};
 const stop=()=>{if(mr&&mr.state==='recording')mr.stop()};REC=()=>{stop();clearInterval(tm)};
 R.onclick=async()=>{if(mr&&mr.state==='recording')return stop();quiet();
  try{const s=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(s);ch=[];ext=(mr.mimeType||'').includes('mp4')?'m4a':'webm';mr.ondataavailable=e=>ch.push(e.data);
   mr.onstop=()=>{clearInterval(tm);s.getTracks().forEach(t=>t.stop());secs=Math.round((Date.now()-t0)/1000);if(!document.contains(root))return;blob=new Blob(ch,{type:mr.mimeType||'audio/webm'});A.src=URL.createObjectURL(blob);A.hidden=false;B.hidden=false;R.hidden=true;const w=root.closest('.rb');if(w)w.classList.add('w');R.innerHTML=ic('mic')+'Gravar';m('Ouça. Se gostou, toque em Enviar.')};
   mr.start();t0=Date.now();R.textContent='Parar';tm=setInterval(()=>{const x=Math.floor((Date.now()-t0)/1000);m('Gravando: '+mmss(x)+' de 2:00');if(x>=120)stop()},300);
  }catch(e){m(PREVIEW?'Nesta prévia o microfone não funciona. No app publicado ele grava normalmente.':e.name==='NotAllowedError'?'O microfone está bloqueado. Toque no cadeado, ao lado do endereço, e permita o microfone.':'Não consegui usar o microfone deste aparelho ('+e.name+').','err')}};
 q('[data-n]').onclick=reset;
 q('[data-u]').onclick=async()=>{const l=getL();if(!l)return m('Escolha o exercício antes de enviar.','err');if(!blob)return;if(asStudent)return m('Você está vendo como aluno: nada é enviado.','err');const u=q('[data-u]');u.disabled=true;m('Enviando…');
  const path=`${user.id}/${l}-${Date.now()}.${ext}`;let r=await sb.storage.from('gravacoes').upload(path,blob,{contentType:blob.type});if(!r.error)r=await sb.from('recordings').insert({student_id:user.id,lesson:l,audio_ref:l,file_path:path,duration_sec:secs});
  u.disabled=false;if(r.error)return m('Não consegui enviar: '+r.error.message+'. Sua gravação continua aqui, tente de novo.','err');reset();m('Enviado! O professor vai ouvir e responder aqui.','ok');practiced();await recDays();if(after)after()};
}
async function recView(id){
 head('Gravar minha voz');nav('gravar');if(!EX)await needEX(false);head('Gravar minha voz');const LS=recIds();if(!LS.includes(id)){id=S.last&&EX&&lessonOf(S.last.n)&&lessonOf(S.last.n).rec?lessonOf(S.last.n).rec.id:LS[0]}
 const l=EX&&EX.lessons.find(x=>x.rec&&x.rec.id===id),R=l&&l.rec;
 app.innerHTML=`<h1>Grave a sua voz</h1><p class="mut" style="margin-top:6px">Só o professor ouve. Não precisa sair perfeito.</p><label class="f" for="rs">Exercício</label><select id="rs">${LS.map(x=>{const t=EX&&EX.lessons.find(l=>l.rec&&l.rec.id===x);return`<option value="${x}" ${x===id?'selected':''}>${esc(t?t.title+' · '+t.theme:recTitle(x))}</option>`}).join('')}</select>
 ${R?`<h2 style="margin-top:22px">O que falar</h2>${R.task?`<p class="pass" style="margin-top:8px">${esc(R.task)}</p>`:''}${R.turn.length?`<p class="mut" style="margin:${R.task?12:4}px 0 10px">${R.ask?esc(R.ask):R.task?'Estas frases ajudam. Troque os espaços pelas suas informações.':'Faça as duas vozes e troque os espaços pelas suas informações.'}</p><div class="turn">${R.turn.map(t=>`<p><span class="who">${esc(t.split(': ')[0])}:</span> ${esc(t.slice(t.indexOf(': ')+2)).replace(/___/g,'<span class="bl">&nbsp;</span>')}</p>`).join('')}</div>`:''}
 ${R.lines?`<div class="turn">${R.lines.map(t=>`<p>${esc(t).replace(/___/g,'<span class="bl">&nbsp;</span>')}</p>`).join('')}</div>`:''}${R.phr?box('Expressões que ajudam',R.phr.map(([t,l])=>`<h3>${esc(t)}</h3><p class="gl">${l.map(([x,y])=>`<b>${esc(x)}</b> ${esc(y)}`).join('<br>')}</p>`).join('')):''}
 ${R.model.length?`<details class="rd"><summary>${MOD==='k1'?'Ouvir a história da lesson':R.task?'Ouvir um diálogo da lesson':'Ouvir um exemplo antes'}</summary><div>${audBar(R.audio).replace('class="aud"','class="aud" style="position:static"')}${dlgHTML(R.model)}</div></details>`:''}`:''}
 <div id="rc" style="margin-top:16px"></div>${recPage(id)?`<button class="lnk" id="rb">Ver este exercício na apostila, p. ${recPage(id)}</button>`:''}
 <h2 style="margin-top:26px">Minhas gravações</h2><div id="mine"></div>`;
 wireAud(app);const mine=()=>{$('#mine').innerHTML=MYREC.length?MYREC.map(r=>`<div class="rg"><span class="tag">${esc(recTitle(r.lesson))}</span> <span class="mut sm">${fmt(r.created_at)}</span><p style="margin-top:6px">${r.teacher_note?`<b>Professor:</b> ${esc(r.teacher_note)}`:r.listened?'O professor já ouviu.':'<span class="mut">O professor ainda vai ouvir.</span>'}</p></div>`).join(''):'<p class="mut" style="margin-top:6px">Você ainda não enviou nenhuma. A primeira é a mais difícil; depois fica natural.</p>'};
 mine();$('#rs').onchange=()=>go('gravar-'+$('#rs').value,1);if($('#rb'))$('#rb').onclick=()=>go('livro-'+recPage(id));recorder($('#rc'),()=>id,mine);
 const nt=MYREC.filter(r=>r.teacher_note)[0];if(nt){S.notes=nt.id+nt.teacher_note;save()}}

/* ---------- Apostila ---------- */
const AUD={"5":[["01-1","1.1"]],"6":[["01-2","1.2"],["01-3","1.3"]],"9":[["01-4","1.4"]],"10":[["01-5","1.5"]],"11":[["01-6","1.6"]],"13":[["01-6","1.6"]],"15":[["02-1","2.1"]],"16":[["02-2","2.2"],["02-3","2.3"]],"19":[["02-4","2.4"]],"20":[["02-4","2.4"],["02-5","2.5"],["02-6","2.6"]],"23":[["02-6","2.6"]],"25":[["03-1","3.1"]],"26":[["03-2","3.2"],["03-3","3.3"]],"27":[["03-4","3.4"],["03-5","3.5"]],"31":[["03-6","3.6"]],"32":[["03-6","3.6"],["03-7","3.7"],["03-8","3.8"]],"35":[["03-8","3.8"]],"37":[["04-1","4.1"]],"38":[["04-2","4.2"],["04-3","4.3"]],"41":[["04-4","4.4"]],"42":[["04-5","4.5"],["04-6","4.6"]],"44":[["04-6","4.6"],["04-7","4.7"]],"46":[["05-1","5.1"]],"47":[["05-2","5.2"],["05-3","5.3"]],"51":[["05-4","5.4"]],"52":[["05-5","5.5"],["05-6","5.6"]],"55":[["05-6","5.6"]],"57":[["06-1","6.1"]],"58":[["06-2","6.2"],["06-3","6.3"]],"62":[["06-4","6.4"]],"63":[["06-4","6.4"],["06-5","6.5"],["06-6","6.6"]],"66":[["06-6","6.6"]],"68":[["07-1","7.1"]],"69":[["07-2","7.2"],["07-3","7.3"]],"73":[["07-4","7.4"]],"74":[["07-4","7.4"],["07-5","7.5"]],"75":[["07-6","7.6"]],"78":[["07-6","7.6"]],"80":[["08-1","8.1"]],"81":[["08-2","8.2"],["08-3","8.3"]],"85":[["08-4","8.4"],["08-5","8.5"]],"86":[["08-6","8.6"]],"87":[["08-7","8.7"]],"88":[["08-6","8.6"]],"90":[["09-1","9.1"]],"91":[["09-2","9.2"],["09-3","9.3"]],"94":[["09-4","9.4"]],"95":[["09-5","9.5"],["09-6","9.6"]],"97":[["09-6","9.6"]],"103":[["r1-1","R1.1"],["r1-2","R1.2"]],"105":[["10-1","10.1"]],"106":[["10-2","10.2"],["10-3","10.3"]],"110":[["10-4","10.4"]],"111":[["10-5","10.5"],["10-6","10.6"]],"113":[["10-6","10.6"]],"116":[["11-1","11.1"]],"117":[["11-2","11.2"],["11-3","11.3"]],"118":[["11-4","11.4"]],"121":[["11-5","11.5"]],"122":[["11-6","11.6"],["11-7","11.7"]],"124":[["11-7","11.7"]],"126":[["12-1","12.1"]],"127":[["12-2","12.2"],["12-3","12.3"]],"130":[["12-4","12.4"]],"131":[["12-5","12.5"]],"132":[["12-6","12.6"]],"133":[["12-7","12.7"]],"134":[["12-6","12.6"]],"136":[["13-1","13.1"]],"137":[["13-2","13.2"],["13-3","13.3"]],"142":[["13-4","13.4"]],"143":[["13-5","13.5"],["13-6","13.6"]],"145":[["13-6","13.6"]],"147":[["14-1","14.1"]],"148":[["14-2","14.2"],["14-3","14.3"]],"151":[["14-4","14.4"]],"152":[["14-4","14.4"],["14-5","14.5"],["14-6","14.6"]],"155":[["14-6","14.6"]],"157":[["15-1","15.1"]],"158":[["15-2","15.2"],["15-3","15.3"]],"161":[["15-4","15.4"]],"162":[["15-4","15.4"],["15-5","15.5"],["15-6","15.6"]],"165":[["15-6","15.6"]],"167":[["16-1","16.1"]],"168":[["16-2","16.2"],["16-3","16.3"]],"171":[["16-4","16.4"]],"172":[["16-5","16.5"]],"173":[["16-6","16.6"]],"175":[["16-6","16.6"],["16-7","16.7"]],"177":[["17-1","17.1"]],"178":[["17-2","17.2"],["17-3","17.3"]],"181":[["17-4","17.4"]],"182":[["17-4","17.4"],["17-5","17.5"],["17-6","17.6"]],"185":[["17-6","17.6"]],"187":[["18-1","18.1"]],"188":[["18-2","18.2"],["18-3","18.3"]],"191":[["18-4","18.4"]],"192":[["18-5","18.5"],["18-6","18.6"]],"194":[["18-6","18.6"]],"200":[["r2-1","R2.1"],["r2-2","R2.2"]]};
const START=[5,15,25,37,46,57,68,80,90,105,116,126,136,147,157,167,177,187];
function bookHome(){head('Meu material');nav('apostila');const last=S.page||1;
 const T=n=>EX?lessonOf(n).theme:'';app.innerHTML='<p class="load">Abrindo…</p>';needEX(false).then(()=>{if(location.hash!=='#apostila')return;
 app.innerHTML=`<h1>Apostila · Módulo ${MODS[MOD].n}</h1><p class="mut" style="margin-top:6px">Escolha onde abrir. Os áudios de cada página ficam logo abaixo dela.</p><button class="yel full" style="margin-top:16px" id="bl">${last>1?'Continuar na página '+last:'Abrir do começo'}${ic('next')}</button>
 <div class="menu">${[...META().start.map((p,i)=>[p,'Lesson '+(i+1),T(i+1)]),...META().extra].sort((a,b)=>a[0]-b[0]).map(x=>`<button class="it" data-p="${x[0]}"><span class="g"><b>${x[1]}</b><span class="mut sm">${esc(x[2])}</span></span><span class="mut sm">p. ${x[0]}</span></button>`).join('')}</div>`;
 $('#bl').onclick=()=>go('livro-'+last);app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>go('livro-'+b.dataset.p))})}
let pdfReady=null;const DOCS={};
function loadPdfjs(){return pdfReady||(pdfReady=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';ok()};s.onerror=()=>{pdfReady=null;no(Error('pdfjs'))};document.head.appendChild(s)}))}
async function getDoc(){const m=MOD;if(DOCS[m])return DOCS[m];if(PREVIEW)return DOCS[m]=PREVIEW.book(m);const{data,error}=await sb.storage.from('apostila').createSignedUrl(bookFile(m),3600);if(error||!data)throw Error('sem');await loadPdfjs();return DOCS[m]=await pdfjsLib.getDocument({url:data.signedUrl}).promise}
/* O número da tela é sempre o número impresso. Capa e folhas sem número no começo do PDF são descontadas. */
const off=d=>Math.max(0,d.numPages-META().pages);
async function bookView(p){
 if(!EX)await needEX(false);
 head('Meu material',teacher()?'p-conteudo':'apostila','Página '+p);nav(null);const stu=!teacher();
 app.innerHTML=`<div id="cv"><p class="load">Abrindo a página…</p></div><div id="msg" class="msg"></div>
 <div class="row"><button class="sec" id="pv" aria-label="Página anterior">${ic('back')}Anterior</button><button class="sec" id="nx" aria-label="Próxima página">Próxima${ic('next')}</button></div><div id="au"></div>
 <div class="row" style="margin-top:12px"><input id="pg" type="number" inputmode="numeric" min="1" placeholder="Ir para a página" aria-label="Ir para a página" style="flex:2.4"><button class="sec" id="gp">Ir</button><button class="sec" id="zo" aria-label="Diminuir a página" style="flex:.8;font-size:22px">−</button><button class="sec" id="zi" aria-label="Aumentar a página" style="flex:.8;font-size:22px">+</button></div>${stu?'<div style="height:90px"></div><div class="rb"><div><select id="rl" aria-label="Exercício da gravação"></select><div id="rc"></div></div></div>':''}`;
 if(stu){const LS=recIds(),st=META().start,best=[...LS].reverse().find(k=>recPage(k)<=p)||LS[0],now=LS.find(k=>{const n=+k.replace(/^(A2|B1|K1)-/,'').split('.')[0];return n&&p>=st[n-1]&&p<(st[n]||META().end)&&!META().extra.some(x=>p>=x[0]&&p<x[0]+6&&x[0]>st[n-1])})||best;$('#rl').innerHTML=LS.map(x=>`<option value="${x}" ${x===now?'selected':''}>Gravar ${x.replace(/^(A2|B1|K1)-/,'')}</option>`).join('');recorder($('#rc'),()=>$('#rl').value)}
 let d;try{d=await getDoc()}catch(e){$('#cv').innerHTML='';return msg(e.message==='sem'?'A apostila ainda não está disponível para a sua conta. Fale com o professor.':'Não consegui abrir a apostila. Confira a internet e tente de novo.','err')}
 const o=off(d),max=d.numPages-o;p=Math.min(Math.max(1,p),max);if(stu){S.page=p;save()}
 let zoom=1,busy=false;const wm=user.email||'';
 const draw=async()=>{if(busy)return;busy=true;try{const cv=$('#cv'),w=cv.clientWidth;
  if(PREVIEW){const u=d.img(p);cv.innerHTML=u?`<img src="${u}" alt="Página ${p} da apostila" style="width:${w*zoom}px">`:`<p class="load" style="padding:60px 24px">Nesta prévia só estão as páginas 1 a ${d.have}. No app publicado o livro abre inteiro.</p>`}
  else{const g=await d.getPage(p+o),b=g.getViewport({scale:1}),dp=Math.min(devicePixelRatio||1,2.5),v=g.getViewport({scale:w/b.width*zoom*dp}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;c.style.width=v.width/dp+'px';const x=c.getContext('2d');await g.render({canvasContext:x,viewport:v}).promise;
   x.save();x.globalAlpha=.055;x.fillStyle='#555';x.font=Math.round(c.width/34)+'px sans-serif';x.textAlign='center';x.rotate(-Math.PI/6);const st=c.width/3;for(let y=-c.height;y<c.height*1.6;y+=st*1.5)for(let z=-c.width;z<c.width*1.6;z+=st*2.6)x.fillText(wm,z+((Math.round(y/st))%2?st:0),y);x.restore();cv.innerHTML='';cv.appendChild(c)}
 }catch(e){msg('Não consegui mostrar esta página. Tente de novo.','err')}busy=false};
 $('#au').innerHTML=(META().aud[p]||[]).map(a=>audBar(a).replace('class="aud"','class="aud" style="position:static;margin:12px 0 0"')).join('');wireAud($('#au'));
 const to=n=>{if(n>=1&&n<=max)go('livro-'+n,1)};$('#pv').onclick=()=>to(p-1);$('#nx').onclick=()=>to(p+1);$('#pv').disabled=p<=1;$('#nx').disabled=p>=max;
 const gp=()=>{const n=parseInt($('#pg').value,10);if(!n||n<1||n>max)return msg('Digite um número de 1 a '+max+'.','err');to(n)};$('#gp').onclick=gp;$('#pg').onkeydown=e=>{if(e.key==='Enter')gp()};
 $('#zi').onclick=()=>{zoom=Math.min(3,zoom+.35);draw()};$('#zo').onclick=()=>{zoom=Math.max(1,zoom-.35);draw()};
 let x0=null,y0;$('#cv').addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});$('#cv').addEventListener('touchend',e=>{if(x0===null||zoom>1)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy))to(p+(dx<0?1:-1))});
 draw()}

/* ---------- Professor ---------- */
let PF=true;
async function pRecs(){head('Painel do professor');nav('p-gravacoes');
 app.innerHTML=`<h1>Gravações</h1><div class="tabs" style="margin-top:14px"><button id="f1" aria-selected="${PF}">Para ouvir</button><button id="f2" aria-selected="${!PF}">Todas</button></div><div id="msg" class="msg"></div><div id="list"><p class="load">Carregando…</p></div>`;
 $('#f1').onclick=()=>{PF=true;pRecs()};$('#f2').onclick=()=>{PF=false;pRecs()};
 let q=sb.from('recordings').select('*').order('created_at',{ascending:false}).limit(100);if(PF)q=q.eq('listened',false);const{data:R,error}=await q;if(error)return msg('Não consegui carregar: '+error.message,'err');
 const{data:P}=await sb.from('profiles').select('id,name');const nm={};(P||[]).forEach(p=>nm[p.id]=p.name);const L=$('#list');if(!L)return;
 L.innerHTML=R.length?R.map(r=>`<div class="rg" data-id="${esc(r.id)}" data-p="${esc(r.file_path)}"><h3>${esc(nm[r.student_id]||'Aluno')}</h3><p class="mut sm">${esc(recTitle(r.lesson,1))} · ${fmt(r.created_at)} · ${mmss(r.duration_sec||0)}${r.listened?'':' <span class="tag y">Nova</span>'}</p><audio controls preload="none"></audio><label class="f" for="c${esc(r.id)}">Comentário para o aluno</label><textarea id="c${esc(r.id)}">${esc(r.teacher_note||'')}</textarea><button class="full sv" style="margin-top:10px">${r.listened?'Salvar comentário':'Salvar e marcar como ouvida'}</button></div>`).join(''):`<p class="load">${PF?'Nenhuma gravação nova. Tudo ouvido.':'Nenhuma gravação ainda.'}</p>`;
 L.querySelectorAll('.rg').forEach(async it=>{it.querySelector('.sv').onclick=async()=>{const{error}=await sb.from('recordings').update({listened:true,teacher_note:it.querySelector('textarea').value}).eq('id',it.dataset.id);if(error)return msg('Não consegui salvar: '+error.message,'err');it.innerHTML='<p class="fb g">'+ic('ok')+'<span>Salvo. O aluno já pode ver.</span></p>'};
  const{data}=await sb.storage.from('gravacoes').createSignedUrl(it.dataset.p,3600);if(data)it.querySelector('audio').src=data.signedUrl})}
/* Só conta o que é do módulo atual do aluno. "mods" fica nulo se a tabela ainda não existe. */
async function pData(){const[a,b,c]=await Promise.all([sb.from('profiles').select('id,name,role'),sb.from('progress').select('*').limit(20000),sb.from('student_modules').select('*')]);
 const M=c.error?null:Object.fromEntries((c.data||[]).map(x=>[x.user_id,x.module]));return{P:(a.data||[]).filter(p=>p.role!=='teacher').map(p=>({...p,mod:M&&M[p.id]||'a1',set:!!(M&&M[p.id])})),G:b.data||[],err:b.error,M}}
const modOf=id=>/^(a2|b1|k1)\./.test(id)?id.slice(0,2):'a1';
let PM='';const modBtns=(cur,all)=>`${all?`<button data-m="" aria-selected="${!cur}">Todos</button>`:''}${Object.entries(MODS).map(([k,m])=>`<button data-m="${k}" aria-selected="${k===cur}">${m.n}</button>`).join('')}`;
async function pStudents(){head('Painel do professor');nav('p-alunos');app.innerHTML='<p class="load">Carregando…</p>';const{P,G,err,M}=await pData();head('Painel do professor');
 if(err){app.innerHTML=`<h1>Alunos</h1><div class="note"><h3>Falta ativar o acompanhamento</h3><p style="margin-top:4px">Rode uma vez o arquivo <b>progresso.sql</b> no Supabase. Depois disso, o avanço de cada aluno aparece aqui.</p></div>`;return}
 const by={};G.forEach(g=>{const o=by[g.user_id]||(by[g.user_id]={c:{a1:0,a2:0,b1:0,k1:0},t:0,u:'',ut:0}),t=Date.parse(g.updated_at);if(g.ex_id[0]!=='_'){const m=modOf(g.ex_id);o.c[m]++;if(t>o.ut){o.ut=t;o.u=m}}o.t=Math.max(o.t,t)});
 const ago=t=>{if(!t)return'Ainda não começou';const d=Math.round((new Date(today()+'T12:00')-new Date(today(new Date(t))+'T12:00'))/864e5);return d<=0?'Praticou hoje':d===1?'Praticou ontem':`Última prática há ${d} dias`};
 const R=P.map(p=>{const o=by[p.id]||{c:{},t:0,u:''},v=PM||o.u||p.mod;return{...p,t:o.t,v,n:o.c[v]||0}}).filter(p=>!PM||p.n||(p.set&&p.mod===PM)).sort((a,b)=>b.t-a.t),late=R.filter(r=>Date.now()-r.t>7*864e5).length;
 app.innerHTML=`<h1>Alunos</h1><p class="mut" style="margin-top:6px">${R.length} ${R.length===1?'aluno':'alunos'}${late?` · ${late} sem praticar há mais de 7 dias`:''}</p><div class="tabs" style="margin:14px 0 0">${modBtns(PM,1)}</div>${M?'':'<div class="note">Para escolher o módulo de cada aluno, rode uma vez o arquivo <b>modulos.sql</b> no Supabase. Até lá, todos ficam no A1.</div>'}<div class="menu" style="margin-top:14px">${R.map(r=>`<button class="it" data-u="${esc(r.id)}"><span class="g"><b>${esc(r.name||'Sem nome')}</b><span class="mut sm">${r.t?'Praticando':'Módulo'} ${MODS[r.v].n}${r.set?' · Indicado '+MODS[r.mod].n:''}<br>${ago(r.t)}</span><span class="pb" style="display:block"><i style="width:${Math.min(100,r.n/MODS[r.v].tot*100)}%"></i></span></span><span class="mut sm">${r.n} de ${MODS[r.v].tot}</span>${ic('next')}</button>`).join('')||`<p class="load">${PM?'Nenhum aluno neste módulo.':'Nenhum aluno cadastrado ainda.'}</p>`}</div>`;
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{PM=b.dataset.m;pStudents()});app.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>go('p-aluno_'+b.dataset.u))}
async function pStudent(id,vm){head('Aluno','p-alunos');nav('p-alunos');app.innerHTML='<p class="load">Carregando…</p>';const{P,G,M}=await pData(),p=P.find(x=>x.id===id)||{mod:'a1'},g={},cn={a1:0,a2:0,b1:0,k1:0};let X=null,ut=0,u='';G.filter(x=>x.user_id===id).forEach(x=>{g[x.ex_id]=x;if(x.ex_id[0]==='_')return;const m=modOf(x.ex_id),t=Date.parse(x.updated_at);cn[m]++;if(t>ut){ut=t;u=m}});vm=vm||u||p.mod;try{X=await loadEx(vm)}catch(e){}head(p.name||'Aluno','p-alunos');
 const low=[],txt=[];const rows=(X?X.lessons:[]).map(l=>{const n=l.ex.filter(e=>g[e.id]).length;l.ex.forEach(e=>{const x=g[e.id];if(!x)return;if(x.total&&x.right_count/x.total<.7)low.push([l,e,x]);if(x.answers&&x.answers.txt)txt.push([l,e,x.answers.txt])});return n?`<div class="wl"><div class="g"><b>${esc(l.title)}</b><span class="mut sm">${esc(l.theme)}</span><div class="pb"><i style="width:${n/l.ex.length*100}%"></i></div></div><span class="mut sm">${n} de ${l.ex.length}</span></div>`:''}).join('');
 app.innerHTML=`<h1>${esc(p.name||'Aluno')}</h1><h2 style="margin-top:20px">Módulo indicado</h2>${M?`<p class="mut" style="margin:4px 0 8px">${LIVRE?'O aluno vê esta indicação ao escolher o nível. Por enquanto, todos os módulos estão abertos para todos.':'O aluno abre este módulo e os anteriores.'} O que ele já fez continua guardado.</p><div class="tabs" style="margin-bottom:0">${modBtns(p.set?p.mod:'')}</div><div id="msg" class="msg"></div>`:'<p class="mut">Módulo A1. Para mudar, rode o arquivo modulos.sql no Supabase.</p>'}<h2 style="margin-top:24px">Avanço do aluno</h2><div class="tabs" style="margin:8px 0 4px">${Object.entries(MODS).map(([k,m])=>`<button data-v="${k}" aria-selected="${k===vm}">${m.n} · ${cn[k]}</button>`).join('')}</div>${rows||`<p class="mut">${X?'Ainda não fez exercícios deste módulo.':'Os exercícios deste módulo ainda não foram enviados. Veja em Conteúdo.'}</p>`}
 ${low.length?`<h2 style="margin-top:26px">Onde teve mais dificuldade</h2><p class="mut sm">Menos de 70% de acerto na primeira tentativa, no melhor resultado.</p>${low.map(([l,e,x])=>`<div class="wl"><div class="g"><b>${esc(e.title)}</b><span class="mut sm">${esc(l.title)}, p. ${e.page}</span></div><span class="tag y">${x.right_count} de ${x.total}</span></div>`).join('')}`:''}
 ${txt.length?`<h2 style="margin-top:26px">O que o aluno escreveu</h2>${txt.map(([l,e,t])=>`<div class="rg"><h3>${esc(l.title)} · ${esc(e.title)}</h3>${Object.values(t).map(v=>`<p style="margin-top:4px">${esc(v)}</p>`).join('')}</div>`).join('')}`:''}`
 app.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>pStudent(id,b.dataset.v));
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=async()=>{const m=b.dataset.m;if(p.set&&m===p.mod)return;msg('Salvando…');const{error}=await sb.from('student_modules').upsert({user_id:id,module:m,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)return msg('Não consegui salvar: '+error.message,'err');await pStudent(id,vm);msg('Pronto: Módulo '+MODS[m].n+' indicado para '+(p.name||'o aluno')+'.','ok')})}
async function pContent(){head('Painel do professor');nav('p-conteudo');const m=MOD,N=MODS[m].n;
 app.innerHTML=`<h1>Conteúdo</h1><div class="tabs" style="margin:14px 0 0">${modBtns(m)}</div><div class="menu" style="margin-top:14px"><button class="it" id="vs"><span class="ic">${ic('user')}</span><span class="g"><b>Ver o app como aluno</b><span class="mut sm">Comece pela escolha do nível. Nada fica gravado para os alunos</span></span>${ic('next')}</button><button class="it" id="ob"><span class="ic">${ic('book')}</span><span class="g"><b>Abrir a apostila ${N}</b></span>${ic('next')}</button></div>
 <h2 style="margin-top:26px">Exercícios do ${N}</h2><p class="mut" id="x0">Conferindo…</p><p class="mut">Para enviar ou trocar, escolha o arquivo ${exFile(m)}.</p><input id="xf" type="file" accept=".json,application/json" style="margin:10px 0"><button class="sec full" id="xu">Enviar exercícios</button><div id="xm" class="msg"></div>
 <h2 style="margin-top:26px">Apostila do ${N}</h2><p class="mut" id="p0">Conferindo…</p><p class="mut">PDF de até 50 MB. Só quem tem login consegue abrir.</p><input id="pf" type="file" accept="application/pdf" style="margin:10px 0"><button class="sec full" id="pu">Enviar apostila</button><div id="pm" class="msg"></div>`;
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{setMod(b.dataset.m);pContent()});
 $('#vs').onclick=()=>{asStudent=true;load();S.intro=1;go('nivel')};$('#ob').onclick=()=>go('livro-1');
 const say=(s,t,c)=>{const e=$(s);if(e){e.textContent=t;e.className='msg '+(c||'')}};
 const st=async()=>{const{data,error}=await sb.storage.from('apostila').list(''),has=f=>(data||[]).some(x=>x.name===f),put=(s,f)=>{const e=$(s);if(e)e.innerHTML=error?'':has(f)?'<span class="tag">Já está no app</span>':'<span class="tag y">Ainda não foi enviado</span>'};if(MOD!==m)return;put('#x0',exFile(m));put('#p0',bookFile(m))};
 $('#xu').onclick=async()=>{const f=$('#xf').files[0];if(!f)return say('#xm','Escolha o arquivo primeiro.','err');let d;try{d=JSON.parse(await f.text());if(d.v!==2||!d.lessons)throw 0}catch(e){return say('#xm','Este não é o arquivo de exercícios certo.','err')}if(d.book!==N)return say('#xm','Este arquivo é do módulo '+d.book+'. Aqui você está no '+N+'.','err');say('#xm','Enviando…');const{error}=await sb.storage.from('apostila').upload(exFile(m),f,{upsert:true,contentType:'application/json'});if(error)return say('#xm','Não consegui enviar: '+error.message,'err');EXS[m]=d;setMod(MOD);say('#xm','Exercícios enviados.','ok');st()};
 $('#pu').onclick=async()=>{const f=$('#pf').files[0];if(!f)return say('#pm','Escolha o PDF primeiro.','err');say('#pm','Enviando… pode demorar alguns minutos.');$('#pu').disabled=true;const{error}=await sb.storage.from('apostila').upload(bookFile(m),f,{upsert:true,contentType:'application/pdf'});if($('#pu'))$('#pu').disabled=false;delete DOCS[m];say('#pm',error?'Não consegui enviar: '+error.message:'Apostila enviada.',error?'err':'ok');st()};
 st()}

if('serviceWorker' in navigator&&!PREVIEW)navigator.serviceWorker.register('sw.js').catch(()=>{});
start();
