const $=s=>document.getElementById(s);
const crown=document.querySelector('.bigcrown').innerHTML;
const sym=[
'M0 -13C-2 -8 -12 -3 -12 4C-12 10 -6 14 -1 7Q-1 11 -5 14H5Q1 11 1 7C6 14 12 10 12 4C12 -3 2 -8 0 -13Z',
'M0 12C-1 9 -13 2 -12 -6C-11 -14 -2 -14 0 -7C2 -14 11 -14 12 -6C13 2 1 9 0 12Z',
'M-2 -1C-11 -15 11 -15 2 -1C16 -7 14 16 1 7Q1 11 5 14H-5Q-1 11 -1 7C-14 16 -16 -7 -2 -1Z',
'M0 -14L10 0L0 14L-10 0Z'];
function pip(s,x,y,size,flip=false){
 return `<path transform="translate(${x} ${y}) rotate(${flip?180:0}) scale(${size/26})" fill="currentColor" d="${sym[s]}"/>`;
}
function face(c){
 // Двухголовая фигура в традиции игральной колоды.
 const queen=c.r===6,jack=c.r===5,coat=c.s%2?'#982d33':'#193449';
 let top=`<g stroke="#522c25" stroke-width="1.15" stroke-linejoin="round">
 <path d="M26 83L26 66L45 55L60 56L74 65V83Z" fill="${coat}"/>
 <path d="M27 72L46 57L68 82H55L34 65L46 82H27Z" fill="#d2a248"/>
 <path d="M39 58L52 73L63 55L52 52Z" fill="#fff5d5"/>
 <path d="M35 39Q29 56 37 60L45 55L60 59Q75 53 64 34Z" fill="${queen?'#d7bc79':'#594134'}"/>
 <path d="M41 41Q41 29 60 34L61 44L66 48L61 50L60 57Q50 62 42 54Z" fill="#f7cda1"/>
 <path d="M42 38Q47 46 38 49Q45 52 38 56Q30 52 36 42Z" fill="#faf1d2"/>
 <path d="M55 43L60 42M56 53H61" fill="none"/><circle cx="58" cy="45" r=".8"/>
 ${!queen&&!jack?'<path d="M46 49Q49 58 61 52L59 63L51 61L43 55Z" fill="#623928"/><path d="M50 54Q59 46 64 53Z" fill="#6f432a"/>':''}
 ${jack?'<path d="M34 37Q45 18 68 34L62 39 37 41Z" fill="#bb4030"/><path d="M35 39H66V42H35Z" fill="#e9b855"/><path d="M40 35Q24 22 30 17Q46 21 40 35" fill="#ceaf66"/>':'<path d="M36 40L31 26L43 32L49 20L56 31L68 26L63 40Z" fill="#edbd58"/><path d="M35 36H64M49 29L52 32 49 35 46 32Z" fill="#b58"/>'}
 ${queen?'<circle cx="42" cy="53" r="2.5" fill="#ffffdf"/><path d="M40 59Q56 80 63 58" fill="none" stroke="#fff4ca" stroke-width="3" stroke-dasharray="2 2"/>':''}
 <path d="M27 81L73 68L74 82Z" fill="#e3b24f"/><path d="M32 80L71 70" stroke="#ffefd1" stroke-dasharray="2 2"/>
 </g>${pip(c.s,69,52,10)}`;
 return `<path d="M25 21H75V123H25Z" fill="#fbefd0" stroke="#caac6a"/><g transform="translate(0 -10)">${top}</g><g transform="rotate(180 50 72) translate(0 -10)">${top}</g>`;
}
function art(c,secret=false,kind=''){
 const idx=secret?'?':ranks[c.r];
 const corner=`<text class="corner" x="13" y="23" fill="currentColor" text-anchor="middle" font-family="Georgia,Times New Roman,serif" font-size="${idx==='10'?19:23}" font-weight="bold">${idx}</text>${pip(c.s,13,33,13)}`;
 let mid='';
 if(secret)mid=`<path fill="#922934" stroke="#bd9250" stroke-width="2" d="M26 12H74V132H26Z"/><text fill="#ffdfa2" x="50" y="86" text-anchor="middle" font-size="52">?</text>`;
 else if(c.r===8)mid=`<path d="M50 30L80 72 50 114 20 72Z M50 35L76 72 50 109 24 72Z" stroke="#dbbc7c" stroke-width=".9" fill="none"/>${pip(c.s,50,72,46)}`;
 else if(c.r>4)mid=face(c);
 else{
 const ys=c.r<2?[29,72,115]:c.r===2?[28,72,116]:[26,56,88,118];
 for(const y of ys)for(const x of [32,68])mid+=pip(c.s,x,y,19,y>72);
 for(const y of [[],[50],[50,94],[72],[41,103]][c.r])mid+=pip(c.s,50,y,19,y>72);
 }
 return `<span class="card ${c.s%2?'red':''} ${kind}"><svg aria-hidden="true" viewBox="0 0 100 144"><rect x="4" y="4" width="92" height="136" rx="5" stroke="#d3b877" stroke-width=".75" fill="none"/>${corner}<g transform="rotate(180 50 72)">${corner}</g>${mid}</svg></span>`;
}
let G,mode='',proceed=null,snd=false,ctx=null,wigs=0,stats={won:0,lost:0};
try{snd=localStorage.mamSound==='on';stats=JSON.parse(localStorage.mamStats)||stats}catch{}
function music(notes=[500],base=.085){
 if(!snd)return;
 try{
 ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
 notes.forEach((f,i)=>{
 const t=ctx.currentTime+i*base,osc=ctx.createOscillator(),vol=ctx.createGain();
 osc.type='triangle';osc.frequency.setValueAtTime(f,t);vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(.075,t+.009);vol.gain.exponentialRampToValueAtTime(.0001,t+.29);
 osc.connect(vol);vol.connect(ctx.destination);osc.start(t);osc.stop(t+.30);
 });
 }catch{}
}
function volume(){
 $('sound').setAttribute('aria-pressed',String(snd));
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(snd?'M15 8Q19 12 15 16 M18 5Q25 12 18 19':'M16 9L22 15M22 9L16 15')+'"/></svg>';
}
$('sound').onclick=()=>{snd=!snd;volume();try{localStorage.mamSound=snd?'on':'off'}catch{}music([392,523,659])};
function say(line,you=false){
 $('bubble').classList.toggle('mine',you);
 $('who').textContent=you?'Я, Екатерина II':'Павел Петрович';
 $('quote').textContent='«'+line+'»';
}
function wig(){
 wigs++;say(wigs===5?'Поздравляю. Вы открыли третий пробор. Теперь их больше, чем у меня губерний.':pick('wig'));music([330,247,392],.06);
}
$('portrait').onclick=wig;
$('portrait').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();wig()}};
function score(){
 for(const [id,n] of [['ps',G.him],['cs',G.me]]){
  $(id).innerHTML='<i class="won"></i>'.repeat(n)+'<i></i>'.repeat(4-n);
  $(id).setAttribute('aria-label',n+' из 4');$(id).title=n+' из 4';
 }
 $('round').textContent='Взятка '+(G.n+1)+' из 7';
}
function explain(){
 if(G.played)return;
 $('hint').innerHTML=G.armed?'<b>Указ готов.</b> Выберите любую карту':G.calendar[G.n]===3?'Под париком <b>'+suitName[G.bot[G.n].s].toLowerCase()+'</b>. Рискнёте?':'<b>Ваш ход.</b> Выберите карту';
}
function preview(i){
 if(G.played||!G.hand[i])return;
 if(G.calendar[G.n]===3&&!G.armed){explain();return}
 const [win,why]=judge(G,G.hand[i]);
 $('hint').innerHTML='<b>'+(win?'Ваша взятка':'Возьмёт Павел')+'</b> · '+why.toLowerCase();
}
function cards(){
 $('hand').innerHTML='';
 G.hand.forEach((c,i)=>{
 const k=i-(G.hand.length-1)/2;
 const el=document.createElement('button');
 el.className='play'+(c.s===G.trump?' trump':'');
 el.style.setProperty('--rot',(k*3.9)+'deg');el.style.setProperty('--dy',(k*k*1.12)+'%');
 el.innerHTML=art(c);el.disabled=G.played;el.ariaLabel=`${i+1}. ${names[c.r]}, ${suitName[c.s]}`;el.setAttribute('aria-label',el.ariaLabel);
 el.onmouseenter=el.onfocus=()=>preview(i);el.onmouseleave=el.onblur=explain;el.onclick=()=>play(i);
 $('hand').appendChild(el);
 });
 $('foot').textContent=G.over?'Партия окончена':(innerWidth>690&&!G.played?(G.hand.length===1?'Клавиша 1':'Клавиши 1–'+G.hand.length)+'  ·  ':'')+'До четырёх взяток  ·  '+G.me+' : '+G.him+' в партии';
}
function stamp(){
 const d=$('decree');d.disabled=G.used||G.played;d.classList.toggle('used',G.used);d.setAttribute('aria-pressed',String(G.armed));
 $('decreeName').textContent=G.used?'Указ издан':G.armed?'Отозвать указ':'Издать указ';
 $('decreeHint').innerHTML=G.used?'Чернила кончились':G.armed?'Следующая карта<br>точно победит':'Любая карта бьёт всё<br>1 раз за партию';
 if(!G.played)$('cCard').innerHTML='<div class="slot '+(G.armed?'armed':'')+'">'+crown+'<b>↓</b></div>';
}
$('decree').onclick=()=>{
 if(G.used||G.played)return;
 G.armed=!G.armed;stamp();explain();music(G.armed?[196,392,523]:[392,196]);
 if(G.armed)say('Секретарь, несите перо. Я сейчас поправлю математику.',true);
 else say('Уф. А я уж думал, вы опять победите законодательно.');
};
function openTrick(){
 const p=G.bot[G.n],e=G.calendar[G.n];
 $('next').hidden=true;
 $('pCard').innerHTML=art(p,e===3,'arrive');$('pCard').setAttribute('aria-label',(e===3?'Скрытая карта':names[p.r])+', '+suitName[p.s]);
 $('edict').innerHTML=`<b>${events[e][0]}</b><i>·</i><span>${events[e][1]}</span>`;
 $('trumpName').textContent=(e===4?'Без козыря':e===11?'Антикозырь · '+suitName[G.trump]:'Козырь · '+suitName[G.trump]);
 $('stock').style.opacity=e===4?.45:1;
 const line=G.n===0?pick('open'):e===3?pick('fog'):G.him===3&&G.me===3?'Сейчас решится всё. Велите коту освободить трон.':G.me===3?pick('losing'):G.him===3?pick('winning'):Math.random()<.56?jokes.events[e]:pick('lead');
 say(line);score();stamp();cards();explain();
}
function start(){
 G=deal();$('trump').className='flipped'+(G.trump%2?' red':'');$('trump').textContent=suits[G.trump];
 openTrick();music([330,392,494]);
}
function play(i){
 const z=take(G,i);if(!z)return;
 $('pCard').innerHTML=art(z.p,false,z.win?'loser':'winner');
 $('pCard').setAttribute('aria-label',names[z.p.r]+', '+suitName[z.p.s]);
 $('cCard').innerHTML=art(z.c,false,'land '+(z.win?'winner':'loser'));
 say(response(z),true);score();stamp();cards();
 $('hint').innerHTML='<b>'+(z.win?'Взятка ваша!':'Павел берёт!')+'</b>'+(innerWidth>=660?' '+z.reason:'');
 $('next').textContent=G.over?'Судьба короны →':'Дальше →';$('next').hidden=false;
 if(G.over){stats[G.me===4?'won':'lost']++;try{localStorage.mamStats=JSON.stringify(stats)}catch{}}
 music(z.order?[130,196,392,523]:z.win?[392,494,587]:[330,247,196]);
}
function modal(type,title,top,body,button,fn){
 mode=type;proceed=fn;
 $('mTitle').textContent=title;$('eyebrow').textContent=top;$('body').innerHTML=body;$('ok').textContent=button;
 if(!$('modal').open)$('modal').showModal();
 $('ok').focus({preventScroll:true});
}
function dismiss(){if($('modal').open)$('modal').close();mode=''}
$('close').onclick=dismiss;
$('ok').onclick=()=>{let fn=proceed;dismiss();if(fn)fn()};
$('modal').onclose=()=>{mode=''};
$('modal').onclick=e=>{if(e.target===$('modal'))dismiss()};
$('help').onclick=()=>modal('help','Как удержать трон','Краткий курс самодержавия',
 `<div class="rules"><p>Вы играете за <b>Екатерину II</b>. Павел ходит первым. На руках по семь карт. Кто возьмёт <b>4 взятки</b>, тому достанется корона.</p>
 <p>Нажмите любую карту. Можно не ходить в масть. Козырь со звёздочкой бьёт любую обычную карту. Если обе карты козырные или обе обычные, выигрывает старшая.</p>
 <p><b>6 &lt; 7 &lt; 8 &lt; 9 &lt; 10 &lt; В &lt; Д &lt; К &lt; Т.</b> При равенстве побеждает Павел. На каждом ходу читайте новое правило над столом.</p>
 <p><b>Издать указ</b> можно один раз за партию. Нажмите на печать, затем на карту, и взятка ваша. До хода указ можно отозвать.</p>
 <p>Клавиши 1–7 выбирают карту слева направо, U ставит печать, пробел продолжает игру. К парикам просьба не прикасаться.</p></div>`,'Всё ясно, сдавай!');
