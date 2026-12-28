// Node tests: extract first <script> (pure core) from index.html and exercise it.
const fs=require("fs"),path=require("path"),assert=require("assert");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
const core=html.match(/<script>\n"use strict";([\s\S]*?)<\/script>/)[1];
const m={exports:{}};new Function("module","exports",core)(m,m.exports);
const C=m.exports;let n=0;const ok=(c,name)=>{assert(c,name);n++;console.log("ok -",name);};
const future=Date.now()+30*864e5, d0=new Date(future);
const base={groom:"أحمد",bride:"سارة",date:d0.toISOString().slice(0,10),time:"20:00",venue:"قاعة اللؤلؤة",
 address:"شارع التسعين، التجمع الخامس",maps:"",message:"أهلًا بيكم",theme:"gold",photo:"",
 rsvp:"01012345678",exp:future+7*864e5,iat:Date.now()};
let d=C.normalize(base);d.sig=C.sign(d);
ok(C.verifyPayload(d).ok,"valid invitation verifies");
ok(C.verifyPayload({...d,venue:"قاعة تانية"}).reason==="tampered","tampered venue rejected");
ok(C.verifyPayload({...d,exp:Date.now()-1000}).ok===false,"expired/tampered rejected");
let exp=C.normalize({...base,exp:Date.now()-1000});exp.sig=C.sign(exp);
ok(C.verifyPayload(exp).reason==="expired","expired link rejected");
ok(C.esc('<img onerror="x">').includes("&lt;img"),"XSS escaped");
ok(!C.isHttpsUrl("javascript:alert(1)")&&!C.isHttpsUrl("data:text/html,x"),"dangerous URLs blocked");
ok(C.isMapsUrl("https://maps.app.goo.gl/abc")&&C.isMapsUrl("https://www.google.com/maps/place/x"),"google maps allowed");
ok(!C.isMapsUrl("https://evil.example.com/maps"),"non-maps host blocked for maps field");
ok(C.validPhone("01012345678")&&C.waNumber("01012345678")==="201012345678","egyptian phone normalized");
ok(!C.validPhone("123"),"short phone rejected");
ok(C.validate(C.normalize({...base,message:"حوّل فلوس على حساب بنكي"})).length>0,"scam message blocked");
ok(C.validate(C.normalize({...base,groom:"أحمد123"})).length>0,"name with digits blocked");
ok(C.validate(C.normalize({...base,date:"2020-01-01"})).length>0,"past date blocked");
// occasion + signed guest, and backward compatibility with pre-update links
let occ=C.normalize({...base,occ:"engagement",guest:"عائلة محمد"});occ.sig=C.sign(occ);
ok(C.verifyPayload(occ).ok&&C.verifyPayload(occ).data.occ==="engagement","engagement + signed guest verifies");
ok(C.verifyPayload({...occ,guest:"حد تاني"}).reason==="tampered","guest name tampering detected");
let old=C.normalize(base);delete old.occ;delete old.guest;old.sig=C.sign(old);
ok(C.verifyPayload(old).ok,"old-style link (no occ/guest) still verifies");
// encode/decode roundtrip with arabic + photo data url
let enc=C.encodeData(occ),dec=C.decodeData(enc);
ok(dec.groom==="أحمد"&&dec.guest==="عائلة محمد","arabic encode/decode roundtrip");
assert.throws(()=>C.decodeData("!!!bad!!!"));n++;console.log("ok - garbage hash throws");
ok(!C.adsConfigured(),"no fake publisher id configured");
ok(C.adsConfigured({publisherId:"ca-pub-1234567890123456"}),"real-shaped publisher id detected");
ok(!html.includes("abuse@example.com"),"no placeholder abuse email in page");
const guestSection=html.split('id="guestView"')[1].split("</div>")[0];
ok(!/adBanner|adsbygoogle/.test(guestSection),"no ads in guest view markup");

// optional extras: story/hosts/gallery/program/dress, signed
let ex=C.normalize({...base,hosts:"عائلة أحمد وعائلة سارة",story:"اتقابلنا في الجامعة",storyYear:"2020",
 dress:"ملابس سهرة",gallery:["https://example.com/a.jpg","https://example.com/b.jpg"],
 program:[{t:"19:00",label:"استقبال الضيوف"},{t:"20:00",label:"الزفة"}]});ex.sig=C.sign(ex);
