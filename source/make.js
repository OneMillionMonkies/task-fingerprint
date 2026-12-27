// For people and AIs who'd rather run it: node source/make.js my-fingerprint.txt
// Writes my-fingerprint.record.txt beside it, and my-fingerprint.png too if the package @napi-rs/canvas is installed. Nothing is sent anywhere.
const fs=require('fs'),path=require('path'),Chain=require('./chain.js'),Record=require('./record.js');
const make=(file,out)=>{const d=Chain.make(fs.readFileSync(file,'utf8'));d.notes.forEach(x=>console.log('Note: '+x));if(d.errors.length){d.errors.forEach(x=>console.log('Fix: '+x));return null}
 out=out||file.replace(/\.txt$/i,'');fs.writeFileSync(out+'.record.txt',Record.write(d));console.log('Wrote '+out+'.record.txt, code '+Chain.short(d.code));
 let K;try{K=require(process.env.CANVAS||'@napi-rs/canvas')}catch{console.log('No picture: open the text in task-fingerprint.html to get it.');return d}
 for(const [n,f] of [['Plex400','plex-mono-400.woff2'],['Robo400','roboto-mono-400.woff2']])K.GlobalFonts.registerFromPath(path.join(__dirname,'type',f),n);
 const c=K.createCanvas(1080,1080);require('./picture.js').draw(c.getContext('2d'),require('./cloud.js').build(d));fs.writeFileSync(out+'.png',c.toBuffer('image/png'));console.log('Wrote '+out+'.png');return d};
module.exports=make;
if(require.main===module){if(!process.argv[2]){console.log('node source/make.js my-fingerprint.txt');process.exitCode=1}else if(!make(process.argv[2]))process.exitCode=1}
