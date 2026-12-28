# Margin · Feedback reader for tutors · V3

[Open the live demo](https://margin-feedback-studio.shaik-gouse-8447.chatgpt.site)  ·  [Try the four-step guided tour](https://margin-feedback-studio.shaik-gouse-8447.chatgpt.site/#tour)

**Problem 038 · Gen AI and Quantum AI Club**

A learner gets six comments on one essay. A rubric asks for evidence, a tutor asks for a statistic and a draft review asks how many people were affected. Margin connects those comments to one specific change in paragraph 2. The original words and their locations stay visible.

## Run locally

1. Download and extract the repository. Keep the files together.
2. Open `index.html` in a modern browser. All scripts, artwork and fonts are included.
3. Start with **Social Media Essay**. No package installation, build step, account or API key is required.

For a consistent local origin with browser storage, you can instead open a terminal in the extracted folder and run `python -m http.server 8000` or `py -m http.server 8000` on Windows. Open [localhost on port 8000](http://localhost:8000) and use Ctrl+C to stop the server.

## Create your own assignment

1. Open the assignment name near **Add feedback** and choose **Create new assignment**.
2. Choose **Use example** to load a fictional campus recycling report. For your own example, start with a name instead and optionally add a course, a description, the original passage and a tutor comment.
3. Review the suggested change. Choose **Edit** to write your own action before selecting **Create assignment**. If you only entered a name, select **Add first comment** when ready.
4. Choose **1 linked comment** to check the source. In the recycling example, the tutor supplies the survey numbers. Select **Start revision** and try “In our class survey, 24 of 40 students said they used the bins weekly. That means 60% of respondents recycled regularly.”
5. Select **Mark complete**. Open **Action plan** to view progress or **Download work** for a text copy. Return to the assignment menu to switch between examples. Each assignment has its own plan, bookmarks and drafts.

To see two sources point to the same change, add a rubric comment to the recycling report before completing the revision. Try “Use evidence from the survey to support your claim.” Check the suggested link before saving. A different comment such as “Cite the author using APA style” suggests a separate action.

**Assignment details** shows the brief and original content. **Edit assignment** updates those details without clearing progress. Only personal assignments have a delete button. Deleting an assignment after confirmation removes all of its work on this browser.

## Guided tour

Choose **Take a tour** in the header (**Tour** on small screens). You can also open the guided tour link above or add `#tour` to the end of the page address.

1. Compare the three comments that mention missing evidence.
2. Open a source to see who wrote it and where it appeared.
3. Choose **Start revision**. Type a practice revision or press **Use example** to check the sample sentence.
4. Select **Mark complete**. Compare the original and revised text, then choose **Finish tour**.

The tour uses an independent copy of the sample essay. Back preserves the practice draft, and exiting discards it. Your bookmarks, saved drafts and real progress are unchanged.

## Try the main workflow

1. Choose **3 linked comments**. Compare the rubric, tutor note and revision.
2. Select the tutor note to see the exact words, author, date and location on page 1.
3. Choose **Start revision**. Read the original sentence and the fictional class survey.
4. Write a revision, for example “In our class survey, 18 of 30 students lost focus after a social media notification. That is more than half the class.”
5. Observe the two writing cues, then select **Mark complete**. Open **Action plan** to see the completed change, original text and new priority.

For a fresh demo, open the profile photo, choose **Reset demo** and confirm. This restores the three built-in samples and display preferences. It keeps the assignments you created. Download any edits to the built-in samples you want to keep first.

## Try the tutor workflow

Choose **Add feedback** (or **+ Add** on a small screen). Select a source type, enter a fictional tutor name and location, then type “Narrow the thesis in your opening paragraph.” The reader suggests an action. Accept it, select a different one or define a new change with a time estimate. A new comment for a completed action reopens it and keeps the previous draft.

## How it works

- Every sample comment has a topic, its source, the original words and context. A topic connects several comments to a single action.
- For personal assignments, 11 keyword categories suggest an editable change. The category with the most matches wins. Ties use the order in the rules list. A match can link to an existing change. Unrecognized comments get a short prompt quoting the request. The tutor can override suggestions. All matching runs locally.
- Open actions are ranked first by the number of distinct source types, then by comment count. A tie keeps the order of the original tasks. **Make next step** overrides that order.
- Each suggested change can be traced back to its comments. Learners can search, filter by source type, bookmark comments, switch between grid and list, and export plain text.
- Writing cues detect specific patterns such as a number and the word “survey”. They do not assess accuracy. The learner decides when a revision is finished.

## Sample data

All built-in assignments, people, dates, quotes, measurements and survey results are fictional. The optional fourth example is created through the form.

| Assignment | Comments | Actions | First change |
| --- | ---: | ---: | --- |
| Social Media Essay | 6 | 3 | Add a survey result in paragraph 2 |
| Plant Growth Report | 3 | 2 | Label the height measurement |
| Library App Case Study | 3 | 2 | Compare both search times |

## Project structure

| File | Responsibility |
| --- | --- |
| `index.html` | Document structure, navigation, filters and dialog container |
| `styles.css` | Responsive layout, themes and keyboard focus styles |
| `data.js` | Three assignments, twelve comments and seven actions |
| `engine.js` | Topic suggestions, ranking, filters and revision checks |
| `assignments.js` | Assignment management, optional recycling example, comment defaults and keyword suggestions |
| `tour.js` | Four-step walkthrough and isolated practice data |
| `app.js` | Rendering, form handling, draft storage, navigation and export |
| `icons.js`, `mark.svg` | Interface icons and the Margin mark |
| `landscape.webp`, `people.webp` | Generated landscape and fictional profile images |
| `DMSans_*.ttf`, `OFL.txt` | Locally hosted DM Sans and the SIL Open Font License |
| `reader.test.js` | Unit tests using the built-in Node.js test runner |

## Tests

With Node.js 18 or newer, run `node --test reader.test.js` in the project folder. The 23 tests cover assignment creation, duplicate names, editable details, comment grouping, JSON storage, reset and deletion, sample integrity, ranking, choosing a priority, filtering, bookmarks, keyword suggestions, reopening actions, custom actions, writing cues and isolation of the practice tour.

For a browser check, save a draft, reload and choose **Continue revision**. Try another assignment, then return to verify that it has its own progress. Try downloading the plan and check the original comments against the revised text.

## Design choices and limits

A single highlighted change keeps the first decision small. Text labels accompany the colour-coded sources. Original comments stay available so a learner can judge the recommendation.

This is a browser-local prototype. Personal assignments, drafts, added feedback and bookmarks stay in local storage on the current browser and origin. The tutor and learner flows share that workspace. Other devices and reviewers see their own copies. Clearing site data removes local work. Use fictional comments in this demo. The app has no shared database, account system or automated grading.
