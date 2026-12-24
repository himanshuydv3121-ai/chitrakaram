/* Makes the two user-manual PDFs (English and Hindi) from the About page's print layout.
   Run after you change js/manual-data.js:
     npm i playwright        (once)
     npx playwright install chromium   (once)
     python3 -m http.server 8765 &     (from the repo folder)
     node scripts/make-manual-pdf.js
   Needs internet for the Google Fonts (Hindi text). Output: manual/chitrakaram-user-manual-en.pdf and -hi.pdf */
const {chromium}=require('playwright');
const BASE=process.env.BASE||'http://localhost:8765';
(async()=>{const b=await chromium.launch();
 for(const lang of ['en','hi']){
  const p=await b.newPage();await p.goto(BASE+'/about.html?print='+lang,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
  await p.pdf({path:'manual/chitrakaram-user-manual-'+lang+'.pdf',format:'A4',printBackground:true,margin:{top:'16mm',bottom:'18mm',left:'14mm',right:'14mm'},displayHeaderFooter:true,
   headerTemplate:'<span></span>',footerTemplate:'<div style="width:100%;font-size:8px;color:#666;text-align:center;font-family:sans-serif">Chitrakaram user manual &middot; page <span class="pageNumber"></span> of <span class="totalPages"></span></div>'});
  console.log('wrote manual/chitrakaram-user-manual-'+lang+'.pdf');await p.close();}
 await b.close();})();
