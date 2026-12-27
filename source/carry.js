// Counts which words carried over: the same words in a row, in a piece and in a version after it. Where you said one led to the other, three
// in a row are enough. Where nobody said so, it takes five, because short runs like "I want to" turn up everywhere.
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.Carry=make()})(typeof self==='object'?self:this,function(){
const words=f=>{let n=0;const out=[];f.p.forEach(p=>{let cur='',s=0,by='';const end=()=>{if(cur)out.push({w:cur,s,n:n-s,by});cur=''};p.r.forEach(([t,who])=>{for(const c of t){if(/[\p{L}\p{N}]/u.test(c)){if(!cur){s=n;by=who}cur+=c.toLowerCase();n++}else if(!/[’']/.test(c))end()}});end()});return out};
const carry=d=>{const F=d.files,W={},steps=[];F.forEach(f=>{if(!f.out)W[f.id]=words(f)});
 F.forEach((f,fi)=>{if(f.out)return;const said={};f.steps.forEach(s=>{const x={id:s.from+'-'+f.id,from:s.from,to:f.id,v:f.v,who:s.who,did:s.did,why:s.why,how:s.guess?'guess':'recorded',runs:[]};said[s.from]=x});
  if(f.text){const B=W[f.id],free=B.map(()=>true),prev='Version '+(f.v-1);
   // the version before comes first when two sources are equally good, then the pieces, newest first
   const from=F.slice(0,fi).filter(x=>!x.out).reverse().sort((a,b)=>(b.title===prev&&b.text?1:0)-(a.title===prev&&a.text?1:0)||(a.text?1:0)-(b.text?1:0)),open=from.map(x=>W[x.id].map(()=>true)),least=from.map(x=>said[x.id]||x.text?3:5);
   const at=new Map();for(let j=0;j+2<B.length;j++){const k=B[j].w+' '+B[j+1].w+' '+B[j+2].w;(at.get(k)||at.set(k,[]).get(k)).push(j)}
   const pile=[];from.forEach((x,k)=>{const A=W[x.id];for(let i=0;i+2<A.length;i++)for(const j of at.get(A[i].w+' '+A[i+1].w+' '+A[i+2].w)||[]){if(i&&j&&A[i-1].w===B[j-1].w)continue;let n=3;while(i+n<A.length&&j+n<B.length&&A[i+n].w===B[j+n].w)n++;if(n>=least[k])(pile[n]=pile[n]||[]).push([k,i,j])}});
   const runs=from.map(()=>[]);for(let n=pile.length-1;n>=3;n--){const row=pile[n]||[];row.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);for(const [k,i,j] of row){let ok=true;for(let q=0;q<n&&ok;q++)ok=open[k][i+q]&&free[j+q];
     if(ok){for(let q=0;q<n;q++)open[k][i+q]=free[j+q]=false;runs[k].push([i,j,n]);continue}
     for(let q=0,s=-1;q<=n;q++){const good=q<n&&open[k][i+q]&&free[j+q];if(good&&s<0)s=q;if(!good&&s>=0){const m=q-s;if(m>=least[k])(pile[m]=pile[m]||[]).push([k,i+s,j+s]);s=-1}}}}
   from.forEach((x,k)=>{if(!runs[k].length)return;const s=said[x.id]||(said[x.id]={id:x.id+'-'+f.id,from:x.id,to:f.id,v:f.v,who:'',did:'',why:'',unsaid:true});s.how='counted';s.runs=runs[k].sort((a,b)=>a[1]-b[1])});
   f.found=free.filter(x=>!x).length}
  Object.values(said).forEach(s=>{const A=W[s.from],B=W[s.to];s.went=A.length;s.carried=s.runs.reduce((a,r)=>a+r[2],0);s.pairs=[];s.runs.forEach(([i,j,n])=>{for(let q=0;q<n;q++)s.pairs.push([A[i+q].s,B[j+q].s,A[i+q].n])});s.words=s.runs.map(([i,,n])=>A.slice(i,i+n).map(w=>w.w).join(' '));delete s.runs;steps.push(s)})});
 F.forEach(f=>{if(f.out)return;const w=W[f.id];f.words=w.length;f.count={h:0,a:0,o:0};w.forEach(x=>f.count[x.by]++);
  const outs=steps.filter(s=>s.from===f.id&&s.how==='counted');f.drop=[];if(!outs.length)return;const kept=new Set(outs.flatMap(s=>s.pairs.map(p=>p[0])));f.drop=w.filter(x=>!kept.has(x.s)).map(x=>[x.s,x.n])});
 d.steps=steps;return d};
return{carry,words}});