ok(C.verifyPayload(ex).ok&&C.hasExtras(ex),"extras invitation verifies");
ok(C.verifyPayload({...ex,story:"قصة تانية"}).reason==="tampered","story tampering detected");
ok(C.verifyPayload({...ex,gallery:["https://evil.example.com/x.jpg"]}).reason==="tampered","gallery tampering detected");
ok(C.verifyPayload({...ex,program:[{t:"19:00",label:"حاجة تانية"}]}).reason==="tampered","program tampering detected");
ok(C.validate(C.normalize({...base,gallery:["javascript:alert(1)"]})).length>0,"dangerous gallery URL blocked");
ok(C.validate(C.normalize({...base,storyYear:"2999"})).length>0,"future story year blocked");
ok(C.validate(C.normalize({...base,hosts:"كلمنا 01012345678"})).length>0,"phone in hosts blocked");
ok(C.normalize({...base,gallery:Array(9).fill("https://example.com/a.jpg")}).gallery.length===6,"gallery capped at 6");
let exEnc=C.encodeData(ex),exDec=C.decodeData(exEnc);
ok(exDec.storyYear==="2020"&&exDec.program[1].label==="الزفة","extras encode/decode roundtrip");
ok(!C.hasExtras(C.normalize(base)),"no extras by default (old links unaffected)");

// competitor-inspired extras2: cover/burgundy/calendar/guidelines/verse/music
let e2=C.normalize({...base,theme:"burgundy",cover:true,showCal:true,petals:true,verse:"rum21",
 music:"tone",doors:"18:30",endTime:"23:00",kids:"adults",parking:"جراج القاعة مجاني"});e2.sig=C.sign(e2);
ok(C.verifyPayload(e2).ok&&C.hasExtras2(e2),"extras2 invitation verifies (burgundy/cover/verse)");
ok(C.verifyPayload({...e2,verse:"furqan74"}).reason==="tampered","verse tampering detected");
ok(C.verifyPayload({...e2,doors:"17:00"}).reason==="tampered","doors time tampering detected");
ok(C.normalize({...base,verse:"free text verse"}).verse==="","free-text verse rejected, fixed list only");
ok(C.VERSES.rum21.text.includes("مَّوَدَّةً وَرَحْمَةً"),"rum21 text present from fixed list");
ok(C.normalize(base).music===""&&C.normalize({...base,music:"http://x.mp3"}).music==="","music off by default, external files rejected");
ok(C.normalize({...base,kids:"whatever"}).kids==="","kids value whitelist");
ok(C.validate(C.normalize({...base,parking:"اتصل 01012345678"})).length>0,"phone in parking blocked");
// old extras link (pre-extras2) still verifies
ok(C.verifyPayload(ex).ok,"pre-extras2 extras link still verifies");
console.log(`\n${n}/${n} tests passed`);

// presets + personalized guest links + guest list CSV + saved invitations
ok(Object.keys(C.PRESETS).length===7&&Object.values(C.PRESETS).every(p=>C.THEMES.includes(p.theme)&&(!p.verse||C.VERSES[p.verse])&&p.music===""),
  "7 presets with valid themes/verses and music off");
let gd=C.guestData({...base,occ:"wedding",guest:""}, "عائلة محمد");
ok(C.verifyPayload(gd).ok&&C.verifyPayload(gd).data.guest==="عائلة محمد","personalized guest link verifies");
ok(C.verifyPayload({...gd,guest:"حد تاني"}).reason==="tampered","personalized guest name is signed");
ok(C.inviteText(gd,"https://x.example/#abc","عائلة محمد").includes("عائلة محمد")&&C.inviteText(gd,"https://x.example/#abc","").includes("#abc"),
  "invite text has guest name and link");
ok(C.reminderText(gd,"https://x.example/#abc","عائلة محمد").includes("تذكير")&&C.reminderText(gd,"https://x.example/#abc","").includes("قاعة اللؤلؤة"),
  "reminder text has venue and link");
ok(C.cleanGuest({name:"  أحمد  ",phone:"01012345678",count:99,status:"x"}).count===5
  &&C.cleanGuest({name:"أحمد",phone:"01012345678"}).phone==="201012345678","guest cleaned and count capped");
const csv=C.guestsCsv([{name:'عائلة "محمد", الكبيرة',phone:"01012345678",count:3,status:"sent",link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)},
  {name:"سارة",phone:"",count:1,status:"pending",link:""}]);
ok(csv.charCodeAt(0)===0xfeff&&csv.includes('"عائلة ""محمد"", الكبيرة"')&&csv.includes("اتبعتت")&&csv.includes("+201012345678"),
  "guests CSV escaped with BOM for Excel");
let saved=C.addSaved([],{title:"فرح أحمد وسارة",date:"2027-01-01",link:"https://dawatfarah.eu.org/#"+C.encodeData(gd),ts:1});
saved=C.addSaved(saved,{title:"فرح أحمد وسارة",date:"2027-01-01",link:"https://dawatfarah.eu.org/#"+C.encodeData(gd),ts:2});
ok(saved.length===1&&saved[0].ts===2,"saved invitations deduped by link");
let many=[];for(let i=0;i<25;i++)many=C.addSaved(many,{title:"دعوة "+i,link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)+i,ts:i});
ok(many.length===20&&many[0].title==="دعوة 24","saved invitations capped at 20, newest first");
ok(!/adBanner|adsbygoogle/.test(html.split('id="managePanel"')[1].split('id="features"')[0]),"no ads in manage panel markup");
console.log(`\n${n}/${n} tests passed (with presets/guests)`);

