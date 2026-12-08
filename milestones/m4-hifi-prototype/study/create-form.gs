/**
 * Creates the Google Form of the user study (protocol Appendices A to E) with its branching,
 * and a linked Google Sheet for the responses.
 *
 * How to use:
 *   1. Go to https://script.google.com, click "New project", delete the sample code and paste this file.
 *   2. Click Run (function createStudyForm). Allow the permissions Google asks for.
 *   3. The log (View > Logs, or the Execution log below the code) shows the links to edit the form,
 *      to fill it in, and to the response sheet.
 *
 * Flow of the form:
 *   Participant code (facilitator) > Consent > Background > Pre-test (both sets)
 *   > Pause 1: the facilitator selects the group, then runs round 1 in the app
 *   > Post-test of the round 1 set > Questionnaire round 1
 *   > Pause 2: the facilitator runs round 2 in the app
 *   > Post-test of the other set > Questionnaire round 2 > Final questions
 * Groups G1 and G4 practise set 1 first, groups G2 and G3 practise set 2 first (protocol, Participant assignment).
 */
function createStudyForm() {
  var form = FormApp.create('HCI Group 03 - User Study');
  form.setDescription('Practising derivatives with a study app. Please follow the facilitator\'s instructions and only click Next when you are asked to.')
    .setProgressBar(true)
    .setCollectEmail(false)
    .setLimitOneResponsePerUser(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage('Thank you! Please tell the facilitator that you are done.');

  /* ---------- Section 1: facilitator ---------- */
  form.addSectionHeaderItem().setTitle('For the facilitator').setHelpText('Filled in by the facilitator before the participant starts.');
  form.addTextItem().setTitle('Participant code').setHelpText('For example P01, or PP1 for a pilot.').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^(P[0-9]{2}|PP[0-9])$').setHelpText('Use P01 to P99, or PP1 to PP9 for a pilot.').build());

  /* ---------- Section 2: consent (Appendix A) ---------- */
  form.addPageBreakItem().setTitle('Consent');
  form.addCheckboxItem().setTitle('Consent')
    .setHelpText('This study is part of a student project in the Human-Computer Interaction course at ETH Zurich. You will practise derivatives with two versions of a study app and answer a few questions. The session takes about 30 minutes. We record your answers in this form, how you use the app (for example which exercises you do and how long they take) and short notes by the facilitator. We do not record your name, audio or video. Your data are stored under a code and used only for our course report. Taking part is voluntary, and you can stop at any time without giving a reason.')
    .setChoiceValues(['I agree']).setRequired(true);

  /* ---------- Section 3: background (Appendix B) ---------- */
  form.addPageBreakItem().setTitle('About you');
  form.addTextItem().setTitle('Age').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireWholeNumber().setHelpText('Please enter a whole number.').build());
  form.addMultipleChoiceItem().setTitle('Gender')
    .setChoiceValues(['Woman', 'Man', 'Non-binary', 'Prefer not to say']).showOtherOption(true).setRequired(true);
  form.addTextItem().setTitle('Field of study').setRequired(true);
  form.addListItem().setTitle('Current semester')
    .setChoiceValues(['BSc 1', 'BSc 2', 'BSc 3', 'BSc 4', 'BSc 5', 'BSc 6', 'MSc 1', 'MSc 2', 'MSc 3', 'MSc 4', 'Other']).setRequired(true);
  form.addMultipleChoiceItem().setTitle('When did you last take a course that covered derivatives?')
    .setChoiceValues(['This semester', '1 year ago or less', '1 to 3 years ago', 'More than 3 years ago']).setRequired(true);

  /* ---------- Section 4: pre-test (Appendix C) ---------- */
  var testNote = 'Use the paper and the pen, no calculator. Each answer is a number (fractions like -3/4 are fine). If you do not know an answer, leave it empty.';
  form.addPageBreakItem().setTitle('Short exercises').setHelpText(testNote);
  addItems(form, 'Pre-test set 1', [
    'Let f(x) = (2x + 3)(x² − 1). What is f′(2)?',
    'Let f(x) = (x + 2) / (x − 1). What is f′(3)?',
    'Let f(x) = (2x − 1)³. What is f′(1)?'
  ], 1);
  addItems(form, 'Pre-test set 2', [
    'What is the slope of the tangent line to f(x) = x³ − 2x at x = 2?',
    'At which x does f(x) = x² − 12x + 3 have its smallest value?',
    'At which x > 0 does f(x) = 2x³ − 24x have a local minimum?'
  ], 4);

  /* ---------- Section 5: pause before round 1, the group sets the route ---------- */
  form.addPageBreakItem().setTitle('Please stop here')
    .setHelpText('Thank you. Please do not click Next. Tell the facilitator that you are done. The facilitator will continue after the first practice round in the app.');
  var groupItem = form.addMultipleChoiceItem().setTitle('Group (facilitator only)').setRequired(true);

  /* ---------- Path for G1 and G4: set 1 first ---------- */
  var x1 = postTest(form, 1, 1);
  questionnaire(form, 1);
  pause(form);
  postTest(form, 2, 2);
  questionnaire(form, 2);

  /* ---------- Path for G2 and G3: set 2 first ---------- */
  var y1 = postTest(form, 2, 1);
  questionnaire(form, 1);
  pause(form);
  postTest(form, 1, 2);
  questionnaire(form, 2);

  /* ---------- Final questions (Appendix E) ---------- */
  var fin = form.addPageBreakItem().setTitle('Last questions');
  form.addMultipleChoiceItem().setTitle('Which round did you prefer?')
    .setChoiceValues(['The round where the app planned a path for me', 'The round where I chose the exercises myself', 'No preference']).setRequired(true);
  form.addParagraphTextItem().setTitle('Why?').setRequired(true);
  form.addParagraphTextItem().setTitle('Is there anything you would change in either round?');

  /* ---------- Routing ---------- */
  groupItem.setChoices([
    groupItem.createChoice('G1', x1), groupItem.createChoice('G2', y1),
    groupItem.createChoice('G3', y1), groupItem.createChoice('G4', x1)
  ]);
  y1.setGoToPage(fin); // the G1/G4 path ends just before y1, so it jumps to the final questions

  var sheet = SpreadsheetApp.create('HCI Group 03 - User Study (responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Edit the form:   ' + form.getEditUrl());
  Logger.log('Fill in the form: ' + form.getPublishedUrl());
  Logger.log('Responses sheet:  ' + sheet.getUrl());
}

