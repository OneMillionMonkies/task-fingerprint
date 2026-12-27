// node source/test.js: the things that must hold for anybody's pieces.
const crypto=require('crypto'),fs=require('fs'),path=require('path'),C=require('./chain.js'),R=require('./record.js'),Read=require('./read.js'),Cloud=require('./cloud.js');
let n=0,bad=0;const ok=(x,m)=>{n++;if(!x){bad++;console.log('FAIL '+m)}},sha=s=>crypto.createHash('sha256').update(s).digest('hex'),codes=d=>JSON.stringify([d.codes,d.seals]);
const ex=f=>fs.readFileSync(path.join(__dirname,'../examples',f+'.txt'),'utf8'),A=ex('wrong-on-purpose'),B=ex('two-pieces'),fine=(t,m)=>{const d=C.make(t);ok(!d.errors.length,m+': '+d.errors.join(' '));return d};
for(const [name,t] of [['example',A],['two pieces',B]]){const d=fine(t,name),rec=R.write(d);
 d.files.forEach(f=>f.out||ok(sha(Read.block(f))===d.codes[f.id],name+' code '+f.title));d.seals.forEach(s=>ok(sha(s.record)===s.code,name+' version '+s.n));
 // the record opens again, gives the same codes, and a changed word in it is noticed
 const o=R.open(rec),e=C.make(o.text);ok(codes(e)===codes(d)&&!R.check(o,e).length,name+' record opens again');ok(R.write(e)===rec,name+' same record twice');
 const word=d.files[0].p[0].r[0][0].split(' ')[0],o2=R.open(rec.replace('ME: '+word,'ME: x'+word)),b=R.check(o2,C.make(o2.text));ok(b.length===2&&b[0]===d.files[0].title,name+' change noticed '+b);
 // each strand joins the same letter on both sides, and no letter arrives twice
 const L={};d.files.forEach(f=>{L[f.id]=f.out?[]:[...f.p.map(p=>p.r.map(r=>r[0]).join('')).join('\n').toLowerCase()].filter(c=>/[\p{L}\p{N}]/u.test(c));if(!f.out)ok(L[f.id].length===f.n,name+' letters '+f.title)});
 const got={};d.steps.forEach(s=>(s.pairs||[]).forEach(([i,j,g])=>{for(let q=0;q<g;q++){ok(L[s.from][i+q]===L[s.to][j+q],name+' strand');const k=s.to+j+'.'+q;ok(!got[k],name+' twice');got[k]=1}}));
 const c=Cloud.build(d);ok(c.n===d.letters+26*d.files.filter(f=>f.out).length,name+' one dot a letter');}
{const d=fine(A,'example'),K=codes(d);
 ok(codes(C.make(A.replace(/\n/g,'\r\n').replace(/ME: /g,'me:   ').replace(/\n\n/g,'\n\n\n')))===K,'spaces and empty lines don’t count');
 ok(codes(C.make('Sure! Here it is:\n\n```text\n'+A+'\n```\nLet me know if you’d like changes.'))===K,'an AI’s answer around a block');
 ok(codes(C.make(A.replace(/^== /gm,'## ').replace(/^(ME|AI):/gm,'**$1:**')))===K,'an AI that writes Markdown');
 // every single-word change moves its own version and later ones, never earlier ones
 d.files.forEach((f,i)=>{if(f.out)return;const e=C.make(A);e.files[i].p[0].r[0][0]+=' x';C.seal(e);d.seals.forEach((s,k)=>ok((s.code!==e.seals[k].code)===(k+1>=f.v),'edit '+f.title));const g=C.make(A);g.files[i].p[0].by=g.files[i].p[0].by==='h'?'a':'h';g.files[i].p[0].r[0][1]=g.files[i].p[0].by;C.seal(g);ok(g.codes[f.id]!==d.codes[f.id],'who wrote it '+f.title)});
 // a new version leaves the old codes and the old dots where they were
 const e=fine(A+'\n== PIECE: Later\nME: one more thing\n\n== VERSION 3\nFROM: Version 2\nME: So I am leaving it','a third version');d.seals.forEach((s,i)=>ok(s.code===e.seals[i].code,'old version '+(i+1)));const x=Cloud.build(d),y=Cloud.build(e);for(const k of['r','a','lift','size'])for(let i=0;i<x.n;i++)if(x[k][i]!==y[k][i]){ok(false,'dot moved '+k);break}}