$('reset').onclick=()=>modal('reset','Пересдать карты?','Внеочередная смена колоды','<p>Текущий расклад отправится в архив под грифом «Такого не было».</p>','Пересдать',start);
function next(){
 if(!G.played)return;
 if(!G.over){advance(G);openTrick();music([294,392],.055);return}
 if(!G.ending)G.ending=pick(G.me===4?'good':'bad');
 const [a,b]=G.ending;
 const award=G.me===4&&G.him===0?'Орден сухого разгрома':G.me===4&&!G.used?'Орден чистых рук':G.special?'Медаль за проницательность':wigs>=3?'Почётный парикмахер двора':G.me===4?'Самодержица карточного стола':'Почётная мать императора';
 music(G.me===4?[262,330,392,523,660,784]:[392,370,294,196],.14);
 modal('finish',a,(G.me===4?'Победа':'Поражение')+' · Екатерина '+G.me+' : '+G.him+' Павел',
 `<p>${b}</p><p><b>✦ ${award} ✦</b></p><p style="font-size:15px">Всего побед у вас — ${stats.won}, у Павла — ${stats.lost}.</p>`,'Ещё партию',start);
}
$('next').onclick=next;
document.addEventListener('keydown',ev=>{
 if($('modal').open||ev.repeat||ev.altKey||ev.ctrlKey||ev.metaKey)return;
 if(ev.code==='Space'){ev.preventDefault();if(G.played)next();else if(ev.target.tagName==='BUTTON')ev.target.click();return}
 if(ev.key>='1'&&ev.key<='7')play(+ev.key-1);
 if(ev.code==='KeyU')$('decree').click();
});
window.addEventListener('resize',()=>{if(G)cards()});
volume();start();
