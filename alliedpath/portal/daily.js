/* AlliedPath portal: "Today's boost" on the student home page.
   A new line and a new exam or interview tip every day, the same for all students. Edit the lists freely. */
(function(){
  "use strict";
  var QUOTES=[
    "One focused hour today is worth more than a worried night before the exam.",
    "You don't need to know everything today. Learn one thing well.",
    "The patient will trust your hands. Train them a little every day.",
    "Nervous means you care. Prepare, breathe, and walk in anyway.",
    "Small revisions, repeated often, become quick answers in the viva.",
    "Every expert in the theatre once asked what the instrument was called.",
    "Your competition is yesterday's version of you.",
    "A wrong answer in practice is a right answer waiting for exam day.",
    "Confidence grows from checking the basics until they feel easy.",
    "Show up today. Momentum does the rest.",
    "Calm is a skill. Practise it the way you practise procedures.",
    "Say it aloud. What you can explain, you can defend in an interview.",
    "Slow is fine. Stopping is what keeps the goal far away.",
    "The interview panel wants to see how you think, not just what you memorised.",
    "Safe technologists are built from honest questions and careful habits.",
    "Study as if someone's breathing depends on it. One day it may.",
    "A difficult topic is only a topic you have not met enough times.",
    "Your background is where you started, not where you must stop.",
    "Prepare so well that the question you fear becomes the one you welcome.",
    "Ten questions a day is three hundred in a month.",
    "Rest is part of preparation. A tired mind forgets what it knows.",
    "Stand tall, speak clearly, and let your preparation speak with you.",
    "Every rejection shows you exactly what to practise next.",
    "Discipline carries you on the days motivation does not.",
    "Good habits in training become good care at the bedside.",
    "Don't compare your first chapter with someone else's tenth.",
    "The best time to start revising was last week. The next best is now.",
    "Ask. A question costs a minute; a doubt can cost a mark.",
    "You have handled hard days before. This exam is one more you can prepare for.",
    "Learn the why, and the how will be easier to remember.",
    "Finish today's small target. Then be proud of it."
  ];
  var TIPS=[
    "Exam: close the book and write what you remember. Then check what you missed.",
    "Interview: practise a one-minute self-introduction: who you are, what you studied, what you want to do.",
    "Exam: draw one diagram from memory and label it.",
    "Interview: explain one piece of equipment as if to a first-year student.",
    "Exam: revise yesterday's topic for ten minutes before starting a new one.",
    "Interview: if you don't know an answer, say so politely and say how you would find out.",
    "Exam: take one timed test and note every question you guessed.",
    "Interview: prepare one real example of working in a team.",
    "Exam: learn normal values with their units.",
    "Interview: record yourself answering one question and listen once.",
    "Exam: teach a classmate one topic in five minutes.",
    "Interview: read about the hospital before you go and prepare one question to ask.",
    "Exam: read the whole question and underline words like NOT and EXCEPT.",
    "Interview: keep your documents ready in one folder the night before."
  ];
  function card(){
    var day=Math.floor(Date.parse(today())/864e5);
    return '<section class="panel ap-boost" style="margin-bottom:16px;border-color:var(--scrub)"><h2 style="justify-content:flex-start">✨ Today\'s boost</h2>'+
      '<p style="font-size:1.2rem;font-weight:600;line-height:1.5;margin:0 0 10px">'+esc(QUOTES[day%QUOTES.length])+'</p>'+
      '<p class="small muted" style="margin:0">'+esc(TIPS[day%TIPS.length])+'</p></section>';
  }
  /* the short line under the student's name (fx.js) steps aside, so there is one quote, not two */
  document.head.insertAdjacentHTML("beforeend","<style>body:has(.ap-boost) .fx-spark{display:none}</style>");
  var base=studentPortal;
  studentPortal=function(){
    /* only the home tab of an approved student has the dashboard cards */
    return base.apply(this,arguments).replace('<div class="hcards stagger">',function(m){return card()+m});
  };
  try{schedule()}catch(e){}
})();
