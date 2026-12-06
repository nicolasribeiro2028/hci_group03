# Prototype Requirements for the User Study

What the hi-fi prototype must do so that the [study protocol](study-protocol.md) can run. The design is in the [study design](study-design.md). Our TA's main point about the prototype: both conditions must look as similar as possible, so that participants do not prefer one because of its look.

## Study links

- One link per round opens the app ready for that round, for example `?study&pid=P01&condition=optimized&set=1` or `?study&pid=P01&condition=free&set=2`.
- Each link starts from a fresh state: no chats, no earlier sessions and no ratings from a previous participant.
- `?study` hides everything that is not part of the study (see below).

## Same frame in both conditions

- **Time budget:** 7 minutes in both conditions, set by the link. The participant does not choose the time or the topics.
- **Topics:** only the two topics of the set. Set 1 is product and quotient rule plus chain rule, set 2 is tangent lines plus optimization.
- **Exercise screen:** the same in both: answer input with math keys, Check, Hint, Solution, Skip, result banner, stars, the time bar and the timer.
- **Look:** the same colours, fonts, button styles and layout around the way of choosing. No element should appear in only one condition unless it is part of how the next exercise is chosen.
- **End of the round:** when the 7 minutes are up, both conditions stop in the same way with a simple "Time is up" screen. No rating suggestions at the end of a round, so that the self-ratings stay as the participant set them.
- **Estimated times:** shown the same way in both conditions, or hidden in both. Right now B shows a flat "2 min" for every question while A shows estimates per exercise.

## Condition A: guided path

- Opens with the path already built for the two topics and the 7 minutes, then Start.
- Re-plans after each exercise, as now.

## Condition B: open world

- Opens the topic graph with only the two topics of the set (and their files, if they stay in the graph).
- The participant can pick any exercise of the two topics in any order. Both topics should offer the same structure. Right now Chain rule has three ordered groups of five questions while other topics are a free list.
- After an exercise, the participant comes back to the graph and picks the next one.

## Self-rating and demo

- Before the first round, a fresh participant rates every topic from 0 to 10 in the app. A uses these ratings for planning.
- One exercise on basic derivative rules, outside both sets, can be opened for the demo without starting a round.

## Session log

A log per round, exported as a JSON file named `<pid>_round<n>_<condition>_set<s>.json`, through a button the facilitator can reach at the end of the round (only with `?study`).

**Header:** participant code, condition, set, round, self-ratings, the solver used (Gurobi or the in-page search), start time.

**Events:** one entry per event with a timestamp in milliseconds since the start of the round:

| Event | Extra fields |
|---|---|
| Round start, round end | None |
| Exercise opened | Exercise id, topic, difficulty |
| Answer checked | Exercise id, correct or not |
| Hint, solution, skip | Exercise id |
| Exercise finished | Exercise id, result (no help, hint, solution, skipped) |
| Click | What was clicked (button label or element) |
| Path re-planned (A only) | Exercise ids of the new path |

The click events let us count clicks and time spent choosing: from the round start to the first exercise, and between finishing one exercise and opening the next.

## Hidden during the study

- The "Real replies" switch, `?dev` details, the chat, and the buttons that leave the round (Back to chat, Graph, Exercise mode in the header).
- Anything that shows the planner's reasons or estimated chances of success.

## Before the pilot

- Gurobi runs on the laptop used for the study, and the log shows which solver planned each path.
- A full dry run of both study links, checking that the logs export and contain all events.