// QR/card/wishes/rsvp/import/search/backup round
ok(html.includes('id="qrBtn"')&&html.includes('id="cardBtn"')&&html.includes("loadScript(\"qr.js\")"),"QR + card buttons load local qr.js only");
const qrLib=require("fs").readFileSync(path.join(__dirname,"..","qr.js"),"utf8");
ok(qrLib.includes("Kazuhiko Arase")&&qrLib.includes("MIT"),"qr.js is local MIT library with attribution");
const qm={exports:{}};new Function("module","exports",qrLib+";module.exports=qrcode;")(qm,qm.exports);
const qr=qm.exports(0,"M");qr.addData("https://dawatfarah.eu.org/#test");qr.make();
ok(qr.getModuleCount()>20&&typeof qr.isDark(0,0)==="boolean","QR matrix generated locally");
ok(html.includes("كتاب التهاني")&&C.wishText({groom:"أحمد",bride:"سارة"},"عائلة محمد","ألف مبروك").includes("عائلة محمد"),"wishes book text");
let gl=[{name:"أحمد",phone:"01012345678",count:2,status:"sent",rsvp:"yes"},
        {name:"سارة",phone:"01112345678",count:3,status:"pending",rsvp:"wait"},
        {name:"محمود",phone:"",count:1,status:"sent",rsvp:"no"}];
let st=C.guestStats(gl);
ok(st.total===3&&st.people===6&&st.yes===1&&st.yesPeople===2&&st.no===1&&st.wait===1,"guest RSVP stats");
ok(C.filterGuests(gl,"أحم","").length===1&&C.filterGuests(gl,"","yes")[0].name==="أحمد"
  &&C.filterGuests(gl,"0111","").length===1&&C.filterGuests(gl,"","none").length===0,"guest search/filter");
ok(C.cleanGuest({name:"أحمد",rsvp:"maybe"}).rsvp===""&&C.cleanGuest({name:"أحمد",rsvp:"yes"}).rsvp==="yes","rsvp whitelist");
const imp=C.parseGuestsCsv("\ufeffالاسم,واتساب,العدد,الحالة,تأكيد الحضور,رابط\r\n\"عائلة محمد, الكبيرة\",01012345678,4,اتبعتت,أكد الحضور,https://dawatfarah.eu.org/#AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA\r\nسارة,01112345678,2,لسه,,\r\nx,,1,,,\r\n");
ok(imp.length===2&&imp[0].name==="عائلة محمد, الكبيرة"&&imp[0].rsvp==="yes"&&imp[0].status==="sent"&&imp[1].phone==="201112345678","CSV import with quotes/header/rsvp");
const round=C.parseGuestsCsv(C.guestsCsv(gl));
ok(round.length===3&&round[0].rsvp==="yes"&&round[2].rsvp==="no","CSV export/import roundtrip keeps RSVP");
const bk=C.makeBackup({saved:[{title:"فرح",link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)}],guests:gl,draft:{groom:"أحمد"}});
const bk2=C.parseBackup(JSON.stringify(bk));
ok(bk2&&bk2.guests.length===3&&bk2.draft.groom==="أحمد"&&C.parseBackup("{}")===null&&C.parseBackup("garbage")===null,"backup JSON roundtrip + invalid rejected");
ok(!/adBanner|adsbygoogle/.test(html.split('id="guestView"')[1].split('id="confirmDlg"')[0]),"still no ads in guest view");
console.log(`\n${n}/${n} tests passed (with QR/card/wishes/rsvp/import/backup)`);

// competitor round: video/embed map/gifts/faq/contact/lang/font/accent
let e3=C.normalize({...base,video:"https://www.youtube.com/watch?v=dQw4w9WgXcQ",
 giftText:"وجودكم أجمل هدية",giftLink:"https://example.com/registry",
 faq:[{q:"فيه ركنة؟",a:"أيوه جراج القاعة"}],
 contactName:"أخو العريس",contactPhone:"01112345678",
 lang:"en",font:"modern",accent:"#A1B2C3",embedMap:true});e3.sig=C.sign(e3);
ok(C.verifyPayload(e3).ok&&C.hasExtras3(e3)&&e3.video==="dQw4w9WgXcQ"&&e3.accent==="#a1b2c3","extras3 verifies, youtube id + accent normalized");
ok(C.verifyPayload({...e3,giftLink:"https://evil.example.com"}).reason==="tampered","gift link tampering detected");
ok(C.verifyPayload({...e3,faq:[{q:"سؤال تاني؟",a:"إجابة"}]}).reason==="tampered","faq tampering detected");
ok(C.youtubeId("https://youtu.be/dQw4w9WgXcQ")==="dQw4w9WgXcQ"&&C.youtubeId("https://evil.example.com/watch?v=dQw4w9WgXcQ")===""
  &&C.youtubeId("javascript:alert(1)")==="","youtube id whitelist (youtube hosts only)");
