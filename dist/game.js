"use strict";
const paths = {
  bow:'<path d="M4 38Q3 22 16 17Q27 12 30 3Q39 13 25 27Q14 36 4 38Z M4 38L30 3 M7 33L36 9 M30 10L37 8L35 15 M8 29l4 1 1 4 M4 33l4 1 1 4"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6"/>',
  book:'<path d="M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2z M12 6v15"/>',
  lotus:'<path d="M12 3q-6 6 0 16 6-10 0-16z M9 9Q5 6 3 7q0 8 9 12 9-4 9-12-2-1-6 2 M5 13l-4-1q2 9 11 8 9 1 11-8l-4 1"/>',
  flame:'<path d="M13 2c1 6 6 7 6 13a7 7 0 0 1-14 0c0-3 2-6 4-8 0 3 0 4 2 5 3-3 3-6 2-10Z M12 13c-1 3-3 3-2 6q2 3 4 0c1-2-1-4-2-6Z"/>',
  pause:'<path d="M8 5v14 M16 5v14" stroke-width="3"/>',expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  collapse:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',restart:'<path d="M4 10a8 8 0 1 1 1 8 M4 4v6h6"/>',
  sun:'<circle cx="12" cy="12" r="6"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2 M12 9l2 3-2 3-2-3z"/>',
  beacon:'<path d="m12 2 8 10-8 10-8-10z M12 7l4 5-4 5-4-5z"/>',
  crosshair:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
  mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 5v5"/>',
  heart:'<path d="M12 21 3.5 12C-2 5 7-1 12 6c5-7 14-1 8.5 6Z"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 '+(name==='bow'?'42 42':'24 24')+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const $ = id => document.getElementById(id);
const scene = $('scene'), arena = $('arena'), dialog = $('dialog'), targets = $('beacons');
const trials = [
  ['Light the forest path','Ignite five beacons to guide Hanuman through the woods.'],
  ['Reveal the river crossing','Follow the drifting beacons and light Hanuman’s way across the river.'],
  ['Awaken the temple gate','Kindle the last five beacons to open the ancient sanctuary.']
];
const positions = [[47,53],[69,32],[83,65],[58,74],[76,46],[53,38],[68,62],[87,38]];
const state = {level:0, hits:0, shots:0, score:0, lit:0, hearts:3, next:0, spawned:0, mode:'playing'};
function read(key, fallback){try{return localStorage.getItem(key) ?? fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,String(value))}catch{}}
let sound = read('rama-sound','on') !== 'off', audioContext, previousFocus;
function updateSound(){const button=$('sound');button.querySelector('i').innerHTML=icon(sound?'sound':'mute');button.querySelector('span').textContent=sound?'Sound on':'Sound off';button.setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');button.setAttribute('aria-pressed',String(sound))}
function chime(hit){
  if(!sound) return;
  try {
    audioContext ||= new AudioContext();
    if(audioContext.state==='suspended') audioContext.resume().catch(()=>{});
    const now=audioContext.currentTime;
    (hit?[523.25,783.99]:[174.61]).forEach((hz,i)=>{
      const osc=audioContext.createOscillator(),gain=audioContext.createGain(),start=now+i*.065;
      osc.frequency.value=hz;osc.type='sine';gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.07,start+.012);
      gain.gain.exponentialRampToValueAtTime(.001,start+.28);osc.connect(gain);gain.connect(audioContext.destination);osc.start(start);osc.stop(start+.3);
    });
  }catch{}
}
function render(){
  $('score').textContent=String(state.score).padStart(4,'0');
  $('count').innerHTML=state.lit+' <em>/ 5</em>';
  $('accuracy').textContent=state.shots?Math.round(state.hits/state.shots*100)+'%':'—';
  $('hearts').innerHTML=[0,1,2].map(i=>'<i class="'+(i>=state.hearts?'lost':'')+'">'+icon('heart')+'</i>').join('');
  $('hearts').setAttribute('aria-label',state.hearts+' of 3 hearts');
  $('trial-label').textContent='Trial '+(state.level+1)+' of 3';
  $('quest-title').textContent=trials[state.level][0];$('quest-description').textContent=trials[state.level][1];
  scene.dataset.level=state.level;
}
function spawn(){
  if(state.spawned>=5)return;
  const [x,y]=positions[state.next++%positions.length],wrap=document.createElement('div'),button=document.createElement('button');
  state.spawned++;wrap.className='beacon-wrap';wrap.style.left=x+'%';wrap.style.top=y+'%';
  button.className='beacon';button.setAttribute('aria-label','Shoot forest beacon '+state.spawned);
  button.innerHTML='<i>'+icon('flame')+'</i>';wrap.append(button);targets.append(wrap);
}
function beginTrial(){
  state.lit=0;state.spawned=0;state.hearts=3;state.next=state.level*2;state.mode='playing';
  targets.replaceChildren();$('effects').replaceChildren();for(let i=0;i<3;i++)spawn();render();
}
function restart(){Object.assign(state,{level:0,hits:0,shots:0,score:0});beginTrial()}
function show(mode,kicker,title,copy,actions){
  if(!dialog.open)previousFocus=document.activeElement;
  state.mode=mode;scene.classList.add('paused');$('modal-kicker').textContent=kicker;$('modal-title').textContent=title;
  $('modal-copy').innerHTML=copy;$('modal-actions').replaceChildren();
  for(const [label,action] of actions){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{dialog.close();scene.classList.remove('paused');state.mode='playing';action();if(!dialog.open && previousFocus?.isConnected)previousFocus.focus({preventScroll:true})};$('modal-actions').append(b)}
  if(!dialog.open)dialog.showModal();$('modal-actions').firstElementChild.focus();
}
const resume=()=>{};
function pause(){if(state.mode==='playing')show('pause','FOREST TRIALS','Game paused','<p>Your next beacon awaits.</p>',[['Resume game',resume],['Start over',confirmRestart]])}
function confirmRestart(){show('restart','FOREST TRIALS','Start over?','<p>Your score and progress in this run will reset.</p>',[['Keep playing',resume],['Restart trials',restart]])}
function finish(){
  const best=Math.max(Number(read('rama-best','0'))||0,state.score);save('rama-best',best);
  show('win','QUEST COMPLETE','The path is lit','<p>Hanuman reaches the sanctuary as the final beacon glows. Rama lowers his bow.</p><p>Score <strong>'+state.score+'</strong> · Best <strong>'+best+'</strong></p>',[['Play again',restart]]);
}
function trail(x,y,hit){
  const fx=$('effects'),line=document.createElement('span'),mark=document.createElement('span');
  const sx=scene.clientWidth*.26,sy=scene.clientHeight*.39;
  line.className='shot';line.style.cssText='left:'+sx+'px;top:'+sy+'px;width:'+Math.hypot(x-sx,y-sy)+'px;transform:rotate('+Math.atan2(y-sy,x-sx)+'rad)';
  mark.className='spark'+(hit?'':' miss');mark.textContent=hit?'+100':'Miss';mark.style.left=x+'px';mark.style.top=y+'px';fx.append(line,mark);
  setTimeout(()=>{line.remove();mark.remove()},900);
}
scene.addEventListener('click',e=>{
  if(state.mode!=='playing'||e.target.closest('.scene-tools,.character'))return;
  const target=e.target.closest('.beacon'),rect=scene.getBoundingClientRect();let x=e.clientX-rect.left,y=e.clientY-rect.top;
  if(target){const r=target.getBoundingClientRect();x=r.left+r.width/2-rect.left;y=r.top+r.height/2-rect.top}
  trail(x,y,!!target);chime(!!target);state.shots++;
  if(target){state.score+=100;state.hits++;state.lit++;target.parentElement.remove();spawn();
    if(e.detail===0)targets.querySelector('button')?.focus();
    $('live').textContent='Beacon lit. '+state.lit+' of 5.';
  }else{state.hearts--;$('live').textContent='Miss. '+state.hearts+' hearts left.'}
  render();
  if(state.hearts===0)show('loss','TRIAL ENDED','The forest falls quiet','<p>You lit '+state.lit+' of 5 beacons in this trial. Take up Rama’s bow and begin a new journey.</p><p>Final score <strong>'+state.score+'</strong></p>',[['Try again',restart]]);
  else if(state.lit===5){if(state.level===2)finish();else show('next','TRIAL '+(state.level+1)+' COMPLETE','The beacons awaken','<p>'+['The path shines beneath Hanuman’s feet. The river crossing lies ahead.','Hanuman crosses the river. The temple’s drifting beacons await.'][state.level]+'</p>',[['Begin next trial',()=>{state.level++;beginTrial()}]])}
});
$('sound').onclick=()=>{sound=!sound;save('rama-sound',sound?'on':'off');updateSound();if(sound)chime(true)};
$('guide').onclick=()=>show('guide','FIELD GUIDE','How to play','<p>Guide Prince Rama’s bow to a glowing beacon. <strong>Click or tap</strong> to light it and earn 100 points.</p><p>Light five beacons in each of three trials. Each missed shot costs one heart. Your three hearts replenish at the next trial.</p><p>Use <strong>Tab</strong> to select a beacon and <strong>Enter</strong> to shoot. Press <strong>P</strong> to pause.</p>',[['Return to game',resume]]);
$('pause').onclick=pause;$('restart').onclick=confirmRestart;
function updateExpand(){const full=!!document.fullscreenElement||arena.classList.contains('expanded');$('expand').innerHTML='<i>'+icon(full?'collapse':'expand')+'</i>';$('expand').setAttribute('aria-label',full?'Exit expanded game':'Expand game');$('expand').title=full?'Exit expanded game':'Expand game'}
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(arena.classList.contains('expanded'))arena.classList.remove('expanded');else if(arena.requestFullscreen)await arena.requestFullscreen();else arena.classList.add('expanded')}catch{arena.classList.toggle('expanded')}updateExpand()};
document.addEventListener('fullscreenchange',updateExpand);
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key.toLowerCase()==='p'){if(state.mode==='playing')pause();else if(state.mode==='pause')$('modal-actions').firstElementChild.click()}else if(e.key==='Escape'&&!dialog.open){arena.classList.remove('expanded');updateExpand()}});
dialog.addEventListener('cancel',e=>{e.preventDefault();if(['pause','guide','restart'].includes(state.mode))$('modal-actions').firstElementChild.click()});
updateSound();beginTrial();
