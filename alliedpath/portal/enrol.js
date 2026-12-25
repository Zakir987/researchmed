/* AlliedPath portal: enrolment approval.
   - Details a student submits in the portal become a student record by themselves (intake below).
     Approve opens their portal; batch and faculty are added after that.
   - Website sign-ups (see leads.js) are listed as "Enrolment requests" with Approve / Not now.
   - Approve puts the student in a batch, gives them a Student ID and prepares the confirmation message.
   - The email goes by itself once the enrolment mailer is set up (integrations/enrol-mailer);
     until then, and always for WhatsApp, it is one tap with the message already written.
   - When an approved student asks for portal access with the same Google email and phone number
     as their record, the login is linked without any manual step. */
(function(){
  "use strict";
  var PORTAL="https://researchmed.in/alliedpath/portal/";
  var GROUP="https://chat.whatsapp.com/BBoHcKUhNw0AEA9jTrvd2x";
  var MAILER_RE=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  var LOGIN_OK=["admitted","active"];

  function waiting(){
    var done=vals("students").filter(function(x){return LOGIN_OK.indexOf(x.status)>-1});
    return vals("students").filter(function(s){return !done.some(function(x){return x.program===s.program&&x.email&&String(x.email).toLowerCase()===String(s.email).toLowerCase()&&digits(x.phone)===digits(s.phone)})&&s.status==="enquiry"&&s.source==="website"&&!s.declinedAt&&!/Asked a doubt\./.test(s.notes||"")})
      .sort(function(a,b){return (b.createdAt||"").localeCompare(a.createdAt||"")});
  }
  function needsBatch(){return vals("students").filter(function(s){return s.status==="admitted"&&!s.batchId&&s.source==="website"})}
  function row(s,buttons){var batch=(/^Batch: (.+)$/m.exec(s.notes||"")||[])[1];
    return '<div class="li"><div><div class="t">'+esc(s.name)+'</div><div class="d">'+esc([s.program,s.college,s.qualification,s.city,batch&&"asked for "+batch].filter(Boolean).join(" · "))+'</div><div class="d">'+esc([s.phone,s.email].filter(Boolean).join(" · "))+'</div></div><span class="actions"><button class="btn ghost" data-act="student" data-arg="'+esc(s.id)+'">View</button>'+buttons+'</span></div>';
  }
  function panel(){
    var list=waiting(),next=needsBatch(),html="";
    if(list.length)html+='<section class="panel" style="margin-bottom:16px;border-color:var(--scrub)"><h2>Enrolment requests <span class="pill teal">'+list.length+' waiting</span></h2><div class="list">'+
      list.map(function(s){return row(s,'<button class="btn ghost" data-act="enrolDecline" data-arg="'+esc(s.id)+'">Reject</button><button class="btn primary" data-act="enrolApprove" data-arg="'+esc(s.id)+'">Approve</button>')}).join("")+'</div></section>';
    if(next.length)html+='<section class="panel" style="margin-bottom:16px"><h2>Approved, batch not added yet <span class="pill teal">'+next.length+'</span></h2><div class="list">'+
      next.map(function(s){return row(s,'<button class="btn primary" data-act="enrolBatch" data-arg="'+esc(s.id)+'">Add batch &amp; faculty</button>')}).join("")+'</div></section>';
    return html;
  }

  function guessBatch(s){
    var run=vals("batches").filter(function(b){return b.status!=="closed"});
    var asked=((/^Batch: (.+)$/m.exec(s.notes||"")||[])[1]||"").trim().toLowerCase();
    var hit=asked&&run.find(function(b){var n=String(b.name||"").toLowerCase();return n&&(asked.indexOf(n)>-1||n.indexOf(asked)>-1)});
    if(hit)return hit.id;
    var same=run.filter(function(b){return b.program===s.program});
    return same.length===1?same[0].id:"";
  }
  function time(t){var m=/^(\d\d):(\d\d)/.exec(t||"");if(!m)return t||"";var h=+m[1];return ((h%12)||12)+":"+m[2]+(h<12?" am":" pm")}

  function message(sid){
    var s=S.students[sid],b=S.batches[s.batchId]||{},now=today();
    var fac=(b.facultyIds||[]).map(function(f){return S.faculty[f]&&S.faculty[f].name}).filter(Boolean);
    var next=vals("sessions").filter(function(x){return x.batchId===s.batchId&&x.status!=="cancelled"&&x.date>=now})
      .sort(function(x,y){return (x.date+(x.start||"")).localeCompare(y.date+(y.start||""))}).slice(0,5);
    var L=["Dear "+s.name+",","","Your enrolment on AlliedPath is confirmed.",""];
    var add=function(l,v){if(v)L.push(l+": "+v)};
    add("Student ID",s.studentId);add("Program",s.program||b.program);
    L.push("","BATCH DETAILS");
    add("Batch",b.name);add("Batch ID",b.code);add("Mode",b.mode&&lab(MODES,b.mode));add("Start date",b.startDate&&fmtDate(b.startDate));add("Schedule",b.schedule);add("Faculty",fac.join(", "));
    L.push("","CLASS DETAILS");
    if(next.length)next.forEach(function(x){
      L.push("• "+fmtDate(x.date)+(x.start?", "+time(x.start)+(x.end?" to "+time(x.end):"")+" IST":"")+" - "+x.title);
      if(x.link)L.push("  Join: "+x.link);
    });else L.push("Class dates and joining links will appear in your student portal.");
    L.push("","JOIN YOUR WHATSAPP GROUP",GROUP,"","YOUR STUDENT PORTAL",PORTAL,
      s.email?"Sign in with Google using "+s.email+", fill in your details with the WhatsApp number you registered with, and tap Submit details.":"Sign in with Google, fill in your details and tap Submit details.",
      "","Please quote your Student ID in every message.","","Warm regards,","AlliedPath","WhatsApp "+(CFG.whatsapp||CFG_DEFAULT.whatsapp)+" · alliedpath@researchmed.in");
    return L.join("\n");
  }
  function waNumber(s){
    var d=String(s.phone||"").replace(/\D/g,"").replace(/^0+/,"");
    if(d.length===10&&(!s.country||/^(india|in)$/i.test(String(s.country).trim())))d="91"+d;
    return d.length>=11?d:"";
  }

  /* opens the student's own chat with the message typed; you press Send */
  function waLink(num,text){
    var phone=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    return (phone?"https://wa.me/"+num+"?text=":"https://web.whatsapp.com/send?phone="+num+"&text=")+encodeURIComponent(text);
  }
  async function sendMail(sid,text){
    var s=S.students[sid],url=CFG.enrolMailer;
    if(!url||!MAILER_RE.test(url)||!s.email)return {ok:false,off:true};
    try{
      var token=await firebase.auth().currentUser.getIdToken();
      var r=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({token:token,to:s.email,subject:"Your AlliedPath enrolment is confirmed"+(s.studentId?" ("+s.studentId+")":""),body:text})});
      var j=await r.json();
      if(j&&j.ok){await put("students",sid,Object.assign({},S.students[sid],{confirmSentAt:new Date().toISOString()}));return {ok:true}}
      return {ok:false,error:(j&&j.error)||"the mailer refused it"};
    }catch(e){return {ok:false,error:"couldn't reach the mailer"}}
  }

  function show(sid,mail){
    var s=S.students[sid];if(!s)return;
    var text=message(sid),wa=waNumber(s),sub="Your AlliedPath enrolment is confirmed";
    var note=mail.ok?"<b>Email sent to "+esc(s.email)+".</b>":mail.error?"<b>The email was not sent:</b> "+esc(mail.error)+". Use the Gmail button.":!s.email?"This student has no email address. Send it on WhatsApp.":"Send the confirmation with the buttons below. To have the email go by itself, set up the mailer under Settings.";
    var m=document.getElementById("modal");
    m.innerHTML='<div class="sheet" role="dialog" aria-modal="true"><h2>Enrolment confirmed · '+esc(s.name)+'</h2><p class="small">'+note+'</p>'+
      '<pre style="white-space:pre-wrap;font:inherit;font-size:.85rem;max-height:40vh;overflow:auto;border:1px solid var(--line,#d3dedb);border-radius:10px;padding:12px">'+esc(text)+'</pre>'+
      '<div class="actions">'+(wa?'<a class="btn primary" style="text-decoration:none" target="_blank" rel="noopener" href="'+esc(waLink(wa,text))+'">Send on WhatsApp</a>':"")+
      (s.email&&!mail.ok?'<a class="btn" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(s.email)+'&su='+encodeURIComponent(sub)+'&body='+encodeURIComponent(text)+'">Email with Gmail</a>':"")+
      '</div><div class="sheetfoot"><span class="right"><button class="btn" data-act="closeModal">Close</button></span></div></div>';
    m.hidden=false;
  }

  ACT.enrolApprove=function(sid){
    var s=S.students[sid];if(!s)return;
    openForm({title:"Approve "+s.name+"?",intro:"<p>"+esc([s.program,s.phone,s.email].filter(Boolean).join(" · "))+"</p><p class=\"small muted\">You add the batch and faculty in the next step.</p>",fields:[],submit:"Approve",
      onSubmit:async function(){
        var cur=S.students[sid],uid=cur.linkedUid||cur.reqUid;
        if(uid&&vals("students").some(function(x){return x.id!==sid&&x.linkedUid===uid}))uid=cur.linkedUid;
        var d=Object.assign({},cur,{status:"admitted",admitDate:today(),updatedAt:new Date().toISOString()});
        if(uid)d.linkedUid=uid;
        await put("students",sid,d);await syncStudent(sid);schedule();
        setTimeout(function(){ACT.enrolBatch(sid)},80);
      }});
  };
  ACT.enrolBatch=function(sid){
    var s=S.students[sid];if(!s)return;
    if(!vals("batches").length){toast("Create a batch first");batchForm(null);return}
    openForm({title:"Batch and faculty · "+s.name,submit:"Save",fields:[
      {key:"batchId",label:"Batch",type:"select",required:true,options:optBatches("Choose batch"),value:s.batchId||guessBatch(s),full:true},
      {key:"mentorId",label:"Faculty (mentor)",type:"select",options:optFaculty("Not assigned"),value:s.mentorId||"",full:true}],
      onSubmit:async function(v){
        if(!v.batchId)throw new Error("Choose a batch.");
        var b=S.batches[v.batchId]||{};
        /* the window has to open during the click, before anything is saved, or the browser blocks it */
        var chat=waNumber(S.students[sid])?window.open("about:blank","ap-whatsapp"):null;
        try{
        var d=assignStudentId(Object.assign({},S.students[sid],v,{program:S.students[sid].program||b.program||"",updatedAt:new Date().toISOString()}),sid);
        await put("students",sid,d);await syncStudent(sid);schedule();
        }catch(err){if(chat)chat.close();throw err}
        if(chat){chat.opener=null;chat.location.href=waLink(waNumber(d),message(sid))}
        var mail=await sendMail(sid,message(sid));
        setTimeout(function(){show(sid,mail)},60);
      }});
  };
  ACT.enrolDecline=function(sid){
    var s=S.students[sid];if(!s)return;
    openForm({title:"Reject this request?",intro:"<p>"+esc(s.name)+" is marked as Dropped and gets no portal access. No message is sent.</p>",fields:[],submit:"Reject",
      onSubmit:async function(){await put("students",sid,Object.assign({},S.students[sid],{status:"dropped",declinedAt:new Date().toISOString()}));toast("Rejected");schedule()}});
  };
  ACT.enrolMessage=function(sid){show(sid,{ok:false,off:true})};

  /* "Remove" on an access request. The database lets only the student erase the request itself,
     so the portal remembers that you removed it. It shows again if the student asks again. */
  var allReqs=pendingReqs;
  pendingReqs=function(){var h=CFG.reqHidden||{};return allReqs().filter(function(p){return !(h[p.by]>=(p.updatedAt||0))})};
  ACT.reqRemove=async function(uid){
    var p=allReqs().find(function(x){return x.by===uid});if(!p)return;
    try{
      var d=await db.doc("settings/main").get(),cur=d.exists?d.data():{},h=Object.assign({},cur.reqHidden);
      h[uid]=Math.max(Date.now(),p.updatedAt||0);
      await db.doc("settings/main").set(Object.assign({},cur,{reqHidden:h}));
      CFG=Object.assign({},CFG,{reqHidden:h});schedule();toast("Request removed");
    }catch(e){toast(errText(e))}
  };
  function withRemove(html){return html.replace(/<button class="btn primary" data-act="linkReq" data-arg="([^"]*)">/g,'<span class="actions"><button class="btn ghost" data-act="reqRemove" data-arg="$1">Remove</button>$&').replace(/(data-act="linkReq" data-arg="[^"]*">Link<\/button>)/g,"$1</span>")}

  /* lists, the student page and the mailer setting */
  var dash=VIEWS.dashboard;VIEWS.dashboard=function(){return panel()+withRemove(dash.apply(this,arguments))};
  var studs=VIEWS.students;VIEWS.students=function(){
    var html=studs.apply(this,arguments),s=ui.detail&&S.students[ui.detail];
    if(!s)return panel()+html;
    if(s.status==="admitted"&&!s.batchId)return '<div class="actions" style="margin-bottom:8px"><button class="btn primary" data-act="enrolBatch" data-arg="'+esc(ui.detail)+'">Add batch &amp; faculty</button></div>'+html;
    if(s.status==="enquiry")return '<div class="actions" style="margin-bottom:8px"><button class="btn primary" data-act="enrolApprove" data-arg="'+esc(ui.detail)+'">Approve enrolment</button></div>'+html;
    if(LOGIN_OK.indexOf(s.status)>-1&&s.batchId)return '<div class="actions" style="margin-bottom:8px"><button class="btn" data-act="enrolMessage" data-arg="'+esc(ui.detail)+'">Enrolment message</button></div>'+html;
    return html;
  };
  var sets=VIEWS.settings;VIEWS.settings=function(){
    var html=sets.apply(this,arguments);if(!isAdmin())return html;
    return html+'<section class="panel" style="margin-top:16px"><h2>Google script: emails and file uploads</h2><p class="small muted">'+(CFG.enrolMailer?"Connected: enrolment emails send themselves and you can upload files from your computer.":"Not connected yet: emails are sent with one tap, and learning files need a link.")+'</p><button class="btn" data-act="enrolSetup">'+(CFG.enrolMailer?"Change script link":"Add script link")+'</button></section>';
  };
  ACT.enrolSetup=function(){
    openForm({title:"Google script link",intro:'<p class="small muted">Paste the web app link from your AlliedPath Apps Script. It sends enrolment emails and saves the files you upload to your Google Drive.</p>',
      fields:[{key:"url",label:"Web app link",type:"url",value:CFG.enrolMailer||"",full:true,placeholder:"https://script.google.com/macros/s/…/exec"}],
      onSubmit:async function(v){var u=String(v.url||"").trim();if(u&&!MAILER_RE.test(u))throw new Error("The link should start with https://script.google.com/macros/s/ and end with /exec");
        var d=await db.doc("settings/main").get();await db.doc("settings/main").set(Object.assign({},d.exists?d.data():{},{enrolMailer:u}));toast(u?"Automatic emails are on":"Automatic emails are off")}});
  };

  /* details submitted in the student portal: create the student record, waiting for approval */
  var taking=false;
  async function intake(){
    if(taking)return;
    try{
      if(!isAdmin()||!user||loaded<expected)return;
      var hidden=CFG.reqHidden||{};
      var reqs=allReqs().filter(function(p){return !(hidden[p.by]>=(p.updatedAt||0))});if(!reqs.length)return;
      taking=true;
      var prof=await user.profiles(reqs.map(function(p){return p.by}));
      for(var i=0;i<reqs.length;i++)await take(reqs[i],String((prof[reqs[i].by]&&prof[reqs[i].by].email)||"").trim().toLowerCase());
    }catch(e){}finally{taking=false}
  }
  async function take(p,email){
    var uid=p.by,r=p.presence.req,ph=digits(r.phone);
    var clip=function(v,n){return String(v||"").trim().slice(0,n)};
    if(!email||!clip(r.name,80))return;
    var all=vals("students");
    var linked=all.find(function(s){return s.linkedUid===uid});
    if(linked&&linked.status!=="dropped")return;
    var same=function(s){return String(s.email||"").trim().toLowerCase()===email};
    var mine=linked||all.find(function(s){return s.reqUid===uid})||all.find(function(s){return !s.linkedUid&&s.status==="enquiry"&&!s.declinedAt&&same(s)});
    /* someone already approved with this email or phone: leave it for linking, don't make a second record */
    if(!mine&&all.some(function(s){return LOGIN_OK.indexOf(s.status)>-1&&(same(s)||(ph.length>=8&&digits(s.phone)===ph))}))return;
    var at=new Date().toISOString(),sid=mine?mine.id:"req-"+uid;
    var sent={name:clip(r.name,80),phone:clip(r.phone,30),program:clip(r.program,80),college:clip(r.college,120),qualification:clip(r.qualification,80),city:clip(r.city,60)};
    var ref=db.doc("students/"+sid),cur=await ref.get(),d=cur.exists?cur.data():null;
    if(!d)d=Object.assign({country:"India",email:email,status:"enquiry",source:"website",enquiryDate:today(),createdAt:at,notes:"Submitted in the student portal."},sent);
    else Object.keys(sent).forEach(function(k){if(sent[k]&&(!d[k]||sid==="req-"+uid&&d.status==="enquiry"))d[k]=sent[k]});
    if(d.status==="dropped"){d=Object.assign({},d,{status:"enquiry",source:"website"});delete d.declinedAt;delete d.linkedUid;delete d.batchId}
    d.reqUid=uid;d.updatedAt=at;
    await put("students",sid,d);
    var st=await db.doc("settings/main").get(),c=st.exists?st.data():{},h=Object.assign({},c.reqHidden);
    h[uid]=p.updatedAt||Date.now();
    await db.doc("settings/main").set(Object.assign({},c,{reqHidden:h}));
    CFG=Object.assign({},CFG,{reqHidden:h});toast("New student request: "+d.name);schedule();
  }
  setInterval(intake,4000);

  /* link the login of an approved student: same Google email AND same phone as the record */
  var linking={};
  function digits(x){return String(x||"").replace(/\D/g,"").slice(-10)}
  async function autoLink(){
    try{
      if(!isStaff()||!user||loaded<expected)return;
      var reqs=allReqs();if(!reqs.length)return;
      var prof=await user.profiles(reqs.map(function(p){return p.by}));
      for(var i=0;i<reqs.length;i++){
        var uid=reqs[i].by,email=String((prof[uid]&&prof[uid].email)||"").trim().toLowerCase(),ph=digits(reqLabel(reqs[i]).phone);
        if(linking[uid]||!email||ph.length<8)continue;
        var m=vals("students").filter(function(s){return !s.linkedUid&&LOGIN_OK.indexOf(s.status)>-1&&String(s.email||"").trim().toLowerCase()===email&&digits(s.phone)===ph});
        if(m.length!==1)continue;
        linking[uid]=true;
        try{await linkUid(m[0].id,uid);toast("Portal opened for "+m[0].name);schedule()}finally{delete linking[uid]}
      }
    }catch(e){}
  }
  setInterval(autoLink,5000);
  try{schedule()}catch(e){}
})();