ok(C.validate(C.normalize({...base,giftLink:"javascript:alert(1)"})).length>0,"dangerous gift link blocked");
ok(C.validate(C.normalize({...base,contactPhone:"123"})).length>0,"bad contact phone blocked");
ok(C.normalize({...base,lang:"fr",font:"comic",accent:"red"}).lang==="ar"
  &&C.normalize({...base,font:"comic"}).font===""&&C.normalize({...base,accent:"red"}).accent==="","lang/font/accent whitelists");
ok(!C.hasExtras3(C.normalize(base))&&C.verifyPayload(ex).ok&&C.verifyPayload(e2).ok,"old links unaffected by extras3");
ok(html.includes("youtube-nocookie.com/embed/")&&html.includes("output=embed")&&html.includes('id="embedMap"'),"video + embedded map markup present");
ok(!/adBanner|adsbygoogle/.test(html.split('id="guestView"')[1].split('id="confirmDlg"')[0]),"no ads in guest view after extras3");
console.log(`\n${n}/${n} tests passed (with competitor extras3)`);

// planner round: seating/budget/checklist/photo preview/font
let tbl=[C.cleanTable({name:"طاولة العائلة",cap:8})];
let as1=C.assignSeat(tbl,0,"عائلة محمد",4);ok(as1.ok&&C.tableUsed(as1.tables[0])===4,"seat assigned");
ok(!C.assignSeat(as1.tables,0,"عائلة محمد",1).ok,"duplicate seating blocked");
ok(!C.assignSeat(as1.tables,0,"عائلة كبيرة",9).ok,"over-capacity seating blocked");
let ss=C.seatingStats(as1.tables);ok(ss.tables===1&&ss.cap===8&&ss.seated===4,"seating stats");
let bt=C.budgetTotals([{item:"القاعة",plan:50000,paid:20000},{item:"المصور",plan:10000,paid:10000},{item:"",plan:5,paid:5}]);
ok(bt.plan===60000&&bt.paid===30000&&bt.left===30000&&bt.rows.length===2,"budget totals");
let cp=C.checklistProgress(["حجز القاعة","المصور","حاجة غريبة"]);ok(cp.done===2&&cp.total===10&&cp.pct===20,"checklist progress");
ok(html.includes('id="photoPreviewFiles"')&&html.includes("validPreviewPhoto"),"local photo preview restored");
ok(html.includes('id="plannerPanel"'),"planner markup present");
ok(html.includes('id="fontPlus"')&&html.includes("prefers-reduced-motion"),"guest font control + reduced motion");
ok(!/adBanner|adsbygoogle/.test(html.split('id="guestView"')[1].split('id="confirmDlg"')[0]),"no ads in guest view after planner");
ok(!C.adsConfigured()&&html.includes('publisherId:""'),"ADS_CONFIG still empty");
console.log(`\n${n}/${n} tests passed (with planner)`);

