"use strict";
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const labels = {rubric:"Rubric", note:"Tutor note", revision:"Revision"};
const filters = {all:"All", rubric:"Rubric", note:"Tutor notes", revision:"Revisions"};
const pages = {feedback:"Feedback reader", plan:"Action plan", saved:"Saved comments"};
const STORE = "margin.reader.v1";
const modal = $("#modal");
const initial = () => ({
  assignments: JSON.parse(JSON.stringify(sampleAssignments)),
  selected: sampleAssignments[0].id,
  view:"grid", dark:false
});
const esc = (value = "") => String(value).replace(/[&<>"']/g, char =>
  ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[char]));
const id = () => "user-" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");
const day = date => new Date(date + "T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"});
const pageName = () => Object.hasOwn(pages,location.hash.slice(1)) ? location.hash.slice(1) : "feedback";
let state = initial(), page = pageName(), filter = "all", toastTimer, storeOK = true;
try {
  const stored = JSON.parse(localStorage.getItem(STORE));
  if (stored?.assignments?.some(a=>a.id === stored.selected)) state = stored;
} catch { storeOK = false; }
function persist() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
    storeOK = true;
  } catch { storeOK = false; }
  storageNotice();
}
function storageNotice() {
  $("#notice").textContent = storeOK ? "" : "Browser storage is unavailable. Download your work from Action plan before leaving.";
}
const current = () => state.assignments.find(a=>a.id === state.selected);
const tasks = () => Reader.plan(current());
const next = () => tasks().find(t=>!t.done);
const source = key => current().comments.find(c=>c.id===key);
const taskFor = key => tasks().find(t=>t.id===key);
function toast(message) {
  const el = $("#toast");
  clearTimeout(toastTimer);
  el.textContent = message; el.hidden = false;
  toastTimer = setTimeout(()=>el.hidden=true,3200);
}
function go(where) {
  modal.close();
  if (page === where) changePage();
  else location.hash = where;
}
function resetFilters() {
  filter = "all";
  $("#search").value = "";
}
function changePage() {
  page = pageName(); resetFilters(); render();
  window.scrollTo(0,0);
  $("#workspace").focus({preventScroll:true});
}
function btn(act, text, symbol, key="", style="") {
  return `<button type="button" class="btn ${style}" data-act="${act}" data-id="${esc(key)}">${symbol ? icon(symbol,18) : ""}${esc(text)}</button>`;
}
function badge(c) {
  return `<span class="badge ${c.type}">${icon(c.type,16)}${labels[c.type]}</span>`;
}
function person(c) {
  const initials = c.author.trim().split(/\s+/).slice(0,2).map(p=>p[0]).join("").toUpperCase();
  return `<span class="person"><span aria-hidden="true" class="avatar ${c.face ? "face"+c.face : "initials"}">${c.face ? "" : esc(initials)}</span><span>${esc(c.author)}</span></span>`;
}
function highlighted(c) {
  const start = c.highlight ? c.text.indexOf(c.highlight) : -1;
  if (start < 0) return esc(c.text);
  return esc(c.text.slice(0,start)) + "<mark>" + esc(c.highlight) + "</mark>" + esc(c.text.slice(start+c.highlight.length));
}
function bookmark(c) {
  const name = c.saved ? "Remove from saved" : "Save comment";
  return `<button data-act="bookmark" class="ib bookmark" data-id="${c.id}" aria-pressed="${!!c.saved}" aria-label="${name} · ${esc(c.title)}" title="${name}">${icon("saved",20,c.saved)}</button>`;
}
function showHero() {
  const t = next(), box = $("#spotlight");
  box.hidden = page !== "feedback";
  if (box.hidden) return;
  if (!current().comments.length) {
    box.innerHTML=`<div class="hero-copy"><div class="hero-meta"><span>${icon("book",19)}New assignment</span></div>
      <h2>Ready for feedback</h2>
      <p>Add a tutor note, rubric comment or revision to get your first suggested action.</p>
      <div class="actions">${btn("add","Add first comment","plus","","white")}</div></div>`;
    return;
  }
  const label = t ? "Your next step" : "All steps complete";
  box.innerHTML = `<div class="hero-copy">
    <div class="hero-meta"><span>${icon(t ? "target" : "done",19)}${label}</span>
      ${t ? `<i></i><span class="time">${icon("clock",15)}${t.minutes} min</span>` : ""}</div>
    <h2>${t ? esc(t.title) : "You’re up to date"}</h2>
    <p>${t ? esc(t.action) : "Every comment has been addressed. Review your changes or download a copy of your work."}</p>
    <div class="actions">${t ?
      btn("revise", t.draft ? "Continue revision" : "Start revision", "edit", t.id, "white")+
      btn("linked",plural(t.comments.length,"linked comment"),"chain",t.id,"glass")
      : btn("to-plan","Review actions","plan","","white")+btn("export","Download work","download","","glass")}
    </div></div>`;
}
function renderFilters() {
  $("#filters").innerHTML = Object.entries(filters).map(([key,label]) => {
    const n = Reader.find(current(), {type:key, savedOnly:page==="saved"}).length;
    return `<button class="filter" data-act="filter" data-id="${key}" aria-pressed="${key===filter}">${label} <span>${n}</span></button>`;
  }).join("");
}
function renderComments() {
  const results = Reader.find(current(),{type:filter,query:$("#search").value,savedOnly:page==="saved"});
  const box = $("#comments");
  box.className = state.view;
  $("#count").textContent = results.length;
  $$(".view-toggle button").forEach(b=>b.setAttribute("aria-pressed",String(state.view===b.dataset.id)));
  const active = next()?.id;
  if (results.length) {
    box.innerHTML = results.map(c => {
      const task = current().tasks[c.topic];
      const status = task.done ? '<span class="status complete">'+icon("done",15)+'Done</span>' :
        c.topic===active ? '<span class="status">'+icon("chain",15)+'Next step</span>' : "";
      return `<article class="card ${c.type}">
        <div class="card-head">${badge(c)}${bookmark(c)}</div>
        <div class="card-copy">
          <h3><button class="open" data-act="source" data-id="${c.id}" title="View source" aria-label="View source · ${esc(c.title)}">${esc(c.title)}</button></h3>
          <p>“${highlighted(c)}”</p>
        </div>
        <div class="card-foot">${person(c)}<span class="dot"></span><time datetime="${c.date}">${day(c.date)}</time>${status}</div>
      </article>`;
    }).join("");
  } else {
    const empty = page==="saved" && !current().comments.some(c=>c.saved);
    box.innerHTML = `<div class="empty">${icon(empty ? "saved":"search",32)}
      <h3>${empty ? "No saved comments yet" : "No matching comments"}</h3>
      <p>${empty ? "Use the bookmark on a comment to keep it here for this assignment." : "Try another search or clear your filters."}</p>
      ${empty ? btn("home","Browse comments","chat","","primary") : btn("clear","Clear filters","reset")}</div>`;
  }
}
function renderPlan() {
  const queue = tasks(), finished = queue.filter(t=>t.done).length;
  if (!queue.length) {
    $("#plan").innerHTML=`<div class="empty">${icon("plan",32)}<h3>No actions yet</h3>
      <p>Add one comment to start your action plan.</p>${btn("add","Add first comment","plus","","primary")}</div>`;
    return;
  }
  $("#plan").innerHTML = `<div class="progress-panel">
    <div class="section-row"><h2>${finished} of ${queue.length} actions complete</h2>${btn("export","Download work","download")}</div>
    <progress aria-label="Actions complete" max="${queue.length}" value="${finished}"></progress></div>
    ${queue.map(t=>`<article class="task">
      <div class="task-copy"><div class="task-meta ${t.done ? "complete":""}">${icon(t.done ? "done":t.id===next()?.id?"target":"clock",18)}
        ${t.done ? "Completed" : t.id===next()?.id ? "Your next step" : "Up next"} · ${t.minutes} min</div>
        <h3>${esc(t.title)}</h3><p>${esc(t.action)}</p>
        <button class="link" data-act="linked" data-id="${t.id}">${icon("chain",16)}${plural(t.comments.length,"linked comment")}</button>
      </div>
      <div class="task-buttons">
        ${btn("revise", t.done ? "View revision" : t.draft ? "Continue revision" : "Start revision",t.done?"file":"edit",t.id,t.id===next()?.id?"primary":"")}
        ${!t.done && t.id!==next()?.id ? btn("priority","Make next step","pin",t.id,"plain") : ""}
        ${t.done ? btn("reopen","Reopen action","reset",t.id,"plain") : ""}
      </div>
    </article>`).join("")}`;
}
function render() {
  document.documentElement.classList.toggle("dark",!!state.dark);
  document.title = pages[page] + " · Margin";
  $("#heading").textContent = pages[page];
  $("#assignment").innerHTML = icon("book",19) + "<span>" + esc(current().title) + "</span>" + icon("down",16);
  $$("nav a").forEach(a => {
    if (a.dataset.page===page) a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  $("#assignment").title=current().title;
  detailLine(current());
  storageNotice(); showHero();
  $("#reader").hidden = page === "plan" || (page==="feedback" && !current().comments.length);
  $("#plan").hidden = page !== "plan";
  if (page === "plan") renderPlan();
  else {
    $("#source-label").textContent = page === "saved" ? "Bookmarked sources" : "Source comments";
    renderFilters(); renderComments();
  }
}

// One accessible dialog at a time, with explicit routes back to a related comment.
function show(title,body,wide=false) {
  $("#toast").hidden = true;
  modal.className = wide ? "wide" : "";
  modal.innerHTML = `<div class="dialog-top"><h2 id="modal-title" tabindex="-1">${esc(title)}</h2>
    <button class="ib" data-act="close" title="Close" aria-label="Close dialog">${icon("close",22)}</button></div>
    <div class="dialog-body">${body}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("#modal-title").focus({preventScroll:true});
}
function linked(key) {
  const t = taskFor(key);
  const runnerUp = tasks().filter(other=>!other.done && other.id!==key)[0];
  const comparison = !runnerUp ? "This is the only open action." :
    runnerUp.sources < t.sources ? ("The next topic appears in " + plural(runnerUp.sources,"source type") + ".") :
    t.comments.length > runnerUp.comments.length ? "This topic has more comments than the next one." : "Tied actions follow their original order.";
  const reason = t.done ? "You’ve completed this action." :
    current().priority===key ? "You chose this as your next step." :
    next()?.id===key ? comparison : "These comments point to the same change.";
  show("Linked comments",`<h3>${esc(t.title)}</h3><p>${esc(t.action)}</p>
    <div class="insight">${icon("chain",19)}<div><b>${plural(t.comments.length,"comment")} across ${plural(t.sources,"source type")}</b>
    <p>${reason} Margin ranks open actions by the number of source types, then by comment count.</p></div></div>
    ${t.comments.map(c=>`<button class="source-row ${c.type}" data-act="source-linked" data-id="${c.id}">
      <span class="split">${badge(c)}<span class="source-link">View source</span></span>
      <span class="quote">“${highlighted(c)}”</span>
      <span class="small">${esc(c.author)} · ${esc(c.source)}</span>
    </button>`).join("")}
    <div class="actions foot">${btn("revise", t.done?"View revision":t.draft?"Continue revision":"Start revision","edit",key,"primary")}</div>`,true);
}
function showSource(key,fromLinked=false) {
  const c = source(key), t = taskFor(c.topic);
  show("Original comment",`<div class="split">${badge(c)}${bookmark(c)}</div>
    <h3 class="detail-title">${esc(c.title)}</h3>
    <div class="byline">${person(c)}<span>·</span><span>${day(c.date)}, ${c.date.slice(0,4)}</span></div>
    <blockquote class="${c.type}">“${highlighted(c)}”</blockquote>
    <h4>Source</h4><p>${esc(current().title)} · ${esc(c.source)}</p>
    ${c.context?`<p class="subtle">${esc(c.context)}</p>`:""}
    <div class="insight">${icon(t.done?"done":"target",19)}<div><b>${esc(t.title)}</b><p>${esc(t.action)}</p></div></div>
    <div class="actions foot">
    ${btn("linked",fromLinked ? "Back to comments":"Linked comments","chain",t.id)}
    ${btn("revise", t.done?"View revision":t.draft?"Continue revision":"Start revision","edit",t.id,"primary")}</div>
    ${c.custom ? btn("delete","Delete comment","trash",c.id,"plain danger") : ""}`);
}
// Both the practice tour and the editor use the same live writing checks.
function updateCues(box,key,text) {
  const cues = Reader.checks(key,text);
  const flags = cues.map(c=>+c.met).join("");
  if (box.dataset.flags===flags) return;
  box.dataset.flags=flags;
  box.innerHTML=cues.map(c=>`<span class="cue ${c.met?"met":""}">
    ${icon(c.met?"done":"target",16)}<span class="sr">${c.met?"Present. ":"Not detected. "}</span>${esc(c.label)}</span>`).join("");
}
function revise(key) {
  const t = taskFor(key);
  show(t.done ? "Completed revision" : "Revision workspace",`
    <h3>${esc(t.title)}</h3><p>${esc(t.action)}</p>
    <button class="link" data-act="linked" data-id="${key}">${icon("chain",16)}${plural(t.comments.length,"linked comment")}</button>
    ${current().original ? `<h4>Original content</h4><p class="excerpt original">${esc(current().original)}</p>` : ""}
    ${t.excerpt ? `<h4>Original · ${esc(t.location)}</h4><p class="excerpt">${esc(t.excerpt)}</p>` : ""}
    ${t.resource ? `<div class="insight">${icon("book",20)}<div>${esc(t.resource)}</div></div>` : ""}
    <label for="draft">Your revision</label>
    <textarea id="draft" rows="5" maxlength="5000" placeholder="Write your change here…" ${t.done?"readonly":""}>${esc(t.draft)}</textarea>
    <div class="split small"><span id="saved-state" role="status"></span><span id="words"></span></div>
    <div id="cues" aria-live="polite"></div>
    ${!t.done && t.hint ? `<details><summary>Writing hint</summary><p>${esc(t.hint)}</p></details>` : ""}
    <div class="actions foot">
      ${btn("close",t.done?"Close":"Save for later","",key)}
      ${t.done ? btn("reopen","Reopen action","reset",key,"primary") : btn("finish","Mark complete","check",key,"primary")}
    </div>`,true);
  const draft = $("#draft");
  function refresh() {
    const text = draft.value.trim();
    $("#saved-state").textContent = storeOK ? (text ? "Saved on this device" : "Autosaves on this device") : "Temporary draft · storage unavailable";
    $("#words").textContent = plural(text ? text.split(/\s+/).length : 0,"word");
    updateCues($("#cues"),Assignments.cueTopic(t),text);
    if (!t.done) $('[data-act="finish"]').disabled = !text;
  }
  draft.addEventListener("input",()=>{
    current().tasks[key].draft = draft.value;
    persist(); refresh();
  });
  refresh();
}

function addForm() {
  const a = current();
  show("Add feedback",`<form id="feedback-form">
    <p class="subtle">Add a comment to <b>${esc(a.title)}</b>.</p>
    <div class="fields">
      <label>Source type<select name="type"><option value="note">Tutor note</option><option value="rubric">Rubric</option><option value="revision">Revision</option></select></label>
      <label>Tutor name<input name="author" type="text" placeholder="e.g. Priya Shah" maxlength="40" required></label>
    </div>
    <label>Source location<input name="where" type="text" required maxlength="64" placeholder="e.g. Page 2, paragraph 3"></label>
    <label>Original comment<textarea name="text" placeholder="Paste or type the tutor’s exact words…" required maxlength="1200" rows="4"></textarea></label>
    <label>Link to an action<select name="topic">
      <option value="">Create a new action</option>
      ${tasks().map(t=>`<option value="${t.id}">${esc(t.title)}${t.done?" (reopens)":""}</option>`).join("")}
    </select></label>
    <span class="small" id="suggestion" aria-live="polite"></span>
    <div id="new-task">
      <label>New action title<input name="title" type="text" maxlength="56" placeholder="e.g. Check the citations"></label>
      <label>One change to make<textarea name="action" rows="2" maxlength="180" placeholder="e.g. Include the year after each author’s name."></textarea></label>
      <label>Estimated minutes<input name="minutes" type="number" min="1" max="120" value="10"></label>
    </div>
    <div class="actions foot">${btn("close","Cancel")}<button class="btn primary">${icon("plus",18)}Add feedback</button></div>
  </form>`,true);
  const form = $("#feedback-form"), fields = form.elements;
  if(a.personal){
    for(const [name,fallback] of [["author","Tutor"],["where","Assignment"]]){
      fields[name].required=false;
      fields[name].placeholder=fallback+" (optional)";
    }
  }
  let manual = false, edited = false;
  function update() {
    const suggestion=Assignments.recommend(fields.text.value);
    const match = a.personal ? Assignments.match(a,suggestion) : Reader.suggest(a,fields.text.value);
    if (!manual) fields.topic.value = match;
    const create = !fields.topic.value;
    $("#new-task").hidden = !create;
    $$("#new-task input,#new-task textarea").forEach(field=>{
      field.required = create; field.disabled = !create;
    });
    if (create && a.personal && !edited) {
      fields.namedItem("title").value = suggestion?.title || "";
      fields.action.value = suggestion?.action || "";
      fields.minutes.value = suggestion?.minutes || 10;
    }
    $("#suggestion").textContent = create ? (a.personal && suggestion && !edited
      ? "Suggested from the comment. You can edit the next step below." : "Give this feedback a concrete next step.") :
      (!manual && match ? "Suggested from keywords. " : "") + a.tasks[fields.topic.value].action;
  }
  for(const field of form.querySelectorAll("#new-task input,#new-task textarea")) {
    field.addEventListener("input",()=>{edited=true;manual=true;});
  }
  fields.text.addEventListener("input",update);
  fields.topic.addEventListener("change",()=>{manual=true; update();});
  form.addEventListener("input",e=>e.target.setCustomValidity(""));
  update();
  form.addEventListener("submit",e=>{
    e.preventDefault();
    for (const field of form.querySelectorAll("[required]")) {
      if (!field.value.trim()) { field.setCustomValidity("Please enter some text."); field.reportValidity(); return; }
    }
    const data = Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
    const topic = data.topic || id();
    const guess = Assignments.recommend(data.text);
    const c = Assignments.comment(data,id(),topic,labels[data.type],new Date().toLocaleDateString("sv-SE"));
    Reader.add(a,c,data.topic ? null : {title:data.title,action:data.action,kind:guess.kind,minutes:Number(data.minutes),location:c.title});
    persist(); resetFilters(); go("feedback");
    toast("Feedback added · " + a.tasks[topic].title);
  });
}
function settings() {
  show("Learner settings",`<div class="identity"><span class="avatar face0"></span><div><h3>Ari Mehta</h3><p>Sample learner · Local workspace</p></div></div>
    <button class="option" data-act="theme">${icon(state.dark?"sun":"moon")}Use ${state.dark?"light":"dark"} mode</button>
    <button class="option" data-act="export">${icon("download")}Download this assignment</button>
    <button class="option" data-act="reset">${icon("reset")}Reset demo</button>
    <p class="subtle">Changes are stored in this browser. Use fictional data on shared devices.</p>`);
}
function help() {
  show("How Margin works",`<p>See how a tutor’s comments fit together, then make one change at a time.</p>
    <h4>1. Trace a recommendation</h4>
    <p>Open Linked comments to see the feedback behind a suggestion. Select any comment for the exact wording, author and source location.</p>
    <h4>2. Try a revision</h4>
    <p>Choose Start revision. Read the original passage, write a change and mark it complete. The writing cues check for words and numbers. You decide when your work is ready.</p>
    <h4>3. Choose what comes next</h4>
    <p>Action plan ranks topics by the number of source types, then the number of comments. You can move any open action to the top.</p>
    <h4>Use your own assignment</h4>
    <p>Open the assignment name and choose Create new assignment. Enter a name or choose Use example. Add your own text and feedback to see an editable suggestion. Assignment details lets you view your original text later.</p>
    <h4>For tutors</h4>
    <p>Add feedback suggests an existing action using keyword rules. Pick a different action or create one. The samples, names and data are fictional. Your changes stay in this browser.</p>
    <div class="actions foot">${btn("close","Got it")}${btn("tour","Take a tour","play","","primary")}</div>`);
}
function download() {
  const a=current();
  const text = [a.title, a.course, a.description || "", a.original ? "Original content\n" + a.original : "", "", ...tasks().flatMap(t=>[
    (t.done ? "[Complete] " : "[Open] ") + t.title,t.action,
    t.excerpt ? "Original — " + t.excerpt : "",t.resource || "",
    "Revision — " + (t.draft || "No draft yet"),"Linked comments",
    ...t.comments.map(c=>"- "+c.author+" · "+c.source+" · "+c.date+"\n  "+c.text),""
  ])].join("\n");
  const file = document.createElement("a");
  file.href = URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
  file.download = "margin-"+a.id+".txt";
  document.body.append(file); file.click(); file.remove();
  setTimeout(()=>URL.revokeObjectURL(file.href),5000);
}
function toggleSaved(key,control) {
  const c = source(key);
  c.saved = !c.saved; persist();
  if (page!=="plan") {renderFilters();renderComments();}
  if (modal.open) {
    control.outerHTML = bookmark(c);
    modal.querySelector(".bookmark").focus({preventScroll:true});
  } else {
    const updated = document.querySelector('.bookmark[data-id="'+key+'"]');
    (updated || $("#search")).focus({preventScroll:true});
    toast(c.saved?"Comment saved":"Removed from saved");
  }
}
function resetPrompt() {
  show("Reset this demo?",`<p>Reset the three sample assignments and display preferences? Your own assignments, comments and drafts on them will be kept.</p>
    <div class="actions foot">${btn("close","Cancel")}${btn("confirm-reset","Reset demo","reset","","destructive")}</div>`);
}
function removePrompt(key) {
  const t=taskFor(source(key).topic);
  show("Delete this comment?",`<p>${t.comments.length===1 ? "This is the only comment for its action. Deleting it will also remove the action and its draft." : "This removes the added comment from this assignment."}</p>
    <div class="actions foot">${btn("source","Cancel","",key)}${btn("confirm-delete","Delete comment","trash",key,"destructive")}</div>`);
}
function finishAction(key,done) {
  const a = current();
  if (done && !a.tasks[key].draft?.trim()) return;
  a.tasks[key].done = done;
  if (a.priority===key) delete a.priority;
  if (!done) a.priority = key;
  persist(); modal.close(); render();
  toast(done ? "Revision complete · Action plan updated" : "Action reopened");
}
const handlers = {
  switch:switcher, "new-assignment":()=>assignmentForm(), "edit-assignment":assignmentForm,
  "remove-assignment":removeAssignment, "confirm-assignment":confirmAssignment, help, profile:settings, reset:resetPrompt, export:download,
  linked, revise, add:addForm, delete:removePrompt, bookmark:toggleSaved,
  source:key=>showSource(key), "source-linked":key=>showSource(key,true),
  close:()=>modal.close(), home:()=>go("feedback"), "to-plan":()=>go("plan"),
  clear:()=>{resetFilters();render();$("#search").focus();},
  filter:(key,button)=>{
    filter=key; $$(".filter").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    renderComments();
  },
  view:key=>{state.view=key;persist();renderComments();},
  theme:()=>{state.dark=!state.dark;persist();render();settings();},
  choose:key=>{state.selected=key;resetFilters();persist();modal.close();render();},
  priority:key=>{current().priority=key;persist();render();toast("Next step updated");},
  finish:key=>finishAction(key,true),reopen:key=>finishAction(key,false),
  "confirm-reset":()=>{
    const assignments=Assignments.resetSamples(state.assignments,sampleAssignments);
    state={...initial(),assignments};
    persist();resetFilters();go("feedback");toast("Sample workspace restored");
  },
  "confirm-delete":key=>{
    const a=current(), t=taskFor(source(key).topic);
    a.comments=a.comments.filter(c=>c.id!==key);
    if(t.comments.length===1){delete a.tasks[t.id];if(a.priority===t.id)delete a.priority;}
    persist(); resetFilters(); modal.close(); render();toast("Comment deleted");
  }
};
document.addEventListener("click",event=>{
  const control = event.target.closest("[data-act]");
  if (control) handlers[control.dataset.act]?.(control.dataset.id,control);
});
modal.addEventListener("click",e=>{
  if(e.target!==modal)return;
  const box=modal.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
});
modal.addEventListener("close",()=>{
  if (modal.open) return;
  modal.innerHTML="";
  // Keep keyboard focus in place when a draft changes the button label.
  for (const button of $$('main [data-act="revise"]')) {
    const task=current().tasks[button.dataset.id];
    if (task && !task.done) button.lastChild.textContent=task.draft ? "Continue revision" : "Start revision";
  }
});
$("#search").addEventListener("input",renderComments);
window.addEventListener("hashchange",()=>{modal.close();changePage();});
$$("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon, el.dataset.icon==="down"?16:el.dataset.icon==="help"?22:19));
render();
