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
 const[fstep,setFstep]=useState(1),[fhash,setFhash]=useState(''),[fname,setFname]=useState(''),[flinks,setFlinks]=useState([]),[flink,setFlink]=useState(''),[fconsent,setFconsent]=useState(false),[fpack,setFpack]=useState('facebook')
 async function funnelFile(f){if(!f)return;setFname(f.name);const buf=await f.arrayBuffer();const dig=await crypto.subtle.digest('SHA-256',buf);setFhash([...new Uint8Array(dig)].map(b=>b.toString(16).padStart(2,'0')).join(''));setFstep(2)}
 function evidenceText(){return `SHIELDVEX EVIDENCE PACKAGE\nGenerated: ${new Date().toISOString()}\nOriginal file: ${fname||'not provided'}\nSHA-256: ${fhash||'not computed'}\nSuspicious links:\n${flinks.length?flinks.map(l=>'- '+l).join('\n'):'- none recorded'}\nAI assessment: Not assessed in this local demo. No AI score or heatmap is claimed.\nPrivacy: processed locally in your browser; nothing uploaded by this demo.`}
 function banglaImage(doc,text,x,y,w){const c=document.createElement('canvas');const scale=3;c.width=w*scale*4;c.height=150;const g=c.getContext('2d');g.scale(scale,scale);g.font='24px "Noto Sans Bengali",sans-serif';g.fillStyle='#757068';g.fillText(text,0,30);doc.addImage(c.toDataURL('image/png'),'PNG',x,y,w,7)}
 function banglaPage(doc,lines){doc.addPage();const c=document.createElement('canvas');c.width=1240;c.height=1754;const g=c.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,1240,1754)
  g.fillStyle='#1a1815';g.font='700 44px "Noto Sans Bengali",sans-serif';g.fillText('ShieldVex',90,105)
  g.fillStyle='#c2411f';g.font='700 24px "Noto Sans Bengali",sans-serif';const tag=lines[0][0].split('·')[1]||'';g.fillText(tag.trim(),1240-90-g.measureText(tag.trim()).width,100)
  g.fillStyle='#1a1815';g.fillRect(90,140,1060,4)
  let y=215;lines.slice(1).forEach(([txt,size,bold,color],i)=>{g.font=(bold?'700 ':'400 ')+size+'px "Noto Sans Bengali",sans-serif';g.fillStyle=color||'#1a1815'
   if(i===1){g.fillStyle='#f7f5f0';g.strokeStyle='#e2ddd4';g.beginPath();g.roundRect(90,y-48,1060,150,18);g.fill();g.stroke();g.fillStyle=color||'#1a1815'}
   const words=txt.split(' ');let row='';words.forEach(wd=>{if(g.measureText(row+' '+wd).width>1000){g.fillText(row,120,y);y+=size*1.55;row=wd}else row=row?row+' '+wd:wd});g.fillText(row,120,y);y+=size*1.9
   if(i===2)y+=55})
  g.strokeStyle='#e2ddd4';g.beginPath();g.moveTo(90,1640);g.lineTo(1150,1640);g.stroke();g.fillStyle='#757068';g.font='400 22px "Noto Sans Bengali",sans-serif';g.fillText('ShieldVex · পরিচয় সুরক্ষিত · পৃষ্ঠা ১ / ১',90,1685)
  doc.addImage(c.toDataURL('image/png'),'PNG',0,0,210,297)}
 async function banglaExact(doc,kind,data){doc.addPage();const c=document.createElement('canvas');c.width=1240;c.height=1754;const g=c.getContext('2d');const F=(s,b)=>g.font=(b?'700 ':'400 ')+s+'px "Noto Sans Bengali",sans-serif'
  g.fillStyle='#fff';g.fillRect(0,0,1240,1754);g.fillStyle='#1a1815';F(44,1);g.fillText('ShieldVex',90,105)
  g.fillStyle='#c2411f';F(24,1);const tag=kind==='check'?'পরীক্ষার রিপোর্ট':'প্রমাণ প্যাকেজ';g.fillText(tag,1150-g.measureText(tag).width,100)
  g.fillStyle='#757068';F(24,0);g.fillText('রিপোর্ট '+data.id+' · '+new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})+' · Asia/Dhaka',90,150);g.fillStyle='#1a1815';g.fillRect(90,175,1060,4)
  const wrap=(txt,x,y,max,size,bold,color)=>{F(size,bold);g.fillStyle=color;let row='';txt.split(' ').forEach(wd=>{if(g.measureText(row+' '+wd).width>max){g.fillText(row,x,y);y+=size*1.55;row=wd}else row=row?row+' '+wd:wd});g.fillText(row,x,y);return y+size*1.55}
  if(kind==='check'){
   if(data.preview){const img=new Image();await new Promise(r=>{img.onload=r;img.onerror=r;img.src=data.preview});g.strokeStyle='#e2ddd4';g.lineWidth=2;g.beginPath();g.roundRect(90,215,365,460,18);g.stroke();const s=Math.min(340/img.width,435/img.height);g.drawImage(img,90+(365-img.width*s)/2,215+(460-img.height*s)/2,img.width*s,img.height*s);}
   const x=data.preview?520:90;g.fillStyle='#c2411f';F(24,1);g.fillText('ছবি পরীক্ষা',x,245);g.fillStyle='#1a1815';F(56,1);g.fillText(data.verdict,x,320)
   F(34,1);g.fillText('মডেল স্কোর '+data.score+'%',x,430);g.fillStyle='#757068';F(26,0);g.fillText('সম্ভাবনার সংকেত। প্রমাণ নয়।',x,475)
   if(data.flagged){g.fillStyle='#f7f5f0';g.strokeStyle='#e2ddd4';g.beginPath();g.roundRect(x,520,630,155,18);g.fill();g.stroke();g.fillStyle='#c2411f';F(22,1);g.fillText('পরবর্তী ধাপ',x+35,565);g.fillStyle='#1a1815';F(27,1);g.fillText('প্রমাণ তৈরি করে রিপোর্ট করুন।',x+35,610);g.fillStyle='#c2411f';F(24,0);g.fillText('shieldvex-nine.vercel.app/#funnel',x+35,650)}
   let y=790;data.rows.forEach(([k,v])=>{g.strokeStyle='#e2ddd4';g.beginPath();g.moveTo(90,y);g.lineTo(1150,y);g.stroke();g.fillStyle='#1a1815';F(27,1);g.fillText(k,90,y+42);y=wrap(v,390,y+42,760,25,0,'#757068')+28})
   g.fillStyle='#1a1815';F(36,1);g.fillText('ব্যাখ্যা ও সীমা',90,y+45);wrap('মেশিনের অনুমান ভুল হতে পারে। মানুষের যাচাই-ই সিদ্ধান্ত নেবে। উৎস, জালিয়াতি বা নিরাপত্তার প্রমাণ নয়।',90,y+100,1060,26,0,'#757068')
  }else{
   g.fillStyle='#f7f5f0';g.strokeStyle='#e2ddd4';g.beginPath();g.roundRect(90,215,1060,200,18);g.fill();g.stroke()
   g.fillStyle='#c2411f';F(24,1);g.fillText('সিদ্ধান্ত',125,270);g.fillStyle='#1a1815';F(40,1);g.fillText('মূল ছবি সংরক্ষিত। লিংক সংযুক্ত।',125,330);g.fillStyle='#757068';F(26,0);g.fillText('AI মূল্যায়ন: করা হয়নি — স্কোর দাবি নয়।',125,380)
   let y=485;data.rows.forEach(([k,v])=>{g.strokeStyle='#e2ddd4';g.beginPath();g.moveTo(90,y);g.lineTo(1150,y);g.stroke();g.fillStyle='#1a1815';F(27,1);g.fillText(k,90,y+42);y=wrap(v,430,y+42,720,24,0,'#757068')+28})
   g.fillStyle='#1a1815';F(36,1);g.fillText('সন্দেহজনক লিংক',90,y+45);y+=95;data.links.forEach((l,i)=>{g.fillStyle='#c2411f';F(26,1);g.fillText((i+1)+'.',90,y);y=wrap(l,140,y,1010,22,0,'#1a1815')+18})
   g.fillStyle='#1a1815';F(36,1);g.fillText('পদ্ধতি ও সীমা',90,y+45);wrap('হ্যাশ প্রমাণ করে ফাইলটি ছিল। অপসারণ প্ল্যাটফর্মের সিদ্ধান্ত — জমার গতি প্রতিশ্রুত, অপসারণ নয়।',90,y+100,1060,26,0,'#757068')
  }
  g.strokeStyle='#e2ddd4';g.beginPath();g.moveTo(90,1640);g.lineTo(1150,1640);g.stroke();g.fillStyle='#757068';F(22,0);g.fillText(data.id+' · ShieldVex · পরিচয় সুরক্ষিত · পৃষ্ঠা ১ / ১',90,1685)
  doc.addImage(c.toDataURL('image/png'),'PNG',0,0,210,297)}
 async function backendPdf(payload,filename){const r=await fetch(`${API}/api/report-pdf`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!r.ok)throw new Error('backend pdf '+r.status);const b=await r.blob();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;a.click();URL.revokeObjectURL(a.href)}
 async function downloadEvidence(lang='en'){try{const id='SVX-'+new Date().getFullYear()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();await backendPdf({lang,kind:'evidence',id,verdict:lang==='bn'?'মূল ছবি সংরক্ষিত। লিংক সংযুক্ত।':'Original recorded. Misuse links attached.',rows:lang==='bn'?[['মূল ফাইল',fname||'দেওয়া হয়নি'],['SHA-256',fhash||'হিসাব করা হয়নি'],['সন্দেহজনক লিংক',flinks.length+'টি'],['পদ্ধতি','ব্রাউজারে হ্যাশ · এই ডিভাইসেই'],['গোপনীয়তা','GPS বাদ · নাম গোপন']]:[['Original file',fname||'not provided'],['SHA-256',fhash||'not computed'],['Suspicious links',flinks.length+' recorded'],['Method','In-browser hash · local only'],['Privacy','GPS omitted · name redacted']],links:flinks},'shieldvex-evidence-'+id+(lang==='bn'?'-bn':'')+'.pdf');setNotice('Evidence PDF downloaded.');return}catch(e){/* fallback in-browser */}const{jsPDF}=await import('jspdf');const doc=new jsPDF({unit:'mm',format:'a4'});const id='SVX-'+new Date().getFullYear()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();const ink=[22,20,18],mut=[115,110,102],verm=[194,65,31],line=[225,220,210]
  doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(22);doc.text('ShieldVex',15,18)
  doc.setTextColor(...verm);doc.setFontSize(10);doc.text('EVIDENCE PACKAGE',195,18,{align:'right'})
  doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(`Report ${id} · ${new Date().toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})} · Asia/Dhaka`,15,26)
  doc.setDrawColor(...ink);doc.setLineWidth(.6);doc.line(15,30,195,30)
  doc.setFillColor(247,245,240);doc.setDrawColor(...line);doc.roundedRect(15,36,180,34,3,3,'FD')
  doc.setTextColor(...verm);doc.setFont('helvetica','bold');doc.setFontSize(9);doc.text('CONCLUSION',22,45)
  doc.setTextColor(...ink);doc.setFont('times','normal');doc.setFontSize(17);doc.text('Original recorded. Misuse links attached.',22,55)
  doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(11);doc.text('AI assessment: not assessed — no score claimed.',22,63)
  const rows=[['Original file',fname||'not provided'],['SHA-256',fhash||'not computed'],['Suspicious links',String(flinks.length)+' recorded'],['Method','In-browser hash · local only'],['Privacy','GPS omitted · name redacted']]
  let y=82;rows.forEach(([k,v])=>{doc.setDrawColor(...line);doc.line(15,y,195,y);doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(k,15,y+7);doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(doc.splitTextToSize(v,115),75,y+7);y+=fhash&&k==='SHA-256'?20:14})
  y+=6;doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('Suspicious links',15,y);y+=8
  if(!flinks.length){doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(11);doc.text('None recorded.',15,y+6);y+=14}
  flinks.forEach((l,i)=>{if(y>245){doc.addPage();y=20}doc.setDrawColor(...line);doc.line(15,y,195,y);doc.setTextColor(...verm);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(String(i+1)+'.',15,y+7);doc.setTextColor(...ink);doc.setFont('courier','normal');doc.setFontSize(9);const ls=doc.splitTextToSize(l,165);doc.text(ls,24,y+7);y+=8+ls.length*5})
  y+=8;if(y>235){doc.addPage();y=20}
  doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('Method & limitations',15,y);y+=8
  doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(11);doc.text(doc.splitTextToSize('Hash proves this file existed at generation time. Exact-match search finds copies, not edited fakes. Platform removal is the platform decision — filing speed is promised, removal never.',180),15,y+4)
  const pages=doc.getNumberOfPages();for(let i=1;i<=pages;i++){doc.setPage(i);doc.setDrawColor(...line);doc.line(15,282,195,282);doc.setTextColor(...mut);doc.setFontSize(9);doc.text(`${id} · ShieldVex · Identity guarded · Page ${i} of ${pages}`,15,288)}
  if(lang==='bn'){await banglaExact(doc,'evidence',{id,links:flinks,rows:[['মূল ফাইল',fname||'দেওয়া হয়নি'],['SHA-256',fhash||'হিসাব করা হয়নি'],['সন্দেহজনক লিংক',flinks.length+'টি'],['পদ্ধতি','ব্রাউজারে হ্যাশ · এই ডিভাইসেই'],['গোপনীয়তা','GPS বাদ · নাম গোপন']]});doc.deletePage(1)}
  doc.save('shieldvex-evidence-'+id+(lang==='bn'?'-bn':'')+'.pdf')}
 const PACKS={facebook:'Facebook — impersonation / non-consensual intimate imagery report. Attach evidence package, original photo hash, and suspicious URL. Official route: facebook.com/help/report',instagram:'Instagram — impersonation / NCII report via in-app Report > Bullying or harassment / Nudity. Attach evidence package and URL.',tiktok:'TikTok — report video/profile for impersonation or NCII in-app; attach evidence package and URL.',youtube:'YouTube — privacy/NCII complaint via youtube.com/report; attach evidence package and video URL.',google:'Google — de-indexing request for non-consensual explicit imagery via support.google.com/websearch; attach evidence and URLs.',pcsw_en:'PCSW (English) — Police Cyber Support for Women: state identity, incident, suspicious links, evidence hash, requested action. Verify current filing route before launch.',pcsw_bn:'PCSW (বাংলা) — আপনার পরিচয়, ঘটনার বিবরণ, সন্দেহজনক লিংক, প্রমাণের হ্যাশ ও কাঙ্ক্ষিত পদক্ষেপ লিখুন। জমা দেওয়ার আগে বর্তমান পদ্ধতি যাচাই করুন।',gd_en:'GD (English) — General Diary draft: complainant, incident date/time, platform, suspicious links, evidence hash, requested investigation.',gd_bn:'GD (বাংলা) — সাধারণ ডায়েরি খসড়া: অভিযোগকারী, ঘটনার তারিখ/সময়, প্ল্যাটফর্ম, সন্দেহজনক লিংক, প্রমাণের হ্যাশ ও তদন্তের আবেদন।'}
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
 async function createPdf(lang='en'){const{jsPDF}=await import('jspdf');const doc=new jsPDF({unit:'mm',format:'a4'});const ink=[26,24,21],mut=[118,112,104],verm=[194,65,31],line=[226,221,212]
  doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(20);doc.text('ShieldVex',15,17)
  doc.setTextColor(...verm);doc.setFontSize(9);doc.text('ANALYSIS REPORT',195,17,{align:'right'})
  doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(`Report ${result.reportId} · ${new Date(result.createdAt).toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})} · Asia/Dhaka`,15,24)
  doc.setDrawColor(...ink);doc.setLineWidth(.6);doc.line(15,28,195,28)
  let top=36
  if(result.type==='image'&&preview){try{const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=preview});doc.setDrawColor(...line);doc.setLineWidth(.4);doc.roundedRect(15,top,62,78,3,3,'S');const ratio=Math.min(58/img.width,74/img.height);const w=img.width*ratio,h=img.height*ratio;doc.addImage(preview,'JPEG',15+(62-w)/2,top+(78-h)/2,w,h);}catch(e){}}
  const x=result.type==='image'&&preview?88:15
  doc.setTextColor(...verm);doc.setFont('helvetica','bold');doc.setFontSize(9);doc.text(result.type.toUpperCase()+' SCREENING',x,top+4)
  doc.setTextColor(...ink);doc.setFont('times','normal');doc.setFontSize(26);doc.text(doc.splitTextToSize(assessment(result),105),x,top+15)
  doc.setFont('helvetica','bold');doc.setFontSize(14);doc.text((result.type==='image'?'Model score ':'Risk score ')+pct(result)+'%',x,top+38)
  doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(11);doc.text(flagged(result)?'High likelihood signal. Not proof.':'Lower likelihood signal. Not a guarantee.',x,top+45)
  if(flagged(result)){doc.setFillColor(247,245,240);doc.setDrawColor(...line);doc.roundedRect(x,top+52,107,26,3,3,'FD');doc.setTextColor(...verm);doc.setFont('helvetica','bold');doc.setFontSize(8);doc.text('NEXT STEP',x+6,top+59);doc.setTextColor(...ink);doc.setFontSize(10);doc.text('Build evidence package and file takedown.',x+6,top+65);doc.setTextColor(...verm);doc.setFont('helvetica','normal');doc.textWithLink('shieldvex-nine.vercel.app/#funnel',x+6,top+72,{url:'https://shieldvex-nine.vercel.app/#funnel'})}
  let y=132
  const rows=[['Input',reportInput(result)],['Indicators',result.indicators?.length?result.indicators.join('; '):'No simple pattern indicators reported'],['Model',modelContext(result)],['Privacy','Message text / URL path excluded']]
  rows.forEach(([k,v])=>{doc.setDrawColor(...line);doc.line(15,y,195,y);doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(k,15,y+7);doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(10);const ls=doc.splitTextToSize(v,118);doc.text(ls,62,y+7);y+=Math.max(14,ls.length*5+8)})
  y+=8;doc.setTextColor(...ink);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('Interpretation & limitations',15,y);y+=8
  doc.setTextColor(...mut);doc.setFont('helvetica','normal');doc.setFontSize(11);doc.text(doc.splitTextToSize((result.note||'This automated estimate can be wrong.')+' Human review decides. Not proof of origin, fraud, or safety. Lower score does not guarantee safety.',180),15,y+4)
  doc.setDrawColor(...line);doc.line(15,282,195,282);doc.setTextColor(...mut);doc.setFontSize(9);doc.text(`${result.reportId} · ShieldVex · Identity guarded · Page 1 of 1`,15,288)
  if(lang==='bn'){await banglaExact(doc,'check',{id:result.reportId,preview:result.type==='image'?preview:'',file:result.inputReference||'',verdict:flagged(result)?'AI-তৈরি মনে হচ্ছে':'আসল মনে হচ্ছে',score:pct(result),flagged:flagged(result),rows:[['ইনপুট',result.inputReference||'ছবি'],['সংকেত',result.indicators?.length?result.indicators.join('; '):'সাধারণ সংকেত নেই'],['মডেল','CIFAKE CNN · 32x32 আসল ও AI ছবিতে শেখানো'],['গোপনীয়তা','বার্তা / URL পথ বাদ']]});doc.deletePage(1)}
  return{doc,filename:`shieldvex-report-${result.reportId.toLowerCase()}${lang==='bn'?'-bn':''}.pdf`,blob:doc.output('blob')}}
 async function downloadPdf(lang='en'){try{let img='';if(result.type==='image'&&file){img=await new Promise(res=>{const url=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const s=Math.min(1,900/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',0.85))};im.onerror=()=>res('');im.src=url})}await backendPdf({lang,kind:'check',id:result.reportId,verdict:lang==='bn'?(flagged(result)?'AI-তৈরি মনে হচ্ছে':'আসল মনে হচ্ছে'):assessment(result),score:String(pct(result)),image:img,rows:lang==='bn'?[['ইনপুট',result.inputReference||'ছবি'],['সংকেত',result.indicators?.length?result.indicators.join('; '):'সাধারণ সংকেত নেই'],['মডেল','CIFAKE CNN'],['গোপনীয়তা','বার্তা / URL পথ বাদ']]:[['Input',reportInput(result)],['Indicators',result.indicators?.length?result.indicators.join('; '):'No simple pattern indicators reported'],['Model',modelContext(result)],['Privacy','Message text / URL path excluded']]},`shieldvex-report-${result.reportId.toLowerCase()}${lang==='bn'?'-bn':''}.pdf`);setNotice('One-page PDF report downloaded.')}catch(e){try{const p=await createPdf(lang);p.doc.save(p.filename);setNotice('One-page PDF report downloaded.')}catch(e2){setError(`Could not create PDF report: ${e2.message}`)}}}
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
     <div><button onClick={()=>{setNotice('Print dialog opened.');setTimeout(()=>window.print(),80)}}>Print</button><button onClick={()=>downloadPdf('en')}>PDF EN</button><button onClick={()=>downloadPdf('bn')}>PDF বাংলা</button><button onClick={shareReport}>Share</button></div></div>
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
  <section id="funnel" className="band funnel"><span className="contact-kicker">STOP FUNNEL · LOCAL DEMO</span><h2>Find copies. Build evidence. <em>File the report.</em></h2>
   <div className="fsteps">{['1 · Upload original','2 · Suspicious links','3 · Evidence package','4 · Takedown packages'].map((s,i)=><button key={s} className={fstep===i+1?'fstep on':'fstep'} onClick={()=>setFstep(i+1)}>{s}</button>)}</div>
   {fstep===1&&<div className="fpanel"><p>Your original photo is hashed in your browser (SHA-256). Nothing is uploaded by this demo.</p><label className="fbtn">Choose original photo<input type="file" accept="image/*" hidden onChange={e=>funnelFile(e.target.files?.[0])}/></label>{fhash&&<p className="fhash">{fname}<br/>{fhash}</p>}</div>}
   {fstep===2&&<div className="fpanel"><p>Add suspicious links you found, or consent to a public-web scan when the scan service is connected. Exact-match search finds copies, not edited fakes. A scan needs a public URL, so zero-storage does not apply to scanning.</p>
    <label className="fcheck"><input type="checkbox" checked={fconsent} onChange={e=>setFconsent(e.target.checked)}/> I consent to a public-web scan of this photo when connected</label>
    <div className="frow"><input value={flink} onChange={e=>setFlink(e.target.value)} placeholder="Paste suspicious link"/><button className="fbtn" onClick={()=>{if(flink.trim()){setFlinks([...flinks,flink.trim()]);setFlink('')}}}>Add link</button></div>
    <button className="fbtn ghost" onClick={()=>setFlinks([...flinks,'DEMO example — not a real result: https://example.com/suspicious-copy'])}>Add labelled demo link</button>
    {flinks.map((l,i)=><p key={i} className="flink">{l}</p>)}<button className="fbtn" onClick={()=>setFstep(3)}>Continue to evidence</button></div>}
   {fstep===3&&<div className="fpanel"><pre className="fevidence">{evidenceText()}</pre><button className="fbtn" onClick={()=>downloadEvidence('en')}>Evidence PDF EN</button><button className="fbtn ghost" onClick={()=>downloadEvidence('bn')}>Evidence PDF বাংলা</button><button className="fbtn ghost" onClick={()=>setFstep(4)}>Continue to takedown</button></div>}
   {fstep===4&&<div className="fpanel"><div className="frow"><select value={fpack} onChange={e=>setFpack(e.target.value)}>{Object.keys(PACKS).map(k=><option key={k} value={k}>{k}</option>)}</select><button className="fbtn" onClick={()=>navigator.clipboard?.writeText(PACKS[fpack]+'\n\n'+evidenceText())}>Copy package</button></div><pre className="fevidence">{PACKS[fpack]}</pre><p className="honest">Templates only — verify official filing routes before launch. ShieldVex promises filing speed, never platform removal.</p></div>}
  </section>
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
    <div className="price reveal"><h3>Aritra Dev Tirtha</h3><p>Team Lead &amp; Business Strategy — roadmap, unit economics, partnerships.</p><a className="team-mail" href="mailto:aritradev222@gmail.com">aritradev222@gmail.com</a></div>
    <div className="price reveal"><h3>Samir Bin Abdul Karim</h3><p>Marketing &amp; GTM — Reels engine, creator seeding, outreach.</p><a className="team-mail" href="mailto:not.samir.00@gmail.com">not.samir.00@gmail.com</a></div>
    <div className="price reveal"><h3>Ashabul Yamin Tuhin</h3><p>AI &amp; Backend Engineer — Photo Guard, verification models, serverless GPU.</p><a className="team-mail" href="mailto:ashabulyamintuhin@gmail.com">ashabulyamintuhin@gmail.com</a></div>
    <div className="price reveal"><h3>Wahed Chowdhury Shawn</h3><p>Full-Stack Developer — web UI, zero-storage pipeline, bKash checkout.</p><a className="team-mail" href="mailto:wahedchowdhuryshawn@gmail.com">wahedchowdhuryshawn@gmail.com</a></div>
   </div>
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
