// The codes. A piece's code is the SHA-256 of the piece in its fixed form: its name, its labels, what you said it came from, and every word.
// A version's code covers everything that came in with it and the code of the version before. So a change shows, and a new version leaves the old codes alone.
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make(require('./sha.js'),require('./read.js'),require('./carry.js'));else root.Chain=make(root.SHA,root.Read,root.Carry)})(typeof self==='object'?self:this,function(S,R,Y){
const seal=d=>{d.codes={};d.files.forEach(f=>{d.codes[f.id]=f.out?'':S.sha(R.block(f))});d.seals=[];let before='';const last=d.files.length?d.files[d.files.length-1].v:0;
 for(let v=1;v<=last;v++){const record=['Version '+v,'Version before: '+(before||'none'),...d.files.filter(f=>f.v===v).map((f,i)=>f.out?`${i+1}. Kept out${f.title?': '+f.title:''}`:`${i+1}. ${d.codes[f.id]}`)].join('\n');before=S.sha(record);d.seals.push({n:v,record,code:before})}
 d.code=before;return d};
const short=c=>c.slice(0,4)+' '+c.slice(4,8);
// text in, everything worked out
const make=raw=>{const d=R.read(raw);if(d.errors.length)return d;return seal(Y.carry(d))};
return{make,seal,short,sha:S.sha}});