// round 2 planner: vendors/timeline/thank-you/table cards/accessibility
let vd=C.addVendor([],{role:"المصور",name:"أستاذ كريم",phone:"01012345678",note:"يوصل 6"});
ok(vd.ok&&vd.vendors[0].phone==="201012345678"&&vd.vendors[0].role==="المصور","vendor added, phone normalized");
ok(!C.addVendor(vd.vendors,{role:"القاعة",name:"حد تاني",phone:"01012345678"}).ok,"duplicate vendor phone blocked");
ok(!C.addVendor([],{role:"القاعة",name:"",phone:"01012345678"}).ok&&!C.addVendor([],{role:"القاعة",name:"قاعة",phone:"123"}).ok,"vendor name/phone validated");
ok(C.cleanVendor({role:"حاجة غريبة",name:"س"}).role==="أخرى","vendor role whitelist");
let tl=C.addTimelineItem([],{time:"20:00",dur:60,title:"الزفة",who:"الدي جي"});
tl=C.addTimelineItem(tl.items,{time:"19:00",dur:60,title:"استقبال الضيوف"});
ok(tl.ok&&tl.items[0].title==="استقبال الضيوف"&&tl.items[1].title==="الزفة","timeline sorted by time");
ok(!C.addTimelineItem([],{time:"",title:"فقرة"}).ok&&!C.addTimelineItem([],{time:"19:00",title:""}).ok,"timeline time/title validated");
ok(C.cleanTimelineItem({time:"19:00",dur:9999,title:"س"}).dur===480,"timeline duration capped");
let conf=C.timelineConflicts([{time:"19:00",dur:90,title:"استقبال"},{time:"20:00",dur:60,title:"زفة"},{time:"22:00",dur:30,title:"ختام"}]);
ok(conf.length===1&&conf[0].a==="استقبال"&&conf[0].b==="زفة","timeline overlap detected, non-overlap ignored");
ok(C.timelineConflicts(C.DEFAULT_TIMELINE).length===0&&C.DEFAULT_TIMELINE.length===7,"default timeline template has no conflicts");
let ttxt=C.timelineText(tl.items,"أحمد","سارة");
ok(ttxt.includes("أحمد")&&ttxt.includes("19:00")&&ttxt.includes("الزفة"),"timeline text export");
let ty1=C.thankYouText("عائلة محمد","warm","أحمد","سارة");
let ty2=C.thankYouText("عائلة محمد","formal","أحمد","سارة");
let ty3=C.thankYouText("عائلة محمد","short","أحمد","سارة");
ok(ty1.includes("عائلة محمد")&&ty1.includes("أحمد")&&ty2.includes("خالص الشكر")&&ty3.length<ty1.length,"thank-you tones generated with guest/couple names");
ok(C.thankYouText("","warm","","").includes("أهلًا بيكم"),"thank-you fallback without names");
let cards=C.tableCardsData([{name:"طاولة العائلة",cap:8,seats:[{name:"عائلة محمد",count:4},{name:"سارة",count:1}]},{name:"",cap:8,seats:[]}]);
ok(cards.length===1&&cards[0].used===5&&cards[0].guests[0]==="عائلة محمد (4)"&&cards[0].guests[1]==="سارة","printable table cards data");
ok(html.includes('id="vendorList"')&&html.includes('id="timelineList"')&&html.includes('id="thanksOut"')&&html.includes('id="tableCards"'),"vendors/timeline/thank-you/cards markup present");
ok(html.includes('id="main" tabindex="-1"')&&html.includes("icon-btn"),"accessibility: skip target, 44px touch targets");
ok(!html.includes('id="guestView" role="main"'),"no duplicate main landmark in guest view");
ok(!/adBanner|adsbygoogle/.test(html.split('id="guestView"')[1].split('id="confirmDlg"')[0]),"no ads in guest view after round 2");
ok(!C.adsConfigured()&&html.includes('publisherId:""'),"ADS_CONFIG still empty after round 2");
console.log(`\n${n}/${n} tests passed (with vendors/timeline/thank-you/cards)`);

// tabs reorganization (clutter audit): builder / guests / planner
ok(html.includes('role="tablist"')&&html.includes('id="tab-builder"')&&html.includes('id="tab-guests"')&&html.includes('id="tab-planner"'),"three tabs present");
ok(html.indexOf('id="tab-builder"')<html.indexOf('id="builderPanel"')&&html.indexOf('id="preview"')<html.indexOf('id="tab-guests"'),"builder tab holds builder + preview only");
ok(html.indexOf('id="tab-guests"')<html.indexOf('id="managePanel"')&&html.indexOf('id="managePanel"')<html.indexOf('id="tab-planner"'),"guests tab holds manage panel");
ok(html.indexOf('id="tab-planner"')<html.indexOf('id="plannerPanel"')&&html.indexOf('id="plannerPanel"')<html.indexOf('id="features"'),"planner tab holds planner panel");
ok(html.includes('id="tab-guests" aria-labelledby="tabbtn-guests" tabindex="0" hidden')&&html.includes('id="tab-planner" aria-labelledby="tabbtn-planner" tabindex="0" hidden'),"guests/planner tabs hidden by default");
ok(html.includes('aria-selected="true" data-tab="builder"')&&html.includes("initTabs()"),"builder tab selected by default + tab logic wired");
ok(html.includes('id="tgBtn"')&&html.includes("telegramShareUrl"),"telegram share restored as small icon");
ok(html.includes("بريميوم")&&html.includes('id="premiumSoon"'),"premium-soon restored collapsed");
ok(!/adBanner|adsbygoogle/.test(html.split('id="guestView"')[1].split('id="confirmDlg"')[0]),"no ads in guest view after tabs");
ok(!C.adsConfigured()&&html.includes('publisherId:""'),"ADS_CONFIG still empty after tabs");
// restored quietly: photo preview in planner details, premium collapsed at bottom, telegram icon
ok(html.indexOf('id="tab-planner"')<html.indexOf('id="photoPreviewWrap"')&&html.indexOf('id="photoPreviewWrap"')<html.indexOf('id="features"'),"photo preview inside planner tab");
ok(html.includes('<details class="quiet-details" id="photoPreviewWrap">'),"photo preview collapsed by default");
ok(html.indexOf('id="faq"')<html.indexOf('id="premiumSoon"')&&html.indexOf('id="premiumSoon"')<html.indexOf('</main>'),"premium-soon collapsed at bottom of main");
ok(html.includes('<details class="quiet-details" id="premiumSoon"'),"premium-soon collapsed by default");
ok(html.indexOf('id="shareActions"')<html.indexOf('id="tgBtn"')&&html.indexOf('id="tgBtn"')<html.indexOf('id="qrBox"'),"telegram icon in share row");
ok(C.telegramShareUrl("دعوة فرح","https://example.com/#x").startsWith("https://t.me/share/url?url="),"telegram share url built");
ok(C.validPreviewPhoto({type:"image/png",size:1000})&&!C.validPreviewPhoto({type:"application/pdf",size:1000})&&!C.validPreviewPhoto({type:"image/png",size:99*1024*1024}),"preview photo validation");
ok(html.includes("مش بتترفع لأي سيرفر"),"photo preview local-only stated");
console.log(`\n${n}/${n} tests passed (with tabs, features restored quietly)`);