// words under a "kept out" line never reach the record, the codes or the description
{const d=fine(B.replace('== VERSION 1','== KEPT OUT: a note\nME: the secret is plums\nmore plums\n\n== VERSION 1'),'kept out');ok(!/plums/.test(R.write(d)+JSON.stringify(d)+R.describe(d)),'kept out stays out');ok(d.notes.some(x=>/kept out/i.test(x)),'and says so')}
{const d=fine('TITLE: T\n== PIECE: Code\nKIND: Code\nAI: BEGIN\nAI: x = {a: 1}\nAI: END\n== VERSION 1: short\nME: It was {AI: rather} good\nWhy: not a label here\nno label either','awkward lines'),o=R.open(R.write(d));ok(codes(C.make(o.text))===codes(d),'awkward lines open again');const v=d.files[1];ok(v.count.a===1&&v.count.h===11,'one AI word in a person’s line '+JSON.stringify(v.count));}
for(const [t,m] of [['','no pieces'],['hello there','no pieces'],['TITLE: x\n== PIECE: a\nME: b','version'],['== VERSION 1\nME: b','title'],['TITLE: x\n== VERSION 1','no words'],['TITLE: x\n== VERSION 1\nME: b\n== PIECE: late\nME: c','after your last version'],['TITLE: x\n== PIECE: a\nME: b\n== PIECE: A\nME: b\n== VERSION 1\nME: b','another name'],['TITLE: x\n== VERSION 1\nFROM: nowhere\nME: b','nothing above'],['TITLE: x\n== VERSION 1\nWHY: just because\nME: b','FROM'],['TITLE: x\n== VERSION 1\nME: '+'a'.repeat(40001),'40,000'],['TITLE: x\n== PIECE:\nME: b\n== VERSION 1\nME: b','no name']]){const d=C.make(t);ok(d.errors.some(e=>e.toLowerCase().includes(m.toLowerCase())),`“${t.slice(0,30)}” should mention ${m}: ${d.errors}`)}
{const d=fine('TITLE: x\n== VERSION 1\njust words','no label');ok(d.files[0].count.o===2&&d.notes.length===1,'no label is gray and says so')}
{const d=fine('TITLE: Één\n== PIECE: 笔记\nME: 我不想要总是准时的公交车\n== VERSION 1\nME: Ça va très bien, 我不想','other alphabets');ok(d.letters>20,'other alphabets count')}
// several FROM lines share the lines under them, and only those
{const d=fine('TITLE: x\n== PIECE: a\nME: b\n== PIECE: c\nME: d\n== PIECE: e\nME: f\n== VERSION 1\nFROM: a\nWHO: AI\nFROM: c\nFROM: e\nWHO: Jo\nDID: wrote it\nME: g','shared'),s=d.steps.map(x=>x.who+'/'+x.did).join();ok(s==='AI/,Jo/wrote it,Jo/wrote it','shared labels '+s);ok(codes(C.make(R.open(R.write(d)).text))===codes(d),'shared labels open again')}
// long pastes stay quick
{const w=i=>'w'+(i*7919%613),long=a=>Array.from({length:6000},(_,i)=>w(i+a)).join(' ').slice(0,20000),t=Date.now(),d=fine(`TITLE: x\n== PIECE: long\nME: ${long(0)}\n== VERSION 1\nME: ${long(5)}`,'long');Cloud.build(d);ok(Date.now()-t<4000,'too slow: '+(Date.now()-t)+' ms')}
console.log(n+' checks,',bad?bad+' wrong':'all good');if(bad)process.exitCode=1;
