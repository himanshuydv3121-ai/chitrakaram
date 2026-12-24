/* Feature registry: one row per tool. Tier is FREE for everything (the whole site is free).
   status: working | partial | planned | skipped (paid AI service, not built)
   test:   auto = covered by the automated browser tests, manual = needs checking live, none = not tested yet */
(function(){
const PW=window.PW,$=PW.$;
const R=[];
const add=(id,name,cat,desc,status,lib,ui,be,test)=>R.push({id,name,cat,desc,tier:status==='skipped'?'AI (not offered)':'FREE',status,lib:lib||'None (browser canvas)',ui:ui||'Panel',be:be||'None',test:test||'none'});
const C='Canvas',A='Adjust',F='Effects',RT='Retouch',P='Paint',TX='Text',S='Shapes & assets',M='Media',X='Export & share',W='Workspace',AI='AI tools';
/* core editing */
add('move','Move / select','Core','Select, drag, resize, rotate and multi-select layers','working','','Toolbar tool','','auto');
add('crop','Crop','Core','Crop the canvas with ratio presets and thirds guide','working','','Toolbar tool + options','','auto');
add('rotate','Rotate and flip','Core','Rotate any layer by degrees and flip horizontally or vertically','working','','Properties panel','','auto');
add('straighten','Straighten','Core','Fine rotation of a picture','working','','Properties panel','','manual');
add('resize','Canvas size and Magic Resize','Core','Resize the canvas with anchor, or convert one design to many formats','working','JS zip writer','Dialog','Supabase (save copies)','auto');
add('rsel','Rectangle select','Core','Limit brushes, retouch and fills to an area','working','','Toolbar tool','','auto');
add('trim','Trim transparent edges','Core','Remove empty margins around a design','working','','Image menu','','manual');
add('persp','Perspective correction','Core','Straighten tilted photos and documents','working','','Image > Perspective crop…','','auto');
add('undo','Undo and redo','Core','Full history for every edit','working','','Top bar, Ctrl+Z','','auto');
add('autosave','Autosave and restore','Core','Local autosave and restore prompt','working','IndexedDB','Dialog','','auto');
add('keys','Keyboard shortcuts','Core','Tool keys, rebindable in Settings','working','','Settings','','auto');
/* adjust */
['Brightness','Contrast','Exposure','Saturation','Hue','Temperature','Vibrance','Tint','Highlights','Shadows','Whites','Blacks','Sharpen'].forEach(n=>add('adj_'+n.toLowerCase(),n,A,'Slider for '+n.toLowerCase()+', non-destructive','working','','Adjust panel','','auto'));
add('levels','Levels','Adjust','Black, white and gamma points','working','','Adjust panel','','auto');
add('curves','Curves','Adjust','Tone curve with draggable points','working','','Adjust panel','','manual');
add('hsl','HSL colour mixer','Adjust','Hue, saturation and lightness per colour range','working','','Adjust panel','','auto');
add('cbal','Colour balance','Adjust','Shadow, midtone and highlight colour shifts','working','','Adjust panel','','manual');
add('cgrade','Colour grading','Adjust','Tint shadows and highlights separately','working','','Adjust panel','','manual');
add('autoenh','Auto enhance','Adjust','One-click levels, contrast and vibrance from the picture histogram','working','','Adjust panel / Ctrl+K','','manual');
add('bw','Black and white, sepia, duotone','Adjust','Tone conversions','working','','Filters','','auto');
/* effects */
add('filters','Filter presets','Effects','19 one-click looks, plus a library of 146 looks in 19 categories','working','','Filters panel','','auto');
add('filterlib','Filter library: strength, favourites, my looks','Effects','Hover preview, strength slider, favourites and saved custom looks','working','','Filters panel > Filter library','','auto');
add('lutimport','Colour LUT import (.cube)','Effects','Load a 3D .cube LUT with a strength slider','working','','Filters panel > Colour LUT','','auto');
add('blur','Blur, motion and radial blur','Effects','Gaussian, directional and radial blur','working','','Effects panel','','manual');
add('noise','Noise, grain, vignette','Effects','Film grain, luminance noise and vignette','working','','Effects panel','','manual');
add('glitch','Glitch and chromatic aberration','Effects','RGB split and slice glitch','working','','Effects panel','','manual');
add('light','Light leak, lens flare, bokeh','Effects','Light overlays with position and hue','working','','Effects panel','','manual');
add('texture','Texture overlays','Effects','Paper, canvas and dust textures','working','','Effects panel','','manual');
add('glow','Glow and drop shadow','Effects','Layer glow and shadow','working','','Properties panel','','auto');
add('blend','Blend modes and masks','Effects','Multiply, screen, overlay and more; shape masks','working','','Properties panel','','auto');
add('clipmask','Clipping masks','Effects','Clip one layer to another','working','','Layer > Clip to layer below','','auto');
add('adjlayer','Adjustment layers','Effects','Adjustments as separate editable layers','working','','Layer > New adjustment layer','','auto');
/* retouch */
[['heal','Spot heal'],['clone','Clone stamp'],['smooth','Skin smoothing'],['redeye','Red eye removal'],['liquify','Liquify'],['dodge','Dodge'],['burn','Burn'],['sponge','Sponge'],['smudge','Smudge'],['whiten','Teeth whitening'],['eyes','Eye enhance']].forEach(([i,n])=>add('rt_'+i,n,RT,n+' brush on the selected picture','working','','Retouch options','','auto'));
add('patch','Patch tool','Retouch','Replace an area with a chosen source area','working','','Patch tool in the toolbar','','auto');
add('facedet','Face-aware retouch (face shape, eye size, skin tone)','Retouch','Needs face detection','planned','Face detection model','','','none');
/* paint */
[['brush','Brush'],['eraser','Eraser'],['pencil','Pencil'],['airbrush','Airbrush'],['bucket','Paint bucket'],['gradient','Gradient'],['picker','Colour picker']].forEach(([i,n])=>add('p_'+i,n,P,n+' with size, opacity and colour','working','','Toolbar tool + options','','auto'));
/* remove */
add('bgrem','Background remover (colour based)','Remove','Removes plain backgrounds by colour','partial','','Remove panel','','manual');
add('magic','Magic eraser','Remove','Erase similar colours with one click','working','','Retouch options','','auto');
add('objrem','Object remover','Remove','Paint over an object to fill it from its surroundings','partial','','Retouch options','','manual');
/* text */
add('text','Text layers','Text','Fonts, size, spacing, line height, alignment, colour, stroke, shadow','working','Google Fonts','Text tab + properties','','auto');
add('fonts','Font library','Text','Large font list with search','working','Google Fonts','Text tab','','auto');
add('fontup','Upload your own font','Text','Use a .ttf / .otf file','planned','','','','none');
add('textwarp','Text warp and masking','Text','Curved text and text-filled images','planned','','','','none');
add('fontpair','Font pairing suggestions','Text','Matching heading and body fonts','planned','','','','none');
/* shapes & assets */
add('shapes','Shape library','Assets','30 vector shapes, draggable','working','','Shapes tab','','auto');
add('stickers','Stickers and icons','Assets','430+ searchable stickers in 31 categories, plus emoji','working','','Stickers tab','','auto');
add('frames','Frames and borders','Assets','Borders, photo frames and 15 decorative frames','working','','Frames tab','','auto');
add('bgs','Backgrounds','Assets','Solid, gradient and pattern backgrounds, transparent option','working','','Backgrounds tab','','auto');
add('uploads','Uploads and drag and drop','Assets','Drop files onto the canvas or drag from the Uploads tab','working','','Uploads tab','','auto');
add('stock','Stock photos (Pexels and Pixabay)','Assets','Search free photos, click or drag into the design. Switched off for now: Pixabay previews are not loading. Needs Pixabay approval or the Pexels key','planned','Pexels API, Pixabay API','Photos tab','Edge Function stock-search (keys are secrets)','auto');
add('stockvid','Stock video','Assets','Video layers are not supported yet','planned','','','','none');
add('music','Music and audio','Assets','Needs a licensed audio source and audio export','skipped','','','','none');
add('brandkit','Brand kit','Assets','Save your logo, colours and fonts once, then apply them to any template (optionally automatically). Stored on this device','working','','Editor > Brand tab','','auto');
add('tfilters','Template filters: occasion, language, size, colour','Templates','Filter templates by occasion, language, size and colour, with the filters kept in the page address','working','','Templates page and editor Templates tab','','auto');
add('tfav','Favourites and recently used templates','Templates','Star a template to keep it, and reopen recently used ones. Syncs across devices after login','working','','Star on every template card','Supabase (profile settings)','auto');
add('tpacks','Template packs','Templates','Related templates grouped, e.g. LinkedIn Productivity with 10 sections','working','','Templates page > Packs','','auto');
add('linkedin','LinkedIn post templates (100)','Templates','100 editable LinkedIn cards on AI and digital productivity (1080x1350)','working','','Templates > Packs > LinkedIn Productivity','','auto');
add('fest','Festival calendar','Templates','Homepage promotes templates for the next Indian festivals and events. Moving festival dates need a yearly update in js/festivals.js','working','','Homepage > Coming up','','auto');
add('qedit','Quick edit on phones','Core','Tap a text block, type, Download: three taps','working','','Phone editor, top bar toggle','','auto');
add('vhist','Version history','Core','Browse this session\'s undo steps and restore saved versions; warns before leaving with unsaved work; quiet cloud re-save for designs in My designs','working','IndexedDB','Top bar > History','Supabase (My designs)','auto');
add('mockup','Mockups','Assets','Place a design on a device or product','planned','','','','none');
add('grids','Collage grids','Assets','Photo collage layouts','working','','Collage page','','auto');
/* workspace */
add('align','Align, distribute, groups','Workspace','Alignment, spacing, grouping, layer order','working','','Properties + context menu','','auto');
add('guides','Rulers, guides and snapping','Workspace','Drag guides, snap to edges and centres','working','','Canvas','','auto');
add('clip','Copy, cut and paste layers','Workspace','Layer clipboard and paste from the system clipboard','working','','Edit menu','','auto');
add('pages','Multi-page designs','Workspace','Several pages in one design and multi-page PDF','planned','','','','none');
/* export & cloud */
add('export','Export dialog','Export and share','PNG, JPG, WebP, PDF, scale, quality, transparency, size estimate','working','jsPDF (CDN)','Dialog','','auto');
add('project','Project files','Export and share','Save and open .chitrakaram project files','working','','File menu','','auto');
add('cloud','Cloud save and My designs','Export and share','Save designs to your account and open them on any device','working','Supabase','Top bar','Supabase tables + RLS','manual');
add('publish','Publish as template','Export and share','Share a design as a member template','working','Supabase','Top bar','Supabase + RLS','manual');
add('share','Share link','Export and share','View-only link to a snapshot, with Edit my own copy','working','Supabase','Top bar','Supabase table design_shares + RPC','manual');
add('toolsearch','Find a tool','Core','Search every tool and get its path; opens the panel and highlights the control','working','','Top bar / Ctrl+K','','auto');
add('manual','User manual','Core','English and Hindi guide on About, with printable PDFs','working','','About page','manual/*.pdf from scripts/make-manual-pdf.js','manual');
add('likes','Template likes','Export and share','Like templates','working','Supabase','Template cards','Supabase + RLS','manual');
/* AI */
PW.registry=R;

/* Help > Feature list dialog */
function boot(){
  const E=PW.E;if(!E||!E.menus){setTimeout(boot,80);return;}
  const dlg=document.createElement('dialog');dlg.id='regDlg';dlg.style.cssText='max-width:1100px;width:96vw;border-radius:14px;padding:0;background:var(--card,#191a1e);color:var(--ink,#eee);border:1px solid var(--line,#333)';
  dlg.innerHTML='<div style="padding:16px"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0;flex:1">Feature list</h3><input id="regQ" type="search" placeholder="Search tools" style="padding:8px;border-radius:9px;border:1px solid var(--line,#333);background:var(--bg2,#1d1f23);color:inherit"><select id="regS" style="padding:8px;border-radius:9px;border:1px solid var(--line,#333);background:var(--bg2,#1d1f23);color:inherit"><option value="">All</option><option>working</option><option>partial</option><option>planned</option><option>skipped</option></select><button type="button" id="regX" class="btn">Close</button></div><p id="regN" class="hint"></p><div style="overflow:auto;max-height:68vh"><table id="regT" style="width:100%;border-collapse:collapse;font-size:.8rem"></table></div></div>';
  document.body.appendChild(dlg);
  const T=$('#regT',dlg),N=$('#regN',dlg),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function draw(){const q=$('#regQ',dlg).value.toLowerCase(),st=$('#regS',dlg).value,rows=R.filter(r=>(!st||r.status===st)&&(!q||(r.name+r.cat+r.desc+r.id).toLowerCase().includes(q)));
    const cnt=k=>R.filter(r=>r.status===k).length;N.textContent=R.length+' tools: '+cnt('working')+' working, '+cnt('partial')+' partial, '+cnt('planned')+' planned, '+cnt('skipped')+' not offered. Showing '+rows.length+'.';
    T.innerHTML='<tr style="text-align:left;position:sticky;top:0;background:var(--card,#191a1e)">'+['ID','Tool','Category','Description','Tier','Status','Library or API','UI','Backend','Testing'].map(h=>'<th style="padding:6px;border-bottom:1px solid var(--line,#333)">'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+[r.id,r.name,r.cat,r.desc,r.tier,r.status,r.lib,r.ui,r.be,r.test==='auto'?'automated':r.test==='manual'?'needs live check':'not tested'].map(v=>'<td style="padding:6px;border-bottom:1px solid var(--line,#2a2a2a);vertical-align:top">'+esc(v)+'</td>').join('')+'</tr>').join('');}
  $('#regQ',dlg).oninput=draw;$('#regS',dlg).onchange=draw;$('#regX',dlg).onclick=()=>dlg.close();
  const hm=E.menus.find(m=>m[0]==='Help');if(hm){hm[1].push(['Feature list…',()=>{draw();dlg.showModal();}]);E.renderMenus();}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
