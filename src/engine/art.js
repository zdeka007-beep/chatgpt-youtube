// Аватар и шапка канала: node art.js (сначала нужен build.sh для ролика 01)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http');(async()=>{const s=http.createServer((q,r)=>{try{r.end(fs.readFileSync(__dirname+'/'+(q.url=='/t.json'?'build/01-zemlya-ostanovilas/t.json':q.url.slice(1).replace(/[^\w.-]/g,''))))}catch{r.statusCode=404;r.end()}}).listen(0,'127.0.0.1');await new Promise(r=>s.on('listening',r));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']});const p=await b.newPage();p.on('pageerror',e=>{console.log('ERR',e);process.exit(1)});await p.goto(`http://127.0.0.1:${s.address().port}/v.html`);await p.evaluate(()=>init());
const o=await p.evaluate(()=>{const k=document.createElement('canvas'),z=k.getContext('2d');
// аватар: чёрная дыра, в которую падает космонавт
x.setTransform(1,0,0,1,0,0);k.width=k.height=1080;stars();body('bh',{cy:960,R:250,tm:3});astro(545,925,.35,1.15,{t:.4});z.drawImage(c,0,-420);const A=k.toDataURL('image/png');
// шапка
k.width=2560;k.height=1440;z.fillStyle='#02030a';z.fillRect(0,0,2560,1440);for(let i=0;i<900;i++){z.fillStyle=`rgba(255,255,255,${.15+.7*rnd(i)})`;z.beginPath();z.arc(rnd(i+1000)*2560,rnd(i+2000)*1440,.7+2.2*rnd(i+500)**4,0,7);z.fill()}
x.clearRect(0,0,W,H);body('bh',{cy:960,R:135,tm:3});const h=document.createElement('canvas');h.width=W;h.height=H;h.getContext('2d').drawImage(c,0,0);
z.font='900 176px Inter';z.textBaseline='middle';z.textAlign='left';const gap=172,w1=z.measureText('К').width,w2=z.measureText('СМОЖУТЬ').width,X=1280-(w1+gap+w2)/2,Y=680;const q=62/135;z.drawImage(h,X+w1+gap/2-540*q,Y-960*q-4,W*q,H*q);z.fillStyle='#fff';z.fillText('К',X,Y);z.fillText('СМ',X+w1+gap,Y);
const w3=z.measureText('СМ').width;z.fillText('О',X+w1+gap+w3,Y);const w4=z.measureText('СМО').width;z.fillStyle='#ffd60a';z.fillText('ЖУТЬ',X+w1+gap+w4,Y);
z.textAlign='center';z.font='700 50px Inter';z.fillStyle='#c9d3e6';z.fillText('Жутко интересный космос',1280,828);return[A,k.toDataURL('image/png')]});
['avatar.png','shapka.png'].forEach((n,i)=>fs.writeFileSync(__dirname+'/../../'+n,Buffer.from(o[i].split(',')[1],'base64')));await b.close();s.close()})()
