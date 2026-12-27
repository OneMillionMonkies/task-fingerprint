// The drawing, from the clouds on onemillionmonkies.com. It takes what chain.js worked out and gives back dots.
// A piece is a stream of dots, one for each letter, in the order it was written. Its code and the version before it set the path.
// Where words carried over, each of their letters has one more dot on its way across. Where someone only said that one thing led to another, a few faint dots mark the way.
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make(require('./chain.js'));else root.Cloud=make(root.Chain)})(typeof self==='object'?self:this,function(Chain){
const INK=['#f5f1e8','#86b2d6','#d8d2c6','#a59f94'],TAU=Math.PI*2,LAYER=[[.2,.6],[.67,.72],[.79,.87],[.94,1]],POSE=[.5,-.3,0];
const num=(h,i)=>parseInt(h.substr(i*6%58,6),16)/16777215,rng=h=>{let s=parseInt(h.slice(0,8),16)|1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}};
const build=d=>{
 const files=d.files,n=files.reduce((a,f)=>a+(f.out?26:f.n),0),A=()=>new Float32Array(n);
 const c={d,n,file:new Uint16Array(n),who:new Uint8Array(n),shut:new Uint8Array(n),drop:A(),ux:A(),uy:A(),uz:A(),r:A(),a:A(),lift:A(),sp:A(),ph:A(),w:A(),size:A(),tilt:A(),turn:[],plane:[],start:{},x:A(),y:A(),z:A(),links:[]};
 const per={};files.forEach(f=>{(per[f.v]=per[f.v]||[]).push(f)});let k=0;
 files.forEach((f,fi)=>{const same=per[f.v],pi=same.indexOf(f),m=same.length,before=f.v>1?d.seals[f.v-2].code:'',code=Chain.sha((f.out?'kept out '+pi:d.codes[f.id])+before),q=rng(code),N=f.out?26:f.n,[r0,r1]=LAYER[f.v-1]||[1+.08*(f.v-4),1.05+.08*(f.v-4)];
  const z=2*num(code,1)-1,a=TAU*num(code,2),s=Math.sqrt(1-z*z),X=[s*Math.cos(a),s*Math.sin(a),z],ref=Math.abs(z)<.9?[0,0,1]:[1,0,0];let U=[X[1]*ref[2]-X[2]*ref[1],X[2]*ref[0]-X[0]*ref[2],X[0]*ref[1]-X[1]*ref[0]];const l=Math.hypot(...U);U=U.map(o=>o/l);const V=[X[1]*U[2]-X[2]*U[1],X[2]*U[0]-X[0]*U[2],X[0]*U[1]-X[1]*U[0]];c.plane.push([...U,...V,...X]);
  const base=r0+(r1-r0)*(m>1?((pi*7)%m)/(m-1):.6),arc=Math.min(TAU*3,4.4+N/160),speed=(.035+.05*num(code,4))*(num(code,5)<.5?-1:1),start=TAU*num(code,6);c.turn[fi]=[start,speed];c.start[f.id]=k;
  const who=[];if(!f.out)f.p.forEach(p=>p.r.forEach(([t,w])=>{const g=(t.match(/[\p{L}\p{N}]/gu)||[]).length;for(let i=0;i<g;i++)who.push(w==='a'?1:w==='o'?3:0)}));const gone=new Uint8Array(N);(f.drop||[]).forEach(([s0,g])=>gone.fill(1,s0,s0+g));
  for(let i=0;i<N;i++,k++){const u=(i+q()*.8)/N,tail=Math.sin(Math.PI*Math.min(1,u*1.02));c.file[k]=fi;c.who[k]=f.out?3:who[i];c.shut[k]=f.out?1:0;c.drop[k]=gone[i]?.35+q()*.65:0;c.r[k]=base+(q()+q()-1)*.05;c.a[k]=start+arc*u;c.tilt[k]=Math.max(0,arc*u-TAU)*(num(code,3)<.5?-.55:.55);c.lift[k]=(q()+q()+q()-1.5)*(.09+.36*tail*tail*q());c.sp[k]=speed;c.ph[k]=q()*TAU;c.w[k]=.4+q()*.9;c.size[k]=.55+q()*q()*1.1}});
 d.steps.forEach((s,si)=>{const q=rng(Chain.sha(d.codes[s.from]+d.codes[s.to]+si)),a0=c.start[s.from],b0=c.start[s.to],L={s,si,v:s.v,a:[],b:[],o:[],who:[],j:[],turn:q()*2-1,rise:.16+q()*.16};
  if(s.pairs)s.pairs.forEach(([i,j,g])=>{for(let e=0;e<g;e++){L.a.push(a0+i+e);L.b.push(b0+j+e);L.o.push(q());L.who.push(c.who[a0+i+e]);L.j.push((q()+q()+q()-1.5)*.034,(q()+q()+q()-1.5)*.034,(q()+q()+q()-1.5)*.034)}});
  else{const F=files.find(f=>f.id===s.from),G=files.find(f=>f.id===s.to),i=a0+Math.floor(q()*F.n),j=b0+Math.floor(q()*G.n),m=s.how==='recorded'?34:16;for(let e=0;e<m;e++){L.a.push(i);L.b.push(j);L.o.push((e+.5)/m);L.who.push(0);L.j.push(0,0,0)}}
  c.links.push(L)});
 // how far out it reaches, so a small cloud fills the same picture, and how big a dot is when there are few of them
 c.far=c.r.reduce((a,x)=>Math.max(a,x),0)+.04;c.dot=Math.max(1,Math.min(3,Math.sqrt(3600/n)));c.lit=1+(c.dot-1)*.45;return c};
// where every letter is, in the cloud's own space
const place=(c,t)=>{for(let i=0;i<c.n;i++){const d=c.drop[i],a=c.a[i]+c.sp[i]*t,s=Math.sin(t*c.w[i]+c.ph[i]),far=d*d*.2*(1.2+.3*s),h0=c.lift[i]*(1+d*1.5)+.025*s,r=c.r[i]+.01*Math.sin(t*c.w[i]*.7+c.ph[i]*2)+far,p=c.plane[c.file[i]];let e=Math.cos(a)*r,f=Math.sin(a)*r,h=h0*(.45+r*.5);if(c.tilt[i]){const q=c.turn[c.file[i]],A=q[0]+q[1]*t,x=Math.cos(A),y=Math.sin(A),C=Math.cos(c.tilt[i]),S=Math.sin(c.tilt[i]),d0=(x*e+y*f)*(1-C),e1=e*C+y*h*S+x*d0,f1=f*C-x*h*S+y*d0;h=h*C+(x*f-y*e)*S;e=e1;f=f1} // a long stream winds past its first turn, and each turn leans further
 c.ux[i]=p[0]*e+p[3]*f+p[6]*h;c.uy[i]=p[1]*e+p[4]*f+p[7]*h;c.uz[i]=p[2]*e+p[5]*f+p[8]*h}};
// o: t (seconds), yaw, pitch, R (radius on the page), cx, cy, size, pick (the number of a piece to light up)
const draw=(g,c,o)=>{
 place(c,o.t);const Cy=Math.cos(o.yaw),Sy=Math.sin(o.yaw),Cp=Math.cos(o.pitch),Sp=Math.sin(o.pitch),R=o.R/c.far,size=o.size*c.dot,T=[0,0,0],P=o.pick,some=P!==undefined&&P>=0;
 const view=(x,y,z)=>{const X=x*Cy+z*Sy,Z0=-x*Sy+z*Cy,Y=y*Cp-Z0*Sp,Z=y*Sp+Z0*Cp,k=1/(1-Z*.28);T[0]=o.cx+X*k*R;T[1]=o.cy+Y*k*R;T[2]=Z};
 let was=-1;const ink=i=>{if(i!==was){g.fillStyle=g.strokeStyle=INK[i];was=i}},dot=(x,y,s)=>{if(s>1.5){g.beginPath();g.arc(x,y,s,0,TAU);g.fill()}else g.fillRect(x-s*.88,y-s*.88,s*1.76,s*1.76)};
 for(let pass=0;pass<4;pass++)for(let i=0;i<c.n;i++){if(c.who[i]!==pass)continue;view(c.ux[i],c.uy[i],c.uz[i]);const X=T[0],Y=T[1],Z=T[2],deep=(Z+1.15)/2.3;c.x[i]=X;c.y[i]=Y;c.z[i]=Z;
  let al=(.2+.85*Math.pow(Math.max(0,deep),1.5))*(c.drop[i]?.62-.3*c.drop[i]:1)*(c.shut[i]?.6:1)*c.lit,s=size*c.size[i]*(1/(1-Z*.28))*(c.who[i]===1?.9:1.06)*(.62+.6*deep);
  if(some)al=c.file[i]===P?Math.max(al*1.5,.5):al*.16;
  g.globalAlpha=Math.min(1,al);ink(pass);if(c.shut[i]){g.beginPath();g.arc(X,Y,s*1.8,0,TAU);g.lineWidth=.7*Math.max(1,o.R/390);g.stroke()}else dot(X,Y,s)}
 for(const L of c.links){const m=L.a.length,words=!!L.s.pairs,ia=L.a[m>>1],ib=L.b[m>>1],A=[c.ux[ia],c.uy[ia],c.uz[ia]],B=[c.ux[ib],c.uy[ib],c.uz[ib]],out=w=>{const M=[A[0]*(1-w)+B[0]*w,A[1]*(1-w)+B[1]*w,A[2]*(1-w)+B[2]*w],l=Math.hypot(...M)||1,r=Math.max(l,.6*Math.min(1,c.far))+L.rise*Math.min(1,c.far),s=L.turn*.3;return[M[0]/l*r-M[1]/l*s,M[1]/l*r+M[0]/l*s,M[2]/l*r+s*.5]},c1=out(.3),c2=out(.7);
  const near=some?(c.file[ia]===P||c.file[ib]===P?1:.12):1;
  for(let i=0;i<m;i++){const a=L.a[i],b=L.b[i],u=(L.o[i]+o.t*(words?.045:.018))%1,v=1-u,k0=v*v*v,k1=3*v*v*u,k2=3*v*u*u,k3=u*u*u,wob=Math.sin(Math.PI*u),fa=k0*v*v,fb=k3*u*u,w=wob*(.7+.5*Math.sin(u*19+L.si)),jx=L.j[i*3]*w,jy=L.j[i*3+1]*w,jz=L.j[i*3+2]*w; // the letters leave their stream, draw together into one strand, and spread out again where they land
   view(k0*A[0]+k1*c1[0]+k2*c2[0]+k3*B[0]+(c.ux[a]-A[0])*fa+(c.ux[b]-B[0])*fb+jx,k0*A[1]+k1*c1[1]+k2*c2[1]+k3*B[1]+(c.uy[a]-A[1])*fa+(c.uy[b]-B[1])*fb+jy,k0*A[2]+k1*c1[2]+k2*c2[2]+k3*B[2]+(c.uz[a]-A[2])*fa+(c.uz[b]-B[2])*fb+jz);const Z=T[2],deep=Math.max(0,(Z+1.25)/2.5);
   const al=(words?.55+.6*deep:L.s.how==='recorded'?.2+.22*deep:.11+.12*deep)*Math.min(1,wob*3+.15)*near,s=size*(words?.95:.8)*(.7+.5*deep);
   g.globalAlpha=Math.min(1,al);ink(words?L.who[i]:0);dot(T[0],T[1],s)}}
 g.globalAlpha=1};
// which piece is under a finger, or -1
const at=(c,x,y,near)=>{let best=near*near,hit=-1;for(let i=0;i<c.n;i++){const d=(c.x[i]-x)**2+(c.y[i]-y)**2-c.z[i]*18;if(d<best){best=d;hit=c.file[i]}}return hit};
return{build,draw,at,POSE,INK}});
