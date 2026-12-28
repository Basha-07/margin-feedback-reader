/* Pure functions, shared by the browser and the Node tests.
   Feedback for a task is addressed together. Ties keep the original task order. */
const Reader = (() => {
  const vocabulary = {
    evidence: /\b(statistic\w*|data|support\w*|evidence|numbers?|survey|proof|sources?|cite|citations?)\b/i,
    thesis: /\b(thesis|opening|intro\w*|position|focus your|narrow\w*)\b/i,
    conclusion: /\b(conclu\w*|clos\w*|takeaway|recommend\w*|ending|last sentence)\b/i,
    measurements: /\b(units?|heights?|table|cm|measur\w*)\b/i,
    method: /\b(method\w*|water\w*|control\w*|procedure)\b/i,
    usability: /\b(task times?|speed|results?|faster|test\w*|usability)\b/i,
    accessibility: /\b(button|labels?|reader|accessib\w*)\b/i
  };

  function suggest(assignment, text) {
    // Offer a match, but always let the tutor pick another action.
    let best = "", matches = 0;
    for (const key of Object.keys(assignment.tasks)) {
      if (!vocabulary[key]) continue;
      const score = (text.match(new RegExp(vocabulary[key], "gi")) || []).length;
      if (score > matches) { best = key; matches = score; }
    }
    return best;
  }

  function plan(assignment) {
    return Object.entries(assignment.tasks).map(([id, task]) => {
      const comments = assignment.comments.filter(comment => comment.topic === id);
      const sources = new Set(comments.map(c => c.type)).size;
      return { ...task, id, comments, sources };
    }).filter(t => t.comments.length).sort((a,b) =>
      Number(!!a.done) - Number(!!b.done) ||
      Number(b.id === assignment.priority) - Number(a.id === assignment.priority) ||
      b.sources - a.sources || b.comments.length - a.comments.length);
  }

  function find(assignment, {type = "all", query = "", savedOnly = false} = {}) {
    const words = query.toLowerCase().trim().split(/\s+/);
    const ranks = plan(assignment).map(t => t.id);
    return assignment.comments.filter(c => {
      if ((savedOnly && !c.saved) || (type !== "all" && type !== c.type)) return false;
      const haystack = [c.text, c.author, c.source, c.title, c.context,
        assignment.tasks[c.topic].title, c.type === "note" ? "tutor note" : c.type]
        .join(" ").toLowerCase();
      return words.every(word => haystack.includes(word));
    }).sort((a,b) => ranks.indexOf(a.topic) - ranks.indexOf(b.topic));
  }

  function add(assignment, comment, newTask) {
    if (newTask) assignment.tasks[comment.topic] = newTask;
    const task = assignment.tasks[comment.topic];
    if (!task) throw new Error("Select a revision action.");
    // A new comment on a finished revision needs review. Keep the previous draft.
    task.done = false;
    assignment.comments.unshift(comment);
  }

  // Observable writing cues, never a grade. Learners decide when to finish.
  function checks(topic, text) {
    const cues = {
      evidence: [["Includes a number", /\d/], ["Mentions the survey", /\bsurveys?\b/i]],
      measurements: [["Includes a number", /\d/], ["Uses centimetres", /(?:\d|\s|\()cm\b|\bcentimet(?:re|er)s?\b/i]],
      method: [["Includes a number", /\d/], ["Uses millilitres", /(?:\d|\s|\()ml\b|\bmillilit(?:re|er)s?\b/i]],
      usability: [["Includes two numbers", /\d+\D+\d+/], ["Mentions seconds", /\bsec(?:ond)?s?\b/i]]
    };
    return (cues[topic] || []).map(([label,pattern])=>({label,met:pattern.test(text)}));
  }

  return { suggest, plan, find, add, checks };
})();
if (typeof module !== "undefined") module.exports = Reader;
