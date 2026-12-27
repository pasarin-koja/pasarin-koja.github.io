window.pkKirimNotaWA=async function(o){
let d=document.createElement('div');
d.style='position:fixed;inset:0;background:#fff;z-index:99999;padding:16px;overflow:auto;font-family:sans-serif';
d.innerHTML='<h3>Rekam Nota Video</h3><div id=pkT></div><button id=pkR style="width:100%;padding:16px;background:red;color:#fff;border:0;border-radius:10px;font-size:18px">MULAI REKAM</button><button id=pkS style="width:100%;padding:16px;margin-top:10px;background:#25D366;color:#fff;border:0;border-radius:10px;font-size:18px;display:none">KIRIM VIDEO NOTA</button><button onclick="this.parentNode.remove()" style="width:100%;padding:12px;margin-top:10px">Tutup</button>';
document.body.appendChild(d);
let items=o.items||[],total=o.total||0;
pkT.innerHTML=items.map(i=>'<p>'+i.nama+' : Rp'+Number(i.harga).toLocaleString('id-ID')+'</p>').join('')+'<b>Total Rp'+Number(total).toLocaleString('id-ID')+'</b>';
let rec,chunks=[],blob,stream;
pkR.onclick=async()=>{
if(!rec){
stream=await navigator.mediaDevices.getUserMedia({audio:true,video:{facingMode:'environment'}});
let v=document.createElement('video');v.id='pkCam';v.srcObject=stream;v.muted=true;v.playsInline=true;v.play();v.style='width:100%';d.prepend(v);
let c=document.createElement('canvas');c.width=720;c.height=900;let x=c.getContext('2d');
function gambar(){
let vv=document.getElementById('pkCam');
x.fillStyle='#fff';x.fillRect(0,0,720,900);
if(vv&&vv.videoWidth)x.drawImage(vv,0,0,720,420);
x.fillStyle='#000';x.font='bold 36px sans-serif';x.fillText('Nota PasarIn Koja',30,480);
x.font='30px sans-serif';let y=540;
items.forEach(i=>{x.fillText(i.nama,30,y);x.fillText('Rp'+Number(i.harga).toLocaleString('id-ID'),480,y);y+=50});
x.font='bold 34px sans-serif';x.fillText('TOTAL Rp'+Number(total).toLocaleString('id-ID'),30,y+30);
requestAnimationFrame(gambar);
}
gambar();
let gabung=new MediaStream([...c.captureStream(25).getVideoTracks(),...stream.getAudioTracks()]);
rec=new MediaRecorder(gabung);chunks=[];
rec.ondataavailable=e=>chunks.push(e.data);
rec.onstop=()=>{blob=new Blob(chunks,{type:rec.mimeType});pkS.style.display='block';stream.getTracks().forEach(t=>t.stop())};
rec.start();pkR.textContent='BERHENTI REKAM';
}else{rec.stop();pkR.textContent='SELESAI'}
};
pkS.onclick=async()=>{
let f=new File([blob],'nota-pasarin.webm',{type:blob.type});
let teks='Nota PasarIn Koja\nTotal Rp'+Number(total).toLocaleString('id-ID')+'\nBAYAR QRIS DI SINI:\nhttps://pasarin-koja.github.io/qris.html';
if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],text:teks});
else alert('HP ini tidak bisa kirim file langsung');
};
};
