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
d.querySelector('#pkX').onclick=()=>{jalan=false;if(raf)cancelAnimationFrame(raf);if(sr)try{
