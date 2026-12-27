// Puts everything into the one file people open: node source/build.js
const fs=require('fs'),path=require('path'),H=__dirname,r=f=>fs.readFileSync(path.join(H,f),'utf8'),font=f=>'data:font/woff2;base64,'+fs.readFileSync(path.join(H,'type',f)).toString('base64');
const BLANK=`TITLE: \nBY: \nANSWERS: \nIN SHORT: \n\n== PIECE: \nWHEN: \nKIND: \nME: \n\n== VERSION 1\nME: \n`;
const js=o=>JSON.stringify(o).replace(/</g,'\\u003c').replace(/\u2028|\u2029/g,' ');
const parts={'/*STYLE*/':r('style.css').replace('PLEX',()=>font('plex-mono-400.woff2')).replace('ROBO',()=>font('roboto-mono-400.woff2')),
'/*DATA*/':`const ASK=${js(r('../ask-your-ai.txt'))},BLANK=${js(BLANK)},EXAMPLE=${js(r('../examples/wrong-on-purpose.txt'))};`,
'/*CODE*/':['sha','read','carry','chain','record','cloud','picture','page'].map(f=>r(f+'.js')).join('\n')};
if(/<\/script/i.test(parts['/*CODE*/']))throw Error('a script would end early');
let out=r('page.html');for(const k in parts)out=out.replace(k,()=>parts[k]);
fs.writeFileSync(path.join(H,'../task-fingerprint.html'),out);console.log('task-fingerprint.html',Math.round(out.length/1024)+' KB');
