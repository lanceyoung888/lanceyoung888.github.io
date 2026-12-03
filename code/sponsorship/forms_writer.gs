// Sponsor proposal writer for WashU Racing. Written by Claude to Lance Young's spec and rules.
// Published copy: Drive IDs and people's names replaced with placeholders. Logic unchanged.
// WUFR sponsor-form writer v2 (WUGO question layout, WUFR-27 doc template). Installed October 26, 2026.
// Run "runQueue": reads every .json in forms/_queue, writes the form doc, updates the hub, moves the json to _queue/done.
// Run "testBuild": builds a sample form into forms/_test (no hub update) to check the template.
function runQueue(){ return processQueue(); }

// ---- Settings: fill these in for your own Drive ----
var TEMPLATE='YOUR_TEMPLATE_DOC_ID';   // the proposal template doc
var FOLDER='YOUR_FORMS_FOLDER_ID';    // forms folder with _queue inside
var HUB='YOUR_TRACKER_SHEET_ID';       // the sponsorship tracker
var CONTACT='Team contact name';
// ----------------------------------------------------
var TYPES=['Monetary Sponsorship','In-Kind Donations (Services)','Gift Card Donation','Corporate / Vendor Discount','Materials Donation (Physical Items)','Volunteer / Labor Sponsorship'];
// [question fragment, field key], in WUGO order
var Q=[['What is the total amount of cash','cash_amount'],['What is the total value of the in-kind donation','inkind_value'],['What is the total dollar amount in gift cards','giftcard_amount'],['What is the total value of the discount, materials donation','combined_value'],
  ['How would the additional funding support','funding_support'],['What is the specific need from your group','specific_need'],['Provide specific details on what the sponsor is seeking','seeking_return'],['What is the specific equipment or physical items','equipment'],
  ['Legal name of the Company','legal_name'],['Website of the Company','website'],['Mission of the Company','mission'],['What about this company, is important','mission_importance'],['What would the sponsor/donor receive','sponsor_receives'],['Why has your student group chosen','why_company'],
  ['Have you already had communication','communicated'],['Copy & Paste the text of the conversation','conversation'],['When would you plan to approach','approach'],['Please provide any additional relevant details','additional']];
// Questions that stay in the doc only when their field has an answer
var COND={cash_amount:1,inkind_value:1,giftcard_amount:1,combined_value:1,equipment:1,conversation:1,approach:1};
// Template instruction notes removed from every finished form
var NOTES=['Sections and questions follow the WUGO form','means required on WUGO','WUGO ticks In-Kind by default','Discount, Materials or Volunteer alone','Examples: advertising, logo placement','Be very specific: logo placement','Or upload a PDF of the conversation','Paste these standard paragraphs'];
var STD0='WashU Racing designs, builds, tests';
var ET=DocumentApp.ElementType;

function txtOf(c){ var t=c.getType(); if(t==ET.PARAGRAPH) return c.asParagraph().getText(); if(t==ET.LIST_ITEM) return c.asListItem().getText(); return ''; }
function findIdx(b,frag){ var n=b.getNumChildren(); for(var i=0;i<n;i++){ if(txtOf(b.getChild(i)).indexOf(frag)>=0) return i; } return -1; }
function isBoundary(c){ if(c.getType()!=ET.PARAGRAPH) return true; var p=c.asParagraph(); if(p.getHeading()!=DocumentApp.ParagraphHeading.NORMAL) return true;
  var t=p.getText(); if(t==='') return false; if(p.editAsText().isBold(0)) return true; if(t.indexOf(STD0)==0) return true; return false; }
function regionEnd(b,i){ var n=b.getNumChildren(); var j=i+1; while(j<n && !isBoundary(b.getChild(j))) j++; return j; }
function styleAns(p){ p.setHeading(DocumentApp.ParagraphHeading.NORMAL); p.setSpacingBefore(0); p.setSpacingAfter(4); p.setIndentStart(0); p.setIndentFirstLine(0);
  var t=p.editAsText(); if(p.getText().length){ t.setBold(false); t.setItalic(false); t.setUnderline(false); t.setLinkUrl(null); t.setFontFamily('Roboto'); t.setFontSize(11); t.setForegroundColor('#000000'); } }
// Replace the answer under a question (empty arr just clears it)
function setAnswer(b,frag,arr,L){ var i=findIdx(b,frag); if(i<0){ L.push('MISS '+frag.substring(0,30)); return; } var e=regionEnd(b,i);
  for(var k=e-1;k>i;k--) b.removeChild(b.getChild(k));
  for(var k2=arr.length-1;k2>=0;k2--){ var p=b.insertParagraph(i+1,arr[k2]); styleAns(p); } }
