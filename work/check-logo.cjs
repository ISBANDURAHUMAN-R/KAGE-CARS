const {createCanvas,Path2D,loadImage}=require('C:/Users/dell/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas'),fs=require('fs');
const dir=__dirname+'/coast-rush/dist/';
const logo=fs.readFileSync(dir+'index.html','utf8').match(/<svg class="logo"[\s\S]*?<\/svg>/)[0].replace('<svg class="logo"','<svg width="526" height="234" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"').replace('<use href=', '<use xlink:href=');
const board=createCanvas(560,480),cc=board.getContext('2d');cc.fillStyle='#120f28';cc.fillRect(0,0,560,480);
loadImage(Buffer.from(logo)).then(img=>{cc.drawImage(img,16,10);const obj={};new Function('window','Path2D',fs.readFileSync(dir+'car.js','utf8'))(obj,Path2D);obj.drawCar(cc,280,457,350,'#f03229');fs.writeFileSync(__dirname+'/proof.png',board.toBuffer('image/png'))})
