// Run with Node.js 18+ using node --test reader.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const samples = require("./data.js");
const { plan, suggest, find, add, checks } = require("./engine.js");
const essay = () => structuredClone(samples[0]);

test("Every sample comment has an original location, a valid highlight and a linked action",()=>{
  const ids = new Set();
  for (const a of samples) {
    assert.ok(a.tasks && a.comments.length);
    assert.equal(plan(a).length,Object.keys(a.tasks).length);
    for (const c of a.comments) {
      assert.ok(!ids.has(c.id));
      ids.add(c.id);
      assert.ok(c.source && c.author && c.date && c.context);
      assert.ok(c.highlight && c.text.includes(c.highlight));
      assert.ok(a.tasks[c.topic].action);
    }
  }
  assert.equal(ids.size,12);
});

test("Three different sources point to one action in the essay",()=>{
  const [top] = plan(essay());
  assert.equal(top.id,"evidence");
  assert.equal(top.sources,3);
  assert.deepEqual(top.comments.map(c=>c.type),["rubric","note","revision"]);
});

test("Repeating one source many times does not outweigh three different sources",()=>{
  const a=essay();
  for(let i=0;i<5;i++) add(a,{id:"new"+i,topic:"thesis",type:"note"});
  assert.equal(plan(a)[0].id,"evidence");
});

test("When source counts tie, more comments win",()=>{
  const a=essay();
  add(a,{id:"x",topic:"thesis",type:"revision"});
  add(a,{id:"y",topic:"thesis",type:"note"});
  assert.equal(plan(a)[0].id,"thesis");
});

test("A learner can change priority and completed work drops below open work",()=>{
  const a=essay();
  a.priority="conclusion";
  assert.equal(plan(a)[0].id,"conclusion");
  a.tasks.conclusion.done=true;
  a.tasks.evidence.done=true;
  assert.equal(plan(a)[0].id,"thesis");
  a.tasks.thesis.done=true;
  assert.equal(plan(a).find(t=>!t.done),undefined);
});

test("Search combines source type, text and bookmark filters without editing data",()=>{
  const a=essay();
  assert.equal(find(a,{type:"rubric"}).length,2);
  assert.equal(find(a,{type:"note",query:"Survey ARJUN"})[0].id,"s2");
  assert.equal(find(a,{savedOnly:true}).length,0);
  a.comments[0].saved=true;
  assert.deepEqual(find(a,{savedOnly:true,query:"criterion"}).map(c=>c.id),["s1"]);
  assert.equal(find(a,{query:"not-a-sample"}).length,0);
  assert.equal(a.comments.length,6);
});

test("Suggestions respect the current assignment and leave unmatched text unassigned",()=>{
  assert.equal(suggest(essay(),"Add statistics from the survey"),"evidence");
  assert.equal(suggest(essay(),"Narrow your opening thesis"),"thesis");
  assert.equal(suggest(samples[1],"Use units for height"),"measurements");
  assert.equal(suggest(samples[2],"Rename this button"),"accessibility");
  assert.equal(suggest(essay(),"Review the appendix"),"");
});

test("New feedback on completed work reopens it without losing the draft",()=>{
  const a=essay();
  a.tasks.evidence.done=true;
  a.tasks.evidence.draft="Previously saved text";
  add(a,{id:"new",topic:"evidence",type:"revision"});
  assert.equal(plan(a)[0].comments.length,4);
  assert.equal(a.tasks.evidence.done,false);
  assert.equal(a.tasks.evidence.draft,"Previously saved text");
});

test("Custom tasks link correctly and an unknown action is rejected",()=>{
  const a=essay();
  const c={id:"u",type:"note",topic:"references"};
  assert.throws(()=>add(a,c),/action/);
  add(a,c,{title:"Review citations",action:"Add the publication date."});
  assert.equal(plan(a).find(t=>t.id==="references").comments[0].id,"u");
  assert.equal(plan(a).length,4);
});

