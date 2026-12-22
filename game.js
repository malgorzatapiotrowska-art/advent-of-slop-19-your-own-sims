import './game.css'
const $=s=>document.querySelector(s)
const paths=[
'M19 15A9 9 0 0 1 9 3a9 9 0 1 0 10 12Z M17 2v7m-3.5-3.5h7M21 10v4m-2-2h4',
'M3 4Q8 2 12 6Q16 2 21 4V20Q16 18 12 21Q8 18 3 20ZM12 6V21',
'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
'M4 20 17 7l-2-2L2 18ZM12 8l2 2m4 2v7m-3-3.5h6M6 3v6M3 6h6M20 2v4m-2-2h4',
'M3 9h14v4a7 7 0 0 1-14 0ZM17 10h2a3 3 0 0 1 0 6h-3M2 21h18M7 6Q5 4 7 2m5 4q-2-2 0-4',
'M3 4h18v13H10l-6 5v-5H3ZM7 10h.1m5 0h.1m5 0h.1']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>'
const jobs=['Nap','Study','Brew','Cast spell','Have tea','Gossip']
const verbs=['Napping','Studying','Brewing','Casting','Having tea','Gossiping']
const hints=['Restore energy on the velvet sofa.','Prepare a spell to prevent a mishap.','Make a tonic to energize the whole class.','Earn a star. Unprepared spells can backfire!','Cake and tea restore joy and a little energy.','Cheer up a classmate and build a friendship.']
const places=[[23,84],[77,58],[18,57],[50,76],[79,83],[50,62]]
const profiles=[
['Poppy','#ffac82','#e66638','#ffce99','#9e3449','Potions prodigy'],
['Luna','#c6adff','#e1d4fa','#b97051','#704ab8','Bookworm'],
['Ivy','#80e1bd','#283553','#ffd8b0','#237b72','Risk taker']]
$('#app').innerHTML=`<header><div class="title"><div class="logo">${icon(0)}</div><h1>Nightshade Academy</h1></div>
<div class="controls"><div class="clock">8:00 PM</div><button id="pause" aria-label="Pause">Ⅱ</button><button class="active speed">1×</button><button class="speed">3×</button><button id="help" aria-label="How to play">?</button></div></header>
<div class="layout"><div class="room"><div class="stage"></div><div class="goal"><span>Earn 6 stars before midnight</span><strong></strong><span id="stars"></span></div></div>
<aside><div class="row panelhead"><h2>Apprentices</h2><small>Class of ’26</small></div><div id="roster"></div>
<section><div class="row"><b id="who"></b><small id="trait"></small></div><div id="actions"></div><p id="hint"></p></section></aside></div>
<footer><span class="label">✦ &nbsp; Night journal</span><span id="log" aria-live="polite"></span><button id="history">View all ›</button></footer><dialog></dialog>`
const dlg=$('dialog')
let witches,selected,speed,paused,minute,stars,events,ended,mishaps
const art=[
'             #####',
'           ##aaaaa#',
'          #aabb###',
'         #aabb#',
'        #aabbbb#',
'       #aabbbbbb#',
'      #aabbbbbbbb#',
'     #gggggggggggg#',
'  ###bbbbbbbbbbbbbb###',
' #aaaaaaaaaaaaaaaaaaaa#',
'  ###hhhhhhhhhhhhhh###',
'    #hhHHhhhHHhhhhh#',
'    #hhhs hhssshhhh#',
'    #hhsssssssssshh#',
'    #hss##ssss##ssh#',
'    #hss##ssss##ssh#',
'    #hsppssssssppsh#',
'   #hhssss##ssssshh#',
'   #hhh#ssssssss#hh#',
'  #hhh#bbggggggbb#hh#',
'  ###bbbaggggaabbb###',
'    #abbaaggaaabba#',
'   #abbbaaaaaaabbba#',
'   #ss#baaaaaaab#ss#',
'    ##bbbaaaaabbb##',
'     #bbbbbbbbbbb#',
'    #ggggggggggggg#',
'     #############',
'       ###    ###',
'      ####    ####']
function draw(w,canvas,portrait=false){
 const c=canvas.getContext('2d'),t=w.phase
 c.clearRect(0,0,26,34)
 const colors={'#':'#21132d',a:w.color,b:w.robe,h:w.hair,H:w.color,g:'#ffda7c',s:w.skin,p:'#f07c82'}
 const rect=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
 if(!portrait)rect('#1a0e2666',4,31,17,2)
 const y=portrait?0:w.curse===1?Math.round(-3+3*Math.sin(t*5)):w.walk?Math.round(Math.sin(t*14)):0
 if(w.curse===2&&!portrait){
  rect('#262038',4,22,17,9);rect('#78c768',5,23,15,7)
  for(const x of [6,14]){rect('#4e984a',x,19,5,6);rect('white',x+1,20,3,4);rect('#25162c',x+2,21,2,3)}
  rect('#fbde89',10,27,5,1);rect(w.color,6,16,13,2);rect(w.robe,10,12,6,4);return
 }
 art.forEach((line,j)=>[...line].forEach((v,x)=>{
  if(v===' ')return
  const blink=(j===14&&v==='#'&&x>6&&x<17&&(w.job===0&&!w.walk||t%4<.16))
  rect(blink?w.skin:colors[v],x+1,j+1+y+(j>=28&&w.walk?Math.round(Math.sin(t*14))*(x<12?1:-1):0),1,1)
 }))
 if(portrait)return
 if(w.job===3||w.job===2){
  for(let i=0;i<6;i++)rect('#ffdb8d',20+i,24-i+y,1,2)
  rect('#fff6a6',22,18+y,5,1);rect('#fff6a6',24,16+y,1,5)
 }
 if(!w.walk&&w.job>=0||w.flash>0){
  c.font='bold 6px Georgia';c.fillStyle='#ffefac'
  c.fillText(w.flash>0?w.flashText:['z','✧','°','✦','♥','♪'][w.job],19,7+Math.sin(t*4)*2)
 }
}
function journal(msg){
 const line=clock()+'  ·  '+msg
 events.unshift(line);$('#log').textContent=msg
}
function clock(){return (8+Math.floor(minute/60))+':'+String(Math.floor(minute%60)).padStart(2,'0')+(minute>=240?' AM':' PM')}
function select(w){
 selected=w
 for(const a of witches){
  a.el.classList.toggle('selected',a===w);a.card.classList.toggle('chosen',a===w)
  a.card.setAttribute('aria-pressed',a===w)
 }
 $('#who').textContent=w.name;$('#who').style.color=w.color;$('#trait').textContent=w.trait
 hint()
}
function hint(){
 $('#hint').textContent=selected.curse?'The spell wears off in a few seconds.':selected.ready?'Spell prepared! Cast now for a guaranteed star.':'Choose an action or let '+selected.name+' decide.'
}
function reset(){
 minute=stars=mishaps=0;speed=1;paused=ended=false;events=[]
 $('.stage').replaceChildren();$('#roster').replaceChildren()
 witches=profiles.map(([name,color,hair,skin,robe,trait],id)=>{
  let w={id,name,color,hair,skin,robe,trait,x:[29,50,71][id],y:[64,80,65][id],joy:[85,65,90][id],energy:[68,89,55][id],phase:id,job:-1,wait:4+id*3,flash:0,friends:[0,0,0],casts:0}
  const create=(parent,cls,html)=>{
   let e=document.createElement('button');e.className=cls;e.innerHTML=html;e.style.setProperty('--c',color);e.onclick=()=>select(w);$(parent).append(e);return e
  }
  w.el=create('.stage','student','<canvas width="26" height="34"></canvas><span>'+name+'</span>')
  w.card=create('#roster','card','<canvas width="26" height="21"></canvas><div class="info"><div class="row"><b>'+name+'</b><span class="status"></span></div><div class="meters">♥ <i></i><em>ϟ</em><i></i></div></div>')
  w.canvas=w.el.querySelector('canvas');w.bars=w.card.querySelectorAll('i');w.status=w.card.querySelector('.status')
  draw(w,w.card.querySelector('canvas'),true);return w
 })
 select(witches[0]);journal('The bell rings. Ivy has already misplaced her wand.');controls();render()
}
function assign(w,j,manual=false){
 if(w.curse||ended)return
 w.job=j;w.walk=true;w.wait=[8,7,8,6,6,5][j]
 let [x,y]=places[j]
 if(j===5){
  const pals=witches.filter(a=>a!==w).sort((a,b)=>a.joy-b.joy)
  w.pal=pals[0];x=w.pal.x+(w.pal.x>50?-14:14);y=w.pal.y
 }
 const busy=witches.filter(a=>a!==w&&a.job===j)
 if(busy.length&&j!==5){
  const offsets=[0,14,28].map(o=>x+(x>55?-o:o))
  x=offsets.find(v=>busy.every(a=>Math.abs(a.tx-v)>9))??x
 }
 // Reserve a landing spot so even idle classmates stay selectable.
 const free = v => witches.every(a=>a===w || Math.abs((a.walk?a.tx:a.x)-v)>11 || Math.abs((a.walk?a.ty:a.y)-y)>21)
 w.tx=[x,x-14,x+14,x-28,x+28].find(v=>v>=10&&v<=90&&free(v))??x
 w.ty=y
 if(manual){$('#hint').textContent=w.name+' → '+jobs[j]+(paused?' when you resume.':'. '+hints[j])}
}
function decide(w){
 if(w.energy<28)return 0
 if(w.id===1&&!w.ready&&w.joy>=37)return 1
 if(w.joy<37)return Math.random()<.5?4:5
 if(w.ready)return 3
 if(w.id===0&&witches.some(a=>a.energy<48))return 2
 if(w.id===2&&(!mishaps||Math.random()<.7))return 3
 return Math.random()<.18?5:1
}
function finish(w){
 let j=w.job,n=w.name,msg
 w.job=-1;w.wait=3;w.flash=2;w.flashText='♥'
 if(j===0){w.energy+=65;msg=n+' dreams of a world without morning classes.'}
 if(j===1){w.ready=true;w.energy-=9;w.flashText='✦';msg=n+' marked the right page. The next spell is safe.'}
 if(j===2){witches.forEach(a=>a.energy+=w.id===0?32:19);w.energy-=12;msg=n+' brewed espresso for the entire class.'}
 if(j===3){
  let safe=w.ready||Math.random()<(w.energy<30||w.joy<30?.12:.42)
  w.energy-=21;w.joy-=8;w.ready=false
  if(safe){
   stars++;w.casts++;w.flashText='★'
   msg=n+[' knitted a scarf out of moonlight.',' taught a candle to sing.',' folded a cloud into a swan.',' conjured a very small aurora.',' made the stars purr.',' turned a hiccup into a comet.'][Math.floor(Math.random()*6)]+' +1 ★'
  }else{
   mishaps++;w.curse=1+Math.floor(Math.random()*2);w.wait=7;w.joy-=14;w.flashText='!'
   msg=n+(w.curse===1?' forgot gravity. She’ll drift back down shortly.':' is a frog. Again. Give her a moment.')
  }
 }
 if(j===4){w.joy+=50;w.energy+=12;msg=n+' took the last slice. The cake grew another.'}
 if(j===5){let p=w.pal;w.joy+=36;p.joy+=30;p.friends[w.id]++;msg=n+' and '+p.name+(++w.friends[p.id]===2?' are now best friends!':' suspect the headmistress is three owls.');if(w.friends[p.id]>=2){w.ready=p.ready=true;msg+=' Both learned a spell.'}}
 journal(msg);if(selected===w||selected===w.pal)hint()
}
function tick(dt){
 minute=Math.min(240,minute+dt*2)
 for(let w of witches){
  w.phase+=dt;w.flash-=dt;w.energy-=dt*.34;w.joy-=dt*.56
  if(w.walk){
   let dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy)
   if(d<dt*18){w.x=w.tx;w.y=w.ty;w.walk=false}
   else{w.x+=dx*dt*18/d;w.y+=dy*dt*18/d}
  }else if((w.wait-=dt)<=0){
   if(w.curse){w.curse=0;if(w===selected)hint()}
   if(w.job<0)assign(w,decide(w));else finish(w)
  }
  for(const k of ['energy','joy'])w[k]=Math.max(0,Math.min(w[k],100))
 }
 if(minute>=240){ended=true;summary()}
}
function render(){
 $('.clock').textContent=clock();$('.goal strong').textContent=stars+' / 6'
 $('#stars').textContent='★'.repeat(Math.min(6,stars))+'☆'.repeat(Math.max(0,6-stars))
 for(const w of witches){
  w.el.style.left=w.x+'%';w.el.style.top=w.y+'%';w.el.style.zIndex=Math.round(w.y)
  w.status.textContent=(w.ready?'✦ ':'')+(w.curse?['','Floating','Frog!'][w.curse]:w.job<0?'Thinking':verbs[w.job])
  w.bars.forEach((e,i)=>{let v=Math.round(i?w.energy:w.joy);e.style.setProperty('--v',v+'%');e.title=(i?'Energy ':'Joy ')+v+'%'})
  draw(w,w.canvas)
 }
}
function modal(title,body,last=false){
 dlg.innerHTML='<h2>'+title+'</h2>'+body+(last?'':'<button id="close">Back to class</button>')+'<button id="restart">New night</button>'
 if(!last)$('#close').onclick=()=>dlg.close()
 $('#restart').onclick=()=>{dlg.close();reset()}
 dlg.oncancel=e=>{if(last)e.preventDefault()}
 dlg.showModal()
}
function summary(){
 modal(stars>=6?'The class passed!':'Midnight strikes','<p>'+stars+' stars earned · '+mishaps+' magical mishap'+(mishaps===1?'':'s')+'</p><p>'+witches.map(w=>w.name+'  '+('★'.repeat(w.casts)||'—')).join('<br>')+'</p><p>'+(stars>=6?'The headmistress awards everyone a day off. Even the frogs.':'Try studying before casting. Tomorrow the moon gives you another chance.')+'</p>',true)
}
$('#help').onclick=()=>modal('A night at the academy','<p>Earn six stars together by midnight. A night lasts two minutes. Select a witch in the room or in the roster, then choose an action. Left alone, she decides for herself.</p><p>Study, then cast for a guaranteed star. Casting without preparation risks a temporary transformation.</p><p>♥ Joy improves with cake or gossip. ϟ Energy returns with sleep or potions. Gossip twice with the same friend to prepare spells together.</p>')
$('#history').onclick=()=>modal('Night journal',events.map(s=>'<p>'+s+'</p>').join(''))
function controls(){
 $('#pause').textContent=paused?'▶':'Ⅱ'
 $('#pause').ariaLabel=paused?'Resume':'Pause'
 document.querySelectorAll('.speed').forEach(e=>e.classList.toggle('active',!paused&&parseInt(e.textContent)===speed))
}
$('#pause').onclick=()=>{paused=!paused;controls();hint()}
document.querySelectorAll('.speed').forEach(e=>e.onclick=()=>{speed=parseInt(e.textContent);paused=false;controls();hint()})
jobs.forEach((s,j)=>{
 let e=document.createElement('button');e.innerHTML=icon(j)+s;e.title=hints[j]
 e.onclick=()=>assign(selected,j,true);$('#actions').append(e)
})
reset()
let last=performance.now()
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now
 if(!paused&&!ended&&!dlg.open&&!document.hidden){tick(dt*speed);render()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
