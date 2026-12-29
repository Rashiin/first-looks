// Shared by the three samples: date picker, "what lands in the inbox" preview, small helpers.
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const peso=n=>'₱'+(Math.round(n/50)*50).toLocaleString('en-US');
const val=n=>document.querySelector(`input[name="${n}"]:checked`)?.value;
function rnd(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}
const nice=d=>d.toLocaleDateString('en-US',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
function calendar(el,{lead=7,change=()=>{}}={}){
  const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const first=new Date(today);first.setDate(first.getDate()+lead);
  const key=d=>`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  let view=new Date(first.getFullYear(),first.getMonth(),1),picked=null,owner=false;const flip={};
  // Invented full days: most Saturdays and a few others, always the same for a given date.
  const full=d=>{const k=key(d);if(k in flip)return flip[k];const n=d.getDate()*7+d.getMonth()*5;return d.getDay()==6?n%4!=0:n%9==0};
  function draw(focus){
    const y=view.getFullYear(),m=view.getMonth(),n=new Date(y,m+1,0).getDate(),pad=new Date(y,m,1).getDay();
    const atStart=y==first.getFullYear()&&m==first.getMonth();
    el.innerHTML=`<header><button type="button" data-go="-1" aria-label="Previous month" ${atStart?'disabled':''}>‹</button><span aria-live="polite">${view.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span><button type="button" data-go="1" aria-label="Next month">›</button></header><div class="days">${'Su Mo Tu We Th Fr Sa'.split(' ').map(x=>`<b>${x}</b>`).join('')}${'<span></span>'.repeat(pad)}${Array.from({length:n},(_,i)=>{const d=new Date(y,m,i+1),p=d<first,f=!p&&full(d);return`<button type="button" data-d="${i+1}" class="${p?'past':f?'full':''}" ${p||(f&&!owner)?'disabled':''} aria-label="${nice(d)}${f?', full':''}" aria-pressed="${!!picked&&key(picked)==key(d)}">${i+1}</button>`}).join('')}</div>`;
    if(focus)el.querySelector(focus)?.focus();
  }
  el.classList.add('cal');
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.go){view=new Date(view.getFullYear(),view.getMonth()+ +b.dataset.go,1);draw(`[data-go="${b.dataset.go}"]`);return}
    const d=new Date(view.getFullYear(),view.getMonth(),+b.dataset.d);
    if(owner){flip[key(d)]=!full(d);if(picked&&key(picked)==key(d)&&full(d)){picked=null;change(null)}}
    else{picked=d;change(d)}
    draw(`[data-d="${b.dataset.d}"]`)});
  draw();
  return{get date(){return picked},owner(v){owner=v;draw()}};
}
// Shows the request as the business would receive it. Nothing leaves the page.
function inbox(who,rows){
  let d=$('dialog');if(!d){d=document.createElement('dialog');document.body.append(d)}
  d.innerHTML='<div class="mail"><h2></h2><p>This is a sample, so nothing was sent.</p><dl></dl><button type="button">Back to the page</button></div>';
  d.querySelector('h2').textContent=`What ${who} would receive`;d.setAttribute('aria-label',d.querySelector('h2').textContent);
  for(const[k,v]of rows){const r=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v;r.append(a,b);d.querySelector('dl').append(r)}
  d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target==d)d.close()};d.showModal();
}