test("Writing cues detect phrases independently and do not grade text",()=>{
  assert.deepEqual(checks("evidence","In a survey").map(c=>c.met),[false,true]);
  assert.ok(checks("evidence","Our survey found 18 of 30 ...").every(c=>c.met));
  assert.ok(checks("measurements","12.4 cm").every(c=>c.met));
  assert.deepEqual(checks("custom","Any response"),[]);
});

const makePractice = require("./tour.js");
const reader = require("./engine.js");
test("A tour can select any linked comment and requires nonempty practice text",()=>{
  const tour = makePractice(essay(),reader);
  assert.equal(tour.selected.type,"note");
  for (const c of tour.first.comments) {
    tour.select(c.id);
    assert.equal(tour.selected.id,c.id);
    assert.ok(tour.selected.source);
  }
  tour.draft="  ";
  assert.equal(tour.result,null);
});

test("Tour completion updates only the exercise and replay starts clean",()=>{
  const a=essay();
  a.comments[0].saved=true;
  a.tasks.evidence.draft="Keep my existing revision";
  const before=structuredClone(a);
  const tour=makePractice(a,reader);
  tour.draft="Our survey found that 18 of 30 students lost focus.";
  assert.equal(tour.result.completed,1);
  assert.equal(tour.result.total,3);
  assert.equal(tour.result.next.id,"thesis");
  assert.deepEqual(a,before);
  const replay=makePractice(a,reader);
  assert.equal(replay.draft,"");
  assert.equal(replay.result,null);
});

const A = require("./assignments.js");
const own = (id="p1") => A.create({title:"  Campus recycling report  ",course:"Environmental Studies",
  original:"Most students use the campus recycling bins regularly."}, id);
const commentText = "Add a statistic from our class survey to support your claim. In our sample, 24 of 40 students used the bins weekly.";
function recycling(){
  const a=own();
  const note=A.comment({type:"note",where:"Paragraph 1",author:"Priya Shah",text:commentText},
    "c1","t1","Tutor note","2026-12-28");
  add(a,note,A.recommend(note.text));
  return a;
}

test("Only a non-blank assignment name is required",()=>{
  assert.throws(()=>A.create({title:"   "},"nothing"),/name/);
  assert.throws(()=>A.create({},"nothing"),/name/);
  const blank=A.create({title:"  New lab  "},"lab");
  assert.equal(blank.title,"New lab");
  assert.deepEqual([blank.course,blank.description,blank.original],["","",""]);
  assert.equal(blank.personal,true);
  assert.deepEqual(plan(blank),[]);
  assert.deepEqual(find(blank),[]);
});

test("Name and course pairs ignore capitalization and whitespace and allow editing the same record",()=>{
  const rows=[...samples,own()];
  assert.ok(A.duplicate(rows,"campus  recycling report"," environmental STUDIES "));
  assert.ok(!A.duplicate(rows,"Campus recycling report","Art"));
  assert.ok(!A.duplicate(rows,"Campus recycling report","Environmental Studies","p1"));
  assert.ok(A.duplicate(rows,"social media essay","Academic Writing"));
});

test("The recycling example keeps the exact source and recommends one specific change",()=>{
  const a=recycling(), [first]=plan(a), [c]=first.comments;
  assert.equal(first.kind,"evidence");
  assert.match(first.action,/statistic from the survey/);
  assert.equal(c.text,commentText);
  assert.equal(c.highlight,"statistic");
  assert.equal(c.source,"Tutor note · Paragraph 1");
  assert.equal(c.author,"Priya Shah");
  assert.deepEqual(checks(A.cueTopic(first),"Our survey included 40 students.").map(x=>x.met),[true,true]);
  assert.equal(A.cueTopic({...first,action:"Give a historical example."}),first.id);
});

test("Missing author and location get neutral labels, and empty feedback is rejected",()=>{
  const c=A.comment({type:"rubric",text:"  Add units. "},"c2","t2","Rubric","2026-12-28");
  assert.equal(c.author,"Tutor");
  assert.equal(c.source,"Rubric · Assignment");
  assert.equal(c.text,"Add units.");
  assert.throws(()=>A.comment({type:"note",text:"  "}),/comment/);
});

