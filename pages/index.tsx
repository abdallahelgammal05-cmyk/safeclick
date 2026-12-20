import Head from 'next/head'
import {useState,useEffect,useRef} from 'react'
import {ShieldCheck,Globe,Sun,Moon,Link2,Clipboard,ScanLine,LockKeyhole,EyeOff,Zap,History,Trash2,Copy,Info} from 'lucide-react'
import {scan} from '../scan'
import {check} from '../reputation'
type Report={updated?:number}&NonNullable<ReturnType<typeof scan>>
type Entry=Pick<Report,'host'|'time'|'score'|'updated'>
export default function Home(){
const [ar,A]=useState(false),[light,L]=useState(false),[save,S]=useState(false),[rows,H]=useState<Entry[]>([]),[page,P]=useState(0),[url,U]=useState(''),[r,R]=useState<Report|null>(null),[err,E]=useState(0),[fail,F]=useState(false)
const [status,setStatus]=useState('idle')
const request=useRef(0)
async function reputation(){
 if(!r)return
 const id=++request.current
 setStatus('pending')
 try{
 const {matched,updated}=await check(r.host)
 if(id!==request.current)return
 const score=matched?100:r.score
 R({...r,updated,score})
 if(save&&rows.some(x=>x.time===r.time))update(rows.map(x=>x.time===r.time?{...x,updated,score}:x))
 setStatus('done')
 }catch{if(id===request.current)setStatus('error')}
}
const input=useRef<HTMLInputElement>(null)
const t=(en:string,arabic:string)=>ar?arabic:en
useEffect(()=>{
try{A(localStorage.ar==='true');L(localStorage.light==='true');S(localStorage.save==='true');H(JSON.parse(localStorage.scans||'[]'))}catch{F(true)}
function route(){P(location.pathname==='/history'?1:location.pathname==='/about'?2:0)}
route();window.addEventListener('popstate',route);return ()=>window.removeEventListener('popstate',route)
},[])
useEffect(()=>{document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr'},[ar])
function store(k:string,v:unknown){try{localStorage.setItem(k,JSON.stringify(v))}catch{F(true)}}
function update(list:Entry[]){H(list);store('scans',list)}
function edit(v:string){request.current++;setStatus('idle');U(v);R(null);E(0);input.current?.focus()}
function run(v:string){request.current++;setStatus('idle');
U(v);const result=scan(v);R(result);E(result?0:1)
if(save&&result){const {host,time,score}=result;update([{host,time,score},...rows].slice(0,20))}
}
const verdict=({score:n,updated}:Entry)=>n===100?t('High risk','خطر')+' · 100/100':updated&&!n?t('Low risk · 0/100','منخفض الخطورة · 0/100'):n?t('Suspicious','مشبوه')+' · '+n+'/100':t('Unknown','غير معروف')
const date=(n:number)=>new Date(n).toLocaleString(ar?'ar-EG':'en-US')
const nav=[t('Scanner','الفحص'),t('History','السجل'),t('About','عن المشروع')]
const features=[
[Zap,t('Instant analysis','تحليل فوري'),t('Check link structure and spot warning signs in seconds.','افحص تركيب الرابط واكتشف علامات الخطر في ثوانٍ.')],
[EyeOff,t('Private by design','خصوصيتك أولًا'),t('Your links stay in your browser. Nothing is sent to a server.','روابطك بتفضل على جهازك ومش بنبعتها لأي خادم.')],
[ShieldCheck,t('Clear results','نتائج واضحة'),t('Understand each warning and decide what to do next.','افهم سبب كل تحذير واعرف تتصرف إزاي.')]] as const
return <div className={light?'site light':'site'}>
<Head><title>SafeClick | Link Safety Checker</title></Head>
<header>
<style>{`
header .bar{grid-template-columns:auto auto 1fr auto auto}
.developer.nouran{border:0;border-inline-end:1px solid var(--border);padding:0;padding-inline-end:22px}
@media(max-width:1140px){
  header .bar{height:auto;grid-template-columns:1fr auto;gap:8px 0;padding-block:10px}
  .tools{grid-area:1/2;justify-self:end}
  .bar nav{grid-area:2/1/3/3;justify-self:center}
  .bar nav a{line-height:40px}
  .bar .developer{grid-area:3/2;justify-self:end;border:0;padding:0}
  .bar .nouran{grid-column:1;justify-self:start}
}
@media(max-width:420px){
  .bar .developer strong{font-size:clamp(10px,3vw,12px)}
  .bar .developer span{font-size:10px}
  .bar .developer img{width:32px;height:32px}
}
`}</style>
<div className="bar flex items-center justify-between">
<div className="developer nouran" dir={ar?"rtl":"ltr"}>
<div dir="ltr"><small>Engineer</small> <strong>NOURAN BARAKAT</strong></div>
</div>
<a href="/" className="brand flex items-center" dir="ltr"><ShieldCheck size={34}/><span>Safe<b>Click</b></span></a>
<nav className="flex">{nav.map((x,i)=><a key={i} aria-current={page===i?'page':undefined} href={['/','/history','/about'][i]} onClick={e=>{e.preventDefault();history.pushState(null,'',e.currentTarget.href);P(i);request.current++;setStatus("idle")}}>{x}</a>)}</nav>
<div className="tools flex items-center"><button onClick={()=>{A(!ar);store('ar',!ar)}}><Globe size={17}/>{ar?'English':'العربية'}</button><button aria-label={t('Toggle theme','غيّر المظهر')} onClick={()=>{L(!light);store('light',!light)}}>{light?<Moon/>:<Sun/>}</button></div>
<div className="developer">
<img src="/abdallah.webp" width="68" height="68" alt="" />
<div><small>{t("Developed by","تطوير")}</small><strong dir="ltr">Abdallah Elgammal</strong><span dir="ltr">Cybersecurity Engineer</span></div>
</div>
</div></header>
{fail&&<p role="alert">{t('Browser storage unavailable','تخزين المتصفح غير متاح')}</p>}
{!page?<main>
<div className="sky"><img alt="" src="/shield.svg"/></div>
<h1>{t('Think before you ','فكّر قبل ما ')}<b>{t('click.','تضغط.')}</b></h1>
<p className="sub">{t('Check suspicious links for warning signs before you open them.','افحص الروابط المشبوهة واكتشف علامات الخطر قبل ما تفتحها.')}</p>
<form onSubmit={e=>{e.preventDefault();run(url)}}>
<div className="field flex items-center"><Link2/><input ref={input} dir="ltr" spellCheck={false} autoComplete="off" inputMode="url" aria-label={t('URL','الرابط')} placeholder={t('Paste a link here...','الصق الرابط هنا...')} value={url} onChange={e=>edit(e.target.value)}/>
<button type="button" aria-label={t('Paste','لصق')} onClick={async()=>{try{edit(await navigator.clipboard.readText())}catch{E(2)}}}><Clipboard size={19}/></button></div>
<button className="primary"><ScanLine size={21}/>{t('Scan link','افحص الرابط')}</button>
</form>
<div role="status">{[ '',t('Enter a public HTTP or HTTPS link without login details.','أدخل رابط HTTP أو HTTPS عام بدون بيانات دخول.'),t('Paste manually using your keyboard.','الصق الرابط يدويًا.'),t('Summary copied','تم نسخ الملخص'),t('Copy unavailable','النسخ غير متاح')][err]}</div>
{r?<section className="panel" aria-live="polite">
<h2>{verdict(r)}</h2><strong dir="ltr">{r.name} {r.host!==r.name&&'('+r.host+')'}</strong><p>{date(r.time)}</p>
<p>{r.http?t('HTTP connection is unencrypted (+15)','اتصال HTTP غير مشفر (+15)'):t('HTTPS specified. Certificate not checked.','الرابط يستخدم HTTPS ولم نفحص الشهادة.')}</p>
{r.short&&<p>{t('Short link hides the destination (+25)','الرابط المختصر يخفي الوجهة (+25)')}</p>}
{r.mixed&&<p>{t('Lookalike letters from multiple scripts (+40)','حروف متشابهة من أبجديات مختلفة (+40)')}</p>}
<div className="source">
<strong>Phishing.Database</strong>
{r.updated?<><p>{t('List downloaded','تاريخ تنزيل القائمة')} · {date(r.updated)}</p>
<p>{r.score===100?t('Exact hostname listed for phishing. Avoid opening this link.','اسم المضيف مُدرج في قائمة التصيد. تجنب فتح الرابط.'):t('No exact hostname match. This does not guarantee safety. Verify the sender.','لم نجد تطابقًا لاسم المضيف بالكامل. ده مش ضمان للأمان. تأكد من المرسل.')}</p></>:<>
<p>{t('Reputation not checked. Download a 4.7 MB list and compare locally without sharing your link.','لم تُفحص السمعة. نزّل قائمة بحجم ٤٫٧ ميجابايت للمقارنة على جهازك دون مشاركة الرابط.')}</p>
{status==='error'&&<p role="alert">{t('List unavailable or expired. Local results only.','القائمة غير متاحة أو انتهت صلاحيتها. النتيجة محلية فقط.')}</p>}
<button disabled={status==='pending'} onClick={reputation}>{status==='pending'?t('Checking…','جارٍ الفحص…'):status==='error'?t('Retry','إعادة المحاولة'):t('Check reputation','افحص السمعة')}</button></>}
</div>
<button onClick={async()=>{try{await navigator.clipboard.writeText([r.host,verdict(r),date(r.time),r.updated?'Phishing.Database · '+date(r.updated):t('Local only','محلي فقط')].join(' · '));E(3)}catch{E(4)}}}><Copy size={16}/>{t('Copy summary','نسخ الملخص')}</button>
<button onClick={()=>edit('')}>{t('New scan','فحص جديد')}</button>
</section>:<>
<div className="privacy flex items-center justify-center"><LockKeyhole size={15}/>{t('Private scan · Optional phishing list','فحص محلي · قائمة تصيد اختيارية')}</div>
<div className="examples flex items-center justify-center flex-wrap">{t('Try an example','جرّب مثال')} {['https://example.com','http://bit.ly/demo'].map(x=><button key={x} dir="ltr" onClick={()=>run(x)}>{x}</button>)}</div></>}
<div className="features grid md:grid-cols-3">{features.map(([Icon,title,desc])=><article key={title}><Icon/><h3>{title}</h3><p>{desc}</p></article>)}</div>
</main>:<section className="panel inner">{page===1?<History/>:<Info/>}<h2>{nav[page]}</h2>
{page===1?<><label><input type="checkbox" checked={save} onChange={()=>{S(!save);store('save',!save)}}/> {t('Save the last 20 domains, times and ratings on this device','احفظ آخر ٢٠ نطاق وتوقيت وتقييم على الجهاز ده')}</label>
{!rows.length?<p>{t('No saved scans yet.','مفيش فحوصات محفوظة.')}</p>:<button onClick={()=>update([])}>{t('Clear all','مسح الكل')}</button>}
{rows.map((x,i)=><article key={i}><strong dir="ltr">{x.host}</strong><p>{verdict(x)} · {date(x.time)}</p><button aria-label={t('Delete','حذف')} onClick={()=>update(rows.filter((_,j)=>i!==j))}><Trash2/></button></article>)}</>:<>
<p>{t('SafeClick checks the text of a link in your browser without visiting it. Optional exact hostname matching uses a Phishing.Database snapshot valid for seven days after download. A match overrides the score to 100. Redirects, malware and page content are not checked. An unknown result does not mean safe.','بيحلل SafeClick نص الرابط في المتصفح من غير فتحه. فحص السمعة اختياري ويطابق اسم المضيف بالكامل بقائمة Phishing.Database صالحة لأسبوع من تنزيلها. التطابق يرفع التقييم إلى ١٠٠. لا نفحص التحويلات أو البرمجيات الضارة أو محتوى الصفحة. نتيجة غير معروف مش ضمان للأمان.')}</p>
<p>{t('HTTP adds 15 points, known shorteners 25 and selected mixed-script lookalikes 40. Any match triggers a warning. Legitimate links may trigger these rules. Points are not probabilities.','HTTP يضيف ١٥ نقطة، والمختصرات المعروفة ٢٥ وبعض الحروف المتشابهة بين الأبجديات ٤٠. أي تطابق يظهر تحذير حتى لو كان الرابط سليم. النقاط مش نسبة احتمال.')}</p>
<a href="/Phishing.Database-LICENSE.txt">Phishing.Database · MIT</a>
<p>{t('History is optional. Delete saved domains in History.','السجل اختياري. تقدر تمسح النطاقات المحفوظة من صفحة السجل.')}</p></>}</section>}

</div>}
