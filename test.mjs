import {scan} from './scan.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
for(const s of ['','abc','ftp://example.com','http://localhost','http://127.1','https://x:y@example.com','http://[::1]'])test(s||'empty',()=>assert.equal(scan(s),null))
for(const [url,n] of [['https://example.com',0],['http://bit.ly/a',40],['https://аpple.com',40],['https://مثال.com',0]])test(url,()=>assert.equal(scan(url).score,n))
test('privacy',()=>assert(!JSON.stringify(scan('https://example.com/private?q=private#private')).includes('private')))
import {lookup} from './reputation.ts'
import {readFileSync} from 'node:fs'
test('bundled list matches an entry, rejects a miss and expires',async()=>{
 const bytes=readFileSync('public/reputation.bin')
 const time=bytes.readDoubleBE(0)
 const data=Uint8Array.from(bytes).buffer
 assert.equal((await lookup('example.com',data,time)).matched,false)
 await assert.rejects(lookup('example.com',data,time+8*86400000))
 await assert.rejects(lookup('example.com',data.slice(0,-1),time))
 const sample=Buffer.alloc(24)
 sample.writeDoubleBE(time)
 sample.writeUInt32BE(1,8)
 sample.set(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('demo.test'))).slice(0,12),12)
 assert.equal((await lookup('demo.test',sample.buffer,time)).matched,true)
 assert.equal((await lookup('sub.demo.test',sample.buffer,time)).matched,false)
})
