
// Shikha Path BD - simple planner logic
const SUBJECTS={
 ssc:{science:['Bangla','English','Higher Mathematics','Physics','Chemistry','Biology','ICT'],
      commerce:['Bangla','English','Accounting','Finance','Business Entrepreneurship','ICT'],
      arts:['Bangla','English','History','Geography','Civics','ICT']},
 hsc:{science:['Bangla','English','Higher Mathematics','Physics','Chemistry','Biology / ICT'],
      commerce:['Bangla','English','Accounting','Finance','Marketing','ICT'],
      arts:['Bangla','English','History','Logic','Social Work','ICT']}};
const GOAL_TIPS={
 engineering:'Keep Higher Mathematics and Physics strong. Practise problem solving every week and learn basic programming early.',
 medical:'Biology and Chemistry need daily revision. Draw diagrams from memory and solve previous admission questions.',
 business:'Accounting and English communication matter most. Practise maths for admission tests too.',
 public:'Build strong Bangla, English and general knowledge. Read a newspaper and revise board books well.'};
function subjectsFor(level,group){return (SUBJECTS[level]&&SUBJECTS[level][group])||[];}
function roadmapFor(level,goal){
 const base=level==='ssc'?['Choose group carefully in Class 9','Finish board books before guide books','Sit model tests before SSC','After SSC, choose college and group for HSC']
 :['Keep HSC board result strong','Prepare admission subjects beside HSC','Collect university circulars early','Apply carefully and track every deadline'];
 return base.concat([GOAL_TIPS[goal]||GOAL_TIPS.public]);}
function daysLeft(dateText,today){
 const a=new Date(dateText+'T00:00:00'), b=new Date(today||new Date());
 b.setHours(0,0,0,0); const n=Math.round((a-b)/86400000); return Number.isNaN(n)?0:n;}
function sortDeadlines(list){return list.slice().sort((x,y)=>x.date.localeCompare(y.date));}
function validDeadline(title,date){return Boolean(title&&title.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(date||''));}
if(typeof module!=='undefined')module.exports={subjectsFor,roadmapFor,daysLeft,sortDeadlines,validDeadline};
if(typeof document!=='undefined'){
 let lang=localStorage.getItem('shikha-lang')||'en';
 const $=id=>document.getElementById(id);
 function applyLang(){document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset[lang]);
  $('subtitle').textContent=lang==='bn'?'বাংলাদেশের শিক্ষার্থীদের জন্য ফ্রি SSC/HSC পরিকল্পনা: বিষয়, বিভাগ, বিশ্ববিদ্যালয়ের রোডম্যাপ ও ডেডলাইন।':'A free SSC/HSC pathway planner for Bangladeshi students: subjects, group choice, university roadmap and deadlines — in Bangla and English.';
  localStorage.setItem('shikha-lang',lang);}
 $('langBtn').onclick=()=>{lang=lang==='en'?'bn':'en';applyLang();renderDeadlines();};
 $('planBtn').onclick=()=>{
  const subs=subjectsFor($('level').value,$('group').value);
  const steps=roadmapFor($('level').value,$('goal').value);
  $('plan').innerHTML='<h3>'+(lang==='bn'?'মূল বিষয়':'Core subjects')+'</h3>'+subs.map(s=>'<span class="pill">'+s+'</span>').join('')
   +'<h3>'+(lang==='bn'?'রোডম্যাপ':'Roadmap')+'</h3><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>';};
 function load(){try{return JSON.parse(localStorage.getItem('shikha-deadlines')||'[]');}catch(e){return[];}}
 function renderDeadlines(){
  const list=sortDeadlines(load());
  $('deadlines').innerHTML=list.length?list.map((x,i)=>{const n=daysLeft(x.date);
   return '<div class="item"><strong>'+escapeHtml(x.title)+'</strong><br><span class="muted">'+x.date+' · '+(n<0?(lang==='bn'?'সময় শেষ':'passed'):n+(lang==='bn'?' দিন বাকি':' days left'))+'</span> <button type="button" data-del="'+i+'">✕</button></div>';}).join('')
   :'<p class="muted">'+(lang==='bn'?'এখনো কোনো ডেডলাইন নেই।':'No deadlines yet.')+'</p>';
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const l=sortDeadlines(load());l.splice(+b.dataset.del,1);localStorage.setItem('shikha-deadlines',JSON.stringify(l));renderDeadlines();});}
 function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 $('addDeadline').onclick=()=>{
  if(!validDeadline($('dTitle').value,$('dDate').value)){alert(lang==='bn'?'শিরোনাম ও তারিখ দাও':'Please add a title and date');return;}
  const l=load();l.push({title:$('dTitle').value.trim(),date:$('dDate').value});
  localStorage.setItem('shikha-deadlines',JSON.stringify(l));$('dTitle').value='';renderDeadlines();};
 applyLang();renderDeadlines();
}