test("All suggestion categories give editable actions and highlights found in the source",()=>{
  const cases={citations:"Cite the textbook.",evidence:"Add evidence.",thesis:"Narrow the thesis.",
    conclusion:"Explain your conclusion.",grammar:"Fix punctuation.",structure:"Improve the flow.",
    visuals:"Include a chart.",measurements:"Add units.",method:"Describe the method.",
    testing:"Include edge cases.",clarity:"Define this term."};
  for(const [topic,text] of Object.entries(cases)){
    const suggestion=A.recommend(text);
    assert.equal(suggestion.kind,topic);
    assert.ok(suggestion.highlight && text.includes(suggestion.highlight));
    assert.ok(suggestion.title && suggestion.action && suggestion.minutes>0);
  }
});

test("Unmatched feedback has a bounded, source-based fallback and never auto-links",()=>{
  assert.equal(A.recommend(" "),null);
  const s=A.recommend("Revisit the appendix. ".repeat(50));
  assert.equal(s.kind,"");
  assert.ok(s.action.includes("Revisit the appendix") && s.action.length<=180);
  assert.equal(A.match(recycling(),s),"");
  assert.equal(A.match(recycling(),null),"");
});

test("Related comments share one action across sources and retain a completed draft when reopened",()=>{
  const a=recycling();
  a.tasks.t1.done=true;
  a.tasks.t1.draft="The survey reached 40 students.";
  const text="Use evidence from the survey.";
  const key=A.match(a,A.recommend(text));
  assert.equal(key,"t1");
  add(a,A.comment({type:"rubric",text},"c2",key,"Rubric","2026-12-28"));
  assert.equal(plan(a).length,1);
  assert.equal(plan(a)[0].sources,2);
  assert.equal(a.tasks.t1.done,false);
  assert.equal(a.tasks.t1.draft,"The survey reached 40 students.");
  assert.equal(A.match(a,A.recommend("Fix my spelling.")),"");
});

test("Separate assignments never share action plans, comments or bookmarks",()=>{
  const a=recycling(), b=own("p2");
  a.comments[0].saved=true;
  assert.equal(find(a,{savedOnly:true}).length,1);
  assert.equal(find(b,{savedOnly:true}).length,0);
  assert.equal(A.match(b,A.recommend(commentText)),"");
  assert.equal(plan(b).length,0);
});

test("Editing the details retains links, custom text and progress after JSON storage",()=>{
  const a=recycling();
  a.tasks.t1.draft="Survey draft";
  a.comments[0].saved=true;
  Object.assign(a,A.metadata({title:"  New & improved ",course:"Lab",description:" Research ",
    original:"Notes <draft>\nSecond line."}));
  const restored=JSON.parse(JSON.stringify(a));
  assert.equal(restored.title,"New & improved");
  assert.equal(restored.original,"Notes <draft>\nSecond line.");
  assert.equal(restored.description,"Research");
  assert.equal(plan(restored)[0].draft,"Survey draft");
  assert.equal(find(restored,{savedOnly:true,query:"Priya"})[0].text,commentText);
});

test("Reset restores fresh sample copies and preserves personal work",()=>{
  const a=recycling(), b=own("p2"), old=essay();
  old.tasks.evidence.done=true;
  a.tasks.t1.draft="Keep this";
  const rows=A.resetSamples([a,old,b],samples);
  assert.equal(rows.length,5);
  assert.deepEqual(rows.slice(0,3),samples);
  assert.deepEqual(rows.slice(3),[a,b]);
  rows[0].tasks.evidence.done=true;
  assert.ok(!samples[0].tasks.evidence.done);
});

test("Removal applies only to the chosen personal assignment and protects sample assignments",()=>{
  const first=own(), second=own("p2"), rows=[first,...samples,second];
  assert.deepEqual(A.remove(rows,first.id),[...samples,second]);
  assert.deepEqual(A.remove(rows,samples[0].id),rows);
  assert.deepEqual(A.remove(rows,"unknown"),rows);
  assert.equal(rows.length,5);
});

