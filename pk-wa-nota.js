window.pkParseNota=function(txt){
txt=(''+txt).toLowerCase().replace(/rp\.?/g,' ').replace(/,/g,' ');
const W={'nol':0,'satu':1,'dua':2,'tiga':3,'empat':4,'lima':5,'enam':6,'tujuh':7,'delapan':8,'sembilan':9,'sepuluh':10,'sebelas':11,'dua belas':12,'tiga belas':13,'empat belas':14,'lima belas':15,'enam belas':16,'tujuh belas':17,'delapan belas':18,'sembilan belas':19,'dua puluh':20,'tiga puluh':30,'empat puluh':40,'lima puluh':50,'enam puluh':60,'tujuh puluh':70,'delapan puluh':80,'sembilan puluh':90,'seratus':100};
const NUM='(?:\\d[\\d.]*|'+Object.keys(W).sort((a,b)=>b.length-a.length).join('|')+')';
function val(s){s=s.trim();if(/^\\d/.test(s))return parseInt(s.replace(/\\D/g,''));if(W[s]!=null)return W[s];return s.split(' ').reduce((a,x)=>a+(W[x]||0),0)}
let items=[],re=new RegExp('([a-z][a-z ]*?)(?:\\s+('+NUM+')\\s*(?:biji|pcs|buah|kg|kilo|bungkus|porsi|ekor|liter))?\\s+('+NUM+')\\s*(ribu|rb)?(?=\\s|$)','g'),m;
while((m=re.exec(txt))){
let nama=m[1].trim().replace(/^(dan|terus|lalu|sama)\\s+/,'');
let harga=val(m[3]);if(m[4])harga*=1000;else if(harga>0&&harga<1000&&/\\d/.test(m[3])==false)harga*=1000;
if(nama&&harga>=100&&harga<1000000)items.push({nama:nama+(m[2]?' x'+val(m[2]):''),harga:harga});
}
return items;
};
window.pkRekamLangsung=function(ongkir){
ongkir=ongkir||12000;
let hp=((document.body.innerText.match(/08\d{8,13}/)||[])[0]||'').replace(/^0/,'62');
let d=document.createElement('div');
d.style='position:fixed;inset:0;background:#fff;z-index:999999;padding:16px;overflow:auto;font-family:sans-serif';
d.innerHTML='<h3>🎥 Rekam Video Penjual</h3><p>1. Tekan rekam, penjual sebutkan barang + harga<br>2. Ketik di bawah, tekan ➕</p><video id="pkCam" autoplay muted playsinline style="width:100%;background:#000;border-radius:12px"></video><button id="pkR" style="width:100%;padding:18px;margin-top:10px;background:red;color:#fff;border:0;border-radius:10px;font-size:18px">🔴 1. MULAI REKAM VIDEO</button><div id="pkHasilVideo" style="font-size:18px;margin:12px 0"></div><input id="pkManual" placeholder="Ketik: ayam 40000" style="width:100%;padding:14px;font-size:18px;box-sizing:border-box;border:2px solid #ccc;border-radius:10px"><button id="pkTambah" style="width:100%;padding:14px;margin-top:8px;background:#FF9800;color:#fff;border:0;border-radius:10px;font-size:18px">➕ 2. TAMBAH BARANG</button><button id="pkS" style="width:100%;padding:18px;margin-top:10px;background:#25D366;color:#fff;border:0;border-radius:10px;font-size:18px;display:none">3. KIRIM NOTA + VIDEO KE WHATSAPP</button><button id="pkX" style="width:100%;padding:12px;margin-top:10px">Tutup</button>';
document.body.appendChild(d);
let btnR=d.querySelector('#pkR'),btnS=d.querySelector('#pkS'),vid=d.querySelector('#pkCam'),hasil=d.querySelector('#pkHasilVideo'),inp=d.querySelector('#pkManual');
let rec=null,chunks=[],blob=null,stream=null,sr=null,txt='',manual=[],notaText='';
function tampil(){
let items=window.pkParseNota(txt).concat(manual);
let tot=ongkir+items.reduce((s,x)=>s+x.harga,0);
notaText=items.map(i=>i.nama+' : Rp'+i.harga.toLocaleString('id-ID')).join('\n')+(items.length?'\n':'')+'Ongkir : Rp'+ongkir.toLocaleString('id-ID')+'\nTOTAL Rp'+tot.toLocaleString('id-ID');
hasil.innerHTML=(txt?'<p style="color:#666">Terbaca: '+txt+'</p>':'')+notaText.replace(/\n/g,'<br>');
}
function tambahManual(){
let s=inp.value.trim();if(!s)return true;
let kata=s.split(' ').filter(x=>x);
let harga=parseInt((kata[kata.length-1]||'').replace(/[^0-9]/g,''));
let nama=kata.slice(0,-1).join(' ').toLowerCase();
if(!nama||!harga){alert('Tulis seperti ini: ayam 40000');return false}
manual.push({nama:nama,harga:harga});
inp.value='';tampil();return true;
}
tampil();
d.querySelector('#pkTambah').onclick=tambahManual;
d.querySelector('#pkX').onclick=()=>{try{if(sr)sr.stop()}catch(e){}try{if(stream)stream.getTracks().forEach(t=>t.stop())}catch(e){}d.remove()};
btnR.onclick=async()=>{
if(!rec){
txt='';
let SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){
sr=new SR();sr.lang='id-ID';sr.continuous=true;sr.interimResults=true;
sr.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=' '+e.results[i][0].transcript;txt=t;tampil()};
sr.onend=()=>{if(rec&&rec.state=='recording')try{sr.start()}catch(x){}else tampil()};
sr.onerror=e=>{if(e.error!='no-speech'&&e.error!='aborted')txt='(suara error: '+e.error+')';tampil()};
try{sr.start()}catch(e){}
}else{txt='(browser ini tidak mendukung baca suara, ketik manual saja)';tampil()}
try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:true});vid.srcObject=stream}
catch(e){alert('Kamera ditolak: '+e.message);return}
chunks=[];rec=new MediaRecorder(stream);
rec.ondataavailable=e=>chunks.push(e.data);
rec.onstop=()=>{
blob=new Blob(chunks,{type:rec.mimeType});
setTimeout(()=>{try{if(sr)sr.stop()}catch(e){}tampil()},1500);
stream.getTracks().forEach(t=>t.stop());vid.style.display='none';
btnR.style.display='none';btnS.style.display='block';
};
rec.start();btnR.textContent='⏹ STOP REKAM';
}else if(rec.state=='recording'){rec.stop()}
};
async function uploadVideo(){
let file=new File([blob],'nota.webm',{type:blob.type||'video/webm'});
try{
let fd=new FormData();
fd.append('reqtype','fileupload');
fd.append('fileToUpload',file);
let r=await fetch('https://catbox.moe/user/api.php',{method:'POST',body:fd});
let link=(await r.text()).trim();
if(link.startsWith('http'))return link;
throw new Error('catbox gagal');
}catch(e){
let fd=new FormData();
fd.append('files[]',file);
let r=await fetch('https://uguu.se/upload.php?output=json',{method:'POST',body:fd});
let j=await r.json();
let link=j.files&&j.files[0]&&j.files[0].url;
if(link)return link;
throw new Error('semua upload gagal');
}
}
btnS.onclick=async()=>{
if(!tambahManual())return;
tampil();
if(!manual.length&&!window.pkParseNota(txt).length){alert('Barang belum ada, ketik dulu lalu tekan ➕ TAMBAH');return}
if(!hp){alert('Nomor customer tidak ditemukan');return}
btnS.disabled=true;btnS.textContent='⏳ UPLOAD VIDEO...';
try{
let link=await uploadVideo();
let pesen='🧾 *NOTA PASARIN*\n'+notaText+'\n\n🎥 Video penjual:\n'+link;
location.href='https://wa.me/'+hp+'?text='+encodeURIComponent(pesen);
}catch(e){
btnS.disabled=false;btnS.textContent='3. KIRIM NOTA + VIDEO KE WHATSAPP';
alert('Upload gagal, coba lagi: '+e.message);
}
};
};
async function uploadVideo(blob){let fd=new FormData();fd.append('file',blob,'nota.webm');fd.append('upload_preset','driver_upload');let r=await fetch('https://api.cloudinary.com/v1_1/ccxsvps0/video/upload',{method:'POST',body:fd});let j=await r.json();if(!j.secure_url)throw new Error((j.error&&j.error.message)||'Upload gagal');return j.secure_url;}
async function uploadVideo(){let fd=new FormData();fd.append('file',blob,'nota.webm');fd.append('upload_preset','driver_upload');let r=await fetch('https://api.cloudinary.com/v1_1/ccxsvps0/video/upload',{method:'POST',body:fd});let j=await r.json();if(!j.secure_url)throw new Error((j.error&&j.error.message)||'Upload gagal');return j.secure_url;}
async function uploadVideo(){throw new Error('TES37 ukuran video '+(typeof blob!=='undefined'&&blob?blob.size:'KOSONG'));}
async function uploadVideo(){throw new Error('TES37 ukuran video '+(typeof blob!=='undefined'&&blob?blob.size:'KOSONG'));}
const _f=window.fetch.bind(window);window.fetch=async(u,o)=>{if(String(u).includes('catbox.moe')){let file=o.body.get('fileToUpload');let fd=new FormData();fd.append('file',file);fd.append('upload_preset','driver_upload');let r=await _f('https://api.cloudinary.com/v1_1/ccxsvps0/video/upload',{method:'POST',body:fd});let j=await r.json();if(!j.secure_url)throw new Error('Cloudinary nolak: '+JSON.stringify(j));return new Response(j.secure_url);}return _f(u,o);};
