# Kody Academy — v1.2.6 deep audit

## What was checked
- Current question bank structure and ID collisions: **135 CTFL + 359 SDET = 494 questions**, after 15 applied OOP additions. Original question IDs remain unchanged.
- All 71 track steps are defined; all CTFL and SDET modules have question content, and all eight applied labs are present.
- Browser flows: completed CTFL and SDET lesson reopening, answer selection, feedback, back navigation, and invariant XP/completion records.
- Layout: 390px, 430px and 1280px widths; no horizontal overflow or page exceptions in the tested routes.
- Four main tabs, exam hub, Focus timer and saved learning data compatibility are retained.

## Resolved issues
1. The mental-model/decision-tree panel was unnecessary and displaced real course material: removed from the path view; the Home shortcut is also removed.
2. The Keep improving after finishing the path promotion was redundant: removed from Exams.
3. Large green REVISIT badges implied a separate mode: replaced with a simple completed marker.
4. The replay question UI used styles scoped only to the removed diagnostic screen, leaving default browser buttons on mobile: new scoped mobile-first answer UI with correct/incorrect feedback states.
5. OOP assessment depth was uneven: added 15 scenarios covering Java classes, instances, encapsulation, abstraction, inheritance, polymorphism, interfaces, abstract classes, overloading, overriding, constructors, static members, composition, modifiers and SOLID.
6. Generic distractor boilerplate does not improve the review experience: suppressed in the completed-lesson question feedback when it provides no specific explanation.

## Remaining content concerns (not fully resolved)
- **223 SDET questions** still contain a generic `wrong` explanation string in the question data. These need a manual, answer-by-answer replacement with plausible, option-specific distractor analysis. The UI suppresses this boilerplate in the completed-lesson flow, but the underlying bank has not been completely rewritten.
- **15 SDET questions** have very short correct-answer explanations (under 45 characters). Some are concise on purpose; others deserve applied examples.
- Several OOP modules now have **two** questions rather than only one. These can still benefit from additional coding-based exercises and code-reading assessments.
- Exams draw from finite local question banks: shuffling selection and answer order reduces memorization, but does not ensure every attempt contains unseen questions.
- This audit validates question structure, not the correctness of every domain-specific assertion against the latest ISTQB syllabus or vendor APIs. A human syllabus/content review is recommended before claiming exam equivalence.

## Risk and regression notes
- Reopening a completed lesson is intended for review and does not award duplicated XP or modify the previous completion date.
- The PWA continues to save progress locally in the browser. Back up progress before deploying; do not clear site storage.
- The bundled Android companion and Chrome extension source are unchanged in this release, so native Android and extension runtime testing is out of scope.
