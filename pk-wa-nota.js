window.pkKirimNotaWA=async function(o){
let d=document.createElement('div');
d.style='position:fixed;inset:0;background:#fff;z-index:999999;padding:16px;overflow:auto;font-family:sans-serif';
let items=o.items||[],total=o.total||0;
d.innerHTML='<h3>Rekam Nota Video</h3><video id="pkCam" autoplay muted playsinline style="width:100%;background:#000;border-radius:12px"></video><div>'+items.map(i=>'<p>'+i.nama+' : Rp'+Number(i.harga).toLocaleString('id-ID')+'</p>').join('')+'<b>Total Rp'+Number(total).toLocaleString('id-ID')+'</b></div><button id="pkR" style="width:100%;padding:18px;background:red;color:#fff;border:0;border-radius:10px;font-size:18px;margin-top:12px">MULAI REKAM</button><button id="pkS" style="width:100%;padding:18px;margin-top:10px;background:#25D366;color:#fff;border:0;border-radius:10px;font-size:18px;display:none">KIRIM VIDEO NOTA</button><button id="pkX" style="width:100%;padding:12px;margin-top:10px">Tutup</button>';
document.body.appendChild(d);
let btnR=d.querySelector('#pkR'),btnS=d.querySelector('#pkS'),vid=d.querySelector('#pkCam');
let rec=null,chunks=[],blob=null,stream=null,raf=null,jalan=false;
d.querySelector('#pkX').onclick=()=>{jalan=false;if(raf)cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());d.remove()};
btnR.onclick=async()=>{
try{
if(!rec){
btnR.textContent='MEMBUKA KAMERA...';
stream=await navigator.mediaDevices.getUserMedia({audio:true,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}});
vid.srcObject=stream;await vid.play();
let c=document.createElement('canvas');c.width=540;c.height=720;let x=c.getContext('2d');
jalan=true;
(function gambar(){
if(!jalan)return;
x.fillStyle='#fff';x.fillRect(0,0,540,720);
if(vid.videoWidth)x.drawImage(vid,0,0,540,360);
x.fillStyle='#000';x.font='bold 28px sans-serif';x.fillText('Nota PasarIn Koja',24,410);
x.font='24px sans-serif';let y=460;
items.forEach(i=>{x.fillText(i.nama,24,y);x.fillText('Rp'+Number(i.harga).toLocaleString('id-ID'),360,y);y+=40});
x.font='bold 27px sans-serif';x.fillText('TOTAL Rp'+Number(total).toLocaleString('id-ID'),24,y+24);
raf=requestAnimationFrame(gambar);
})();
let gabung=new MediaStream([...c.captureStream(20).getVideoTracks(),...stream.getAudioTracks()]);
let tipe=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';
rec=new MediaRecorder(gabung,tipe?{mime
