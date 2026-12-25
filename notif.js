const DBN="https://pasarin-koja-default-rtdb.asia-southeast1.firebasedatabase.app";
let dikenal=null;
const bunyi=new Audio("order.wav");
async function cekNotif(){
  try{
    let r=await fetch(DBN+"/orders.json");
    let d=await r.json()||{};
    let ids=Object.keys(d);
    if(dikenal&&ids.some(id=>!dikenal.includes(id))){
      bunyi.currentTime=0;
      bunyi.play().catch(()=>{});mulaiBunyi();
    }
    dikenal=ids;
  }catch(e){}
}
cekNotif();
setInterval(cekNotif,5000);
let ngulang=false;
function tet(){return new Promise(r=>{bunyi.currentTime=0;bunyi.onended=r;bunyi.play().catch(r);setTimeout(r,3000);});}
function gemini(){return new Promise(r=>{let u=new SpeechSynthesisUtterance("Pesanan baru masuk, segera dibuka");u.lang="id-ID";u.onend=r;u.onerror=r;speechSynthesis.speak(u);setTimeout(r,5000);});}
async function mulaiBunyi(){if(ngulang)return;ngulang=true;while(ngulang){await tet();if(ngulang)await gemini();}}
document.addEventListener("click",()=>{ngulang=false;bunyi.pause();speechSynthesis.cancel();});
function tet(){return new Promise(r=>{bunyi.currentTime=0;bunyi.onended=r;bunyi.play().catch(r);});}
function gemini(){return Promise.resolve();}
if(typeof dering==="function")dering=function(){mulaiBunyi();};