// security audit round: CSV formulas, import validation, signed guest only, CSP, honest wording
const fcsv=C.guestsCsv([{name:"=2+2",phone:"01012345678",count:1,link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)},
 {name:"@SUM(A1:A9)",phone:"",count:1},{name:"+cmd",phone:"",count:1},{name:"-cmd",phone:"",count:1}]);
ok(fcsv.includes("'=2+2")&&fcsv.includes("'@SUM")&&fcsv.includes("'+cmd")&&fcsv.includes("'-cmd")&&fcsv.includes("'+201012345678"),
  "CSV formula cells neutralized with apostrophe");
const fimp=C.parseGuestsCsv(C.guestsCsv([{name:"عائلة محمد",phone:"01012345678",count:2,status:"sent",rsvp:"yes",
  link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)}]));
ok(fimp.length===1&&fimp[0].phone==="201012345678"&&fimp[0].link.includes("#"),"CSV roundtrip survives formula sanitization");
ok(C.parseGuestsCsv("الاسم,واتساب\nأحمد,123\nسارة,01012345678").length===1,"CSV import rejects invalid phone rows");
ok(!C.isInviteLink("https://evil.example.com/")&&!C.isInviteLink("https://x.example/#short")
  &&!C.isInviteLink("javascript:alert(1)")&&C.isInviteLink("https://dawatfarah.eu.org/#"+C.encodeData(gd)),
  "invite link must be https with signed payload hash");
ok(C.cleanGuest({name:"أحمد",link:"https://evil.example.com/"}).link==="","guest link to arbitrary https dropped");
const bk3=C.parseBackup(JSON.stringify({app:"dawatfarah",v:1,
  saved:[{title:"فرح",link:"https://evil.example.com/"},{title:"فرح2",link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)}],
  guests:[{name:"أحمد",phone:"01012345678",link:"https://evil.example.com/"}],
  draft:{groom:"أحمد",evil:"<script>",cover:"yes",theme:"hacked",photo:"x".repeat(200000)}}));
ok(bk3.saved.length===1&&bk3.guests[0].link===""&&bk3.draft.groom==="أحمد"&&!("evil" in bk3.draft)
  &&bk3.draft.cover===undefined&&bk3.draft.theme===undefined&&bk3.draft.photo.length===120000,
  "backup restore: saved/draft whitelisted and cleaned");
ok(!html.includes('searchParams).get("to")')&&html.includes("unsigned ?to= ignored"),"unsigned ?to= guest name ignored");
ok(html.includes("لا تثبت هوية العروسين")&&!html.includes("رابط سليم — البيانات غير معدّلة"),"honest fingerprint wording");
for(const f of ["privacy.html","terms.html","404.html"]){
  const t=require("fs").readFileSync(path.join(__dirname,"..",f),"utf8");
  ok(t.includes("Content-Security-Policy")&&t.includes('name="referrer"'),f+" has CSP + referrer policy");
}
console.log(`\n${n}/${n} tests passed (with security audit fixes)`);

// launch-readiness round: custom domain canonicals, consent gating, slot guard
ok(html.includes('<link rel="canonical" href="https://dawatfarah.eu.org/">')
  &&html.includes('property="og:url" content="https://dawatfarah.eu.org/"')
  &&!html.includes("mouza5616-sys.github.io/wedding-invitation"),
  "canonical/og point at dawatfarah.eu.org, not github.io");
for(const f of ["privacy.html","terms.html","sitemap.xml","robots.txt"]){
  const t=require("fs").readFileSync(path.join(__dirname,"..",f),"utf8");
  ok(t.includes("dawatfarah.eu.org")&&!t.includes("mouza5616-sys.github.io/wedding-invitation"),
    f+" uses custom domain");
}
ok(require("fs").readFileSync(path.join(__dirname,"..","CNAME"),"utf8").trim()==="dawatfarah.eu.org",
  "CNAME unchanged: dawatfarah.eu.org");
ok(html.includes("adsConfigured()&&adConsent()")&&html.includes("no tracking before consent"),
  "google ads + analytics gated behind consent");
ok(html.includes("adsConfigured()&&ADS_CONFIG.adSlotBanner"),
  "banner ins only rendered with a real slot id");
ok(html.includes("(adsConfigured()||analyticsConfigured())&&!adConsent()"),
  "consent bar shows for ads or analytics");
