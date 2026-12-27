window.pkRekamLangsung=function(ongkir){
ongkir=ongkir||12000;
let d=document.createElement('div');
d.style='position:fixed;inset:0;background:#fff;z-index:999999;padding:16px;overflow:auto;font-family:sans-serif';
d.innerHTML='<h3>🎥 Rekam Video Penjual</h3><p>Penjual sebut: <b>Ayam 40000, Beras 15000</b></p><video id="pkCam" autoplay muted playsinline style="width:100%;background:#000;border-radius:12px"></video><div id="pkHasilVideo" style="font-size:18px;margin:12px 0"></div><button id="pkR" style="width:100%;padding:18px;background:red;color:#fff;border:0;border-radius:10px;font-size:18px">🔴 MULAI REKAM VIDEO</button><button id="pkS" style="width:100%;padding:18px;margin-top:10px;background:#25D366;color:#fff;border:0;border-radius:10px;font-size:18px;display:none">KIRIM VIDEO NOTA KE WHATSAPP</button><button id="pkX" style="width:100%;padding:12px;margin-top:10px">Tutup</button>';
document.body.appendChild(d);
let btnR=d.querySelector('#pkR'),btnS=d.querySelector('#pkS'),vid=d.querySelector('#pkCam'),hasil=d.querySelector('#pkHasilVideo');
let items=[],rec=null,chunks=[],blob=null,stream=null,raf=null,jalan=false,sr=null;
function total(){return ongkir+items.reduce((s,x)=>s+x.harga,0)}
function tampil(){hasil.innerHTML=items.map(i=>'<p>'+i.nama+' : Rp'+i.harga.toLocaleString('id-ID')+'</p>').join('')+'<p>Ongkir : Rp'+ongkir.toLocaleString('id-ID')+'</p><b>TOTAL Rp'+total().toLocaleString('id-ID')+'</b>'}
tampil();
d.querySelector('#pkX').onclick=()=>{jalan=false;if(raf)cancelAnimationFrame(raf);if(sr)try{sr.stop()}catch(e){}if(stream)stream.getTracks().forEach(t=>t.stop());d.remove()};btnR.onclick=async()=>{
if(!rec){
try{
stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:true});
vid.srcObject=stream;
}catch(e){alert('Kamera ditolak: '+e.message);return}
items=[];tampil();
let SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){
sr=new SR();sr.lang='id-ID';sr.continuous=true;sr.interimResults=false;
sr.onresult=e=>{
let t=e.results[e.results.length-1][0].transcript.toLowerCase();
let m=t.match(/(.+?)\s+(\d[\d.\s]*)\s*(ribu|rb)?/);
if(m){let h=parseInt(m[2].replace(/\D/g,''));if(m[3])h*=1000;if(h>0&&h<1000000){items.push({nama:m[1].trim(),harga:h});tampil()}}
};
sr.onend=()=>{if(rec&&rec.state=='recording')try{sr.start()}catch(x){}};
try{sr.start()}catch(x){}
}
chunks=[];rec=new MediaRecorder(stream);
rec.ondataavailable=e=>chunks.push(e.data);
rec.onstop=()=>{blob=new Blob(chunks,{type:rec.mimeType});btnR.style.display='none';btnS.style.display='block';if(sr)try{sr.stop()}catch(x){}};
rec.start();btnR.textContent='⏹ STOP REKAM';
}else if(rec.state=='recording'){rec.stop()}
};btnS.onclick=async()=>{
alert('Video TIDAK diunduh. Setelah ini pilih WhatsApp, lalu pilih nomor pembeli.');
let teks='NOTA PASARIN KOJA\n'+items.map(i=>i.nama+' : Rp'+i.harga.toLocaleString('id-ID')).join('\n')+'\nOngkir : Rp'+ongkir.toLocaleString('id-ID')+'\nTOTAL Rp'+total().toLocaleString('id-ID');
let file=new File([blob],'nota-video.webm',{type:blob.type});
try{
if(navigator.canShare&&navigator.canShare({files:[file]})){
await navigator.share({files:[file],text:teks,title:'Nota Video'});
}else{alert('HP ini tidak bisa kirim video langsung, nota teks dikirim saja');window.open('https://wa.me/?text='+encodeURIComponent(teks))}
}catch(e){}
};
};
