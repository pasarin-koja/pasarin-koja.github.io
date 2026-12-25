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
      bunyi.play().catch(()=>{});
    }
    dikenal=ids;
  }catch(e){}
}
cekNotif();
setInterval(cekNotif,5000);
