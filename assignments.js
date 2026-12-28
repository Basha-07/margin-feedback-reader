"use strict";

/* Assignment data and deterministic writing suggestions. IDs are generated
   locally so two assignments can have the same course, topic or author. */
const Assignments = (() => {
  const rules = [
    ["citations", /\b(cit(?:e|es|ing|ation\w*)|bibliograph\w*|references?|attribut\w*|footnote\w*|apa|mla)\b/i,
      "Credit your source", "Add a citation next to the borrowed idea and check that the same source appears in your references."],
    ["evidence", /\b(statistic\w*|data|evidence|numbers?|surveys?|proof|figures?|examples?|supporting facts?|facts?|proofs?|sources?|back up|support (?:the|your|this) claim)\b/i,
      "Support your claim with evidence", "Add one relevant fact or example from a reliable source. Explain how it supports the claim."],
    ["thesis", /\b(thesis|opening|intro\w*|main (?:point|claim|idea)|narrow\w*)\b/i,
      "Clarify the main idea", "Rewrite the opening in one sentence that names the topic and states your main point."],
    ["conclusion", /\b(conclu\w*|closing|takeaway|ending|final paragraph|last sentence)\b/i,
      "Strengthen the conclusion", "Rewrite the final sentence to explain why your main finding matters to the reader."],
    ["grammar", /\b(grammar|grammatical|typos?|spelling|punctuation|tenses?|proofread\w*)\b/i,
      "Proofread the marked passage", "Read the passage aloud and correct the spelling, punctuation or grammar issue the tutor flagged."],
    ["structure", /\b(structure|transitions?|flow|organis\w*|organiz\w*|sequence|cohesion)\b/i,
      "Connect the main ideas", "Add a transition that shows how the next point follows from the previous one."],
    ["visuals", /\b(diagrams?|charts?|graphs?|illustrat\w*|captions?)\b/i,
      "Clarify the visual", "Add a clearly labelled visual or revise the existing one. Include a caption explaining the main point."],
    ["measurements", /\b(units?|dimensions?|centimet\w*|measurements?)\b/i,
      "Label the measurements", "Include the unit beside each measurement and use it consistently throughout the section."],
    ["method", /\b(method\w*|procedure|experiment\w*|protocol)\b/i,
      "Explain the method", "Describe the missing step in enough detail for someone else to repeat it."],
    ["testing", /\b(tests?|testing|edge cases?|exceptions?|bugs?|errors?)\b/i,
      "Check an edge case", "Describe one input that could cause a problem. Compare the expected result with the actual result."],
    ["clarity", /\b(unclear|clarif\w*|explain|confusing|elaborat\w*|define|specific|simplif\w*|vague|concise|clarity)\b/i,
      "Make the passage clearer", "Rewrite the unclear sentence in plain language and name exactly what it refers to."]
  ];

  function recommend(comment) {
    const text = comment.trim();
    if (!text) return null;
    let best=null, count=0;
    for (const [kind,pattern,title,action] of rules) {
      const hits = text.match(new RegExp(pattern,"gi")) || [];
      if (hits.length > count) {
        count=hits.length;
        best={kind,title,action,minutes:kind==="grammar"?5:10,highlight:hits[0]};
      }
    }
    if (best?.kind==="evidence" && /\bsurveys?\b/i.test(text) && /\b(statistic\w*|numbers?|how many|percentage\w*)\b/i.test(text)) {
      best.action="Add one statistic from the survey. Explain what the number tells the reader about your claim.";
    }
    if (best) return best;
    const clue = text.length>124 ? text.slice(0,120).trimEnd()+"…" : text;
    return { kind:"", title:"Revise the marked passage", minutes:10,
      action:"Revise the passage using this request from your tutor. “"+clue+"”", highlight:"" };
  }
  function match(assignment, suggestion) {
    if (!suggestion?.kind) return "";
    return Object.keys(assignment.tasks).find(key=>assignment.tasks[key].kind===suggestion.kind) || "";
  }
  function metadata(data) {
    const title=(data.title || "").trim();
    if (!title) throw new Error("Enter an assignment name.");
    return {title, course:(data.course||"").trim(), description:(data.description||"").trim(), original:(data.original||"").trim()};
  }
  function duplicate(list,title,course,except) {
    const norm=s=>s.trim().replace(/\s+/g," ").toLowerCase();
    return list.some(a=>a.id!==except && norm(a.title)===norm(title) && norm(a.course)===norm(course));
  }
  function create(data,key) {
    return {id:key,personal:true,...metadata(data),comments:[],tasks:{}};
  }
  function comment(data, key, topic, label, date) {
    const text=data.text.trim(), title=data.where?.trim()||"Assignment";
    if (!text) throw new Error("Enter a comment.");
    return {id:key, type:data.type, topic, title, source:label+" · "+title,
      text, author:data.author?.trim()||"Tutor", date, custom:true, highlight:recommend(text).highlight};
  }
  function cueTopic(task) {
    if (task.kind==="evidence" && /\bsurvey\b/i.test(task.action) && /\b(statistic\w*|number\w*|percentage\w*)\b/i.test(task.action)) return "evidence";
    return task.id;
  }
  function resetSamples(list,defaults) {
    return [...JSON.parse(JSON.stringify(defaults)),...list.filter(a=>a.personal)];
  }
  function remove(list,key) {
    return list.filter(a=>a.id!==key || !a.personal);
  }
  return {recommend,match,metadata,duplicate,create,comment,cueTopic,resetSamples,remove};
})();
if (typeof module !== "undefined") module.exports = Assignments;

