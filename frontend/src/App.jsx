import { useEffect, useRef, useState } from 'react'
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const MODES=[
 {id:'image',name:'Image',desc:'Is this photo real-like or AI-generated-like? Upload once — guarded, checked, and stopped if misused.'},
 {id:'text',name:'Message',desc:'Paste a suspicious message. We estimate phishing risk from its wording — content is never kept in reports.'},
 {id:'url',name:'Link',desc:'We inspect the link text only. The site is never opened, crawled, or contacted.'}]
const flagged=r=>r&&(r.label==='PHISHING_RISK'||r.label==='AI_GENERATED_LIKE')
const pct=r=>Math.round((r.type==='image'?r.confidence:r.risk_score)*100)
const assessment=r=>r.type==='image'?(r.label==='AI_GENERATED_LIKE'?'AI-generated-like':'Real-like'):(r.label==='PHISHING_RISK'?'Phishing risk detected':'Lower phishing-risk estimate')
const reportInput=r=>r.type==='image'?`Image file: ${r.inputReference||'Uploaded image'}`:r.type==='url'?`Website host: ${r.host||'Not available'} (full URL omitted)`:`Message/email text analyzed (${r.inputLength||0} characters; content withheld for privacy)`
const modelContext=r=>r.type==='image'?'CIFAKE CNN trained on 32x32 CIFAR-10-derived real and Stable Diffusion 1.4 synthetic examples.':r.type==='url'?'URL-character model trained on a sample of the UCI PhiUSIIL dataset. The website was not opened; live reputation was not checked.':'Text model trained on a compiled, mostly English phishing/benign corpus. Message body withheld for privacy.'
function reportText(r){return['SHIELDVEX','ONE-PAGE ANALYSIS REPORT',`Report ID: ${r.reportId}`,`Generated: ${new Date(r.createdAt).toLocaleString()}`,`Analysis type: ${r.type.toUpperCase()}`,`Assessment: ${assessment(r)}`,`${r.type==='image'?'Model confidence':'Estimated phishing risk score'}: ${pct(r)}%`,reportInput(r),`Observable indicators: ${r.indicators?.length?r.indicators.join('; '):'No simple pattern indicators reported'}`,`Model: ${modelContext(r)}`,'','INTERPRETATION & LIMITATIONS',r.note||'This automated estimate can be wrong.','Educational screening prototype, not a forensic or security verdict. A lower-risk result does not guarantee safety.','','SHIELDVEX - Identity guarded'].join('\n')}
export default function App(){
 const inputRef=useRef(null),heroInputRef=useRef(null)
 const[mode,setMode]=useState('image'),[file,setFile]=useState(null),[preview,setPreview]=useState('')
 const[text,setText]=useState(''),[url,setUrl]=useState(''),[result,setResult]=useState(null)
 const[error,setError]=useState(''),[busy,setBusy]=useState(false),[dragging,setDragging]=useState(false)
 const[history,setHistory]=useState([]),[notice,setNotice]=useState(''),[femaleFront,setFemaleFront]=useState(true),[health,setHealth]=useState(null)
 const active=MODES.find(m=>m.id===mode)
 useEffect(()=>{const t=setInterval(()=>setFemaleFront(f=>!f),4200);return()=>clearInterval(t)},[])
 useEffect(()=>{if(!('IntersectionObserver' in window))return;document.documentElement.classList.add('js-reveal');const els=document.querySelectorAll('.reveal');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.18});els.forEach(el=>io.observe(el));return()=>io.disconnect()},[])
 useEffect(()=>{fetch(`${API}/api/health`).then(r=>r.json()).then(setHealth).catch(()=>setHealth(null))},[result])
 function chooseImage(f){if(!f)return;if(!f.type.startsWith('image/')){setError('Choose a JPG, PNG, or WEBP image.');return}if(f.size>10*1024*1024){setError('Image must be smaller than 10 MB.');return}setFile(f);setPreview(URL.createObjectURL(f));setResult(null);setError('')}
 function switchMode(id){setMode(id);setResult(null);setError('')}
 function reset(){setFile(null);setPreview('');setResult(null);setError('');setText('');setUrl('');if(inputRef.current)inputRef.current.value=''}
 async function analyze(){setBusy(true);setError('');setResult(null)
  try{let response
   if(mode==='image'){if(!file)throw new Error('Choose an image before analyzing.');const form=new FormData();form.append('file',file);response=await fetch(`${API}/api/predict`,{method:'POST',body:form})}
   else if(mode==='text'){if(text.trim().length<8)throw new Error('Paste at least 8 characters of message or email text.');response=await fetch(`${API}/api/analyze-text`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})})}
   else{if(!url.trim())throw new Error('Enter a website link or domain first.');response=await fetch(`${API}/api/analyze-url`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})})}
   const data=await response.json();if(!response.ok)throw new Error(data.error||'Analysis failed. Check that the ShieldVex API is running and its model is ready.')
   const now=new Date();const enriched={...data,reportId:`SVX-${now.getTime().toString(36).toUpperCase()}`,createdAt:now.toISOString(),inputReference:mode==='image'?(file?.name||'Uploaded image'):mode==='url'?(data.host||'Website URL'):undefined,inputLength:mode==='text'?text.trim().length:undefined}
   setResult(enriched);const label=mode==='image'?(file?.name||'Image upload'):mode==='url'?(data.host||'Website URL'):(text.trim().slice(0,58)+(text.trim().length>58?'...':''))
   setHistory(h=>[{id:Date.now(),mode,label,result:enriched,time:now.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})},...h].slice(0,5))
  }catch(e){setError(e.message||'Could not connect to the local ShieldVex API.')}finally{setBusy(false)}}
 async function createPdf(){const{jsPDF}=await import('jspdf');const doc=new jsPDF({unit:'mm',format:'a4'});const margin=17,pageWidth=210;let y=18
  doc.setFillColor(14,13,12);doc.rect(0,0,pageWidth,48,'F');doc.setTextColor(204,64,38);doc.setFont('helvetica','bold');doc.setFontSize(10);doc.text('SHIELDVEX',margin,y)
  y+=11;doc.setTextColor(246,242,234);doc.setFontSize(21);doc.text('Analysis report',margin,y);y+=7;doc.setTextColor(172,166,156);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text(`Report ID ${result.reportId}     ${new Date(result.createdAt).toLocaleString()}`,margin,y)
  y=59;doc.setTextColor(120,114,104);doc.setFont('helvetica','bold');doc.setFontSize(8);doc.text(`${result.type.toUpperCase()} SCREENING RESULT`,margin,y);y+=9
  doc.setTextColor(...(flagged(result)?[190,53,69]:[26,130,93]));doc.setFontSize(17);doc.text(assessment(result),margin,y);y+=8
  doc.setTextColor(35,32,28);doc.setFontSize(10);doc.text(`${result.type==='image'?'Model confidence':'Estimated phishing risk score'}: ${pct(result)}%`,margin,y);y+=11
  doc.setDrawColor(220,214,204);doc.line(margin,y,pageWidth-margin,y);y+=8;doc.setFontSize(9);doc.text('ANALYSIS DETAILS',margin,y);y+=7;doc.setFont('helvetica','normal')
  const dl=doc.splitTextToSize(reportInput(result),pageWidth-margin*2);doc.text(dl,margin,y);y+=dl.length*4.8+4
  doc.setFont('helvetica','bold');doc.text('Observable indicators',margin,y);y+=5;doc.setFont('helvetica','normal')
  const fl=doc.splitTextToSize(result.indicators?.length?result.indicators.join('; '):'No simple pattern indicators reported',pageWidth-margin*2);doc.text(fl,margin,y);y+=fl.length*4.7+5
  doc.setFont('helvetica','bold');doc.text('Model context',margin,y);y+=5;doc.setFont('helvetica','normal')
  const ml=doc.splitTextToSize(modelContext(result),pageWidth-margin*2);doc.text(ml,margin,y);y+=ml.length*4.7+7
  doc.setFillColor(246,242,234);doc.roundedRect(margin,y,pageWidth-margin*2,39,2,2,'F');y+=7;doc.setFont('helvetica','bold');doc.text('INTERPRETATION & LIMITATIONS',margin+5,y);y+=6
  doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.text(doc.splitTextToSize('This automated estimate can be wrong and is not proof of image origin, fraud, or safety. Educational prototype, not a forensic or security verdict. A lower-risk result does not guarantee safety. Sensitive message text and full URL paths are intentionally excluded.',pageWidth-margin*2-10),margin+5,y)
  doc.setFontSize(8);doc.text('Generated locally by ShieldVex - Identity guarded - Informational use only',margin,283)
  return{doc,filename:`shieldvex-report-${result.reportId.toLowerCase()}.pdf`,blob:doc.output('blob')}}
 async function downloadPdf(){try{const p=await createPdf();p.doc.save(p.filename);setNotice('One-page PDF report downloaded.')}catch(e){setError(`Could not create PDF report: ${e.message}`)}}
 async function shareReport(){try{const p=await createPdf();const f=new File([p.blob],p.filename,{type:'application/pdf'})
  if(navigator.share&&navigator.canShare?.({files:[f]})){await navigator.share({title:`ShieldVex analysis report - ${result.reportId}`,text:'One-page ShieldVex screening report. Informational estimate, not proof.',files:[f]});setNotice('PDF report shared.')}
  else if(navigator.share){await navigator.share({title:`ShieldVex analysis report - ${result.reportId}`,text:reportText(result)});setNotice('Privacy-safe report summary shared.')}
  else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(reportText(result));setNotice('Report summary copied.')}
  else{p.doc.save(p.filename);setNotice('PDF downloaded. Attach it to share.')}
 }catch(e){if(e.name!=='AbortError')setError(`Could not share report: ${e.message}`)}}
 return <div className="site">
  <header className="top"><a className="logo" href="#top">🛡 Shield<b>Vex</b></a>
   <nav><a href="#check">Check</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#team">Team</a><a className="cta" href="#check">Early access</a></nav></header>
  <main id="top" className="hero">
   <section className="hero-left">
    <h1 className="hero-title-long"><span className="hero-kicker">ShieldVex</span>Protect Your Identity<br/>Before <em>AI Steals It.</em></h1>
    <p className="sub">Upload once — guarded, checked if AI-generated, and stopped if misused or deepfaked.</p>
    <div className={`upload-bar ${dragging?'drag':''}`} role="button" tabIndex="0" aria-label="Upload a photo to guard and check"
     onClick={()=>heroInputRef.current?.click()}
     onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();heroInputRef.current?.click()}}}
     onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)}
     onDrop={e=>{e.preventDefault();setDragging(false);switchMode('image');chooseImage(e.dataTransfer.files?.[0]);document.getElementById('check')?.scrollIntoView({behavior:'smooth'})}}>
     <span><strong>{file?file.name:'Drop your photo here'}</strong><small>{file?`${(file.size/1024).toFixed(0)} KB · ready — press Guard & check`:'JPG · PNG · WEBP · up to 10 MB'}</small></span>
     <span className="upload-btn" onClick={e=>{e.stopPropagation();switchMode('image');document.getElementById('check')?.scrollIntoView({behavior:'smooth'});if(file)setTimeout(()=>analyze(),450);else heroInputRef.current?.click()}}>{busy?'Checking…':'Guard & check'}</span></div>
    <input ref={heroInputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e=>{switchMode('image');chooseImage(e.target.files?.[0])}}/>
    <div className="features">
     <div className="row"><span className="num">01</span><div><h2>Photo Guard</h2><p>Your original registered and guarded. Proof: yours first. <i>Early access</i></p></div></div>
     <div className="row"><span className="num">02</span><div><h2>Verified Report</h2><p>AI-generated or misused? Verified report, one-click takedown. <i>Check live today</i></p></div></div>
     <div className="row"><span className="num">03</span><div><h2>Privacy Guarantee</h2><p>Identity guarded. Reports carry no private content.</p></div></div>
    </div>
    <p className="foot">Live today: image, message &amp; link checks · English-first, Bangla support · 24-hour filing SLA</p>
   </section>
   <section className="stage" title="Click to rotate" onClick={()=>setFemaleFront(f=>!f)}>
    <div className={`scene ${femaleFront?'front':'back'}`}><img src="/poster-female-front.webp" alt="Hijabi creator in front, male creator behind, identities guarded"/></div>
    <div className={`scene ${femaleFront?'back':'front'}`}><img src="/poster-male-front.webp" alt="Male creator in front, hijabi creator behind, identities guarded"/></div>
    <span className="caption">Identities guarded</span>
    <span className="seal"><span>GUARDED<small>SHIELDVEX</small></span></span>
   </section>
  </main>
  <section id="check" className="check">
   <div className="check-head reveal"><h2>Check <em>now.</em></h2><p>{active.desc}</p>
    <p className="health">{health?`Engine connected · image ${health.models.image?'ready':'not trained'} · message ${health.models.text?'ready':'not trained'} · link ${health.models.url?'ready':'not trained'}`:'Engine not reachable — start the Flask API on port 5000.'}</p></div>
   <div className="tabs reveal" role="tablist">{MODES.map(m=><button key={m.id} role="tab" aria-selected={mode===m.id} className={mode===m.id?'tab on':'tab'} onClick={()=>switchMode(m.id)}>{m.name}</button>)}</div>
   {mode==='image'&&<div className="panel">
    {!preview?<button className={`drop ${dragging?'drag':''}`} onClick={()=>inputRef.current?.click()} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);chooseImage(e.dataTransfer.files?.[0])}}><strong>Drop an image to inspect</strong><span>or browse files from your device</span><small>JPG · PNG · WEBP · 10 MB MAX</small></button>
    :<div className="preview"><img src={preview} alt="Selected image"/><div><b>{file.name}</b><span>{(file.size/1024).toFixed(0)} KB · ready</span><button className="linkbtn" onClick={reset}>Replace image</button></div></div>}
    <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e=>chooseImage(e.target.files?.[0])}/>
    <p className="warn">Benchmark model (32×32 CIFAKE) — not a general face-swap or video detector, and not proof of origin.</p></div>}
   {mode==='text'&&<div className="panel"><label className="flabel">Message or email body <span>{text.length.toLocaleString()} / 50,000</span></label>
    <textarea value={text} onChange={e=>{setText(e.target.value.slice(0,50000));setError('');setResult(null)}} placeholder="Paste a suspicious message or email body here… Do not paste passwords or account numbers."/>
    <p className="warn">Runs on the local API. Sensitive text is never included in reports.</p></div>}
   {mode==='url'&&<div className="panel"><label className="flabel">Website link or domain</label>
    <input className="urlin" value={url} onChange={e=>{setUrl(e.target.value);setError('');setResult(null)}} onKeyDown={e=>e.key==='Enter'&&analyze()} placeholder="https://example.com/account/verify" autoComplete="off" spellCheck="false"/>
    <p className="warn">Safe by design: only the link text is analyzed. The site is never opened. Lower risk does not guarantee safety.</p></div>}
   {error&&<div className="error">{error}</div>}
   {result&&<div className={`result ${flagged(result)?'risk':'ok'}`}>
    <div className="result-top"><div><small>MODEL ASSESSMENT · {result.reportId}</small><h3>{assessment(result)}</h3></div><div className="score">{pct(result)}<small>%</small></div></div>
    <div className="meter"><span style={{width:`${pct(result)}%`}}/></div>
    <p className="scorecap">{result.type==='image'?'Model confidence':'Estimated phishing risk score'} — {pct(result)}%</p>
    {result.host&&<p className="host">Assessed host: <code>{result.host}</code></p>}
    {result.indicators?.length>0?<div className="flags"><small>OBSERVABLE FLAGS</small><div>{result.indicators.map((f,i)=><span key={i}>{f}</span>)}</div></div>:<p className="noflags">No simple pattern flags found. This does not mean the content is safe.</p>}
    <p className="note">{result.note}</p>
    <div className="report-actions"><span><b>One-page report ready</b><small>Print, PDF, or share — privacy-safe</small></span>
     <div><button onClick={()=>{setNotice('Print dialog opened.');setTimeout(()=>window.print(),80)}}>Print</button><button onClick={downloadPdf}>PDF</button><button onClick={shareReport}>Share</button></div></div>
    {flagged(result)&&<div className="stop"><b>Misuse suspected?</b><p>Report &amp; takedown filing is in early access — Bangla report, evidence pack, human verification, platform filing within 24 hours. Removal is the platform's decision; we never promise it.</p></div>}
   </div>}
   {notice&&<div className="notice">{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
   <div className="actions"><button className="run" disabled={busy} onClick={analyze}>{busy?'Running local analysis…':`Run ${mode==='image'?'image check':mode==='text'?'message scan':'link analysis'}`}</button>
    <button className="clear" onClick={reset}>Clear</button><span className="local">Local API · no cloud upload</span></div>
   {history.length>0&&<div className="history"><div className="history-head"><h3>Recent checks</h3><button className="linkbtn" onClick={()=>setHistory([])}>Clear</button></div>
    {history.map(h=><div className="hrow" key={h.id}><span>{h.label}</span><small>{h.time} · {h.mode}</small><b className={flagged(h.result)?'frisk':'fok'}>{flagged(h.result)?'FLAG':'CLEAR'}</b></div>)}
    <p className="warn">Session only — browser memory, gone on reload.</p></div>}
  </section>
  <section id="how" className="band reveal"><h2>Guard. Check. <em>Stop.</em></h2>
   <div className="cols">
    <div><span className="num">01</span><h3>Photo Guard <i>early access</i></h3><p>Register originals in a provenance hash vault — proof yours existed first.</p></div>
    <div><span className="num">02</span><h3>Verified Report <i>live</i></h3><p>Image, message, and link checks today, with a privacy-safe one-page report.</p></div>
    <div><span className="num">03</span><h3>Stop <i>early access</i></h3><p>Bangla report, hashed evidence pack, human verification, takedown filing, StopNCII guidance, Bangla GD dossier.</p></div>
   </div>
   <p className="honest">Honest limits: automated output is a likelihood with reasons, never a final verdict. We promise 24-hour filing speed — never platform removal.</p></section>
  <section id="pricing" className="band light"><h2>Pricing for <em>creators first.</em></h2>
   <div className="cols cols4">
    <div className="price reveal"><h3>Free Trial</h3><b>৳0</b><p>5 credits, one-time. Photo Guard and Real/Fake preview. Check live today.</p></div>
    <div className="price reveal"><h3>Pay-Per-Report</h3><b>৳99<small> / $1</small></b><p>One verifiable PDF report. No subscription. bKash &amp; Nagad.</p></div>
    <div className="price reveal"><h3>Pro</h3><b>৳600<small>/month · $5</small></b><p>Unlimited Photo Guard + 3 PDF reports. Early access.</p></div>
    <div className="price reveal"><h3>Pro Plus</h3><b>৳1,200<small>/month · $10</small></b><p>Unlimited Photo Guard + 10 PDF reports. Early access.</p></div>
   </div></section>
  <section id="team" className="band"><h2>Team <em>ShieldVex.</em></h2>
   <p className="teamline">Built in Bangladesh for creators whose face is their business — Department of CSE, IIUC. Hult Prize 2026–27 · SDG 16 &amp; SDG 5.</p>
   <div className="cols cols4">
    <div className="price reveal"><h3>Aritra Dev Tirtha</h3><p>Team Lead &amp; Business Strategy — roadmap, unit economics, partnerships.</p></div>
    <div className="price reveal"><h3>Samir Bin Abdul Karim</h3><p>Marketing &amp; GTM — Reels engine, creator seeding, outreach.</p></div>
    <div className="price reveal"><h3>Ashabul Yamin Tuhin</h3><p>AI &amp; Backend Engineer — Photo Guard, verification models, serverless GPU.</p></div>
    <div className="price reveal"><h3>Wahed Chowdhury Shawn</h3><p>Full-Stack Developer — web UI, zero-storage pipeline, bKash checkout.</p></div>
   </div>
   <div className="contact reveal"><span className="contact-kicker">CONTACT</span><h3>Talk to <em>Team ShieldVex.</em></h3>
    <a className="contact-mail" href="mailto:aritradev222@gmail.com">aritradev222@gmail.com <span>↗</span></a>
    <div className="contact-grid">
     <a href="mailto:aritradev222@gmail.com"><b>Aritra Dev Tirtha</b><small>Team Lead · aritradev222@gmail.com</small></a>
     <a href="mailto:not.samir.00@gmail.com"><b>Samir Bin Abdul Karim</b><small>Marketing &amp; GTM · not.samir.00@gmail.com</small></a>
     <a href="mailto:ashabulyamintuhin@gmail.com"><b>Ashabul Yamin Tuhin</b><small>AI &amp; Backend · ashabulyamintuhin@gmail.com</small></a>
     <a href="mailto:wahedchowdhuryshawn@gmail.com"><b>Wahed Chowdhury Shawn</b><small>Full-Stack · wahedchowdhuryshawn@gmail.com</small></a>
    </div></div>
   <p className="honest">Prototype models: CIFAKE image benchmark (4,000 samples), mixed phishing text corpus (20,136 records), URL benchmark (10,000 samples). Estimates can be wrong — never use alone for payments, identity, or legal decisions.</p></section>
  <footer className="bottom reveal"><span>🛡 Shield<b>Vex</b></span><span>English-first, Bangla support · Identity guarded</span></footer>
  {result&&<section className="print-sheet"><header><b>SHIELDVEX</b><small>ONE-PAGE ANALYSIS REPORT</small></header>
   <p>Report ID <b>{result.reportId}</b> · {new Date(result.createdAt).toLocaleString()}</p><h1>{assessment(result)}</h1>
   <p><b>{result.type==='image'?'Model confidence':'Estimated phishing risk score'}: {pct(result)}%</b></p>
   <h2>Analysis details</h2><p>{reportInput(result)}</p><h2>Observable indicators</h2><p>{result.indicators?.length?result.indicators.join(' · '):'No simple pattern indicators reported.'}</p>
   <h2>Model context</h2><p>{modelContext(result)}</p><h2>Interpretation &amp; limitations</h2><p>{result.note} Educational estimate, not proof.</p>
   <footer>Generated locally by ShieldVex · Identity guarded</footer></section>}
 </div>
}
