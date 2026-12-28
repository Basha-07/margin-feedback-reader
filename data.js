/* Fictional teaching material. Each comment retains its source and its exact words.
   The topic key lets the reader connect comments to a single revision task. */
const sampleAssignments = [
  {
    id: "social", title: "Social Media Essay", course: "Academic Writing",
    tasks: {
      evidence: {
        title: "Support your claim with evidence",
        action: "Add one statistic to paragraph 2 to show how social media notifications affect focus.",
        minutes: 10, location: "Paragraph 2",
        excerpt: "Social media notifications can break a student’s concentration while studying.",
        resource: "Class survey (fictional) · 18 of 30 students reported losing focus after a social media notification during a study session.",
        hint: "Which number helps readers see the size of the problem? Mention the survey and connect the result to your claim."
      },
      thesis: {
        title: "Narrow your thesis",
        action: "Rewrite the opening claim to name the specific effect of notifications on students.",
        minutes: 5, location: "Introduction",
        excerpt: "Social media has changed our lives in many ways.",
        hint: "Try naming who is affected, what interrupts them and when it happens."
      },
      conclusion: {
        title: "Give readers a takeaway",
        action: "End with one practical way students could limit interruptions while they study.",
        minutes: 5, location: "Conclusion",
        excerpt: "In conclusion, social media has both advantages and disadvantages.",
        hint: "What could a reader change about their phone settings before a study session?"
      }
    },
    comments: [
      {
        id:"s1", type:"rubric", topic:"evidence", title:"Evidence & support", source:"Grading rubric · Criterion 2 · 2/4",
        author:"Dr. Maya Chen", face:1, date:"2026-12-27",
        text:"Your argument is clear, but it needs more supporting evidence. Include data to back up your claim.",
        highlight:"supporting evidence", context:"A strong response uses a relevant statistic and explains how it supports the argument."
      },
      {
        id:"s2", type:"note", topic:"evidence", title:"Body paragraph 2", source:"Tutor notes · Page 1 · Paragraph 2",
        author:"Arjun Rao", face:2, date:"2026-12-27",
        text:"You mention that notifications break focus. Can you add a statistic from our class survey here?",
        highlight:"add a statistic", context:"Note attached to “Social media notifications can break a student’s concentration while studying.”"
      },
      {
        id:"s3", type:"revision", topic:"evidence", title:"Draft 2 review", source:"Revision history · Draft 1 to 2 · Page 1",
        author:"Dr. Maya Chen", face:1, date:"2026-12-26",
        text:"The new example is clearer. Can you show how many students lost focus when a notification arrived?",
        highlight:"how many students lost focus", context:"Draft 1 said “Phones can be distracting.” Draft 2 names notifications but still gives no numbers."
      },
      {
        id:"s4", type:"note", topic:"thesis", title:"Opening paragraph", source:"Tutor notes · Page 1 · Introduction",
        author:"Arjun Rao", face:2, date:"2026-12-26",
        text:"Narrow your thesis to one effect of social media. You already have a good example about study time.",
        highlight:"Narrow your thesis", context:"Note attached to “Social media has changed our lives in many ways.”"
      },
      {
        id:"s5", type:"rubric", topic:"thesis", title:"Clarity & focus", source:"Grading rubric · Criterion 1 · 3/4",
        author:"Dr. Maya Chen", face:1, date:"2026-12-25",
        text:"Your position becomes clear in the body. State it in the introduction so readers know what to expect.",
        highlight:"State it in the introduction", context:"The first paragraph should identify a particular group of people and make one defensible claim."
      },
      {
        id:"s6", type:"revision", topic:"conclusion", title:"Closing paragraph", source:"Revision history · Draft 2 · Page 2",
        author:"Priya Shah", face:3, date:"2026-12-24",
        text:"The last sentence repeats the opening. End with a practical suggestion that students could try today.",
        highlight:"a practical suggestion",context:"The conclusion still ends with the same general point about advantages and disadvantages."
      }
    ]
  },
  {
    id:"biology", title:"Plant Growth Report", course:"Biology Lab",
    tasks:{
      measurements:{title:"Label the growth measurements",action:"Add a unit to the height column so both plant groups can be compared.",minutes:5,location:"Table 1",
        excerpt:"Average height after seven days — Full light 12.4, partial light 8.1.",
        resource:"Lab notebook (fictional) · All heights were recorded in centimetres.",
        hint:"Write the unit next to the heading and keep it consistent across groups."},
      method:{title:"Clarify the control variable",action:"Add the amount of water each plant received to the methods section.",minutes:5,location:"Methods",
        excerpt:"We watered the two groups daily.",resource:"Lab notebook (fictional) · Every plant received 20 mL of water each morning.",
        hint:"Say what stayed constant while the light exposure changed."}
    },
    comments:[
      {id:"b1",type:"rubric",topic:"measurements",title:"Data presentation",source:"Lab rubric · Results · 3/4",author:"Priya Shah",face:3,date:"2026-12-22",text:"Your table has clear headings, but the height column needs units.",highlight:"height column needs units",context:"All measured values must include the unit used."},
      {id:"b2",type:"note",topic:"measurements",title:"Results table",source:"Tutor notes · Page 2 · Table 1",author:"Arjun Rao",face:2,date:"2026-12-22",text:"Are these measurements in centimetres? Put the unit in the table heading.",highlight:"unit in the table heading",context:"Note attached to the header “Average height after seven days”."},
      {id:"b3",type:"revision",topic:"method",title:"Experimental setup",source:"Draft 2 · Page 1 · Methods",author:"Priya Shah",face:3,date:"2026-12-21",text:"You added the watering schedule. Specify how much water you gave each plant.",highlight:"how much water",context:"The previous draft omitted both how often and how much you watered the plants."}
    ]
  },
  {
    id:"design",title:"Library App Case Study",course:"Interaction Design",
    tasks:{
      usability:{title:"Show the usability result",action:"Add the before and after task times to explain how the redesign changed search speed.",minutes:10,location:"Testing results",
        excerpt:"Students found books faster with the new search page.",
        resource:"Usability study (fictional) · Six participants. Median search time fell from 48 seconds to 31 seconds.",
        hint:"Give both times and say what task the participants were doing."},
      accessibility:{title:"Name the control clearly",action:"Replace “Click here” with a label that tells readers what the button opens.",minutes:5,location:"Prototype · Home",
        excerpt:"Click here",hint:"The control opens a list of books the student has borrowed. Name that destination."}
    },
    comments:[
      {id:"d1",type:"revision",topic:"usability",title:"Prototype comparison",source:"Revision history · Test round 2",author:"Arjun Rao",face:2,date:"2026-12-20",text:"The screenshots show the redesign. Compare the task times to explain its effect.",highlight:"Compare the task times",context:"The previous search page had a filter panel above the search field."},
      {id:"d2",type:"rubric",topic:"usability",title:"Evaluation",source:"Design rubric · Testing · 2/4",author:"Priya Shah",face:3,date:"2026-12-19",text:"The claim about speed needs a measurable result from your usability study.",highlight:"a measurable result",context:"Use the same metric when comparing two designs."},
      {id:"d3",type:"note",topic:"accessibility",title:"Button label",source:"Tutor notes · Home screen · Button",author:"Arjun Rao",face:2,date:"2026-12-19",text:"Give the button a descriptive label so a screen reader user can understand it in isolation.",highlight:"a descriptive label",context:"Note attached to the “Click here” button on the home page."}
    ]
  }
];
if (typeof module !== "undefined") module.exports = sampleAssignments;
