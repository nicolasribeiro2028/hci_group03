# User Study Protocol: Guided Path vs. Open World

This protocol describes every step of a session, what the facilitator says, what the participant does and how each variable is recorded. It is written so that someone outside our group could run the study the same way. The design and the hypotheses are described in our User Study Report.

## Overview

| Item | Value |
|---|---|
| Design | Within-subjects A/B test, counterbalanced |
| Conditions | A: guided path (M3 optimizer), B: open world |
| Topic | Derivatives, in two topic sets |
| Duration | About 30 minutes, at most 40 |
| People | One participant and one facilitator |

- **Topic set 1:** product and quotient rule, chain rule.
- **Topic set 2:** tangent lines, optimization.
- **Condition A, guided path:** the app builds a path of exercises on the two topics of the round and re-plans it after each answer. The participant follows it.
- **Condition B, open world:** the participant chooses any exercise on the two topics of the round from the topic graph, in any order.

Both conditions use the same exercise screen, feedback, time budget and look. Only the way of choosing the next exercise differs.

## Participant assignment

Each participant gets a code and a group before the session. The group sets which condition comes first and which topic set goes with each condition. Pilot participants get the codes PP1 and PP2 and the groups G1 and G2. Their data are not part of the analysis.

| Code     | Group | Round 1    | Round 2    |
| -------- | ----- | ---------- | ---------- |
| P01, P05 | G1    | A on set 1 | B on set 2 |
| P02, P06 | G2    | B on set 2 | A on set 1 |
| P03, P07 | G3    | A on set 2 | B on set 1 |
| P04, P08 | G4    | B on set 1 | A on set 2 |

## Materials

- A laptop with the NUDGE prototype running locally, a mouse, and a charger. How to install and start the prototype is described in `code/hifi-prototype/README.md` in our GitLab repository.
- The study links of the participant (see Before each session).
- The online form: consent, background questions, pre-test, post-tests, questionnaires and final questions (Appendices A to E). The form stops at a "Please stop here" page before each round. At the first one the facilitator selects the group, and the form then shows the post-test of the right topic set after each round.
- Paper and a pen for the participant during the tests. No calculator, phone or app is used during the tests.
- The observation sheet (Appendix F), on paper or on a second device.

## Before each session

