// Reads the plain text file and says in plain words what is missing. It also writes each piece back out in one fixed form,
// which is what the codes are made from, so an extra space or an empty line never counts as a change.
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.Read=make()})(typeof self==='object'?self:this,function(){
const SAID={me:'h',ai:'a',other:'o'},LABEL={h:'ME',a:'AI',o:'OTHER'},MAX=40000;
const HEAD=/^(?:={2,}|#{1,4})\s*\**\s*(piece|version|kept out)\s*(\d+)?\s*\**\s*(?:[:.\-–—]\s*\**\s*(.*?)|(\(.*?\)))?\s*[=#*]*$/i;
const FIELD=/^\**(when|kind|link|from|who|did|why|sure)\s*\**\s*:\s*\**\s*(.*)$/i,TOP=/^\**(title|by|answers|in short)\s*\**\s*:\s*\**\s*(.*)$/i,WHO=/^\**(me|ai|other)\s*\**\s*:\s*\**\s*(.*)$/i,INLINE=/\{(ME|AI|OTHER):\s*([^{}]*)\}/;
const clean=s=>s.normalize('NFC').replace(/[ \t\u00a0]+/g,' ').trim(),key=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// an AI often puts its answer in a fenced block with a sentence around it: only the block counts
const unfence=s=>{const l=s.split('\n'),first=l.findIndex(x=>TOP.test(clean(x))||HEAD.test(clean(x)));let a=-1;for(let i=0;i<first;i++)if(/^\s*(```|~~~)/.test(l[i]))a=i;if(a<0)return s;let b=l.length;for(let i=l.length-1;i>first;i--)if(/^\s*(```|~~~)\s*$/.test(l[i])){b=i;break}return l.slice(a+1,b).join('\n')};
// "ME: It was {AI: rather} good" is one line with two writers
const runs=(t,by)=>{const out=[];let m;while((m=t.match(INLINE))){if(m.index)out.push([t.slice(0,m.index),by]);if(m[2])out.push([m[2],SAID[m[1].toLowerCase()]]);t=t.slice(m.index+m[0].length)}if(t)out.push([t,by]);return out};
const read=raw=>{
 const errors=[],notes=[],top={title:'',by:'',answers:'',short:''},files=[];let f=null,by=null,lost=0;
 for(const line of unfence(raw.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n')).split('\n').map(clean)){if(!line)continue;let m;
  if((m=line.match(HEAD))){const what=m[1].toLowerCase(),name=(m[3]||m[4]||'').trim();by=null;
   if(what==='version'){const n=files.filter(x=>x.text).length+1;if(m[2]&&+m[2]!==n)notes.push(`Version ${m[2]} is counted as version ${n}, because versions are numbered in the order they appear.`);f={text:true,title:'Version '+n,note:name}}
   else if(what==='piece')f={title:name||(m[2]?'Piece '+m[2]:'')};else f={out:true,title:name};
   Object.assign(f,{when:'',kind:'',link:'',from:[],p:[]});files.push(f);continue}
  if(!f){if((m=line.match(TOP)))top[m[1].toLowerCase()==='in short'?'short':m[1].toLowerCase()]=m[2].replace(/^\*+\s*|\*+$/g,'');else lost++;continue}
  if(f.out){f.spill=true;continue}
  if((m=line.match(WHO))){by=SAID[m[1].toLowerCase()];if(m[2])f.p.push({by,r:runs(m[2],by)});continue}
  if(!by&&(m=line.match(FIELD))){const k=m[1].toLowerCase(),v=m[2];if(k==='when'||k==='kind'||k==='link'){f[k]=v;continue}if(!v)continue;if(k==='from'){if(f.shut)f.from.forEach(s=>{s.open=false});f.shut=false;f.from.push({open:true,name:v,who:'',did:'',why:'',guess:false});continue}
   if(!f.from.length){errors.push(`“${f.title}” has a ${k.toUpperCase()} line but no FROM line above it. Say which piece or version it came from.`);continue}// several FROM lines in a row share what's written under them
   let g=f.from.length-1;while(g>0&&f.from[g-1].open)g--;f.from.slice(g).forEach(s=>{if(k==='sure')s.guess=/guess|not sure|unsure|maybe|\bno\b/i.test(v);else s[k]=v});f.from.slice(0,g).forEach(s=>{s.open=false});f.shut=true;continue}
  if(!by&&!f.p.length)f.bare=true;f.p.push({by:by||'o',r:runs(line,by||'o')})}
 if(lost&&files.length)notes.push('The lines before the first piece that aren’t TITLE, BY, ANSWERS or IN SHORT were left out.');
 const texts=files.filter(x=>x.text);
 if(!files.length)errors.push('There are no pieces yet. A piece starts with a line like “== PIECE: What I said on the walk”.');
 else{if(!top.title)errors.push('It needs a title. Put one at the top, after “TITLE:”.');
  if(!texts.length)errors.push('It needs at least one version, which is what you ended up saying. Start it with the line “== VERSION 1”.')}
 // a piece belongs with the next version after it, so a new version at the end never touches the older ones
 let v=1;files.forEach((x,i)=>{x.id='f'+i;x.v=v;if(x.text)v++});
 if(texts.length)files.filter(x=>x.v>texts.length).forEach(x=>errors.push(`${x.out?'“Kept out”':`“${x.title}”`} comes after your last version. Move it above the version it led to.`));
 const seen={};files.forEach(x=>{if(x.out){if(x.spill)notes.push('There are words under a “Kept out” line. They aren’t in the picture or the record, but they are still in this text, so take them out before you share it.');return}
  if(!x.title)errors.push('One piece has no name. Put a few words after “== PIECE:”.');else if(seen[key(x.title)])errors.push(`Two pieces are called “${x.title}”. Give one of them another name.`);seen[key(x.title)]=x;
  x.n=x.p.reduce((a,p)=>a+p.r.reduce((b,[t])=>b+letters(t),0),0);if(!x.n&&x.title)errors.push(`“${x.title}” has no words yet. Start a line with “ME:”, “AI:” or “OTHER:”.`);
  if(x.bare)notes.push(`Some words in “${x.title}” don’t say who wrote them, so they’re gray. Start the line with “ME:”, “AI:” or “OTHER:”.`)});
 files.forEach((x,i)=>{x.steps=x.from.map(s=>{const k=key(s.name),before=files.slice(0,i).filter(y=>!y.out);let g=before.find(y=>key(y.title)===k);if(!g){const near=before.filter(y=>key(y.title).startsWith(k)||k.startsWith(key(y.title)));if(near.length===1)g=near[0]}
  if(!g){errors.push(`“${x.title}” says it came from “${s.name}”, but nothing above it has that name.`);return null}return{who:s.who,did:s.did,why:s.why,guess:s.guess,name:g.title,from:g.id}}).filter(Boolean)});
 const total=files.reduce((a,x)=>a+(x.n||0),0);if(total>MAX)errors.push(`That’s ${total.toLocaleString('en-US')} letters, and the cloud can hold ${MAX.toLocaleString('en-US')}. Keep the parts that mattered.`);
 return{...top,files,errors,notes:[...new Set(notes)],letters:total}};
const letters=t=>(t.match(/[\p{L}\p{N}]/gu)||[]).length;
const line=p=>LABEL[p.by]+': '+p.r.map(([t,w])=>w===p.by?t:`{${LABEL[w]}: ${t}}`).join('');
// one piece or version in its fixed form
const block=f=>[f.out?'== KEPT OUT'+(f.title?': '+f.title:''):f.text?'== '+f.title.toUpperCase()+(f.note?': '+f.note:''):'== PIECE: '+f.title,...(f.out?[]:[...[['WHEN',f.when],['KIND',f.kind],['LINK',f.link]].filter(x=>x[1]).map(x=>x.join(': ')),...f.steps.flatMap(s=>['FROM: '+s.name,...[['WHO',s.who],['DID',s.did],['WHY',s.why],['SURE',s.guess?'a guess':'']].filter(x=>x[1]).map(x=>x.join(': '))]),...f.p.map(line)])].join('\n');
const head=d=>[['TITLE',d.title],['BY',d.by],['ANSWERS',d.answers],['IN SHORT',d.short]].filter(x=>x[1]).map(x=>x.join(': ')).join('\n');
return{read,block,head,letters,MAX}});
