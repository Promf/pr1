'use strict';
// Чистая логика. При равенстве спор решает тот, кто ходил первым.
const suits=['♠','♥','♣','♦'], suitName=['Пики','Червы','Трефы','Бубны'];
const ranks=['6','7','8','9','10','В','Д','К','Т'];
const names=['Шестёрка','Семёрка','Восьмёрка','Девятка','Десятка','Валет','Дама','Король','Туз'];
const events=[
 ['Борьба за корону','Старшая карта берёт взятку. Козырь сильнее.'],
 ['Казна пуста','Шестёрка старше туза. На остальное денег нет.'],
 ['День наоборот','Младшая карта старше. Козыри в силе.'],
 ['Гатчинский туман','Павел спрятал достоинство карты. Видна только масть.'],
 ['Светский скандал','Козырей нет. Связи сегодня не работают.'],
 ['Равенство перед мамой','При равенстве очко получает Екатерина.'],
 ['Бал лакеев','Валет старше всех в своей группе. Козырь сильнее.'],
 ['Бунт бухгалтеров','Числовые карты 6–10 старше картинок и туза.'],
 ['Приём у императрицы','Дама старше всех в своей группе. Козырь сильнее.'],
 ['Налог на роскошь','Туз стал самой слабой картой. Козырь сильнее.'],
 ['Сыновний долг','Если масти совпали, вы забираете взятку.'],
 ['Маскарад','Козыри слабее всех остальных мастей.']
];
function shuffle(a,rng=Math.random){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function deal(rng=Math.random){
 const deck=shuffle(Array.from({length:36},(_,i)=>({r:i%9,s:Math.floor(i/9)})),rng);
 const trump=deck[14].s;
 const pack=shuffle([1,2,4,5,6,7,8,9,10,11],rng);
 const calendar=[0,...pack.slice(0,5)];
 calendar.splice(2+Math.floor(3*rng()),0,3);
 return {hand:deck.slice(0,7).sort((a,b)=>a.r-b.r||a.s-b.s),bot:deck.slice(7,14),trump,calendar,
  n:0,me:0,him:0,used:false,armed:false,played:false,over:false,special:false};
}
function power(c,t,e){
 let v=c.r;
 if(e===1&&v===0||e===6&&v===5||e===8&&v===6)v=10;
 if(e===2)v=8-v;
 if(e===7&&v<=4)v+=10;
 if(e===9&&v===8)v=-1;
 return v+(c.s===t?(e===4?0:e===11?-24:24):0);
}
function judge(g,c){
 const p=g.bot[g.n],e=g.calendar[g.n],t=g.trump;
 if(g.armed)return [true,'Такова моя воля!'];
 if(e===10&&p.s===c.s)return [true,'Сыновний долг'];
 const v=power(c,t,e)-power(p,t,e);
 if(v===0)return e===5?[true,'Равенство в мою пользу']:[false,'Равенство за Павлом'];
 if(e!==4&&(p.s===t)!==(c.s===t))return [v>0,e===11?'Козырь подвёл':'Решил козырь'];
 return [v>0,e===2?'Младшая берёт':e!==0&&e!==3&&Math.sign(c.r-p.r)!==Math.sign(v)?events[e][0]:'По старшинству'];
}
function take(g,i){
 if(g.played||g.over||!g.hand[i])return null;
 let c=g.hand[i],p=g.bot[g.n],e=g.calendar[g.n],order=g.armed;
 const [win,reason]=judge(g,c);
 g.hand.splice(i,1);g.played=true;g.used=g.used||order;g.armed=false;
 if(win)g.me++;else g.him++;
 g.over=Math.max(g.me,g.him)===4;
 if(win&&e===3)g.special=true;
 return {c,p,e,win,order,reason};
}
function advance(g){
 if(g.played&&!g.over){g.n++;g.played=false;return true}return false;
}
if(typeof module!=='undefined')module.exports={deal,advance,take,judge,power};