function removeQ(b,frag){ var i=findIdx(b,frag); if(i<0) return; var e=regionEnd(b,i); for(var k=e-1;k>=i;k--) b.removeChild(b.getChild(k)); }
function removeNotes(b){ for(var i=0;i<NOTES.length;i++){ var j=findIdx(b,NOTES[i]); if(j>=0) b.removeChild(b.getChild(j)); } }
function stripIf(b){ var n=b.getNumChildren(); for(var i=0;i<n;i++){ var c=b.getChild(i); if(c.getType()!=ET.PARAGRAPH) continue; var m=c.asParagraph().getText().match(/^If [^:]+: /); if(m) c.asParagraph().editAsText().deleteText(0,m[0].length-1); } }
function setTypes(b,tk,L){ var s=findIdx(b,'Select the Sponsorship Type(s)'); if(s<0){ L.push('MISS types'); return; } var e=s+1; while(e<b.getNumChildren() && b.getChild(e).getType()==ET.LIST_ITEM) e++;
  for(var j=e-1;j>s;j--){ var li=b.getChild(j); var t=li.asListItem().getText().trim(); if(tk.indexOf(t)>=0){ var p=b.insertParagraph(j,t); styleAns(p); } b.removeChild(li); } }
function ticks_(it){ return [].concat(it.ticks||it.tick||[]); }
function esc_(s){ return String(s).replace(/\\/g,'\\\\').replace(/\$/g,'\\$'); }
function txt_(v){ return [].concat(v==null?[]:v).join(' '); }
function words_(v){ var t=txt_(v).trim(); return t?t.split(/\s+/).length:0; }
function paras(v){ var a=[].concat(v||[]); var out=[]; for(var i=0;i<a.length;i++){ var parts=String(a[i]).split(/\n\s*\n/); for(var j=0;j<parts.length;j++){ var t=parts[j].trim(); if(t) out.push(t); } } return out; }
function fdir(parent,name){ var it=parent.getFoldersByName(name); return it.hasNext()?it.next():parent.createFolder(name); }
function existing(folder,name){ var it=folder.getFilesByName(name); while(it.hasNext()){ var x=it.next(); if(!x.isTrashed()&&x.getMimeType()==MimeType.GOOGLE_DOCS) return x; } return null; }
function longDate(){ return Utilities.formatDate(new Date(),'America/Chicago','MMMM d, yyyy'); }

function fill(b,it,L){ var f=it.f||{}; var contacted=it.contacted===true;
  for(var i=0;i<Q.length;i++){ var frag=Q[i][0], key=Q[i][1];
    if(key=='communicated'){ setAnswer(b,frag,[contacted?'Yes':'No'],L); continue; }
    if(key=='conversation' && !contacted){ removeQ(b,frag); continue; }
    if(key=='approach' && contacted){ removeQ(b,frag); continue; }
    var arr=paras(f[key]);
    if(COND[key] && !arr.length){ removeQ(b,frag); continue; }
    setAnswer(b,frag,arr,L); } }

function buildForm(it,L,folder){ folder=folder||DriveApp.getFolderById(FOLDER);
  if(it.replace_id){ var old=DriveApp.getFileById(it.replace_id); if(old.getParents().next().getId()==FOLDER) old.moveTo(fdir(DriveApp.getFolderById(FOLDER),'_old versions')); }
  var ex=existing(folder,it.name); if(ex){ L.push('EXISTS '+it.name); return ex; }
  var nf=DriveApp.getFileById(TEMPLATE).makeCopy(it.name, folder);
  var d=DocumentApp.openById(nf.getId()); var b=d.getBody();
  b.replaceText('Prepared by: \\[Name\\]','Prepared by: '+esc_(it.by||CONTACT));
  b.replaceText('Date: \\[Date\\]','Date: '+esc_(it.date||longDate()));
  b.replaceText('\\[Company\\] Sponsorship Proposal',esc_(it.company||it.hub||'')+' Sponsorship Proposal');
  removeNotes(b); setTypes(b,ticks_(it),L); fill(b,it,L); stripIf(b);
  d.saveAndClose(); L.push('DOC '+it.name); return nf; }