1. Take the participant's code and group from the participant assignment table, for example P01 and G1.
2. On the laptop, start the prototype as described in its README: open a terminal in the `code/hifi-prototype` folder and run `./run.sh`. Keep the terminal open during the whole session.
3. Open one new private browser window and use only this window for the whole session. It starts without data from earlier participants and keeps the self-ratings for both rounds.
4. In the first tab, open the self-rating link `http://localhost:8765/?study&pid=<code>`, with the participant's code instead of `<code>`. Check that the "Rate your knowledge" page appears.
5. In a second tab, open the [study form](https://docs.google.com/forms/d/e/1FAIpQLSfy44Xwvz9lIxeLlOMD6OwTwe_UoUhkgixVJWtjvWNu20frlA/viewform) and type the participant code on the first page.
6. In a third tab, open the demo link `http://localhost:8765/?study&pid=<code>&demo=1`. Its time bar starts counting when it opens, so it is reloaded just before the demo (session script, step 5).

The two round links are **not** opened during setup, because the 7-minute clock of a round starts as soon as its link opens. Each one is opened later in the same window, right after reading the instructions of that round (session script, steps 6 and 7). The round links also start with `http://localhost:8765/?study&pid=<code>` and add the part for the participant's group (condition A is `optimized`, condition B is `free`):

| Group | Round 1                              | Round 2                              |
| ----- | ------------------------------------ | ------------------------------------ |
| G1    | `&condition=optimized&set=1&round=1` | `&condition=free&set=2&round=2`      |
| G2    | `&condition=free&set=2&round=1`      | `&condition=optimized&set=1&round=2` |
| G3    | `&condition=optimized&set=2&round=1` | `&condition=free&set=1&round=2`      |
| G4    | `&condition=free&set=1&round=1`      | `&condition=optimized&set=2&round=2` |

For example, the round 1 link of P01 in group G1 is:

```
http://localhost:8765/?study&pid=P01&condition=optimized&set=1&round=1
```

## Session script

Text after **Say** is read aloud word for word, so that every participant hears the same thing. Times are approximate.

### Step 1: Welcome, introduction and consent (2 min)

**Say:** "Hi, and thank you for taking part. I am part of a student group in the Human-Computer Interaction course at ETH. We are designing an app that helps students practise maths exercises, and today we want to compare two ways in which the app can help you practise. We are testing the app, not you. There is no right or wrong way to use it, nothing is graded, and your answers are not linked to your name. The session takes about 30 minutes. You can take a break or stop at any time, without giving a reason. I will read from a script, so that every participant hears exactly the same thing. Do you have any questions before we start?"

The participant reads and accepts the consent text in the form (Appendix A). Without consent, the session ends here.

The participant is not told that one condition is optimized, what we expect, or how the two conditions differ beyond what the instructions of each round say.

### Step 2: Background questions (1 min)

**Say:** "First, please answer a few short questions about yourself in the form."

The participant fills in Appendix B.

### Step 3: Self-rating in the app (1 min)

The facilitator switches to the first tab, where the self-rating page is already open.

**Say:** "This is the app. Please rate how well you know each of these topics, from 0 to 10. There is no right answer, just give your honest guess. Please move every slider, even if your answer is 0."

The participant sets the self-rating of each of the five topics and clicks Save ratings. The button only turns on when every slider has been moved. The app then shows "Ratings saved" and keeps the ratings for both rounds, where they appear in the session log.

### Step 4: Pre-test (3 min)

**Say:** "Now there are six short exercises in the form. You can use the paper and the pen, but no calculator. If you do not know an answer, just leave it empty, that is completely fine. They help us see how much the app helps you practise later."

The participant answers the pre-test of both topic sets (Appendix C). The facilitator does not help and does not say whether an answer is correct. The form then stops at the first "Please stop here" page, and the participant waits there.

### Step 5: Demo of the exercise screen (1 min)

The facilitator switches to the third tab and reloads it (Cmd + R on a Mac, Ctrl + R on Windows), so that the time bar starts at 0. The demo shows one exercise on basic derivative rules that belongs to neither topic set. The facilitator shows it while saying:

**Say:** "In both rounds you will practise on this screen. You type your answer here, the buttons above help you write powers and brackets, and Check tells you whether it is right. If you are stuck you can ask for a Hint, see the Solution, or Skip the exercise. The bar at the top shows how much of the 7 minutes has passed, and your stars for finished exercises appear above it."

The facilitator does not show the path or the graph during the demo.

### Step 6: First round (10 min)

The facilitator first reads the instructions of the condition of round 1, and only then opens the study link of round 1. The 7-minute clock starts when the link opens, so the instructions must not use up practice time.

The four versions below cover every combination of condition and topic set in the participant assignment table. Read the one that matches the round.

**Say for condition A on set 1:** "In this round you practise the product and quotient rule and the chain rule. The app builds a path of exercises for you and adapts it after each exercise. Press Start and follow the path. You have 7 minutes. Your goal is to practise these two topics so that you can solve a few short exercises on them afterwards. Again, those exercises show us how well the app helped you, not how good you are. I will tell you when the time is up."

**Say for condition A on set 2:** "In this round you practise tangent lines and optimization. The app builds a path of exercises for you and adapts it after each exercise. Press Start and follow the path. You have 7 minutes. Your goal is to practise these two topics so that you can solve a few short exercises on them afterwards. Again, those exercises show us how well the app helped you, not how good you are. I will tell you when the time is up."

**Say for condition B on set 1:** "In this round you practise the product and quotient rule and the chain rule. You choose the exercises yourself: click a topic in the graph, then pick any exercise you like, in any order. After each exercise, click Choose another to go back to the graph. You have 7 minutes. Your goal is to practise these two topics so that you can solve a few short exercises on them afterwards. Again, those exercises show us how well the app helped you, not how good you are. I will tell you when the time is up."

**Say for condition B on set 2:** "In this round you practise tangent lines and optimization. You choose the exercises yourself: click a topic in the graph, then pick any exercise you like, in any order. After each exercise, click Choose another to go back to the graph. You have 7 minutes. Your goal is to practise these two topics so that you can solve a few short exercises on them afterwards. Again, those exercises show us how well the app helped you, not how good you are. I will tell you when the time is up."

During the 7 minutes the facilitator sits beside the participant, does not comment, and notes observations on the sheet (Appendix F). When the time is up, the app shows a "Time is up" screen and the facilitator says:

**Say:** "Time is up, thank you. Please stop here."

The facilitator clicks Export log on that screen and checks that the file was downloaded (see Data recorded). In the form, the facilitator then continues from the "Please stop here" page: after round 1 by selecting the participant's group and clicking Next, after round 2 by clicking Next. Then:

**Say:** "Now there are three short exercises in the form, on the topics you just practised. Same as before: paper and pen, no calculator, and leaving one empty is fine. After that, a few questions about this round."

The participant answers the post-test of that topic set (Appendix C) and the questionnaire (Appendix D).

### Step 7: Second round (10 min)

The facilitator repeats step 6 with the instructions of the other condition and the other topic set: first the instructions, then the study link of round 2. The form has stopped at the second "Please stop here" page in the meantime.

### Step 8: Preference, interview and debrief (2.5 min)

The participant answers the final questions in the form (Appendix E). The facilitator then asks the two interview questions of Appendix E aloud and writes short notes of the answers on the observation sheet.

**Say:** "Thank you, that was everything. Now I can tell you what we were testing. In one round the app planned your path with an optimization model that we built in an earlier part of the course. In the other round you chose the exercises yourself. We want to know whether the planned path helps people practise more efficiently, and how each way feels. Please do not tell other possible participants about this until the study is over. Do you have any questions?"

## Rules for the facilitator

- Read the script word for word and in the same order for every participant.
- Do not help with the maths. If the participant asks, **say:** "I cannot help with the maths, but you can use the hint or the solution in the app."
- If the participant asks which exercise to choose in condition B, **say:** "Whatever you think helps you prepare best."
- If the participant asks whether an answer is correct, **say:** "The app will tell you when you press Check." During the tests, **say:** "I cannot tell you during the study, sorry."
- Questions about the interface may be answered neutrally and briefly. Note each one on the observation sheet.
- Do not praise or criticise answers, choices or speed.
- If the prototype crashes, note the time, restart the round with the same link and note on the sheet how much time was lost.

## Data recorded

| Variable | Source | How it is recorded |
|---|---|---|
| Age, gender, field, semester, last course with derivatives | Form | Appendix B |
| Self-rating per topic | Session log | Set in the app in step 3 |
| Pre-test and post-test scores | Form | One point per correct item, 0 to 3 per set |
| Exercises completed, solved without help | Session log | Per exercise: result and help used |
| Hints, solutions, skips | Session log | Per exercise |
| Time per exercise | Session log | Time from opening to finishing an exercise |
| Time and clicks spent choosing | Session log | From the start of the round to the first exercise, and between exercises |
| Exercises chosen, path followed | Session log | Order of exercises, with topic and difficulty |
| Likert ratings | Form | Appendix D, after each round |
| Preference and reasons | Form | Appendix E |
| Interview answers, observations | Observation sheet | Short notes by the facilitator |

- **Session logs** are exported with the Export log button on the end screen of each round. The app names each file `<code>_round<n>_<condition>_set<s>.json`, with `optimized` for condition A and `free` for condition B, for example `P01_round1_optimized_set1.json`.
- **Scoring the tests:** an answer counts as correct if it equals the answer key (Appendix C), including equivalent forms such as −3/4 and −0.75. Empty answers count as 0.
- **Learning gain** for a round is the post-test score minus the pre-test score on the topic set of that round.
- Only participant codes appear in the data. No names, audio or video are recorded.

## Appendix A: Consent

Shown at the start of the form, with an "I agree" checkbox.

> This study is part of a student project in the Human-Computer Interaction course at ETH Zurich. You will practise derivatives with two versions of a study app and answer a few questions. The session takes about 30 minutes. We record your answers in this form, how you use the app (for example which exercises you do and how long they take) and short notes by the facilitator. We do not record your name, audio or video. Your data are stored under a code and used only for our course report. Taking part is voluntary, and you can stop at any time without giving a reason.

## Appendix B: Background questions

1. Age (number)
2. Gender (woman, man, non-binary, prefer not to say, prefer to self-describe)
3. Field of study
4. Current semester (BSc 1 to 6, MSc 1 to 4, other)
5. When did you last take a course that covered derivatives? (this semester, 1 year ago or less, 1 to 3 years ago, more than 3 years ago)

## Appendix C: Tests

All items take a number as the answer. The pre-test has the items of both sets. After each round, the post-test shows only the items of the set of that round. Pre-test and post-test items have the same structure with different numbers. None of them is in the exercise bank of the app.

### Pre-test, set 1

1. Let f(x) = (2x + 3)(x² − 1). What is f′(2)?
2. Let f(x) = (x + 2) / (x − 1). What is f′(3)?
3. Let f(x) = (2x − 1)³. What is f′(1)?

### Pre-test, set 2

1. What is the slope of the tangent line to f(x) = x³ − 2x at x = 2?
2. At which x does f(x) = x² − 12x + 3 have its smallest value?
3. At which x > 0 does f(x) = 2x³ − 24x have a local minimum?

### Post-test, set 1

1. Let f(x) = (3x − 1)(x² + 2). What is f′(1)?
2. Let f(x) = (x + 5) / (x + 1). What is f′(1)?
3. Let f(x) = (4x − 3)³. What is f′(1)?

### Post-test, set 2

1. What is the slope of the tangent line to f(x) = x³ − 5x at x = 2?
2. At which x does f(x) = x² − 16x + 1 have its smallest value?
3. At which x > 0 does f(x) = 3x³ − 9x have a local minimum?

### Answer key (for the facilitator only)

| Test | Item 1 | Item 2 | Item 3 |
|---|---|---|---|
| Pre-test, set 1 | 34 | −3/4 | 6 |
| Pre-test, set 2 | 10 | 6 | 2 |
| Post-test, set 1 | 13 | −1 | 12 |
| Post-test, set 2 | 7 | 8 | 1 |

## Appendix D: Questionnaire after each round

Each statement is rated from 1 (strongly disagree) to 7 (strongly agree).

1. I learned something about these topics in this round.
2. Practising in this round was mentally demanding.
3. I felt in control of what I practised.
4. I was working on the right exercises for me.
5. It was easy to decide what to do next.

## Appendix E: Final questions and interview

In the form:

1. Which round did you prefer? (the round where the app planned a path for you, the round where you chose the exercises yourself, no preference)
2. Why? (open text)
3. Is there anything you would change in either round? (open text)

Asked aloud by the facilitator, with short notes on the observation sheet:

1. "In the round where you chose the exercises yourself, how did you decide what to do next?"
2. "In the round with the planned path, did the order of the exercises make sense to you? Why or why not?"

## Appendix F: Observation sheet

One sheet per participant.

- **Header:** participant code, group, date, start and end time.
- **For each round:** condition and topic set, start and end time, moments where the participant hesitated or seemed lost, questions asked to the facilitator, comments said aloud, technical problems and time lost.
- **Interview:** short notes of the answers to the two interview questions.
- **Other:** anything unusual that could affect the data, for example interruptions.
