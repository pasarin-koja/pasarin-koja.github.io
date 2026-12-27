window.pkRekamLangsung=function(ongkir){
ongkir=ongkir||12000;
let d=document.createElement('div');
d.style='position:fixed;inset:0;background:#fff;z-index:999999;padding:16px;overflow:auto;font-family:sans-serif';
d.innerHTML='<h3>🎥 Rekam Video Penjual</h3><p>Penjual sebut: <b>Ayam 40000, Beras 15000</b></p><video id="pkCam" autoplay muted playsinline style="width:100%;background:#000;border-radius:12px"></video><div id="pkHasilVideo" style="font-size:18px;margin:12px 0"></div><button id="pkR" style="width:100%;padding:18px;background:red;color:#fff;border:0;border-radius:10px;font-size:18px">🔴 MULAI REKAM VIDEO</button><button id="pkS" style="width:100%;padding:18px;margin-top:10px;background:#25D366;color:#fff;border:0;border-radius:10px;font-size:18px;display:none">KIRIM VIDEO NOTA KE WHATSAPP</button><button id="pkX" style="width:100%;padding:12px;margin-top:10px">Tutup</button>';
document.body.appendChild(d);
let btnR=d.querySelector('#pkR'),btnS=d.querySelector('#pkS'),vid=d.querySelector('#pkCam'),hasil=d.querySelector('#pkHasilVideo');
let items=[],rec=null,chunks=[],blob=null,stream=null,raf=null,jalan=false,sr=null;
function total(){return ongkir+items.reduce((s,x)=>s+x.harga,0)}
function tampil(){
hasil.innerHTML=items.map(i=>'<p>'+i.nama+' : Rp'+i.harga.toLocaleString('id-ID')+'</p>').join('')+'<p>Ongkir : Rp'+ongkir.toLocaleString('id-ID')+'</p><b>TOTAL Rp'+total().toLocaleString('id-ID')+'</b>';
}
tampil();
d.querySelector('#pkX').onclick=()=>{jalan=false;if(raf)cancelAnimationFrame(raf);if(sr)try{sr.stop()}catch(e){}if(stream)stream.getTracks().forEach(t=>t.stop());d.remove()};
btnR.onclick=async()=>{
try{
if(!rec){
btnR.textContent='MEMBUKA KAMERA...';
stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}});
vid.srcObject=stream;await vid.play();
let SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){
sr=new SR();sr.lang='id-ID';sr.interimResults=true;sr.continuous=true;
sr.onresult=ev=>{
let teks='';for(let x of ev.results)teks+=x[0].transcript+' ';
items=[];let re=/([a-zA-Z ]+?)\s*(\d[\d.]*)/g,g;
while(g=re.exec(teks)){let h=+g[2].replace(/\./g,'');let n=g[1].trim().replace(/^(dan|terus|sama)\s+/i,'');if(h>=500&&n)items.push({nama:n,harga:h});}
tampil();
};
sr.onerror=()=>{};
sr.onend=()=>{if(jalan)try{sr.start()}catch(e){}};
try{sr.start()}catch(e){}
}
let c=document.createElement('canvas');c.width=540;c.height=720;let x=c.getContext('2d');
jalan=true;
(function gambar(){
if(!jalan)return;
x.fillStyle='#fff';x.fillRect(0,0,540,720);
if(vid.videoWidth)x.drawImage(vid,0,0,540,340);
x.fillStyle='#000';x.font='bold 28px sans-serif';x.fillText('Nota PasarIn Koja',24,390);
x.font='24px sans-serif';let y=440;
items.forEach(i=>{x.fillText(i.nama,24,y);x.fillText('Rp'+i.harga.toLocaleString('id-ID'),360,y);y+=40});
x.fillText('Ongkir',24,y);x.fillText('Rp'+ongkir.toLocaleString('id-ID'),360,y);y+=44;
x.font='bold 27px sans-serif';x.fillText('TOTAL Rp'+total().toLocaleString('id-ID'),24,y+10);
raf=requestAnimationFrame(gambar);
})();
let gabung=new MediaStream(c.captureStream(20).getVideoTracks());
let tipe=['video/mp4','video/webm;codecs=vp8','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';
rec=new MediaRecorder(gabung,tipe?{mimeType:tipe}:undefined);chunks=[];
rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
rec.onstop=()=>{jalan=false;if(raf)cancelAnimationFrame(raf);if(sr)try{sr.stop()}catch(e){}blob=new Blob(chunks,{type:rec.mimeType||'video/webm'});btnR.textContent='SELESAI, VIDEO SIAP';btnR.disabled=true;btnS.style.display='block';tampil();if(stream)stream.getTracks().forEach(t=>t.stop())};
rec.start(500);btnR.textContent='⏹ BERHENTI REKAM';
}else if(rec.state=='recording'){rec.stop()}
}catch(e){alert('Kamera gagal: '+e.message);btnR.textContent='🔴 MULAI REKAM VIDEO';rec=null}
};
btnS.onclick=async()=>{
if(!blob)return alert('Videonya belum jadi om');
if(!items.length){
let isi=prompt('Suara belum kedengaran om, tulis begini:\nAyam=40000, Beras=15000');
if(!isi)return;
isi.split(',').forEach(x=>{let p=x.split('=');if(p.length>1)items.push({nama:p[0].trim(),harga:parseInt(p[1].replace(/\D/g,''))||0})});
tampil();
}
let ext=blob.type.includes('mp4')?'mp4':'webm';
let f=new File([blob],'nota-pasarin.'+ext,{type:blob.type});
let teks='*NOTA PASARIN KOJA*\n'+items.map(i=>i.nama+' : Rp'+i.harga.toLocaleString('id-ID')).join('\n')+'\nOngkir : Rp'+ongkir.toLocaleString('id-ID')+'\n*TOTAL : Rp'+total().toLocaleString('id-ID')+'*\n\nBayar QRIS di sini:\nhttps://pasarin-koja.github.io/qris.html';
try{
if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:teks,title:'Nota PasarIn Koja'})}
else throw new Error('tidak bisa share');
}catch(e){
if(e.name=='AbortError')return;
let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;a.click();
alert('Video sudah diunduh om, kirim manual ke WhatsApp pembeli ya\n\n'+teks);
}
};
};
