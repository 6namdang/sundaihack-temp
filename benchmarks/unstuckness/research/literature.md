# Research foundations for the "unstuckness" benchmark

Written 2026-12-12. Reading time: about 15 minutes (bite). Companion table: `sources.tsv` (65 rows, one per paper).

**How to read the read-status tags.** Every paper carries one of these, and they are not interchangeable:
- **FULL-TEXT** - the open full text was downloaded and the relevant passages were read by keyword-in-context search. No paper was read end to end. "PART" means the text came from a lossy PDF extraction.
- **ABSTRACT-ONLY** - only the abstract was read (from PubMed, OpenAlex or arXiv).
- **NOT-READ** - the identifier was resolved at Crossref, so the paper exists with that title, but nothing of it was read. Anything said about its content is from memory and is marked so.
- **UNVERIFIED** - the identifier could not be resolved.

A resolving DOI (Digital Object Identifier, the permanent address of a paper) proves the paper exists. It does not prove the paper supports the sentence beside it. Only the FULL-TEXT rows have had that second check, and only for the passage quoted.

---

## Summary: the most defensible ideas, and where the v0 rubric should change

1. **"Stuck" has a classical definition, and it is about the next step.** Insight research defines an impasse as a state "in which the thinker does not know what to do next" (Knoblich et al. 1999, abstract). So U1 (a specific next step) is grounded. It is the direct negation of the definition.
2. **But a next step is necessary, not sufficient. The cause of getting unstuck is a changed representation.** The same paper says impasses "are broken by changing the problem representation". Psychotherapy coders found the same thing in a different field: new actions and thoughts about the problem ("Level 1" novelties) appear in clients who recover AND in clients who do not, while statements that contrast the old view with the new one and say how the change came about ("Level 2 and 3") are typical of those who recover (Esposito et al. 2022, full text, citing the original coding work). **Change: U4 (movement) should carry the most weight and be graded in levels. U1 alone should never yield "unstuck".**
3. **A stated next step can be the old idea again, and people cannot tell.** Chess experts who had found one solution said they were looking for a better one while their eyes stayed on the features of the first (Bilalić et al. 2008, abstract). **Change: the judge compares the content of the next step with the opening statement. A student's claim to have moved ("oh, that helps") is not evidence.** Bastani et al. 2025 (full text) add that students did not perceive the learning loss that the exam measured.
4. **Count the stuck language separately, and look at the end of the conversation.** In motivational interviewing (a counselling method that codes the client's own speech), a meta-analysis of 36 studies found that the amount of talk in favour of change did not predict outcome, talk against change predicted worse outcome (r = .19), and the proportion of the two predicted outcome (Magill et al. 2018, full text). The strength of commitment late in the session was the predictor in the founding study (Amrhein et al. 2003, abstract). **Change: score unstuck and stuck markers as two separate tallies, report their proportion, and weight the student's final turns over the early ones.**
5. **Being stuck at the end of one conversation is not failure.** In 125 hours of human tutoring, learning "appears to require that the student reach an impasse" (VanLehn et al. 2003, abstract). Problem solving before instruction beats instruction first by Hedges' g = 0.36 across 53 studies (Sinha & Kapur 2021, abstract). **Change: add a third label, "productively stuck" (still generating and testing ideas, can say what is not working), distinct from "unproductively stuck". Do not score the AI down because the student ends stuck.**
6. **"Option explosion" is the wrong stuck marker as written.** The number of solutions students generated themselves predicted how much they learned (Kapur 2014, abstract). Many options are a good sign. **Change: the stuck marker is many options with no evaluation and no choice, and it only counts when the options came from the AI.**
7. **Restating is not always bad.** Bastani et al. class a student message that is "simply restating the question or asking for the answer" as superficial. But explaining material to oneself in one's own words produces learning (Chi et al. 1989, 1994, abstracts), and repeated thinking about a problem helps when it is concrete and harms when it is abstract and evaluative (Watkins 2008, full text). **Change: split "repetition" into verbatim repetition (stuck) and reformulation that adds a constraint, a distinction or an inference (movement).**
8. **Ownership (U2) merges two levels that the ICAP framework separates.** ICAP (Interactive, Constructive, Active, Passive; Chi & Wylie 2014, abstract) ranks what a learner visibly does: receiving (passive), manipulating or selecting (active), generating something beyond what was given (constructive). "Chose one of the AI's options" is active. "Generated it" is constructive. "Ok thanks" is passive. **Change: score U2 on three levels, not as one yes/no.**
9. **Answer-seeking depends on the depth of the wall.** How much to give and how much to withhold "remains a fundamental open problem" (Koedinger & Aleven 2007, preprint full text). For an easy wall (a missing fact or resource), asking for the fact is the right move. **Change: flag "just tell me" as stuck only for medium and hard walls.**
10. **What a transcript cannot show.** The tutoring field defines wheel-spinning by what happens later (no mastery after 10 practice problems, or failing a delayed test), and the best detector from behaviour alone reached AUC 0.684, where 0.5 is chance (Kai et al. 2018, full text). **So a transcript-only label has a ceiling. Report the judge's agreement with human raters as Cohen's kappa (agreement corrected for chance) and expect 0.6 to 0.85**, the range comparable coding schemes report (table in the last section). If the hackathon allows it, collect one follow-up datum: what the student did next.

**The gap the benchmark fills.** The five tutor-benchmark papers read in full text here (and two more read as abstracts) score the TUTOR's turn (did it reveal the answer, was its guidance actionable). The one student-side metric found, MathDial's Success@k, counts whether a simulated student reaches the correct answer to a maths problem. A measure of the student's state on an open-ended research problem was not found in these papers. That is "not found in the papers read", not "does not exist".

---

## 1. Impasse and insight in problem solving

| Paper | Read | Measure of stuck / unstuck actually used | For the rubric |
|---|---|---|---|
| Knoblich, Ohlsson, Haider & Rhenius (1999). Constraint relaxation and chunk decomposition in insight problem solving. *J Exp Psychol Learn Mem Cogn* 25(6):1534-1555. doi:10.1037/0278-7393.25.6.1534 | ABSTRACT-ONLY (OpenAlex copy is a garbled scan, legible) | Impasse defined as not knowing what to do next. Tested by solution rates and transfer on matchstick arithmetic, 4 experiments. Two mechanisms: relaxing a constraint the solver wrongly assumed; breaking a perceptual chunk into parts. | Adopt the definition for U1. Adopt "names and drops an assumption" and "splits a lumped idea into parts" as two concrete forms of U4. |
| Knoblich, Ohlsson & Raney (2001). An eye movement study of insight problem solving. *Mem Cognit* 29(7):1000-9. doi:10.3758/bf03195762 | ABSTRACT-ONLY | Eye movements, N = 24: impasses come from an "inappropriate initial representation". | The opening statement is the baseline to compare against. |
| Öllinger, Jones & Knoblich (2014). The dynamics of search, impasse, and representational change... nine-dot problem. *Psychol Res* 78(2):266-75. doi:10.1007/s00426-013-0494-8 | ABSTRACT-ONLY | Solution rates under graded hints. | Hints speed the change of representation. |
| Öllinger, Jones & Knoblich (2014). Insight and search in Katona's five-square problem. *Exp Psychol* 61(4):263-72. doi:10.1027/1618-3169/a000245 | ABSTRACT-ONLY | 168 participants. "The initial problem space can be so large that people fail to encounter impasse, but even when representational change is achieved the resulting problem space can still provide a major obstacle". | Two corrections. A student can be wandering without being at an impasse yet. A student can reframe and still have no next step. So U1 and U4 are separate axes, and "unstuck" needs both. |
| Stuyck, Aben, Cleeremans & Van den Bussche (2021). The Aha! moment: Is insight a different form of problem solving? *Conscious Cogn* 90:103055. doi:10.1016/j.concog.2020.103055 | ABSTRACT-ONLY | Self-reports of impasse and restructuring per puzzle, N = 42, 70 word puzzles. "Impasse was not a prerequisite for insight"; restructuring also preceded non-insight solutions. | Do not require a visible "aha". Gradual movement counts. |
| Metcalfe & Wiebe (1987). Intuition in insight and noninsight problem solving. *Mem Cognit* 15(3):238-246. doi:10.3758/bf03197722 | NOT-READ | From memory, unchecked: "feeling of warmth" ratings every 15 seconds rose gradually on algebra problems and stayed flat until the solution on insight problems. | If true, a student's felt closeness is a poor guide on framing problems. Check before citing. |
| Ohlsson (1992). Information-processing explanations of insight and related phenomena. Book chapter. | UNVERIFIED (not found by a Crossref bibliographic query; no DOI) | - | Cite Knoblich et al. 1999 for the theory instead. |

## 2. Fixation, Einstellung and incubation

"Einstellung" is German for "set": the first idea that fits blocks a better one.

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| Bilalić, McLeod & Gobet (2008). Why good thoughts block better ones. *Cognition* 108(3):652-61. doi:10.1016/j.cognition.2008.05.005 | ABSTRACT-ONLY | Eye tracking of expert chess players after a first solution. They "reported that they were looking for a better one" while looking at features of the first. | Summary point 3. Repetition is not laziness. It is attention captured by the first schema, so the student cannot report it. |
| Smith & Blankenship (1991). Incubation and the persistence of fixation in problem solving. *Am J Psychol* 104(1):61. doi:10.2307/1422851 | ABSTRACT-ONLY | Remote Associates Test with misleading cues, 5 experiments. Fixation = poorer first performance; incubation = more improvement on a delayed retest than an immediate one. | Setting a problem aside can be the right move. "I'll come back to this" plus a plan is not disengagement. |
| Sio & Ormerod (2009). Does incubation enhance problem solving? A meta-analytic review. *Psychol Bull* 135(1):94-120. doi:10.1037/a0014212 | ABSTRACT-ONLY | Meta-analysis. Positive incubation effect, larger for divergent-thinking tasks and after longer preparation. | Research problems are divergent tasks. Leaving after real preparation should be labelled "paused", not "stuck". |
| Luchins (1942). Mechanization in problem solving. *Psychol Monogr* 54(6):i-95. doi:10.1037/h0093502 | NOT-READ | From memory: water-jar problems; a practised method is reused when a shorter one exists. | Historical anchor only. |
| Jansson & Smith (1991). Design fixation. *Design Studies* 12(1):3-11. doi:10.1016/0142-694x(91)90003-f | NOT-READ (publisher on the barred list) | From memory: designers shown an example copy its features, flaws included. | Bears on U2: an AI's example may be copied. Unchecked. |

## 3. Productive failure and impasse-driven learning

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| VanLehn, Siler, Murray, Yamauchi & Baggett (2003). Why do only some events cause learning during human tutoring? *Cogn Instr* 21(3):209-249. doi:10.1207/s1532690xci2103_01 | ABSTRACT-ONLY | About 125 hours of tutor-student physics dialogue, coded by episode. "When students were not at an impasse, learning was uncommon regardless of the tutorial explanations employed." | Summary point 5. A conversation in which the student never hits the wall may teach nothing. Their exact coding of "impasse" is in the body, which was not read. |
| Kapur (2008). Productive failure. *Cogn Instr* 26(3):379-424. doi:10.1080/07370000802212669 | ABSTRACT-ONLY | Groups on ill-structured problems produced poor solutions, then did better on later individual near- and far-transfer tests. | Poor output in the session can hide later gain. |
| Kapur (2014). Productive failure in learning math. *Cogn Sci* 38(5):1008-1022. doi:10.1111/cogs.12107 | ABSTRACT-ONLY | Two randomised studies. "The number of student-generated solutions significantly predicted learning outcomes." | Summary point 6. |
| Sinha & Kapur (2021). When problem solving followed by instruction works. *Rev Educ Res* 91(5):761-798. doi:10.3102/00346543211019105 | ABSTRACT-ONLY | 53 studies, 166 comparisons, Hedges' g = 0.36 [0.20, 0.51]. The effect reversed for grades 2 to 5 and for domain-general skills. | Caveat for judges: research skill is closer to "domain-general", where the benefit was not found. |
| D'Mello, Lehman, Pekrun & Graesser (2014). Confusion can be beneficial for learning. *Learn Instr* 29:153-170. doi:10.1016/j.learninstruc.2012.05.003 | NOT-READ (publisher on the barred list) | - | Title only. |

## 4. Wheel-spinning and unproductive persistence

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| Kai, Almeda, Baker, Heffernan & Heffernan (2018). Decision tree modeling of wheel-spinning and productive persistence in skill builders. *J Educ Data Min* 10(1):36-71. No DOI found at Crossref; verified from the journal's own PDF. | FULL-TEXT (PART) | ASSISTments maths platform; 8,948 student-problem-set pairs with 10 or more problems. Productive persistence = three correct in a row on or after the 10th problem AND passing a delayed retention test. Model AUC 0.684. Wheel-spinners were marked by repeated "bottom-out" hints (the hint that gives the answer) and by short gaps between problems. | Summary point 10. Persistence itself is neutral. The marker is rapid retries plus taking the answer. Transcript analogue: quick, short turns that repeat the request. |
| Beck & Gong (2013). Wheel-spinning: students who fail to master a skill. AIED 2013, LNCS 7926:431-440. doi:10.1007/978-3-642-39112-5_44 | NOT-READ (publisher bars our reader) | As quoted in Kai et al.: "10 or more skill opportunities without mastering". | Cite through Kai et al. and say so. |
| Gong & Beck (2015). Towards detecting wheel-spinning. Learning @ Scale, 67-74. doi:10.1145/2724660.2724673 | NOT-READ | - | Pointer only. |

## 5. Help-seeking, help abuse and gaming the system

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| Baker, Corbett, Koedinger & Wagner (2004). Off-task behavior in the cognitive tutor classroom: when students game the system. CHI 2004, 383-390. doi:10.1145/985692.985741 | ABSTRACT-ONLY | Classroom observation. Gaming = "systematically taking advantage of regularities in the software's feedback and help" to get answers. Its frequency correlated with post-test "as strongly" as prior knowledge. Associated with "learned helplessness or performance orientation" more than lack of interest. | Grounds the answer-seeking flag. Treat it as a sign of helplessness, which the AI should address. |
| Aleven, Stahl, Schworm, Fischer & Wallace (2003). Help seeking and help design in interactive learning environments. *Rev Educ Res* 73(3):277-320. doi:10.3102/00346543073003277 | ABSTRACT-ONLY | Review. "Learners are not using help facilities effectively." | Both over-use and avoidance are failures. v0 has no marker for help avoidance. |
| Aleven, McLaren, Roll & Koedinger (2006). Toward meta-cognitive tutoring: a model of help seeking with a cognitive tutor. *Int J Artif Intell Educ* 16(2):101-128. doi:10.3233/irg-2006-16(2)02 | NOT-READ | From memory: a rule model of ideal help-seeking and its violations. | Likely the best source for a formal list of help-seeking errors. Read before citing. |
| Nelson-Le Gall (1981) *Dev Rev* 1(3):224-246, doi:10.1016/0273-2297(81)90019-8; (1985) *Rev Res Educ* 12:55-90, doi:10.3102/0091732x012001055 | NOT-READ (both publishers barred) | From memory: instrumental help-seeking (asking for what is needed to continue oneself) versus executive help-seeking (asking someone to do it). | The distinction is the one we want; the papers could not be opened. |

## 6. The assistance dilemma

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| Koedinger & Aleven (2007). Exploring the assistance dilemma in experiments with cognitive tutors. *Educ Psychol Rev* 19(3):239-264. doi:10.1007/s10648-007-9049-0. Read: the authors' preprint on a Carnegie Mellon server, dated 25 Feb 2007. | FULL-TEXT (PART; the preprint may differ from the published text) | A review of tutor experiments. "How should learning environments balance information or assistance giving and withholding... remains a fundamental open problem." Describes the gaming strategy as asking for hints until the step is revealed, giving "short-term success only". | Summary point 9. "Hints, not answers" is a design bet. The benchmark should not assume withholding is always right. |

## 7. Scaffolding, contingent tutoring, engagement modes

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| Chi & Wylie (2014). The ICAP framework. *Educ Psychol* 49(4):219-243. doi:10.1080/00461520.2014.965823 | ABSTRACT-ONLY | Engagement is classed from "students' overt behaviors" into four modes; learning is predicted to rise from passive to active to constructive to interactive. | Summary point 8. Also the best single citation for scoring the student's visible turns at all. |
| Graesser, Person & Magliano (1995). Collaborative dialogue patterns in naturalistic one-to-one tutoring. *Appl Cogn Psychol* 9(6):495-522. doi:10.1002/acp.2350090604 | ABSTRACT-ONLY | Coded tutoring transcripts, including graduate students tutoring undergraduates in research methods. Active student learning and sophisticated strategies were not prominent in ordinary tutoring. | Ordinary human tutoring is the realistic baseline. Their five-step dialogue frame is in the body, not read. |
| Wood, Bruner & Ross (1976). The role of tutoring in problem solving. *J Child Psychol Psychiatry* 17(2):89-100. doi:10.1111/j.1469-7610.1976.tb00381.x | NOT-READ (OpenAlex returned the wrong abstract for this DOI; publisher treated as barred) | From memory: introduced "scaffolding" with six tutor functions. | Historical anchor. Do not quote. |

## 8. Creativity-support tools

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| Cherry & Latulipe (2014). Quantifying the creativity support of digital tools through the Creativity Support Index. *ACM Trans Comput-Hum Interact* 21(4):1-25. doi:10.1145/2617588 | ABSTRACT-ONLY | A self-report survey of the user, six dimensions: Exploration, Expressiveness, Immersion, Enjoyment, Results Worth Effort, Collaboration. | It measures how the user feels about the tool. Points 3 and 10 say that is a different thing from learning. Offer it as a secondary measure only. |

Divergent and convergent thinking measures were not searched beyond this in the time available.

## 9. LLM-tutor benchmarks and rubrics

LLM = large language model. arXiv identifiers were resolved at the arXiv API. Published venues are not verified.

| Paper | Read | What is scored | For the rubric |
|---|---|---|---|
| Macina et al. (2023). MathDial. arXiv:2305.14536 | FULL-TEXT | 3k teacher dialogues with a simulated student. Teacher moves: Focus, Probing, Telling, Generic. Two annotators agreed at kappa = 0.60, rising to 0.67 after merging Focus and Probing into "scaffolding". Success@k = share of dialogues where the student reaches the right answer within k turns; Telling@k = share where the teacher tells it. Quotes ChatGPT revealing the solution 66% of the time. | Adopt the paired metric: report unstuck rate together with the rate at which the AI told the answer. Merge categories that raters cannot separate. |
| Wang et al. (2024). Bridging the novice-expert gap ("Bridge"). arXiv:2310.10648 | FULL-TEXT | 700 real tutoring conversations. Experts annotate the error, the strategy and the intention; raters score responses on Prefer, Useful, Care, Not Robot. | Tutor-side only. |
| Tack & Piech (2022). The AI teacher test. arXiv:2205.07540 | FULL-TEXT | Pairwise comparison on three abilities: "speak like a teacher, understand a student, help a student". | Tutor-side only. Pairwise comparison is a cheap alternative to absolute scores for the judge. |
| Maurya et al. (2024/2025). Unifying AI tutor evaluation (MRBench). arXiv:2412.09416 | FULL-TEXT | 192 conversations, 1,596 responses, eight dimensions: mistake identification, mistake location, revealing of the answer, providing guidance, actionability, coherence, tutor tone, human-likeness. Three labels each (yes / to some extent / no). Fleiss' kappa 0.65. | Use three-level labels, not binary. "Actionability" is the tutor-side mirror of U1. |
| Jurenka et al. (2024). Towards responsible development of generative AI for education. arXiv:2407.12687 | FULL-TEXT (passages) | Seven benchmarks. Lists "giving away answers" and "sycophancy" as known failures. Learners "did not want the tutor to give away too much information as they reported feeling pride in doing things themselves". | Supports ownership (U2) as something learners want. |
| LearnLM Team (2024). LearnLM: improving Gemini for learning. arXiv:2412.16429 | ABSTRACT-ONLY | Reframes pedagogy as following a system-level instruction. | Not a student-side measure. |
| Macina et al. (2025). MathTutorBench. arXiv:2502.18940 | ABSTRACT-ONLY | "Subject expertise... does not immediately translate to good teaching." | One line for the judges. |
| Bastani et al. (2025). Generative AI without guardrails can harm learning. *PNAS*. doi:10.1073/pnas.2422633122. **A published Correction exists (doi:10.1073/pnas.2518204122) and was not read: check it before quoting a number.** | FULL-TEXT | Field experiment, nearly 1,000 high-school maths students. Unassisted exam 17% worse than control after plain GPT-4, no difference after the guarded tutor. Student messages classed as superficial ("simply restating the question or asking for the answer") or not. | Summary points 3 and 7. The closest published precedent for coding student messages to an LLM. |
| Kosmyna et al. (2025). Your brain on ChatGPT. arXiv:2506.08872 | ABSTRACT-ONLY, preprint | EEG (electrical recording from the scalp), 54 participants. A published comment (arXiv:2601.00856) disputes the design and analysis. | Do not lean on it. |

## 10. Undergraduate research: how students get stuck

| Paper | Read | Measure | For the rubric |
|---|---|---|---|
| Corwin et al. (2022). Students' emotions, perceived coping, and outcomes in response to research-based challenges and failures in two sequential CUREs. *CBE Life Sci Educ* 21(2):ar23. doi:10.1187/cbe.21-05-0131 | FULL-TEXT | CURE = course-based undergraduate research experience. Open responses coded for challenge type, emotion, coping response and outcome; Cohen's kappa 0.87, 0.89, 0.85, 0.79. Most students coped by problem solving. Support seeking was 15% of responses. | The best match to our users. Their coping categories (direct action, repeating with reflection, planning, seeking instrumental support, cognitive restructuring, avoidance) are a ready-made list of student moves. |
| Henry et al. (2019). FAIL is not a four-letter word. *CBE Life Sci Educ* 18(1):ar11. doi:10.1187/cbe.18-06-0108 | FULL-TEXT | A theoretical model: mindset and goals lead to challenge-engaging or challenge-avoiding dispositions, then to adaptive or maladaptive coping. The authors say the links lack direct evidence in undergraduate research. | Language for the judges. Not a measure. |
| Shim & Pelaez (2022). Getting by with a little help from friends. *CBE Life Sci Educ* 21(2):ar17. doi:10.1187/cbe.20-07-0155 | ABSTRACT-ONLY | Case study, 5 students. "Support seeking played a critical role to promote autonomy as a foundation for research self-efficacy." | Asking for help can build autonomy. Do not treat help-seeking as the opposite of ownership. |
| Kiley (2009). Identifying threshold concepts and proposing strategies to support doctoral candidates. *Innov Educ Teach Int* 46(3):293-304. doi:10.1080/14703290903069001 | ABSTRACT-ONLY | Doctoral students. Being stuck shows as "going round in circles", hopelessness. Crossing shows in writing, presentation, discussion and "demeanour". | Supports a framing wall as its own (hard) category, with circling as its marker. |
| Bieschke, Bishop & Garcia (1996). The utility of the Research Self-Efficacy Scale. *J Career Assess* 4(1):59-75. doi:10.1177/106907279600400104 | ABSTRACT-ONLY | 177 doctoral students; four factors: Conceptualization, Early Tasks, Presenting the Results, Implementation. | The four factors map onto where a wall sits. A candidate pre/post survey. Not validated on undergraduates in what was read. |
| Kardash (2000). Evaluation of an undergraduate research experience. *J Educ Psychol* 92(1):191-201. doi:10.1037/0022-0663.92.1.191 | ABSTRACT-ONLY | 57 undergraduates self-rated 14 research skills before and after; mentors rated them too. | A skill list for placing walls. |
| Thiry & Laursen (2011). The role of student-advisor interactions... *J Sci Educ Technol* 20(6):771-784. doi:10.1007/s10956-010-9271-2 | NOT-READ | - | Pointer only. |

A direct study of where undergraduates get stuck in research, by category of wall, was not found by two PubMed searches and the Crossref queries listed at the end. The easy / medium / hard split (fact, method, framing) therefore rests on our own reasoning plus Kiley and Bieschke. Say so to the judges.

---

## NOVELTY PASSES (everything below came from the two forced passes into fields the first pass did not cover)

### Novelty pass 1: clinical fields that code a person's own words for movement

**Motivational interviewing.** "Change talk" is client speech in favour of changing; "sustain talk" is speech in favour of staying the same.

| Paper | Read | Coding scheme and reliability | What it suggests for coding student turns |
|---|---|---|---|
| Amrhein, Miller, Yahne, Palmer & Fulcher (2003). Client commitment language during motivational interviewing predicts drug use outcomes. *J Consult Clin Psychol* 71(5):862-878. doi:10.1037/0022-006x.71.5.862 | ABSTRACT-ONLY | 84 session videotapes coded for frequency AND strength of utterances expressing commitment, desire, ability, need, readiness and reasons. Commitment strength predicted outcome; desire, ability, need and reasons acted through it. Reliability not in the abstract. | Grade U1 by strength: "maybe I could" is below "I will, starting with". U3 (a reason) feeds commitment but is not itself the predictor. |
| Magill et al. (2018). A meta-analysis of motivational interviewing process. *J Consult Clin Psychol* 86(2):140-157. doi:10.1037/ccp0000250 | FULL-TEXT | 36 studies, 40 effect sizes. Change talk to outcome: not significant. Sustain talk to worse outcome: r = .19. Proportion change talk to less risk: r = -.16. Good counsellor technique raised change talk (r = .55) and also sustain talk (r = .40). | Summary point 4. A good tutor turn draws out more of both kinds of talk, so raw counts of stuck talk should not be read as a bad conversation. |
| Moyers, Rowell, Manuel, Ernst & Houck (2016). The Motivational Interviewing Treatment Integrity code (MITI 4). *J Subst Abuse Treat* 65:36-42. doi:10.1016/j.jsat.2016.01.001 | FULL-TEXT | MITI scores the counsellor. Client language "is not represented in the MITI except obliquely". Four undergraduate raters, 50 tapes; intraclass correlations mostly good to excellent (0.60 and above), and they fall with fewer raters and smaller samples. | Correction to our brief: MITI is not a client-language code. That is MISC (Motivational Interviewing Skill Code), whose manual was not reached. Undergraduates can be trained as reliable raters. |
| Magill et al. (2016). Reliability and validity of... the Client Language Assessment - Proximal/Distal. *J Subst Abuse Treat* 63:10-17. doi:10.1016/j.jsat.2015.12.006 | ABSTRACT-ONLY (first half) | Five dimensions adapted from MISC: Reason, Ability, Commitment, Taking Steps, Other. Splits talk about the end goal (distal) from talk about intermediate steps (proximal). | Split U1 the same way: a step toward the research question versus a step of coping with the wall ("I'll email my mentor"). |
| Glynn & Moyers (2010). Chasing change talk. *J Subst Abuse Treat* 39(1):65-70. doi:10.1016/j.jsat.2010.03.012 | NOT-READ | - | Pointer only. |

**Psychotherapy process research.**

| Paper | Read | Coding scheme and reliability | What it suggests |
|---|---|---|---|
| Gonçalves, Ribeiro, Mendes, Matos & Santos (2011). Tracking novelties in psychotherapy process research: the innovative moments coding system. *Psychother Res* 21(5):497-509. doi:10.1080/10503307.2011.560207 | ABSTRACT-ONLY | An "innovative moment" is a novelty that contrasts with the client's problematic self-narrative. | The unit we want: a novelty relative to the person's own opening account. |
| Esposito, Cutolo, Passeggia, Formentin & Gonçalves (2022). Tracking change in group interventions. *Res Psychother* 25(3). doi:10.4081/ripppo.2022.648 | FULL-TEXT | Three levels. Level 1: new thoughts and actions centred on the problem. Level 2: a contrast between a past self and a more adjusted one, or a description of the change process. Level 3: both together. Level 1 occurs "both in recovered and unchanged cases". Earlier studies: 84 to 94% agreement, Cohen's kappa 0.80 to 0.97. One sample here was underachieving university students. | Summary point 2. Proposed U4 levels: (1) a new thought or action about the problem; (2) "I was thinking X, now Y" or "what changed is"; (3) both. |
| Drüge et al. (2023). Innovative moments in low-intensity, telephone-based cognitive-behavioral therapy for depression. *Front Psychol* 14:1165899. doi:10.3389/fpsyg.2023.1165899 | FULL-TEXT | 10 patients, 94 sessions, 84.04% agreement. Only "reconceptualization" (Level 3) predicted improvement, and weakly (R² = 0.05). The authors call it exploratory. | Honest caveat: the level that matters most is the rarest and its effect was small in this study. |
| Stiles et al. (1990). Assimilation of problematic experiences by clients in psychotherapy. *Psychotherapy* 27(3):411-420. doi:10.1037/0033-3204.27.3.411 | ABSTRACT-ONLY | Stages: oblivious, then acutely painful, less distressing, "merely puzzling", understood, mastered. | An ordinal scale instead of a stuck/unstuck binary. Frustration appearing can be a step forward from avoidance. |
| Cheston et al. (2017). Markers of assimilation of problematic experiences in dementia. *Dementia* 16(4):443-460. doi:10.1177/1471301215602473 | ABSTRACT-ONLY | Speech markers rated 0 (warding off) to 6 (problem solution). Raw agreement 61%; 35 of 160 extracts discarded after discussion. | A caution: a 7-point scale gave only 61% agreement. Keep our scale to 3 or 4 points. |
| Smink et al. (2019). Towards text mining therapeutic change. *PLoS One* 14(12):e0225703. doi:10.1371/journal.pone.0225703 | ABSTRACT-ONLY | Review of 318 articles. The innovative moments, narrative process and assimilation schemes have reliability "sufficient to hold promise for automation". | A citation for automating such coding with an LLM judge. |
| Safran, Muran & Eubanks-Carter (2011). Repairing alliance ruptures. *Psychotherapy* 48(1):80-87. doi:10.1037/a0022140 | ABSTRACT-ONLY | Rupture-repair episodes related to outcome, r = .24 (3 studies, N = 148). | Passive assent may be a withdrawal rupture. A conversation that dips and recovers may be better than a smooth one. Their marker list was not read. |

### Novelty pass 2: rumination, self-explanation, writing, coaching

| Paper | Read | Scheme or measure | What it suggests |
|---|---|---|---|
| Watkins (2008). Constructive and unconstructive repetitive thought. *Psychol Bull* 134(2):163-206. doi:10.1037/0033-2909.134.2.163 | FULL-TEXT | Review. What decides whether repetition helps: valence, context, and "level of construal (concrete vs. abstract processing)". In one experiment, writing about a failure in an abstract, evaluative way ("Why did you feel this way?") left worse mood than a concrete way ("How did you feel moment-by-moment?"). | Summary point 7. Split repetition: concrete (what happened, what exactly failed) is constructive; abstract and evaluative ("why can't I ever get this") is stuck. |
| Trapnell & Campbell (1999). Private self-consciousness and the five-factor model of personality: distinguishing rumination from reflection. *J Pers Soc Psychol* 76(2):284-304. doi:10.1037/0022-3514.76.2.284 | ABSTRACT-ONLY | A trait questionnaire. Rumination and reflection are "unrelated, motivationally distinct". | Supports the split. It is a trait survey, not a speech code. |
| Chi, Bassok, Lewis, Reimann & Glaser (1989). Self-explanations. *Cogn Sci* 13(2):145-182. doi:10.1207/s15516709cog1302_1 | ABSTRACT-ONLY | Talk-aloud protocols coded. Good students generate explanations that "refine and expand the conditions" for each step and accurately monitor their own understanding. Poor students monitor inaccurately and lean on the examples. | Two additions. (a) Accurate "I don't understand this part" is a positive marker; v0 has none for monitoring. (b) Leaning on the AI's example is the poor-student pattern, which supports U2. |
| Chi, de Leeuw, Chiu & LaVancher (1994). Eliciting self-explanations improves understanding. *Cogn Sci* 18(3):439-477. doi:10.1207/s15516709cog1803_3 | ABSTRACT-ONLY | 14 prompted versus 10 unprompted eighth-graders; prompted students gained more. | A tutor prompt that makes the student explain is causal for learning. Restating in one's own words with inference counts as movement. |
| Rose (1980). Rigid rules, inflexible plans, and the stifling of language. *Coll Compos Commun* 31(4):389-401. doi:10.2307/356589 | ABSTRACT-ONLY (the opening paragraph is all the record holds) | Interviews with 10 undergraduates. From memory, unchecked: blocked writers held rigid absolute rules; fluent writers held flexible ones. | If confirmed: a student quoting a rule as absolute ("I have to have a hypothesis first") is a stuck marker, and relaxing it is the constraint relaxation of section 1. |
| Grant (2003). The impact of life coaching on goal attainment, metacognition and mental health. *Soc Behav Pers* 31(3):253-263. doi:10.2224/sbp.2003.31.3.253 | ABSTRACT-ONLY | 20 adults, no control group. After coaching, "levels of self-reflection decreased and levels of insight increased". | A surprise: progress went with less self-reflection. More talk about one's own thinking is not a sign of being unstuck. Weak design. |
| Demszky et al. (2021). Measuring conversational uptake. ACL 2021. doi:10.18653/v1/2021.acl-long.130 | NOT-READ (page opened, abstract not extracted) | From memory: a computed measure of how much one speaker's turn builds on the other's. | Candidate automatic check for U2. Read before use. |

**Did the novelty passes pay off?** Yes. Summary points 2, 4 and 7, and the proximal/distal split of U1, came only from them. They also supplied most of the reliability benchmarks below, and one correction to the brief (MITI does not code client speech).

### Reliability benchmarks to hold the LLM judge against

| Scheme | What was coded | Reported agreement | Source and read status |
|---|---|---|---|
| Innovative moments | level of novelty in client speech | kappa 0.80 to 0.97; 84 to 94% | Esposito 2022, FULL-TEXT (citing earlier studies) |
| Coping with research failure | challenge, emotion, coping, outcome | kappa 0.87, 0.89, 0.85, 0.79 | Corwin 2022, FULL-TEXT |
| MRBench | 8 tutor dimensions, 3 labels | Fleiss' kappa 0.65 | Maurya 2024, FULL-TEXT |
| MathDial | 4 teacher moves | kappa 0.60; 0.67 after merging two | Macina 2023, FULL-TEXT |
| Assimilation markers | 7-point stage | 61% raw agreement | Cheston 2017, ABSTRACT-ONLY |
| Wheel-spinning detector | behaviour logs to delayed outcome | AUC 0.684 | Kai 2018, FULL-TEXT (PART) |

---

## Searched and found nothing, and walls hit

**Not found**
- Ohlsson (1992) chapter: not found by a Crossref bibliographic query (it returned Ohlsson 1984 "Restructuring revisited" and an unrelated record). UNVERIFIED.
- Kai et al. (2018): no DOI found by a Crossref bibliographic query. The paper was confirmed from the journal's own PDF.
- A study classifying where undergraduates get stuck in research by type of wall: not found by PubMed ("undergraduate research failure coping", restricted to *CBE Life Sci Educ*; a longer query returned 0) or by the Crossref queries in `scripts/q1.txt`. Education databases such as ERIC were not searched. PubMed covers life-science education only, so this is a weak negative.
- A benchmark scoring the student's state on open-ended research problems: not found in the five tutor-benchmark papers read in full or the two read as abstracts. arXiv was searched by title for those known papers only, not by topic.
- Abstracts absent from both OpenAlex and Semantic Scholar: Metcalfe & Wiebe 1987, Luchins 1942, Jansson & Smith 1991, D'Mello 2014, Beck & Gong 2013, Gong & Beck 2015, Aleven 2006, Nelson-Le Gall 1981 and 1985, Wood 1976, Thiry & Laursen 2011, Glynn & Moyers 2010, Koedinger & Aleven 2007.
- Not searched at all for lack of time: the GROW coaching model's outcome measures, the MISC manual text, rupture-marker coding manuals, divergent/convergent creativity measures, Meyer & Land's threshold concepts.

**Walls (one try each, none retried, no mirrors sought)**
- `telearn.hal.science` (open copy of Baker 2004): an Anubis bot-check page, "Access Denied".
- `casaa.unm.edu` (home of the MISC and MITI manuals) and `bura.brunel.ac.uk` (open copy of Bilalić 2008): no response to the robots request; not fetched.
- `www.lifescied.org`: robots file disallows GPTBot site-wide. Treated as an AI bar; its three papers were read through Europe PMC, where they are open access.
- Already on the barred list and not fetched: Elsevier, Springer, Wiley, Sage, APA, Taylor & Francis, JSTOR. This is why most of the classic papers are ABSTRACT-ONLY or NOT-READ.
- Europe PMC full-text endpoint returned HTTP 500 for PMC5958907 and PMC5539964; NCBI E-utilities served both.
- The fetch tool could not parse the JEDM PDF. It was read with a standard-library text extractor, which loses some characters; hence "PART".
- Crossref returned HTTP 429 (rate limit) on 12 of 44 queries at 0.4 s spacing; all resolved on a second pass at 2.5 s spacing.

**Data-quality traps met**
- OpenAlex returned an unrelated Spanish abstract for the Wood, Bruner & Ross DOI. It was discarded.
- A web-search digest said it could not confirm Almeda or Baker as authors of Kai et al. 2018. The PDF text lists all five. Search digests are SUMMARY-grade and were not used as sources.

**Text addressed to an AI agent**
- No fetched page contained instructions aimed at an agent. The PubMed connector's own output carries a notice requiring attribution and DOI links. That is the tool's usage term, not page content. It is met here: PubMed is named as the source of the PubMed abstracts, and every such paper has its DOI in `sources.tsv`.

**Files**
- `sources.tsv` - one row per paper, with "identifier resolved at" and "read status" in separate columns.
- `crossref_cache.jsonl`, `openalex/`, `fulltext/`, `pdf/`, `pubmed_extra.txt`, `s2_batch.json` - cached responses, so nothing is fetched twice.
- `scripts/` - the three small scripts used (Crossref lookup, OpenAlex abstracts, keyword-in-context).