function link(name,id){ return SpreadsheetApp.newRichTextValue().setText(name).setLinkUrl('https://docs.google.com/document/d/'+id+'/edit?usp=sharing').build(); }
function rowOf(sh,name){ var v=sh.getRange(1,1,sh.getLastRow(),1).getValues(); for(var i=2;i<v.length;i++){ if(String(v[i][0]).trim().toLowerCase()==String(name).trim().toLowerCase()) return i+1; } return -1; }
function hubRow(it,doc,L){ var sh=SpreadsheetApp.openById(HUB).getSheetByName('Prospective'); var r=rowOf(sh,it.hub);
  if(r<0){ sh.insertRowBefore(3); sh.getRange(4,1,1,sh.getLastColumn()).copyTo(sh.getRange(3,1,1,sh.getLastColumn()),SpreadsheetApp.CopyPasteType.PASTE_FORMAT,false); sh.getRange(4,1,1,sh.getLastColumn()).copyTo(sh.getRange(3,1,1,sh.getLastColumn()),SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION,false); r=3; sh.getRange(3,1).setValue(it.hub); sh.getRange(3,2).setValue(it.contacted?'Reached Out':'Not Contacted'); }
  var h=it.h||{}; sh.getRange(r,3).setValue(it.status=='review_ready'?'Review Ready':'Info Needed');
  if(h.subsystem) sh.getRange(r,5).setValue(h.subsystem); if(h.contribution_type) sh.getRange(r,8).setValue(h.contribution_type);
  sh.getRange(r,9).setRichTextValue(link(it.name,doc.getId()));
  sh.getRange(r,10,1,4).setValues([[h.contact_name||'',h.contact_role||'',h.contact_info||'',h.notes||'']]); L.push('HUB row '+r+' '+it.hub); }

function processQueue(){ if(false){DriveApp.getRootFolder().createFile('a','b');}
  var L=[]; var root=DriveApp.getFolderById(FOLDER); var q=fdir(root,'_queue'); var done=fdir(q,'done'); var t0=new Date().getTime(); var files=q.getFiles(); var cnt=0;
  while(files.hasNext()){ if(new Date().getTime()-t0>280000){ L.push('TIMEOUT, run again'); break; } var fl=files.next(); if(fl.getName().indexOf('.json')<0) continue;
    try{ var it=JSON.parse(fl.getBlob().getDataAsString()); var bad=checkItem(it); if(bad.length){ L.push('CHECK FAIL '+fl.getName()+': '+bad.join(', ')); fl.moveTo(fdir(q,'rejected')); continue; } if(it.patch_id){ patchForm(it,L); } else { var doc=buildForm(it,L); if(it.hub) hubRow(it,doc,L); } fl.moveTo(done); cnt++; }catch(e){ L.push('ERR '+fl.getName()+' '+e); } }
  L.push('processed '+cnt); Logger.log(L.join('\n')); }

