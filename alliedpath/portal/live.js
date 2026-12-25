/* AlliedPath portal: "Live class" tab for staff and students.
   Classes run in Jitsi Meet (screen share, chat, raise hand, mute/unmute), opened in its own window.
   A class is an ordinary timetable session with a meeting link; "live" is switched on while you teach. */
(function(){
  "use strict";
  var HOURS=6; /* a class left running by mistake stops showing as live after this */
  var LIMIT=95; /* meet.jit.si ends a room after this many minutes (since October 2026) */

  function isLive(s){return !!s.live&&s.status!=="cancelled"&&Date.now()-Date.parse(s.liveAt||0)<HOURS*36e5}
  function newRoom(){
    var a=new Uint8Array(12);crypto.getRandomValues(a);
    return "https://meet.jit.si/AlliedPath-"+Array.prototype.map.call(a,function(n){return "abcdefghjkmnpqrstuvwxyz23456789"[n%31]}).join("");
  }
  /* put the person's name on the meeting; students arrive muted with camera off */
  function joinUrl(link,name,student){
    if(!/^https:\/\/meet\.jit\.si\/[\w-]+$/.test(link))return link;
    var p=["userInfo.displayName="+encodeURIComponent(JSON.stringify(name||(student?"Student":"Faculty")))];
    if(student)p.push("config.startWithAudioMuted=true","config.startWithVideoMuted=true");
    return link+"#"+p.join("&");
  }
  function anchor(link,name,student,label,cls){
    if(!/^https:\/\//i.test(link||""))return "";
    return '<a class="btn '+(cls||"primary")+'" style="text-decoration:none" target="_blank" rel="noopener" href="'+esc(joinUrl(link,name,student))+'">'+label+'</a>';
  }
  function upcoming(bid){
    var t=today();
    return vals("sessions").filter(function(s){return s.status!=="cancelled"&&s.status!=="done"&&(isLive(s)||s.date>=t)&&(bid===undefined||s.batchId===bid)})
      .sort(function(a,b){return (isLive(b)-isLive(a))||(a.date+(a.start||"")).localeCompare(b.date+(b.start||""))});
  }
  function free(s){return /^https:\/\/meet\.jit\.si\//.test(s.link||"")}
  /* when the current room will be closed by meet.jit.si */
  function closes(s){var d=new Date(Date.parse(s.liveAt)+LIMIT*6e4);return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
  function when(s){return fmtDate(s.date)+(s.start?" · "+s.start+(s.end?"–"+s.end:""):"")}

  /* ---------- staff ---------- */
  NAV.splice(NAV.findIndex(function(n){return n[0]==="classes"})+1,0,["live","Live class"]);
  VIEWS.live=function(){
    var list=upcoming().slice(0,12),who=me&&me.name;
    return head("Live class","Teach online: share your slides, chat, and let students unmute.",'<button class="btn primary" data-act="liveNow">Start a class now</button>')+
      '<section class="panel" style="margin-bottom:16px"><h2>Your classes</h2>'+(list.length?'<div class="list">'+list.map(function(s){var on=isLive(s);
        return '<div class="li"><div><div class="t">'+(on?'<span class="dot-live"></span> ':"")+esc(s.title)+'</div><div class="d">'+esc([when(s),batchName(s.batchId),on?"LIVE now":"",on&&free(s)?"this room closes about "+closes(s):""].filter(Boolean).join(" · "))+'</div></div><span class="actions">'+
          '<button class="btn ghost" data-act="liveCopy" data-arg="'+esc(s.id)+'">Copy link</button>'+
          (on?anchor(s.link,who,false,"Open class","")+(free(s)?'<button class="btn" data-act="liveRoom" data-arg="'+esc(s.id)+'">New room</button>':"")+'<button class="btn danger" data-act="liveEnd" data-arg="'+esc(s.id)+'">End class</button>':'<button class="btn primary" data-act="liveStart" data-arg="'+esc(s.id)+'">Start class</button>')+'</span></div>'}).join("")+'</div>':'<p class="muted">No classes planned. Use "Start a class now".</p>')+'</section>'+
      '<section class="panel"><h2>How to run your class</h2><div class="list">'+
      [["1. Start","Click Start class. In the new window, sign in with Google when asked, so that you are the moderator. Students can enter once you are in."],
       ["2. Present","Open your slides first, then click Share screen and pick the slides window."],
       ["3. Talk and chat","Students arrive muted. They can unmute, raise a hand or type in the chat."],
       ["4. Control","In Participants you can mute everyone, remove a person, turn on the lobby or stop students unmuting themselves."],
       ["Long classes","The free video service closes a room after 95 minutes, and that link then stops working. Give a short break at about 80 minutes, end the meeting, then click New room. Students get the new Join button in their portal."],
       ["5. Finish","End the meeting in the class window, then click End class here."]].map(function(x){return '<div class="li"><div><div class="t">'+x[0]+'</div><div class="d">'+x[1]+'</div></div></div>'}).join("")+'</div></section>';
  };
  async function withLink(sid,extra){
    var s=S.sessions[sid],d=Object.assign({},s,{link:s.link||newRoom()},extra);
    await put("sessions",sid,d);return d;
  }
  /* the window has to open during the click, before anything is saved, or the browser blocks it */
  async function start(sid,data,fresh){
    var w=window.open("about:blank","ap-live");
    try{
      var cur=sid?S.sessions[sid]:data,d=Object.assign({},cur,{link:(!fresh&&cur.link)||newRoom(),live:true,liveAt:new Date().toISOString()});
      await put("sessions",sid,d);
      var url=joinUrl(d.link,me&&me.name,false);
      if(w){w.opener=null;w.location.href=url}else toast("Allow pop-ups, then click Open class");
      schedule();toast("Class is live. Students can join from their Live class tab.");
    }catch(e){if(w)w.close();throw e}
  }
  ACT.liveStart=function(sid){
    /* a room used on an earlier day, or past its limit, may be closed: take a new one */
    var s=S.sessions[sid]||{},old=free(s)&&s.liveAt&&Date.now()-Date.parse(s.liveAt)>=LIMIT*6e4;
    start(sid,null,old).catch(function(e){toast(errText(e))})};
  };
  /* a fresh room for the same class: students' Join button moves to it by itself */
  ACT.liveRoom=function(sid){start(sid,null,true).catch(function(e){toast(errText(e))})};
  ACT.liveNow=function(){
    if(!vals("batches").length){toast("Create a batch first");batchForm(null);return}
    openForm({title:"Start a class now",submit:"Go live",fields:[
      {key:"title",label:"Class title",required:true,full:true,placeholder:"Anaesthesia machine checks"},
      {key:"batchId",label:"Batch",type:"select",required:true,full:true,options:optBatches("Choose batch")}],
      onSubmit:async function(v){
        var n=new Date(),hm=("0"+n.getHours()).slice(-2)+":"+("0"+n.getMinutes()).slice(-2);
        await start(null,{title:v.title,batchId:v.batchId,facultyId:"",date:today(),start:hm,end:"",status:"scheduled",link:""});
      }});
  };
  ACT.liveEnd=async function(sid){
    try{await put("sessions",sid,Object.assign({},S.sessions[sid],{live:false,endedAt:new Date().toISOString()}));schedule();toast("Class ended")}catch(e){toast(errText(e))}
  };
  ACT.liveCopy=async function(sid){
    try{
      var d=await withLink(sid,{});schedule();
      try{await navigator.clipboard.writeText(d.link);toast("Class link copied")}catch(e){prompt("Copy the class link",d.link)}
    }catch(e){toast(errText(e))}
  };

  /* ---------- students ---------- */
  window.liveStudentTab=function(bid,sv){
    if(!bid)return '<section class="panel"><h2>Live class</h2><p class="muted">Your classes appear here once you are added to a batch.</p></section>';
    var list=upcoming(bid).slice(0,6),on=list.filter(isLive),later=list.filter(function(s){return !isLive(s)});
    var now=on.length?on.map(function(s){return '<section class="panel" style="margin-bottom:16px;border-color:var(--scrub);text-align:center"><h2 style="justify-content:center"><span class="dot-live"></span> Live now</h2><p style="font-size:1.2rem;font-weight:600">'+esc(s.title)+'</p>'+anchor(s.link,sv.name,true,"Join class")+'<p class="small muted" style="margin-top:10px">You join muted. Allow the microphone if you want to speak, or type in the chat.</p></section>'}).join("")
      :'<section class="panel" style="margin-bottom:16px"><h2>No class is live right now</h2><p class="muted">Keep this page open. The Join button appears here when your faculty starts the class.</p></section>';
    return now+'<section class="panel"><h2>Coming up</h2>'+(later.length?'<div class="list">'+later.map(function(s){return '<div class="li"><div><div class="t">'+esc(s.title)+'</div><div class="d">'+esc(when(s))+'</div></div></div>'}).join("")+'</div>':'<p class="muted">Nothing scheduled yet.</p>')+'</section>';
  };
  var base=studentPortal;
  studentPortal=function(){
    var html=base.apply(this,arguments);
    /* a banner on the home tab while a class is on */
    var pv=isStaff()&&ui.preview&&S.students[ui.preview],bid=pv?pv.batchId:(SV&&SV.batchId);
    if(!bid||!vals("sessions").some(function(s){return s.batchId===bid&&isLive(s)}))return html;
    return html.replace('<div class="hcards stagger">',function(m){return '<section class="panel" style="margin-bottom:16px;border-color:var(--scrub)"><h2 style="justify-content:flex-start"><span class="dot-live"></span> Your class is live</h2><button class="btn primary" data-act="sTab" data-arg="live">Join now</button></section>'+m});
  };
  try{schedule()}catch(e){}
})();