/* UI functions run after app.js has created the workspace and dialog. */
function switcher() {
  const own=state.assignments.filter(a=>a.personal);
  const samples=state.assignments.filter(a=>!a.personal);
  function row(a) {
    const selected=a.id===state.selected;
    return `<div class="assignment-row">
      <button class="option ${selected?"chosen":""}" data-act="choose" data-id="${a.id}" ${selected?'aria-current="true"':""}>
        ${icon("book")}<span><b>${esc(a.title)}</b><span class="small">${a.course ? esc(a.course)+" · ":""}${plural(a.comments.length,"comment")}</span></span>
        ${selected?icon("check"):""}</button>
      ${a.personal?`<button class="ib manage" data-act="edit-assignment" data-id="${a.id}" aria-label="Edit ${esc(a.title)}" title="Edit assignment">${icon("edit",18)}</button>`:""}
    </div>`;
  }
  show("Switch assignment",`<div class="assignment-list">
    ${btn("new-assignment","Create new assignment","plus","","new-assignment")}
    ${own.length?`<h4>My assignments</h4>${own.map(row).join("")}`:""}
    <h4>Samples</h4>${samples.map(row).join("")}
    <p class="subtle storage-note">Your assignments are saved in this browser.</p></div>`);
}

function detailLine(a) {
  const box=$("#assignment-info");
  box.hidden=!a.personal;
  if (!a.personal) { box.innerHTML=""; return; }
  box.innerHTML=`<details>
    <summary>${icon("file",17)}<span>Assignment details${a.course?" · "+esc(a.course):""}</span>${icon("down",16)}</summary>
    <div class="assignment-info-body"><h3>${esc(a.title)}</h3>
      ${a.description ? `<p>${esc(a.description)}</p>`:""}
      ${a.original ? `<h4>Original content</h4><p class="excerpt original">${esc(a.original)}</p>`:""}
      ${!a.description && !a.original ? "<p>Add a description or original text with Edit assignment.</p>":""}
    </div></details>
    <button class="link" data-act="edit-assignment" data-id="${a.id}" aria-label="Edit assignment">${icon("edit",16)}Edit<span> assignment</span></button>`;
}
function assignmentForm(key) {
  const existing=state.assignments.find(a=>a.id===key && a.personal);
  const a=existing || {};
  const first=!existing;
  show(first?"Create new assignment":"Edit assignment",`<form id="assignment-form">
    <div class="form-tip"><span>${first?"Only a name is required.":"Your existing comments and revisions will stay linked."}</span>
    ${first?'<button type="button" class="link" id="fill-example">Use example</button>':""}</div>
    <div class="fields">
      <label>Assignment name<input name="title" maxlength="72" required value="${esc(a.title)}" placeholder="e.g. Campus recycling report"></label>
      <label>Course or subject<input name="course" maxlength="64" value="${esc(a.course)}" placeholder="e.g. Environmental Studies"></label>
    </div>
    <label>Description<input name="description" maxlength="320" value="${esc(a.description)}" placeholder="What should this assignment cover?"></label>
    <label>Original content<textarea name="original" rows="3" maxlength="24000" placeholder="Paste the assignment text or a passage here…">${esc(a.original)}</textarea></label>
    ${first?`<label>Tutor feedback<textarea name="text" rows="2" maxlength="1200" placeholder="Add a first comment now or come back later…"></textarea></label>
      <div id="first-note" hidden>
        <div class="first-source">
          <label>Source type<select name="type"><option value="note">Tutor note</option><option value="rubric">Rubric</option><option value="revision">Revision</option></select></label>
          <label>Tutor name<input name="author" maxlength="40" placeholder="Tutor"></label>
          <label>Location<input name="where" maxlength="64" placeholder="Assignment"></label>
        </div>
        <div class="assignment-preview">
          <div class="split"><strong>${icon("target",17)} Suggested next step</strong><button type="button" id="adjust" class="link" aria-expanded="false" aria-controls="custom-action">Edit</button></div>
          <p id="proposed" aria-live="polite"></p>
          <div id="custom-action" hidden>
            <label>Action title<input name="taskName" maxlength="56"></label>
            <label>One change to make<textarea name="action" rows="2" maxlength="180"></textarea></label>
          </div>
        </div>
      </div>`:""}
    <p class="subtle storage-note">Saved only in this browser. Use sample data for demonstrations.</p>
    <div class="assignment-foot">
      ${existing?`<button class="ib delete-assignment" aria-label="Delete assignment" title="Delete assignment" type="button" data-act="remove-assignment" data-id="${a.id}">${icon("trash",19)}</button>`:""}
      ${btn("close","Cancel")}
      <button class="btn primary" type="submit">${first?"Create assignment":"Save changes"}</button>
    </div></form>`,true);
  const form=$("#assignment-form"), fields=form.elements;
  let adjusted=false;
  const detailFields=["title","course","description","original"];
  const field=name=>fields.namedItem(name);
  const value=name=>field(name).value.trim();
  const feedback=()=>first ? value("text") : "";
  function preview() {
    const fromText=Assignments.recommend(feedback());
    $("#first-note").hidden=!fromText;
    $("#fill-example").hidden=[...detailFields,"text","author","where"].some(n=>value(n));
    if(!fromText) {
      adjusted=false;
      for(const key of ["taskName","action"]) field(key).setCustomValidity("");
      $("#custom-action").hidden=true;
      $("#proposed").hidden=false;
      $("#adjust").setAttribute("aria-expanded","false");
      $("#adjust").textContent="Edit";
      return;
    }
    if(!adjusted) {
      field("taskName").value=fromText.title;
      field("action").value=fromText.action;
    }
    $("#proposed").textContent=value("action");
  }
  if (first) {
    $("#fill-example").addEventListener("click",()=>{
      const data={title:"Campus recycling report",course:"Environmental Studies",
        description:"Use a student survey to describe recycling habits on campus.",
        original:"Most students use the campus recycling bins regularly.",
        author:"Priya Shah",where:"Paragraph 1",type:"note",
        text:"Add a statistic from our class survey to support your claim. In our sample, 24 of 40 students used the bins weekly."};
      let n=2;
      while (Assignments.duplicate(state.assignments,data.title,data.course)) data.title="Campus recycling report "+n++;
      for(const [name,text] of Object.entries(data)) field(name).value=text;
      preview();
      $("#proposed").scrollIntoView({block:"nearest"});
    });
    $("#adjust").addEventListener("click",()=>{
      const editing=$("#custom-action").hidden;
      if(!editing && (!value("taskName") || !value("action"))) {
        const missing=field(!value("taskName")?"taskName":"action");
        missing.setCustomValidity("Enter a title and a change to make.");
        missing.reportValidity();return;
      }
      adjusted=true;
      $("#custom-action").hidden=!editing;
      $("#proposed").hidden=editing;
      $("#adjust").setAttribute("aria-expanded",String(editing));
      $("#adjust").textContent=editing?"Done":"Edit";
      preview();
      if(editing) field("taskName").focus();
    });
  }
  form.addEventListener("input",event=>{
    event.target.setCustomValidity("");
    if(["course","title"].includes(event.target.name)) field("title").setCustomValidity("");
    if(first) preview();
  });
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const data=Object.fromEntries(detailFields.map(k=>[k,value(k)]));
    if(!data.title || Assignments.duplicate(state.assignments,data.title,data.course,a.id)){
      field("title").setCustomValidity(data.title ? "That name is already used in this course. Choose a different name." : "Enter an assignment name.");
      field("title").reportValidity();return;
    }
    if(existing) {
      Object.assign(existing,Assignments.metadata(data));
      persist();modal.close();render();toast("Assignment updated");return;
    }
    if(feedback() && (!value("taskName")||!value("action"))) {
      const missing=field(!value("taskName")?"taskName":"action");
      missing.setCustomValidity("Enter a title and a change to make.");
      missing.reportValidity();return;
    }
    const assignment=Assignments.create(data,id());
    if(feedback()) {
      const guess=Assignments.recommend(feedback());
      const type=value("type");
      const c=Assignments.comment({type,where:value("where"),author:value("author"),text:feedback()},
        id(),id(),labels[type],new Date().toLocaleDateString("sv-SE"));
      Reader.add(assignment,c,{title:value("taskName"),action:value("action"),kind:guess.kind,location:c.title,minutes:guess.minutes});
    }
    state.assignments.unshift(assignment);
    state.selected=assignment.id;
    persist();resetFilters();go("feedback");
    toast(storeOK?"Assignment created":"Created for this session only. Storage unavailable.");
  });
}
function removeAssignment(key) {
  const a=state.assignments.find(item=>item.id===key && item.personal);
  if (!a) return;
  show("Delete assignment?",`<p>This permanently removes <b>${esc(a.title)}</b>, its comments, saved drafts and progress from this browser.</p>
    <div class="actions foot">${btn("edit-assignment","Cancel","",key)}${btn("confirm-assignment","Delete assignment","trash",key,"destructive")}</div>`);
}
function confirmAssignment(key) {
  const remaining=Assignments.remove(state.assignments,key);
  if(remaining.length===state.assignments.length)return;
  state.assignments=remaining;
  if(state.selected===key) state.selected=sampleAssignments[0].id;
  persist();resetFilters();modal.close();render();toast("Assignment deleted");
}
