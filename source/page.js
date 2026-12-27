// What the buttons do. The file is read again a moment after you stop typing.
{const $=i=>document.getElementById(i),T=$('text'),cv=$('cloud'),still=matchMedia('(prefers-reduced-motion: reduce)').matches,who=$('who').innerHTML;
let d=null,c=null,t=3,yaw=Cloud.POSE[0],pitch=Cloud.POSE[1],pick=-1,changed=false,W=0,ratio=1,was=0,down=null,opened=null;
const size=()=>{const w=cv.parentElement.clientWidth;ratio=Math.min(2,devicePixelRatio||1);W=w;cv.width=cv.height=Math.round(w*ratio);paint()};
const paint=()=>{const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);if(!c)return;g.setTransform(ratio,0,0,ratio,0,0);Cloud.draw(g,c,{t,yaw,pitch,R:W*.42,cx:W/2,cy:W/2,size:Math.max(.95,W/655),pick})};
// a big cloud is drawn less often, so that a slow computer keeps up
const tick=now=>{const gap=Math.min(.1,(now-was)/1000);if(c&&!still&&!document.hidden&&now-was>(c.n>9000?60:c.n>4000?32:15)){t+=gap*.6;if(!down)yaw+=gap*.04;was=now;paint()}requestAnimationFrame(tick)};
const line=(p,cls)=>{const e=document.createElement('p');if(cls)e.className=cls;e.textContent=p;$('say').append(e)};
const read=()=>{const r=Record.open(T.value),next=Chain.make(r?r.text:T.value);opened=r;$('say').textContent='';pick=-1; // a saved record turns back into the plain text it was made from, so that a new version can go below it
 $('who').innerHTML=who;
 if(r){T.value=r.text+'\n';T.scrollTop=0;const bad=Record.check(r,next);line(bad.length?`This is a saved record, and the codes don’t match for: ${bad.join(', ')}. Something in it was changed after it was made.`:`This is a saved record, and its codes match. Compare ${r.stated} with the code on the picture.`)}
 next.errors.forEach(x=>line(x));next.notes.forEach(x=>line(x,'note'));
 const ok=!next.errors.length;for(const b of ['save','record','words'])$(b).disabled=!ok;if(ok){d=next;c=Cloud.build(d);cv.setAttribute('aria-label',Record.describe(d))}else{d=c=null;cv.setAttribute('aria-label','No cloud yet')}paint()};
let wait;T.addEventListener('input',()=>{changed=true;clearTimeout(wait);wait=setTimeout(read,350)});
// Save and copy always use what's in the box now, not what was there a moment ago
const now=()=>{clearTimeout(wait);read();return d};
const put=(s,mine)=>{T.value=s;changed=!!mine;T.scrollTop=0;read()};
const keep=f=>!changed||confirm('This replaces what you wrote. Go on?')?f():0;
const done=s=>{$('done').textContent=s};
const copy=async(s,b)=>{const old=b.textContent;let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();b.focus()}b.textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>{b.textContent=old},1600);return ok};
const give=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const name=()=>(d.title.toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,50)||'my-fingerprint');
$('ask').onclick=e=>copy(ASK,e.currentTarget);
$('blank').onclick=()=>keep(()=>{put(BLANK);T.focus();T.setSelectionRange(7,7)});$('example').onclick=()=>keep(()=>put(EXAMPLE));
// a new piece goes above the last version, because that's what it led to. A new version goes at the end
const add=(s,at,sel)=>{const v=T.value;T.value=v.slice(0,at).replace(/\s*$/,at?'\n\n':'')+s+(v.slice(at).trim()?'\n\n'+v.slice(at).replace(/^\s+/,''):'\n');changed=true;const i=T.value.indexOf(s,Math.max(0,at-3))+sel;T.focus();T.setSelectionRange(i,i);read()};
const end=()=>T.value.length,last=()=>{const m=[...T.value.matchAll(/^[ \t]*={2,}\s*version\b.*$/gim)].pop();return!m?end():m.index};
$('piece').onclick=()=>add('== PIECE: \nME: ',last(),10);$('shut').onclick=()=>add('== KEPT OUT: ',last(),13);
$('version').onclick=()=>{const n=(T.value.match(/^[ \t]*={2,}\s*version\b/gim)||[]).length+1,s=`== VERSION ${n}\n${n>1?`FROM: Version ${n-1}\nWHO: \nDID: \n`:''}ME: `;add(s,end(),s.length)};
$('load').onclick=()=>$('file').click();const take=f=>f&&keep(()=>f.text().then(s=>put(s)));$('file').onchange=e=>{take(e.target.files[0]);e.target.value=''};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(f){e.preventDefault();take(f)}});
$('save').onclick=async()=>{if(!now())return;const v=d,cl=c,o={t,yaw,pitch};try{await Promise.all(['Plex400','Robo400'].map(f=>document.fonts.load('30px '+f)))}catch{}const k=document.createElement('canvas');k.width=k.height=Picture.W;Picture.draw(k.getContext('2d'),cl,o);k.toBlob(b=>{if(!b){done('The picture couldn’t be saved here. Try another browser.');return}give(b,name()+'.png');done('The picture is in your downloads. Only the title, the line under it, the post it answers and the code can be read on it.')},'image/png')};
$('record').onclick=()=>{if(!now())return;give(new Blob([Record.write(d)],{type:'text/plain;charset=utf-8'}),name()+'.record.txt');changed=false;done('The record is in your downloads. It holds every word of your pieces, so read it before you share it. Open it here again to add a version.')};
$('words').onclick=e=>now()&&copy(Record.describe(d),e.currentTarget);
const spot=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,moved:false};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(!down.moved&&Math.hypot(dx,dy)<5)return;down.moved=true;yaw+=dx*.007;if(e.pointerType==='mouse')pitch=Math.max(-1.4,Math.min(1.4,pitch-dy*.007));down.x=e.clientX;down.y=e.clientY;if(still)paint()};
cv.onpointercancel=()=>{down=null};
cv.onpointerup=e=>{const tap=down&&!down.moved;down=null;if(!tap||!c)return;const i=Cloud.at(c,...spot(e),26);pick=i===pick?-1:i;if(pick<0)$('who').innerHTML=who;else{const f=d.files[i],n=f.out?'':[['h','by a person'],['a','by AI'],['o','by someone else or not said']].filter(([k])=>f.count[k]).map(([k,s])=>`${f.count[k]} ${s}`).join(', '),from=d.steps.filter(s=>s.from===f.id).length;$('who').textContent=f.out?`Kept out${f.title?': '+f.title:''}. There are no words here.`:`${f.title}${f.note?': '+f.note:''}. Words: ${n}.${from?` It led to ${from} ${from===1?'other':'others'} here.`:''} Tap it again to let go.`}paint()};
addEventListener('beforeunload',e=>{if(changed)e.preventDefault()});
put(EXAMPLE);new ResizeObserver(size).observe(cv.parentElement);requestAnimationFrame(tick)}
