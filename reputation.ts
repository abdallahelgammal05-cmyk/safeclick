export async function lookup(host:string,buffer:ArrayBuffer,now=Date.now()){
 const data=new DataView(buffer)
 const updated=data.getFloat64(0)
 let high=data.getUint32(8)
 if(!Number.isFinite(updated)||updated>now+300000||now-updated>7*86400000||!high||buffer.byteLength!==12+12*high)throw Error('Invalid or expired list')
 const target=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(host)))
 let low=0
 while(low<high){
  const mid=Math.floor((low+high)/2)
  let diff=0
  for(let i=0;i<12&&!diff;i++)diff=data.getUint8(12+mid*12+i)-target[i]
  if(!diff)return {matched:true,updated}
  if(diff<0)low=mid+1
  else high=mid
 }
 return {matched:false,updated}
}
export async function check(host:string){
 const res=await fetch('/reputation.bin',{signal:AbortSignal.timeout(5000),cache:'no-cache'})
 if(!res.ok)throw Error('List unavailable')
 return lookup(host,await res.arrayBuffer())
}