ok(!/adBanner|adsbygoogle/.test(html.split('id="guestView"')[1].split('id="confirmDlg"')[0])
  &&!C.adsConfigured()&&html.includes('publisherId:""'),
  "guest page still ad-free, ADS_CONFIG still empty");
ok(require("fs").readFileSync(path.join(__dirname,"..","privacy.html"),"utf8").includes("قائمة الضيوف ومخطط الفرح"),
  "privacy lists on-device guests/planner storage");
console.log(`\n${n}/${n} tests passed (with launch-readiness fixes)`);

// competitor-features round (2026-12-29): 1500 guests, door QR/code, meals, wishes wall,
// local dashboard paste, watermark, expiry options, more themes/presets/effects, wa send list
ok(C.MAX_GUESTS===1500&&C.THEMES.length===10&&Object.keys(C.PRESETS).length===7,
  "1500 guest cap, 10 themes, 7 presets");
let big=[];for(let i=0;i<1500;i++)big.push({name:"ضيف "+i,phone:"01012345678",count:2,rsvp:i%2?"yes":""});
const t0=Date.now();
const bigStats=C.guestStats(big),bigCsv=C.guestsCsv(big),bigFilter=C.filterGuests(big,"ضيف 1499","");
const bigMs=Date.now()-t0;
ok(bigStats.total===1500&&bigStats.people===3000&&bigFilter.length===1&&bigCsv.split("\r\n").length===1501,
  "1500 guests: stats/filter/CSV work ("+bigMs+"ms)");
ok(bigMs<5000,"1500 guests processed fast enough ("+bigMs+"ms)");
const bigJson=JSON.stringify(big.map(C.cleanGuest));
ok(bigJson.length<2*1024*1024,"1500 guests fit localStorage budget ("+Math.round(bigJson.length/1024)+"KB)");
ok(C.parseGuestsCsv(bigCsv).length===1500,"CSV import accepts full 1500-guest list");
let mealInv=C.normalize({...base,meals:["لحم","فراخ","نباتي"],mealAsk:true,watermark:true,effect:"sparkle"});
mealInv.sig=C.sign(mealInv);
ok(C.verifyPayload(mealInv).ok&&C.hasExtras4(mealInv),"meals+watermark+effect invitation verifies (signed)");
ok(C.verifyPayload({...mealInv,watermark:false}).reason==="tampered","watermark tampering detected");
ok(C.verifyPayload({...mealInv,meals:["لحم"]}).reason==="tampered","meals tampering detected");
ok(C.normalize({...base,effect:"3d-hack"}).effect==="","unknown effect rejected by whitelist");
ok(C.validate(C.normalize({...base,meals:["حوّل فلوس"]})).length>0,"scam meal option blocked");
ok(C.verifyPayload(d).ok,"pre-extras4 link still verifies (backward compatible)");
const gCode=C.cleanGuest({name:"عائلة محمد",phone:"01012345678"});
ok(/^DF-[A-Z0-9]{6}$/.test(gCode.code)&&gCode.code===C.cleanGuest({name:"عائلة محمد",phone:"01012345678"}).code,
  "door code generated and stable: "+gCode.code);
ok(C.cleanGuest({name:"x",code:"hacked"}).code!== "hacked","invalid door code regenerated");
let doorList=[{name:"عائلة محمد",phone:"01012345678",count:3},{name:"سارة",phone:"01098765432",count:1}];
const doorCode=C.cleanGuest(doorList[0]).code;
let door1=C.doorCheckin(doorList,doorCode.toLowerCase(),123456);
ok(door1.ok&&door1.guest.arrived&&door1.stats.arrived===1&&door1.stats.arrivedPeople===3,
  "door check-in marks arrival and counts people");
let door2=C.doorCheckin(door1.guests,doorCode,999999);
ok(!door2.ok&&door2.reason==="duplicate","door duplicate scan rejected honestly");
ok(C.doorCheckin(doorList,"DF-XXXXXX").reason==="notfound","unknown door code rejected");
const mealGuests=[{name:"أ",count:2,rsvp:"yes",meal:"فراخ"},{name:"ب",count:3,rsvp:"yes",meal:"فراخ"},
 {name:"ج",count:1,rsvp:"yes",meal:"نباتي"},{name:"د",count:4,rsvp:"no",meal:"لحم"}];
const ms=C.mealStats(mealGuests);
ok(ms["فراخ"]===5&&ms["نباتي"]===1&&!("لحم" in ms),"meal stats count confirmed guests only, by people");
const rsvpTxt=C.rsvpYesText({groom:"أحمد",bride:"سارة"},"عائلة محمد",3,"فراخ","مكسرات");
ok(rsvpTxt.includes("عددنا 3")&&rsvpTxt.includes("الوجبة: فراخ")&&rsvpTxt.includes("حساسية"),
  "RSVP whatsapp text carries count+meal+allergy");
