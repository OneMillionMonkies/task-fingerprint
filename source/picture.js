// The square picture to post, 1080 by 1080. The page draws it to save it, and make.js draws it without a browser.
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make(require('./cloud.js'),require('./record.js'),require('./chain.js'));else root.Picture=make(root.Cloud,root.Record,root.Chain)})(typeof self==='object'?self:this,function(Cloud,Record,Chain){
const W=1080,INK='#f5f1e8',SOFT='#d8d2c6';
const wrap=(g,t,w)=>{const out=[];let l='';for(const x of t.split(' ')){const n=l?l+' '+x:x;if(l&&g.measureText(n).width>w){out.push(l);l=x}else l=n}if(l)out.push(l);return out};
const cut=(g,t,w)=>{if(g.measureText(t).width<=w)return t;while(t&&g.measureText(t+'…').width>w)t=t.slice(0,-1);return t.trimEnd()+'…'};
// the largest size at which it fits in so many lines. If nothing fits, the last line is cut and ends in three dots
const fit=(g,t,w,lines,big,small,font)=>{let z=big,l;for(;;z--){g.font=z+'px '+font;l=wrap(g,t,w);if((l.length<=lines&&l.every(x=>g.measureText(x).width<=w))||z<=small)break}if(l.length>lines)l=[...l.slice(0,lines-1),l.slice(lines-1).join(' ')];return{z,l:l.map(x=>cut(g,x,w))}};
const draw=(g,c,o={})=>{const d=c.d;g.globalAlpha=1;g.fillStyle='#181817';g.fillRect(0,0,W,W);g.textBaseline='alphabetic';
 let T=fit(g,d.title,980,1,49,38,'Plex400');if(T.l[0]!==d.title)T=fit(g,d.title,980,2,42,30,'Plex400');const S=fit(g,Record.line(d),980,2,27,21,'Robo400');
 const low=970,sy=low-(S.l.length-1)*S.z*1.35,ty=sy-50-(T.l.length-1)*T.z*1.2,R=Math.min(385,(ty-90)/2),cy=ty-95-R+(385-R)*.1;
 const q=g.createRadialGradient(540,cy,0,540,cy,R*1.25);q.addColorStop(0,'rgba(134,169,200,.11)');q.addColorStop(1,'rgba(134,169,200,0)');g.fillStyle=q;g.fillRect(0,0,W,W);
 Cloud.draw(g,c,{t:o.t===undefined?3:o.t,yaw:o.yaw===undefined?Cloud.POSE[0]:o.yaw,pitch:o.pitch===undefined?Cloud.POSE[1]:o.pitch,R,cx:540,cy,size:1.65});
 g.globalAlpha=1;g.textAlign='left';g.fillStyle=INK;g.font=T.z+'px Plex400';T.l.forEach((x,i)=>g.fillText(x,50,ty+i*T.z*1.2));g.fillStyle=SOFT;g.font=S.z+'px Robo400';S.l.forEach((x,i)=>g.fillText(x,50,sy+i*S.z*1.35));
 g.fillStyle=INK;g.font='30px Plex400';const code=`Version ${d.seals.length}  ${Chain.short(d.code)}`,cw=g.measureText(code).width;g.textAlign='right';g.fillText(code,1030,1035);g.textAlign='left';if(d.answers){const t='Answers '+d.answers.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''),w=980-cw-40;let z=30;while(z>18&&g.measureText(t).width>w)g.font=--z+'px Plex400';g.fillText(cut(g,t,w),50,1035)}};
return{draw,W}});