// ---- Format and length check (patch files are checked only on the fields they include) ----
var CAP={legal_name:20,website:12,mission:45,mission_importance:50,sponsor_receives:45,why_company:50,approach:45,cash_amount:40,inkind_value:40,giftcard_amount:40,combined_value:40,equipment:60,funding_support:45,specific_need:35,seeking_return:45,additional:80};
var REQ=['legal_name','website','mission','mission_importance','sponsor_receives','why_company','funding_support','specific_need','seeking_return'];
function checkItem(it){ var bad=[]; var f=it.f||{}; var partial=!!it.patch_id; var tk=ticks_(it);
  if(!partial){ if(!tk.length) bad.push('no ticks'); for(var a=0;a<tk.length;a++){ if(TYPES.indexOf(tk[a])<0) bad.push('bad tick '+tk[a]); }
    for(var i=0;i<REQ.length;i++){ if(!txt_(f[REQ[i]]).trim()) bad.push('empty '+REQ[i]); }
    var need={'Monetary Sponsorship':'cash_amount','In-Kind Donations (Services)':'inkind_value','Gift Card Donation':'giftcard_amount','Materials Donation (Physical Items)':'equipment'};
    for(var k0 in need){ if(tk.indexOf(k0)>=0 && !txt_(f[need[k0]]).trim()) bad.push('empty '+need[k0]); }
    if(it.contacted===true){ if(!txt_(f.conversation).trim()) bad.push('empty conversation'); } else { if(!txt_(f.approach).trim()) bad.push('empty approach'); if(txt_(f.conversation).trim()) bad.push('conversation given but contacted is false'); }
    if(!/_(review_ready|info_needed)$/.test(String(it.name||''))) bad.push('name suffix'); }
  else if(it.ticks||it.tick) bad.push('ticks cannot be patched, use replace_id');
  for(var k in CAP){ if(!(k in f)) continue; if(words_(f[k])>CAP[k]) bad.push(k+' too long ('+words_(f[k])+'>'+CAP[k]+' words)'); }
  var keys=Object.keys(f).filter(function(k){ return k!='conversation'; });
  var t=' '+keys.map(function(k){ return txt_(f[k]); }).join(' ').toLowerCase()+' ';
  var all=' '+Object.keys(f).map(function(k){ return txt_(f[k]); }).join(' ').toLowerCase()+' ';
  // The rule check only rejects: an incomplete or off-style draft goes to the rejected folder for a human to fix. It does not rewrite or hide anything.
  var BAN=[[/\bmissing\b/,'missing'],[/\btbd\b/,'tbd'],[/\bunknown\b/,'unknown'],[/\bunverified\b/,'unverified'],[/\bunconfirmed\b/,'unconfirmed'],[/to be confirmed/,'to be confirmed'],[/\bplaceholder\b/,'placeholder'],[/\bwishlist\b/,'wishlist'],[/\bslack\b/,'slack'],[/\bgoogle drive\b|\bthe drive\b/,'drive'],[/team notes/,'team notes'],[/\benquir|\borganis|\bcolour|\blicence|\bprogramme/,'British spelling'],[/\bergo\b/,'Ergo'],[/\beda\b/,'EDA'],[/@gmail/,'personal email'],[/\b\d{1,2} (january|february|march|april|may|june|july|august|september|october|november|december) \d{4}/,'UK date'],
    [/for context/,'backstory (for context)'],[/internal request|business channel|business team asked|our channel/,'internal backstory'],[/announcement|press release|is quoted/,'quotes press material'],[/\bgenuine\b|\bhypothetical\b|\bdeliberately\b|\bnotably\b|\bit is worth\b/,'AI phrasing'],[/["“”]/,'quotation marks outside the conversation field'],[/\[|\]/,'square brackets']];
  for(var j=0;j<BAN.length;j++){ if(BAN[j][0].test(t)) bad.push(BAN[j][1]); }
  if(/\u2014/.test(all)) bad.push('em dash');
  return bad; }

// ---- Patch an existing v2 form: {"patch_id":"docId","name":"optional new title","contacted":true|false,"f":{only the fields to replace}} ----
// Only answers still in the doc can be patched. Ticks, contacted status or a removed follow-up need a full redo (replace_id).
function patchForm(it,L){ var file=DriveApp.getFileById(it.patch_id); var d=DocumentApp.openById(it.patch_id); var b=d.getBody(); var f=it.f||{}; var n=0;
  for(var i=0;i<Q.length;i++){ var key=Q[i][1]; if(!(key in f) || key=='communicated') continue; setAnswer(b,Q[i][0],paras(f[key]),L); n++; }
  d.saveAndClose(); if(it.name && file.getName()!=it.name) file.setName(it.name);
  L.push('PATCH '+file.getName()+' fields='+n);
  if(it.hub){ var sh=SpreadsheetApp.openById(HUB).getSheetByName('Prospective'); var r=rowOf(sh,it.hub); if(r<0){ L.push('NOROW '+it.hub); return; }
    if(it.status) sh.getRange(r,3).setValue(it.status=='review_ready'?'Review Ready':'Info Needed');
    sh.getRange(r,9).setRichTextValue(link(file.getName(),it.patch_id)); if(it.h&&it.h.notes) sh.getRange(r,13).setValue(it.h.notes); L.push('HUB row '+r+' '+it.hub); } }

// ---- Template check: builds one sample form into forms/_test, no hub update ----
function testBuild(){ var L=[]; var it={name:'TEST v2 writer_review_ready',company:'Test Co',ticks:['In-Kind Donations (Services)','Materials Donation (Physical Items)'],contacted:false,
  f:{inkind_value:'About $500 in machining time.',equipment:'Two aluminum plates, 12 in. x 12 in. x 0.5 in., about $150.',funding_support:'Line one.\n\nLine two.',specific_need:'Need text.',seeking_return:'Return text.',legal_name:'Test Co LLC',website:'https://example.com',mission:'Mission text.',mission_importance:'Importance text.',sponsor_receives:'Logo on the car.',why_company:'Why text.',approach:'As soon as this form is approved.',additional:[]}};
  var bad=checkItem(it); if(bad.length) L.push('CHECK '+bad.join(', '));
  var doc=buildForm(it,L,fdir(DriveApp.getFolderById(FOLDER),'_test')); L.push('id '+doc.getId()); Logger.log(L.join('\n')); }
