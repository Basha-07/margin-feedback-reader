"use strict";

/* This exercise uses a fresh essay on every run. It never calls persist()
   or writes to the learner's comments, saved drafts, or action plan. */
function makePractice(essay, reader) {
  const copy = JSON.parse(JSON.stringify(essay));
  const first = reader.plan(copy)[0];
  let selected = first.comments.find(c=>c.type==="note") || first.comments[0];
  let draft = "";
  return {
    first, title:copy.title, count:copy.comments.length,
    get selected() { return selected; },
    select(id) { selected = first.comments.find(c=>c.id===id) || selected; },
    get draft() { return draft; },
    set draft(value) { draft=value; },
    get result() {
      if (!draft.trim()) return null;
      // Only the private copy is updated. Back can still return to the editor.
      Object.assign(copy.tasks[first.id],{ draft, done:true });
      const queue = reader.plan(copy);
      return { total:queue.length, completed:queue.filter(t=>t.done).length,
        next:queue.find(t=>!t.done) };
    }
  };
}
if (typeof module !== "undefined") module.exports = makePractice;

if (typeof document !== "undefined") {
  const example = "In our class survey, 18 of 30 students lost focus after a social media notification. That’s more than half the class.";
  let practice, step;
  const steps = [
    {title:"Why start with evidence?", action:"Open tutor note"},
    {title:"Find the original comment", action:"Start revision"},
    {title:"Try the revision", action:"Mark complete"},
    {title:"One change, three comments addressed", action:"Finish tour"}
  ];
  function startTour() {
    practice = makePractice(sampleAssignments[0], Reader);
    showStep(0);
  }

  function insideStep() {
    const t=practice.first, c=practice.selected;
    if (step===0) {
      return `<p>Of the ${practice.count} comments on the ${esc(practice.title)}, these three ask for evidence. Open any one to see where it came from.</p>
        <div class="tour-sources">${t.comments.map(item=>`
          <button class="source-row ${item.type}" data-act="tour-source" data-id="${item.id}">
            <span class="split">${badge(item)}<span class="source-link">View source</span></span>
            <span class="quote">“${highlighted(item)}”</span>
          </button>`).join("")}</div>
        <p class="tour-hint">${icon("help",16)}Practice mode keeps your work unchanged.</p>`;
    }
    if (step===1) {
      return `<p>Check who wrote the comment and which part of the essay it refers to.</p>
        <div class="tour-evidence"><div class="split">${badge(c)}${person(c)}</div>
        <blockquote class="${c.type}">“${highlighted(c)}”</blockquote>
        <strong>${esc(c.source)}</strong><p>${esc(c.context)}</p></div>
        <div class="insight">${icon("target",20)}<div><b>Your next step</b><p>${esc(t.action)}</p></div></div>`;
    }
    if (step===2) {
      return `<p>Use the survey to support the original sentence. Write your own version or try the example.</p>
        <h4>Original · ${esc(t.location)}</h4><p class="excerpt">${esc(t.excerpt)}</p>
        <div class="insight">${icon("book",19)}<div>${esc(t.resource)}</div></div>
        <div class="split tour-field"><label for="practice-draft">Practice revision</label>
        <button class="link" data-act="tour-example">Use example</button></div>
        <textarea rows="4" id="practice-draft" maxlength="1400" placeholder="In our class survey…" aria-describedby="tour-checks">${esc(practice.draft)}</textarea>
        <div id="tour-checks" aria-live="polite"></div>`;
    }
    const result=practice.result;
    return `<p>That revision completes one action. Margin moves the next open issue to the top of the plan.</p>
      <div class="tour-evidence">
        <div class="task-meta complete">${icon("done",20)}${result.completed} of ${result.total} practice actions complete</div>
        <progress aria-label="Practice actions complete" max="${result.total}" value="${result.completed}"></progress>
        <h4>Before</h4><p>${esc(t.excerpt)}</p>
        <h4>After</h4><p class="tour-after">${esc(practice.draft.trim())}</p>
      </div>
      <div class="insight">${icon("target",20)}<div><b>Next up · ${esc(result.next.title)}</b><p>${esc(result.next.action)}</p></div></div>
      <p class="tour-hint">${icon("done",16)}Your own drafts and progress are unchanged.</p>`;
  }

  function checkDraft() {
    updateCues($("#tour-checks"),practice.first.id,practice.draft);
    modal.querySelector('[data-act="tour-next"]').disabled = !practice.draft.trim();
  }
  function showStep(number) {
    step=number;
    const info=steps[step];
    show("Guided tour",`
      <div class="tour-progress">
        <span>Step ${step+1} of ${steps.length}</span>
        <div aria-hidden="true">${steps.map((_,i)=>`<i class="${i<=step?"lit":""}"></i>`).join("")}</div>
      </div>
      <div class="tour-content">
        <h3 id="practice-title" tabindex="-1">${info.title}</h3>
        ${insideStep()}
      </div>
      <div class="tour-nav">
        ${step ? btn("tour-back","Back") : btn("close","Skip tour","","","plain")}
        ${btn("tour-next", info.action, ["note","edit","check","done"][step],"","primary")}
      </div>`,true);
    modal.classList.add("guided");
    const title = $("#practice-title");
    title.setAttribute("aria-label", "Step "+(step+1)+" of "+steps.length+". "+info.title);
    title.focus({preventScroll:true});
    if (step===2) {
      const draft=$("#practice-draft");
      draft.addEventListener("input",()=>{practice.draft=draft.value; checkDraft();});
      checkDraft();
    }
  }
  Object.assign(handlers, {
    tour:startTour,
    "tour-source":key=>{practice.select(key);showStep(1);},
    "tour-back":()=>showStep(step-1),
    "tour-example":()=>{
      const draft=$("#practice-draft");
      practice.draft=draft.value=example;
      checkDraft();
      draft.focus({preventScroll:true});
      draft.setSelectionRange(draft.value.length,draft.value.length);
      $("#tour-checks").scrollIntoView({block:"nearest"});
    },
    "tour-next":()=>{
      if(step===steps.length-1) { modal.close();return; }
      if(step===0) practice.select(practice.first.comments.find(c=>c.type==="note").id);
      if(step===2 && !practice.draft.trim()) return;
      showStep(step+1);
    }
  });
  modal.addEventListener("close",()=>{
    if (modal.open || !practice) return;
    practice=null;
    modal.classList.remove("guided");
    if(location.hash==="#tour") {
      try {history.replaceState(null,"","#feedback");}
      catch {location.hash="feedback";}
      $(".tour-start").focus({preventScroll:true});
    }
  });
  // A shareable link lets a reviewer go straight to the practice exercise.
  const openTourLink=()=>{if (location.hash==="#tour") startTour();};
  window.addEventListener("hashchange",openTourLink);
  openTourLink();
}