let paste=C.applyRsvpPaste(
 [{name:"عائلة محمد",phone:"01012345678",count:1},{name:"سارة",phone:"01098765432",count:1}],
 "عائلة محمد: أكد | وجبة: فراخ | حساسية: مكسرات | عدد: 3\nسارة: اعتذر\nحد غريب: أكد");
ok(paste.matched===2&&paste.unmatched===1&&paste.guests[0].rsvp==="yes"&&paste.guests[0].meal==="فراخ"
  &&paste.guests[0].allergy==="مكسرات"&&paste.guests[0].count===3&&paste.guests[1].rsvp==="no",
  "pasted whatsapp replies update rsvp/meal/allergy/count, unmatched reported");
let pastePhone=C.applyRsvpPaste([{name:"أحمد",phone:"01012345678"}],"01012345678: أكد | وجبة: لحم");
ok(pastePhone.matched===1&&pastePhone.guests[0].meal==="لحم","pasted replies match by phone too");
const wall=[{name:"عائلة محمد",msg:"ألف مبروك 🎉"},{name:"سارة",msg:"ربنا يتمم بخير"}];
const wallCsv=C.wishesCsv(wall);
ok(C.parseWishesCsv(wallCsv).length===2,"wishes wall CSV roundtrip");
ok(C.parseWishesPaste("عائلة محمد | ألف مبروك\nسارة | ربنا يتمم بخير\nسطر من غير فاصل").length===2,
  "wishes paste format name | wish");
ok(!C.validWish({name:"أحمد",msg:"زور www.evil.com"})&&!C.validWish({name:"أحمد",msg:"حوّل فلوس"}),
  "wishes wall rejects links/scam text");
const fwall=C.wishesCsv([{name:"=2+2",msg:"ألف مبروك"}]);
ok(fwall.includes("'=2+2"),"wishes CSV formula cells neutralized");
ok(C.computeExpiry(1000000,365)===1000000+365*864e5&&C.computeExpiry(1000000,999)===1000000+7*864e5
  &&C.EXPIRY_DAYS.join(",")==="1,7,14,30,90,180,365","expiry options 1d..1y, invalid falls back to 7d");
const sendList=C.waSendList([
 {name:"عائلة محمد",phone:"01012345678",link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)},
 {name:"من غير رقم",phone:"",link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)},
 {name:"من غير رابط",phone:"01098765432",link:""}],gd);
ok(sendList.length===1&&sendList[0].url.startsWith("https://wa.me/201012345678?text=")
  &&decodeURIComponent(sendList[0].url).includes("عائلة محمد"),
  "whatsapp send list: ready wa.me links only for phone+link guests");
const bk4=C.parseBackup(JSON.stringify(C.makeBackup({guests:big,wishes:wall,saved:[],draft:null})));
ok(bk4.guests.length===1500&&bk4.wishes.length===2,"backup carries 1500 guests + wishes wall");
const gcsv2=C.guestsCsv([{name:"عائلة محمد",phone:"01012345678",count:2,rsvp:"yes",meal:"فراخ",
 allergy:"مكسرات",arrived:true,link:"https://dawatfarah.eu.org/#"+C.encodeData(gd)}]);
const gimp2=C.parseGuestsCsv(gcsv2);
ok(gimp2[0].meal==="فراخ"&&gimp2[0].allergy==="مكسرات"&&gimp2[0].arrived===true
  &&/^DF-[A-Z0-9]{6}$/.test(gimp2[0].code),"guest CSV roundtrip keeps meal/allergy/code/arrived");
ok(html.includes('id="doorBox"')&&html.includes("مش تحقق من سيرفر")&&html.includes("BarcodeDetector"),
  "door mode UI with honest local-only wording + camera scan");
ok(html.includes('id="wishesWallWrap"')&&html.includes('id="rsvpPaste"')&&html.includes("مش لوحة حية على سيرفر"),
  "wishes wall + paste dashboard UI with honest wording");
ok(html.includes('id="watermark"')&&html.includes('class="watermark"')&&html.includes('id="mealAsk"')
  &&html.includes('id="guestMeal"')&&html.includes('id="guestAllergy"'),
  "watermark + meal/allergy guest UI present");
ok(html.includes('id="videoBtn"')&&html.includes("MediaRecorder")&&html.includes("مش بيدعم تصدير فيديو"),
  "short video export with honest unsupported fallback");
ok(html.includes("10 تصميمات و7 قوالب")&&html.includes("حتى 1500 ضيف"),
  "honest feature counts on landing (10 themes / 7 presets / 1500 guests)");
ok(!/adBanner|adsbygoogle/.test(html.split('id="guestView"')[1].split('id="confirmDlg"')[0])
  &&html.includes('publisherId:""'),"guest page still ad-free, ADS_CONFIG still empty after round");
console.log(`\n${n}/${n} tests passed (with competitor-features round)`);
