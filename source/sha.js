// SHA-256 worked out here, so the page needs nothing from outside. tidy() makes extra spaces and empty lines not count as a change.
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.SHA=make()})(typeof self==='object'?self:this,function(){
const K=[],H0=[];{const pr=n=>{for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true},fr=x=>((x-Math.floor(x))*4294967296)|0;for(let n=2;K.length<64;n++)if(pr(n)){if(H0.length<8)H0.push(fr(Math.sqrt(n)));K.push(fr(Math.cbrt(n)))}}
const sha=str=>{const m=[...new TextEncoder().encode(str)],l=m.length*8;m.push(128);while(m.length%64!==56)m.push(0);
 for(let i=7;i>=0;i--)m.push(Math.floor(l/2**(8*i))&255);
 const h=[...H0],w=[],r=(x,n)=>x>>>n|x<<32-n;
 for(let o=0;o<m.length;o+=64){for(let i=0;i<64;i++)w[i]=i<16?m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3]:(r(w[i-2],17)^r(w[i-2],19)^w[i-2]>>>10)+w[i-7]+(r(w[i-15],7)^r(w[i-15],18)^w[i-15]>>>3)+w[i-16]|0;
  let [a,b,c,d,e,f,g,z]=h;
  for(let i=0;i<64;i++){const t=z+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+K[i]+w[i]|0,u=(r(a,2)^r(a,13)^r(a,22))+(a&b^a&c^b&c)|0;z=g;g=f;f=e;e=d+t|0;d=c;c=b;b=a;a=t+u|0}
  [a,b,c,d,e,f,g,z].forEach((x,i)=>h[i]=h[i]+x|0)}
 return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')};
// tidy the text first, so that extra spaces and empty lines never count as a change
const tidy=s=>s.normalize('NFC').replace(/\r\n?/g,'\n').split('\n').map(x=>x.replace(/[ \t\u00a0]+/g,' ').replace(/^ | $/g,'')).filter(Boolean).join('\n');
return {sha,tidy}});