/* Numbered test items, not required, so that a participant can leave an answer empty. */
function addItems(form, label, questions, start) {
  questions.forEach(function (q, i) {
    form.addTextItem().setTitle((start + i) + '. ' + q).setHelpText(label);
  });
}

/* Post-test of one topic set, as its own section. Returns the section's page break for routing. */
function postTest(form, set, round) {
  var q = set === 1 ? [
    'Let f(x) = (3x − 1)(x² + 2). What is f′(1)?',
    'Let f(x) = (x + 5) / (x + 1). What is f′(1)?',
    'Let f(x) = (4x − 3)³. What is f′(1)?'
  ] : [
    'What is the slope of the tangent line to f(x) = x³ − 5x at x = 2?',
    'At which x does f(x) = x² − 16x + 1 have its smallest value?',
    'At which x > 0 does f(x) = 3x³ − 9x have a local minimum?'
  ];
  var pb = form.addPageBreakItem().setTitle('Short exercises after round ' + round)
    .setHelpText('On the topics you just practised. Use the paper and the pen, no calculator. Each answer is a number. If you do not know an answer, leave it empty.');
  addItems(form, 'Post-test set ' + set + ', round ' + round, q, 1);
  return pb;
}

/* Questionnaire after a round (Appendix D), 1 to 7. */
function questionnaire(form, round) {
  form.addPageBreakItem().setTitle('About round ' + round).setHelpText('How much do you agree with each statement about the round you just did?');
  [
    'I learned something about these topics in this round.',
    'Practising in this round was mentally demanding.',
    'I felt in control of what I practised.',
    'I was working on the right exercises for me.',
    'It was easy to decide what to do next.'
  ].forEach(function (s) {
    form.addScaleItem().setTitle(s + ' (round ' + round + ')').setBounds(1, 7).setLabels('Strongly disagree', 'Strongly agree').setRequired(true);
  });
}

/* Pause before round 2. */
function pause(form) {
  form.addPageBreakItem().setTitle('Please stop here')
    .setHelpText('Thank you. Please do not click Next. Tell the facilitator that you are done. The facilitator will continue after the second practice round in the app.');
}
