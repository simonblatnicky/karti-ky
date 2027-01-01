import {makeRig} from './rig.js'
import {moves,areas} from './moves.js'
const $=id=>document.getElementById(id)
const pick=a=>a[Math.floor(Math.random()*a.length)]
let rig,m,action,side=1,playing=false,time=0,speed=1,last=0,quiz=false,shown=false,score=0,total=0
function play(v){
 playing=v;last=0;$('play').textContent=v?'Ⅱ Pauza':'▶ Přehrát'
}
function draw(v){
 $('phase').value=100*v;$('pct').value=Math.round(100*v)+' %';rig.render(v)
}
function frame(now){
 if(playing&&!document.hidden&&(!last||now-last>=32)){
  if(last)time+=Math.min(now-last,160)*speed/5100
  last=now;draw((1-Math.cos(time*2*Math.PI))/2)
 }
 requestAnimationFrame(frame)
}
document.onvisibilitychange=()=>last=0
function fill(id,items){
 $(id).replaceChildren(...items.map(([v,t])=>new Option(t,v)))
}
function render(reset=false){
 const hidden=quiz&&!shown
 const forced=['chin','headBack','bend','straight','retro','pelvis'].includes(action)
 const allow=forced||m.area>1&&!['ir','hipIR'].includes(action)||['ao'].includes(action)
 if(forced)side=0
 else if(!allow&&side===0)side=1
 $('side').hidden=hidden
 for(const b of $('side').children){
  b.disabled=forced||(+b.dataset.side===0&&!allow)
  b.setAttribute('aria-pressed',String(+b.dataset.side===side))
  b.classList.toggle('on',+b.dataset.side===side)
 }
 $('study').hidden=quiz
 $('track').hidden=!['hipER','hipIR'].includes(action)
 for(const id of ['prefs','info','tip'])$(id).hidden=hidden
 $('label').textContent=hidden?'TEST  /  '+areas[m.area]:m.name+'  ·  '+(side===1?'pravá strana':side===-1?'levá strana':'oboustranně')
 $('title').textContent=hidden?'Sleduj pohyb kostí':m.actions[action]
 $('tip').textContent=m.tip
 $('facts').replaceChildren(...['z','u','f'].map((k,i)=>{
  let p=document.createElement('p'),b=document.createElement('b');b.textContent=['Začátek','Úpon','Funkce'][i]+'  ·  ';p.append(b,m[k]);return p
 }))
 rig.select(m,action,side,{quiz:hidden,context:$('context').checked,xray:!hidden&&$('xray').checked,guides:$('guides').checked},reset)
 if(reset){
  $('views').value='reset';time=0;draw(0);play(quiz||!matchMedia('(prefers-reduced-motion: reduce)').matches)
 }else rig.render()
}
function choose(next,act){
 m=next;action=act||Object.keys(m.actions)[0]
 $('area').value=m.area
 fill('muscle',moves.filter(x=>x.area===m.area).map(x=>[x.id,x.name]))
 $('muscle').value=m.id
 fill('action',Object.entries(m.actions));$('action').value=action
 side=1
 $('xray').checked=[408,371,389,366,391,412,385,379].includes(m.parts[0])
 if(!quiz)history.replaceState(null,'','#'+m.id)
 render(true)
}
function question(){
 shown=false
 const pool=moves.filter(x=>x.area===+$('area').value&&x!==m&&!['m-rectus-capitis-posterior-major','m-rectus-capitis-posterior-minor','m-obliquus-capitis-superior'].includes(x.id))
 const subject=pick(pool)
 choose(subject)
 // Distractors must not share the demonstrated movement.
 const families=[['neckSame','aa'],['neckOpp','scm'],['headBack','ao'],['same','neckSame'],['opp','multi'],['lean','tilt'],['up','elev'],['hipAbd','pir'],['rad','uln','wrist'],['ta','tp'],['ir','add']]
 const ban=new Set([action,...families.filter(f=>f.includes(action)).flat()])
 const sets=[
  [[604,400],[603,379,392]],
  [[567,376],[371],[595],[391]],
  [[411],[581,611],[408,610,444],[601,446,394,395]],
  [[366,389,577,578,385],[365,609],[548]],
  [[454,410],[571,453],[613,412,569]]
 ]
 const candidates=moves.filter(x=>x.area!==m.area&&!(m.area===1&&x.id==='m-psoas-major'))
 const local=moves.filter(x=>x.area===m.area&&!(m.area===0&&[380,393].includes(x.parts[0]))&&!sets[m.area].some(set=>x.parts.some(i=>set.includes(i))&&m.parts.some(i=>set.includes(i)))&&!Object.keys(x.actions).some(k=>ban.has(k)))
 if(m.area===4)candidates.unshift(...local)
 const options=[m]
 if(local.length&&[0,4].includes(m.area)){
  const other=pick(local)
  options.push(other)
  if(candidates.includes(other))candidates.splice(candidates.indexOf(other),1)
 }
 while(options.length<4)options.push(candidates.splice(Math.floor(Math.random()*candidates.length),1)[0])
 $('answers').replaceChildren();$('next').hidden=$('result').hidden=true
 $('score').textContent='Správně '+score+' / '+total
 for(const x of options.sort(()=>Math.random()-.5)){
  const b=document.createElement('button');b.textContent=x.name
  b.onclick=()=>{
   if(shown)return
   shown=true;total++;if(x===m)score++
   for(const btn of $('answers').children){btn.disabled=true;btn.classList.toggle('on',btn.textContent===m.name)}
   $('score').textContent='Správně '+score+' / '+total
   $('result').textContent=(x===m?'Správně! ':'Správná možnost je ')+m.name+' · '+m.actions[action]
   $('result').hidden=$('next').hidden=false;render()
  }
  $('answers').append(b)
 }
}
async function init(){
 const [model,cards]=await Promise.all([makeRig(document.querySelector('canvas')),fetch('./selected.json').then(r=>r.json())])
 rig=model
 for(const move of moves)Object.assign(move,cards.find(c=>c.id===move.id))
 fill('area',areas.map((a,i)=>[i,a]))
 $('area').onchange=()=>quiz?question():choose(moves.find(x=>x.area===+$('area').value))
 $('muscle').onchange=()=>choose(moves.find(x=>x.id===$('muscle').value))
 $('action').onchange=()=>{action=$('action').value;if(side===0)side=1;render(true)}
 for(const b of $('side').children)b.onclick=()=>{side=+b.dataset.side;render(true)}
 for(const id of ['context','guides','xray'])$(id).onchange=()=>render()
 $('phase').oninput=()=>{play(false);let v=$('phase').value/100;time=Math.acos(1-2*v)/(2*Math.PI);draw(v)}
 $('play').onclick=()=>play(!playing)
 $('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;$('speed').textContent=String(speed).replace('.',',')+'×'}
 $('zero').onclick=()=>{time=0;play(false);draw(0)}
 $('home').onclick=()=>{$('views').value='reset';rig.view('reset')}
 $('views').onchange=()=> $('views').value==='all'?rig.whole():rig.view($('views').value)
 $('in').onclick=()=>rig.scale(1.3);$('out').onclick=()=>rig.scale(1/1.3)
 $('quiz').onclick=()=>{
  quiz=!quiz;$('test').hidden=!quiz;$('quiz').textContent=quiz?'Ukončit test':'Poznej pohyb'
  if(quiz){score=total=0;question()}else choose(m)
 }
 $('next').onclick=question
 choose(moves.find(x=>x.id===location.hash.slice(1))||moves[0])
 $('status').hidden=true
 new ResizeObserver(()=>rig.render()).observe($('stage'));requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);$('status').innerHTML='Model vyžaduje WebGL 2 a moderní prohlížeč.<br>Zkontroluj připojení a obnov stránku.<br><a href="../index.html?subject=muscle">Otevřít kartičky s 3D videi</a>'})
