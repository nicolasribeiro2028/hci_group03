# User Study Design: Guided Path vs. Open World

## Motivation and goal

In Needfinding, students told us that under time pressure they still want to learn and not only finish, that they need room to struggle before help arrives, and that deciding what to practise costs them time. In Milestone 3 we optimized that decision: an integer program builds a path of exercises for the student's time budget and re-plans it after each answer.

**Our question:** does a predefined, optimized path help students practise better than exploring the exercises freely, and how does each way of practising feel?

## Conditions

**Independent variable:** how the next exercise is chosen.

| | **A: Guided path (M3 optimizer)** | **B: Open world** |
|---|---|---|
| Who picks the next exercise | The planner (Gurobi), which re-plans after each answer | The student, from the topic graph, any exercise in any order |
| What the student sees | The path ahead | The topics and their exercises |

**What both conditions share:** the same exercise bank, exercise screen, answer input, hint, solution and skip, result feedback and stars, time budget and timer.

The screenshots show the two ways of choosing in the current prototype. In the study, B will use the same time budget, exercise screen and feedback as A.

![Condition A, guided path: the planner builds a path of exercises for a 10-minute budget, read from Start at the bottom upwards, and re-plans it after each answer](../../../assets/m4_guided_path.png)

![Condition B, open world: the student clicks a topic in the graph, here Chain rule, and chooses which type of exercise to practise next](../../../assets/m4_open_world.png)

## Design

- **Within-subjects**, so each participant does both conditions.
- Each condition uses a different **topic set** of similar difficulty, so the first session does not teach the content of the second. Our first idea is derivatives, because the current prototype already has a calculus exercise bank: set 1 would be product and quotient rule plus chain rule, set 2 tangent lines plus optimization. We are not fully sold on derivatives yet (see the open questions).
- **Order and topic set are counterbalanced** over four groups (A1 then B2, B2 then A1, A2 then B1, B1 then A2), with 2 participants per group.

## Dependent variables

The main measures are the in-app performance and the questionnaire. The learning gain is secondary, because two test items per topic set only give a rough measure.

- **Performance (main), from the session log:** exercises solved, solved without help, hints, solutions and skips, time per exercise.
- **Subjective (main), four Likert items after each condition:**
  - Perceived learning
  - Mental demand
  - Sense of control
  - "I was working on the right exercises"
- **Behaviour, from the session log:**
  - In B: what students choose (difficulty compared with their self-rating, how often they switch topics) and how long they take to choose.
  - In A: whether students follow the path or skip.
- **Learning gain (secondary):** post-test minus pre-test score on that topic set, with two items per set. We write these items ourselves, and they are not in the exercise bank.
- **At the end:** which condition they preferred and why, plus one or two interview questions.

## Hypotheses

- **H1:** In the same time, A leads to more exercises completed and more solved without help than B.
- **H2:** B leads to a higher sense of control than A.
- **H3:** A leads to lower mental demand than B.
- **H4 (secondary):** A leads to a higher learning gain than B.

## Participants and apparatus

- **Participants:** 8, by convenience sampling, the minimum the instructions ask for. They are students not taking the HCI course who have taken a course that covers the study topic.
- **What we record about them:** age, gender, field, semester and a self-rating per topic. The report gives the age as mean and SD and the gender balance of the sample, as the instructions require.
- **Pilot:** 1 to 2 people first, at least one from outside our group.
- **Setup:** one laptop running the prototype locally, a fresh account per participant, a quiet room, and one team member who runs the session alone.

## Procedure

The session takes about 20 minutes. To fit this, the participant fills in one online form for the background questions, tests, questionnaires and preference, and everything else comes from the session log, so the facilitator only notes short observations.

1. Welcome, consent, background questions and self-ratings (2 min)
2. Pre-test on both topic sets, two items per set (2 min)
3. One short demo of the prototype (0.5 min)
4. First condition: a 5-minute session, the post-test for that set (1 min), then the questionnaire (1 min)
5. Second condition, same steps (7 min)
6. Preference, one or two interview questions and debrief (1.5 min)

## Analysis

- Paired statistical comparisons of A and B, using the tests seen in lectures.
- Box plots for each dependent variable.
- A check for order effects.
- A thematic summary of the interview notes.

## Open questions for the TA

1. To keep the session at 20 minutes, the tests have only two items per topic set, so we treat the learning gain as secondary. Is that acceptable?
2. Does "open world" work as the comparison condition for the optimized interface?
3. Derivatives is our first suggestion for the study topic, but it does not feel quite right to us. Do you have a recommendation for another topic? It has to be STEM, because STEM students are our target users.
