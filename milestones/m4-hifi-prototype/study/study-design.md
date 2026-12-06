# User Study Design: Guided Path vs. Open World

## Motivation and goal

In Needfinding, students told us that under time pressure they still want to learn and not only finish, that they need room to struggle before help arrives, and that deciding what to practise costs them time. In Milestone 3 we optimized that decision: an integer program builds a path of exercises for the student's time budget and re-plans it after each answer.

**Our question:** does a predefined, optimized path help students practise more efficiently than exploring the exercises freely, without learning less, and how does each way of practising feel?

## Conditions

**Independent variable:** how the next exercise is chosen.

| | **A: Guided path (M3 optimizer)** | **B: Open world** |
|---|---|---|
| Who picks the next exercise | The planner (Gurobi), which re-plans after each answer | The student, from the topic graph, any exercise in any order |
| What the student sees | The path ahead | The topics and their exercises |

**What both conditions share:** the same exercise bank, exercise screen, answer input, hint, solution and skip, result feedback and stars, time budget and timer. Both must also look the same (colours, fonts, layout, button styles), so that a preference cannot come from the look of one condition. Only the way of choosing the next exercise differs.

The screenshots show the two ways of choosing in the current prototype. In the study, B uses the same time budget, exercise screen and feedback as A.

![Condition A, guided path: the planner builds a path of exercises for the time budget, read from Start at the bottom upwards, and re-plans it after each answer](../../../assets/m4_guided_path.png)

![Condition B, open world: the student clicks a topic in the graph, here Chain rule, and chooses which type of exercise to practise next](../../../assets/m4_open_world.png)

## Task

Each participant gets the same clear goal in both conditions: practise the two topics of the round for 7 minutes, so that they can solve a few short exercises on them afterwards. The introduction makes clear that these exercises measure how well the app helped them practise, not the participant, and that nothing is graded or linked to their name. A clear goal keeps participants from wondering what they are supposed to do, so that we measure the way of choosing and not uncertainty about the task.

## Design

- **Within-subjects**, so each participant does both conditions.
- Each condition uses a different **topic set** of similar difficulty, so the first round does not teach the content of the second. The topic is derivatives, because the prototype already has a calculus exercise bank. Set 1 is product and quotient rule plus chain rule, set 2 is tangent lines plus optimization.
- **Order and topic set are counterbalanced** over four groups (A1 then B2, B2 then A1, A2 then B1, B1 then A2), with 2 participants per group.

## Dependent variables

- **Efficiency, from the session log:**
  - Exercises completed and solved without help
  - Hints, solutions and skips
  - Time per exercise
  - Time and clicks spent choosing: from opening the round to the first exercise, and between finishing one exercise and starting the next
- **Learning gain:** post-test minus pre-test score on the topic set of that round, with three items per set (0 to 3 points). We wrote these items ourselves, and none of them is in the exercise bank.
- **Subjective, five Likert items after each round (1 to 7):**
  - Perceived learning
  - Mental demand
  - Sense of control
  - "I was working on the right exercises for me"
  - "It was easy to decide what to do next"
- **Behaviour, from the session log:**
  - In B: which exercises students choose (difficulty compared with their self-rating, how often they switch topics).
  - In A: whether students follow the path or skip.
- **At the end:** which round they preferred and why, plus two interview questions.

## Hypotheses

- **H1:** In the same time, A leads to more exercises completed and more solved without help than B.
- **H2:** A leads to less time and fewer clicks spent choosing exercises than B.
- **H3:** B leads to a higher sense of control than A.
- **H4:** A leads to lower mental demand than B.
- **H5:** The learning gain in A is at least as high as in B.

## Participants and apparatus

- **Participants:** 8, by convenience sampling, the minimum the instructions ask for. They are students not taking the HCI course who have taken a course that covers derivatives.
- **What we record about them:** age, gender, field, semester and a self-rating per topic. The report gives the age as mean and SD and the gender balance of the sample, as the instructions require.
- **Pilot:** 1 to 2 people first, at least one from outside our group. The pilot also decides whether the practice time and the number of test items stay as planned.
- **Setup:** one laptop running the prototype locally, a fresh account per participant, a quiet room, and one team member who runs the session alone from a written script.

## Procedure

The session takes about 30 minutes, below the maximum of 40. The facilitator follows the step-by-step script in the [study protocol](study-protocol.md), so that anyone could run the study the same way.

1. Welcome, introduction script and consent (2 min)
2. Background questions in the form (1 min)
3. Self-rating of the four topics in the app (1 min)
4. Pre-test on both topic sets, three items per set (3 min)
5. Short demo of the exercise screen on an exercise outside both sets (1 min)
6. First round: instructions, 7 minutes of practice, post-test for that set (1.5 min), questionnaire (1 min)
7. Second round, same steps (10 min)
8. Preference, two interview questions and debrief (2.5 min)

## Analysis

- Paired statistical comparisons of A and B, using the tests seen in lectures.
- Box plots for each dependent variable.
- A check for order effects.
- A thematic summary of the interview notes and observations.
