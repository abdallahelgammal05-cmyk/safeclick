import punycode from 'punycode/punycode.js'
export function scan(raw:string){
 try{
 const s=raw.trim()
 if(s.length>2048||!/^https?:\/\/[^/?#]+/i.test(s)||/[\s\\]/.test(s))return null
 const u=new URL(s),host=u.hostname.replace(/\.$/,'')
 if(u.username||u.password||!host.includes('.')||host.length>253||/\.(localhost|local|internal|lan|home|\d+)$/i.test(host)||host.split('.').some(x=>!/^([a-z0-9]|[a-z0-9][a-z0-9-]{0,61}[a-z0-9])$/i.test(x)))return null
 const name=punycode.toUnicode(host)
 const mixed=name.split('.').some(x=>/[a-z]/i.test(x)&&/[аеорсхуіοαρ]/i.test(x))
 const short=/(^|\.)(bit\.ly|t\.co|tinyurl\.com|is\.gd|goo\.gl|ow\.ly|buff\.ly)$/.test(host)
 const http=u.protocol==='http:'
 return {host,name,http,short,mixed,score:Number(http)*15+Number(short)*25+Number(mixed)*40,time:Date.now()}
 }catch{return null}
}
