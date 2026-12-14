export function setupControls(onChange){
  const state={throttle:0,pitch:0,roll:0,yaw:0,flaps:0,gear:true,spoilers:false,brakes:false,reverse:false,engines:false};
  const $=id=>document.getElementById(id);
  const emit=()=>onChange({...state});
  const throttle=$('throttle');
  throttle.addEventListener('input',()=>{state.throttle=Number(throttle.value)/100;$('throttleText').textContent=throttle.value+'%';emit();});
  document.querySelectorAll('[data-flap]').forEach(b=>b.addEventListener('click',()=>{state.flaps=Math.max(0,Math.min(4,state.flaps+Number(b.dataset.flap)));$('flapStep').textContent=state.flaps;$('flapValue').textContent=state.flaps;emit();}));
  function toggle(id,key,caption,onLabel,offLabel){$(id).addEventListener('click',()=>{state[key]=!state[key];$(id).classList.toggle('active',state[key]);const b=$(id).querySelector('b');if(b)b.textContent=state[key]?onLabel:offLabel;caption?.(state[key]);emit();});}
  toggle('gearBtn','gear',v=>$('gearValue').textContent=v?'DOWN':'UP','UP','DOWN');
  toggle('spoilerBtn','spoilers',v=>$('spoilerValue').textContent=v?'DEPLOY':'0%', 'DEPLOY','RETRACT');
  toggle('brakeBtn','brakes',null,'ON','OFF');
  toggle('reverseBtn','reverse',null,'ON','OFF');
  toggle('engineBtn','engines',v=>$('engineLamp').style.background=v?'#5dff9c':'#ffb84d','STOP','START');
  let sx=0,sy=0,active=false;const stick=$('stick'),knob=$('stickKnob');
  function move(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),lim=r.width*.36,len=Math.hypot(dx,dy),k=len>lim?lim/len:1,x=dx*k,y=dy*k;knob.style.left=`${50+x/r.width*100}%`;knob.style.top=`${50+y/r.height*100}%`;state.roll=x/lim;state.pitch=-y/lim;emit();}
  stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);move(e);});
  stick.addEventListener('pointermove',e=>{if(active)move(e);});
  const release=()=>{active=false;knob.style.left='50%';knob.style.top='50%';state.pitch=0;state.roll=0;emit();};
  stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);
  $('cameraBtn').addEventListener('click',()=>onChange({...state,camera:true}));
  return state;
}
