import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {domainToASCII} from 'node:url'
const source='https://raw.githubusercontent.com/Phishing-Database/Phishing.Database/master/phishing-domains-ACTIVE.txt'
async function download(){
 const res=await fetch(source,{signal:AbortSignal.timeout(30000),redirect:'error'})
 if(!res.ok)throw Error('Feed HTTP '+res.status)
 return res.text()
}
const raw=process.argv[2]?await readFile(process.argv[2],'utf8'):await download()
const hosts=new Set()
for(const line of raw.split('\n')){
 const value=line.trim()
 if(!value||/[\s/:?#@\\]/.test(value))continue
 const host=domainToASCII(value).replace(/\.$/,'')
 if(/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host))hosts.add(host)
}
if(hosts.size<10000||hosts.has('example.com'))throw Error('Unexpected feed')
const hashes=Array.from(hosts,h=>createHash('sha256').update(h).digest().subarray(0,12)).sort(Buffer.compare)
const header=Buffer.alloc(12)
header.writeDoubleBE(Date.now())
header.writeUInt32BE(hashes.length,8)
await writeFile('public/reputation.bin',Buffer.concat([header,...hashes]))
console.log(hashes.length,'host fingerprints')
