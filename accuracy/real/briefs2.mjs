// The second set: ten more published briefs that no version of the app had read before RETEST_PLAN.md was committed.
// Same marks as briefs.mjs: {{id|text}} is in the complete version only, {{id|text||other text}} is swapped.
export const BRIEFS2 = [
  { id: 'ohsu', name: 'NLP project proposal', who: 'Oregon Health & Science University, CS 5/662',
    url: 'https://dmice.ohsu.edu/bedricks/courses/cs662/project.html',
    from: 'The proposal must be turned in to me', to: 'that you have thought each part through.',
    gaps: [
      { id: 'where', what: 'where the data set comes from', ask: 'What data set you will use, and where you will get it' },
      { id: 'hyp', what: 'the stated hypotheses', ask: 'What your experimental evaluation will consist of, including stated hypotheses' },
      { id: 'planb', what: 'the Plan B', ask: 'What possible obstacles you foresee, and what your "Plan B" will be' },
    ],
    work: `Finding the Reason in Appointment Notes

Clinics write a short note each time a patient cancels, but nobody reads ten thousand notes to learn why people cancel. I propose to build a small classifier that reads one cancellation note and assigns it one of six reasons, such as transport, cost or feeling better. The task follows the setup of Harlan and Mbeki (2021), who sorted pharmacy call notes, and I will reuse their label guide with two changes.

The data set is the Clinic Notes Corpus, which holds 9,800 cancellation notes with names and dates removed. About 2,000 of them already carry a reason chosen by a nurse. {{where|I will get it from PhysioNet, where it is free after a short training course that I finished last week. }}I will use the 2,000 labeled notes for training and testing, and the rest only to look at how often each reason comes up.

For the evaluation I will hold out 400 labeled notes and report the F1 score for each reason, next to a baseline that counts keywords. I will also read 100 mistakes by hand and sort them by cause. {{hyp|I expect the classifier to beat the keyword baseline by at least ten points overall, and I expect no gain at all on notes shorter than five words. ||I will report the scores for short notes and long notes apart, and I will show the ten worst mistakes in a table. }}

The main obstacle I foresee is that two of the reasons, cost and transport, are often written in the same note, and the nurses did not agree on which one to pick. A second obstacle is time on the shared graphics card, which is booked by three classes. {{planb|If either one blocks me by week six, my Plan B is to drop to three broad reasons and use a logistic regression, which runs on my own laptop in a minute. ||The card is booked in blocks of four hours, and the sheet for next month opens on Monday. }}

Reference
Harlan, J., and Mbeki, T. 2021. Sorting pharmacy call notes with few labels. In Proceedings of the Workshop on Clinical Text, pages 44-53.` },

  { id: 'cornell', name: 'Language project proposal', who: 'Cornell University, CS/IS 6742',
    url: 'https://www.cs.cornell.edu/courses/cs6742/2017fa/handouts/proj-proposal.html',
    from: 'Content requirements. 3-6 paragraphs', to: 'give the names of all such people.',
    gaps: [
      { id: 'features', what: 'the language features', ask: 'An indication of what language features you plan to employ' },
      { id: 'test', what: 'the feasibility test', ask: 'A plan for at least one concrete feasibility test.' },
      { id: 'thanks', what: 'the acknowledgments', ask: 'Acknowledgments of sources of other input/inspiration.' },
    ],
    work: `Do Apologies Work? Refund Requests in Online Shop Reviews

Team: Ines Calloway and Tomas Reyes

When a shop answers an angry review, it can apologize, explain, or offer money. We want to know which of these changes what the customer writes next. Many shops let a customer edit a review after the shop has answered, so we can compare the words before and after.

**H1.** Customers who get an apology with no excuse raise their rating more often than customers who get an apology with an excuse.
**H2.** The gain in H1 is gone when the shop has posted the same words under other reviews.

Our data is the public Shop Replies set, which has 310,000 reviews with every edit and every answer from the shop. It is one 2 GB file, and we have already opened it on a laptop. We will keep only reviews that were edited within thirty days of an answer, which should leave about 12,000.

{{features|For language features we will use a list of apology phrases, the share of first person words, and the overlap in words between one answer and the shop's other answers. }}We will compare the two groups with a regression that controls for the first rating and the length of the review. We will also read fifty pairs ourselves to see whether the numbers match what we would have said.

{{test|Before the feasibility meeting we will run one test: count how many edited reviews follow an answer with an apology and no excuse. If there are fewer than 500, H1 cannot be tested and we will change it.||The project fits in the time we have, because the file is small and both of us have worked with reviews before. We plan to meet every Tuesday and Thursday after class until the end of the term.}}

{{thanks|Acknowledgments: the idea came from reading Dunleavy (2015) on apologies in court, and Prof. Achterberg's student Mina Sol suggested the thirty-day window.}}` },

  { id: 'pa515', name: 'Policy brief', who: 'PA 515, Research Methods and Analysis',
    url: 'https://courseweb.site/pa515-2026/finalproject.html',
    from: 'Write a policy brief that communicates', to: 'and include an AI use statement.',
    gaps: [
      { id: 'finding', what: 'the third of three to five key findings', short: true, ask: 'A short opening summary, three to five bullets' },
      { id: 'cannot', what: 'what the study cannot establish', ask: 'what the study cannot establish' },
      { id: 'ai', what: 'the AI use statement', ask: 'include an AI use statement' },
    ],
    work: `Later Library Hours and Evening Study in Marlow County

Authors: Dana Whitcomb and Jorge Peralta

Key findings
- Branches that stayed open until 9 pm had 31 percent more evening visits than branches that closed at 6.
- Most of the added visits came from people under 25, a group the county has struggled to reach.
{{finding|- The added hours cost about 4 dollars for each added visit, less than half the cost of the county's mobile library.
}}
The issue
Marlow County will decide in May whether to keep its trial of later library hours. Our question is whether later hours bring in new visitors or only move the same visitors to a later time. Our objective is to give the county board a clear number for new visits and their cost. We expected later hours to raise the total number of visits, not only the evening ones. The question matters because the trial takes money from the budget for books.

Methods box
Data source: door counts and card swipes from the Marlow County Library System
Unit of analysis: one branch on one day
Timeframe: September 2024 to August 2025
Key variables: closing time, number of visits, age group, day of the week
Approach: a paired comparison of six branches with later hours and six without
Table 1. Average visits a day: later hours 412, regular hours 371

What we found
Branches with later hours had 41 more visits a day. Figure 1 shows the two groups side by side for each month. A gap this large would come up by chance in fewer than 1 in 100 trials, so we are confident that it is real. Daytime visits did not fall, which means that the evening visits were new.

What it means
The county should keep the later hours at the six branches and add them at two more near the community college. {{cannot|Our data cannot show whether visitors studied or only waited for a ride, and the six branches were chosen by the county and not at random. }}Future work could ask visitors what they came for, and follow the same branches for a second year.

References
Marlow County Library System. (2025). Annual door count file.
Osei, R. (2022). Open late: Library hours and young readers. Public Services Quarterly, 14(2), 30-47.
{{ai|
AI use statement: we used a chatbot to check our spelling. It did not touch the data, the numbers or the conclusions.}}` },

  { id: 'cs3217', name: 'App project proposal', who: 'National University of Singapore, CS3217',
    url: 'https://cs3217.github.io/cs3217-docs/final-project-guidelines/final-project-requirements/',
    from: 'The proposal should be about 6 to 8 pages', to: 'from external partners, if any.',
    gaps: [
      { id: 'similar', what: 'the similar apps', ask: 'Are there any existing applications out there that are similar?' },
      { id: 'sprint', what: 'the third of three sprints', short: true, ask: 'should be aligned to three agile sprints' },
      { id: 'roles', what: 'who does what', ask: 'Individual contribution and roles.' },
    ],
    work: `Tidewatch: project proposal

Team: Wei Jie, Priyanka, Hafiz and Clara

Overview
Tidewatch is an iPad app for people who walk the shore at low tide. It shows when the water will be low enough, which rocks will be bare, and what lives there. Walkers can pin what they saw on a shared map.

{{similar|Similar apps
Tide Times shows heights and times but no map of the rocks. iNaturalist names animals but knows nothing about the tide. Neither one tells you when a place can be reached.

}}What makes it special
Tidewatch joins the tide table to the shape of the shore, so it can say "this pool is open from 6:10 to 7:25". We chose it because two of us volunteer as shore guides and have been cut off by the water twice.

Features we will build
A tide clock for eight shores. A map that shows which rocks are bare at a chosen time. Pins with a photo and a name. A warning twenty minutes before the way back closes.
Good to have
Sound when the tide turns. A shared trip plan for a school class.

Schedule
Sprint 1, two weeks: the tide clock and the map with one shore.
Sprint 2, two weeks: pins, photos and the other seven shores.
{{sprint|Sprint 3, two weeks: the warning, testing on the shore, and one good-to-have feature.
}}
Mock-ups
Drawing 1 shows the tide clock with the map under it. Drawing 2 shows a pin with its photo.

High-level design
The app has four modules. Tides reads the table and works out the height for any minute. Shore holds the shape of each place. Pins stores and shares what people saw. The screen asks the other three and draws the result. Tides and Shore know nothing about the screen, so they can be tested alone.

{{roles|Who does what
Wei Jie builds Tides, Priyanka builds Shore, Hafiz builds Pins, and Clara builds the screen and leads the testing. The nature society lends us its shore maps and has no other part in the work.}}` },

  { id: 'wm', name: 'History book review', who: 'William & Mary, History Writing Resources Center',
    url: 'https://www.wm.edu/as/history/undergraduateprogram/hwrc/handouts/handouts/book_or_article_review_guidelines/',
    from: 'Content of the Review: All reviews should', to: "or the work's significance to the field.",
    gaps: [
      { id: 'cite', what: 'the full citation', ask: 'Full Bibliographical Citation.' },
      { id: 'method', what: "the author's background and method", ask: "the author's background and methodology" },
      { id: 'reader', what: 'who would enjoy the book', ask: 'make a recommendation about the type of reader likely to enjoy or benefit from the work' },
    ],
    work: `The Clerk Who Kept the River: A Review of Alma Reyes Porter's Ledgers of the Lower Dock

{{cite|Alma Reyes Porter. Ledgers of the Lower Dock: Work and Credit on the River, 1870-1910. St. Louis: Gateway University Press, 2016.

}}In Ledgers of the Lower Dock, Alma Reyes Porter asks how a river town kept working when almost nobody was paid on time. Her answer is that the town ran on the memory of its clerks. The book proves this for one dock and overreaches when it claims the same for the whole river, but it is well worth reading for the lives it brings back.

Porter follows three families from 1870 to 1910. The first loads coal, the second runs a boarding house, and the third keeps the books for both. She shows that a debt could pass through six people before anybody saw a coin. When the railroad arrived and paid weekly, the clerks lost their power, and the town lost its patience. Her purpose is to move the story of the river from the boats to the desks. {{method|Porter worked as a bookkeeper for nineteen years before she became a historian, and she reads the account books line by line, checking each family against the census and the church records. ||The chapters follow the years in order, and each one opens with a single page of an account book, printed large enough to read. }}

The strength of the book is its evidence. When Porter writes that "a name in the margin was worth more than a signature", she has forty such names to show. Her chapter on the boarding house is the best account I have read of women lending money in this period. The weak point is the last chapter, where she stretches one dock to cover nine hundred miles of river. She gives two examples from other towns, and one of them does not fit. Compared with the standard histories of the river trade, which count boats and tons, her book is smaller and more human.

Ledgers of the Lower Dock is a careful book with one careless chapter. {{reader|Students of labor history will gain the most from it, and anybody who has waited for a late paycheck will enjoy it. ||It ends where it began, at the lower dock, with a clerk who closes a book that nobody will open again. }}` },

  { id: 'packet', name: 'Science fair report', who: 'School District 163, grades 4 and 5',
    url: 'https://core-docs.s3.amazonaws.com/documents/asset/uploaded_file/1137/SD163/3022923/Science_Fair_Project_Packet__Grades_4_and_5_.pdf',
    from: 'What problem do I want to solve?', to: 'Did I prove or disprove my hypothesis?',
    gaps: [
      { id: 'dep', what: 'what changes as a result', ask: 'What will change as a result of my experiment' },
      { id: 'control', what: 'what is kept the same', ask: 'What factors will I control?' },
      { id: 'prove', what: 'whether the hypothesis was right', ask: 'Did I prove or disprove my hypothesis?' },
    ],
    work: `Which Paper Towel Holds the Most Water?

Purpose
My problem is that our kitchen towels fall apart when I wipe up a spill. My question is: which brand of paper towel holds the most water?

Hypothesis
I predict that the most expensive brand, Brand C, will hold the most water because it is the thickest.

Procedure
I will test my hypothesis by dipping one sheet of each brand in a bowl of water for ten seconds, letting it drip for ten seconds, and squeezing it into a measuring cup. The test is safe because it uses only water, and it follows the fair's rules.
Materials: three brands of paper towel, a bowl, a measuring cup, a timer, tap water.
The data I need is the number of milliliters squeezed out of each sheet.
What I change on purpose: the brand of towel.
{{dep|What changes because of that: how much water the sheet holds.
}}{{control|What I keep the same: the size of the sheet, the time in the water, the time it drips, and the temperature of the water.
}}
Results
Brand A held 38, 41 and 40 milliliters. Brand B held 55, 52 and 54. Brand C held 47, 49 and 46. I see a pattern: Brand B held the most every time, and the order was the same in all three tries. My bar chart has one bar for each brand, with the numbers on top.

Conclusions
I learned that the thickest towel does not hold the most water. Brand B is thinner, but it has little pockets that trap the water. {{prove|My hypothesis was wrong, because I said Brand C would win and it came second.||Next time I would like to test how the towels work on juice and on oil.}}` },

  { id: 'washu', name: 'Research abstract', who: 'Washington University in St. Louis',
    url: 'https://undergradresearch.washu.edu/writing-abstract',
    from: 'What is an abstract?', to: 'What can we learn from them?',
    gaps: [
      { id: 'hyp', what: 'the hypothesis', ask: 'What prediction(s) did you make based on your research question?' },
      { id: 'impl', what: 'why the results matter', ask: 'Why are your results important? What can we learn from them?' },
    ],
    work: `Do Street Trees Change How Fast People Drive?

Speeding on neighborhood streets is hard to stop, because signs are ignored and police cannot be everywhere. Earlier studies found that narrow lanes slow drivers down, but they did not separate the lanes from the trees that often stand beside them. This project looks at the trees alone, which nobody has done for streets of the same width. {{hyp|I predicted that drivers would go slower on streets with trees close to the curb, because trees make a street feel narrower than it is. }}I chose ten pairs of streets in St. Louis with the same width, the same speed limit and the same traffic, where one street has mature trees and the other has none. With a radar gun I measured the speed of 100 cars on each street, always on dry weekday afternoons. On streets with trees the average speed was 27 miles per hour, and on streets without trees it was 31. Nine of the ten pairs showed the same pattern. The one pair that did not was next to a school, where drivers were slow on both streets. This answers the question for streets of this width: where there are trees, people drive more slowly. {{impl|The result matters because four miles per hour is close to what a speed bump gives, and a tree costs less and does more. Cities that plan where to plant could begin with the streets where people walk to school.||I stood on the same side of every street, wore plain clothes, and kept the radar gun behind a parked car so that drivers would not see it and slow down.}}` },

  { id: 'occc1', name: 'Summary essay', who: 'Oklahoma City Community College',
    url: 'https://libguides.occc.edu/comp1/essay1',
    from: 'Format: Use MLA format: 12 pt', to: 'includes an introduction, body, and conclusion.',
    gaps: [
      { id: 'para', what: 'the fifth paragraph', short: true, ask: 'five paragraph minimum' },
      { id: 'why', what: 'why it matters to the writer', ask: 'Summarize a piece of media: Song, movie, game, podcast, etc. and tell your reader what it is about and why it matters to you.' },
    ],
    work: `The Lighthouse at the End of the Level

The game Last Ferry takes four hours to finish, and nobody in it can be hurt. You play a night watchman on an island where the ferry has stopped running, and your only job is to keep a lamp lit until morning. It sounds like nothing. It is the only game I have ever finished twice.

The story begins with a phone that rings in an empty office. A voice asks you to check the lamp, and you climb a hundred iron steps that groan like an old ship. From the top the sea is black and smells, you would swear, of salt and diesel. The lamp is out. You find oil, you trim the wick, and a yellow stripe rolls over the water.

Through the night people call. A fisherman wants to know if the harbor is open. A girl wants to know if her mother was on the last boat. You cannot help most of them. You can only tell them the truth or a kind lie, and the game remembers which one you chose.{{para|

|| }}Near dawn the storm arrives. The wind screams through the broken window, the stairs shake, and the oil runs low. You can save the lamp by burning the letters you have collected all night. I sat with my thumb over the button for a full minute.

{{why|I first played it in the winter when my father was in the hospital and I could do nothing but answer the phone. The game matters to me because it is about that: staying awake for other people when you cannot fix anything. When the sun came up over the water, I put the controller down and called him.||In the morning the ferry comes back. The people on it do not know that anything happened. They walk past the lighthouse with their bags and their coffee, and the watchman goes home to sleep. The last thing on the screen is the lamp, still burning in full daylight, where nobody can see it.}}` },

  { id: 'omnikon', name: 'Hackathon documents', who: 'Omnikon Hackathon 2026, official rulebook',
    url: 'https://omnikonhackathon.vercel.app/rulebook',
    from: '7. All third-party APIs', to: 'must be disclosed in README.md and submission docs.',
    gaps: [
      { id: 'parts', what: 'what each member did', ask: 'team member contributions' },
      { id: 'ai', what: 'the use of generative AI', ask: 'Generative AI use allowed but must be disclosed in README.md and submission docs.' },
      { id: 'challenges', what: 'the expected challenges', ask: 'idea, architecture, tech stack, expected challenges, results' },
    ],
    work: `README.md

# Queue Kind
Queue Kind lets people wait for a clinic from home and tells them when to leave.

Demo: https://queue-kind.example.org

Setup
1. Clone the repo and run npm install.
2. Copy .env.example to .env and add your map key.
3. Run npm run dev.

Tech stack
Next.js, Postgres and a small Python service that guesses the waiting time.

Team
Farah Siddiqui (@farah-example) and Dev Malhotra (@dev-example).{{parts| Farah built the waiting time service and the database. Dev built the pages and the map. We wrote the text together.}}

Other people's work
Maps from OpenStreetMap. Travel times from the OpenRouteService API. Icons from Tabler. The test data is the open Clinic Visits set from the state health site.
{{ai|
Use of AI
We used a coding assistant for the tests and for the first version of the Python service. We read and changed all of it.
}}
LICENSE
MIT License, copyright 2026 Farah Siddiqui and Dev Malhotra

SECURITY.md
We store a phone number and a place in the queue, and nothing about health. Phone numbers are encrypted and deleted at midnight. Report a problem to security@queue-kind.example.org.

ROUND 1 DOCUMENT

Idea
Patients at public clinics wait three hours on average, most of it in a crowded hall. We let them wait at home.

Architecture
The clinic's tablet adds a patient to the queue. The Python service guesses the wait from the last thirty days. A job checks every minute who should leave now, and sends a text message.

{{challenges|Expected challenges
The guess will be poor on holidays, when we have little data. Some patients have no smartphone, so the message has to work as a plain text.

}}Results so far
On two weeks of old data, the guess was within ten minutes for 81 of 100 patients.

Reviewer Notes
Use the demo clinic "Test Ward". The queue there moves ten times faster than a real one.` },

  { id: 'scrs', name: 'Five-slide idea deck', who: 'Soft Computing Research Society, Ideathon 2025',
    url: 'https://scrs.in/conference/ideathon2025/page/Submission_Guidelines',
    from: 'Participants must submit a 5-slide', to: 'further developed or commercialized.',
    gaps: [
      { id: 'phone', what: "the leader's phone number", ask: 'Contact details (email & phone number of team leader)' },
      { id: 'stats', what: 'statistics or real examples of the problem', ask: "Provide relevant statistics or real-world examples to support the problem's significance." },
      { id: 'risks', what: 'the challenges and risks', ask: 'Mention possible challenges & risks and how they will be addressed.' },
    ],
    work: `Slide 1: Team and institution
Government Engineering College, Bilaspur (logo at the top right)
Team Second Drop
Kavya Rao, team leader and electronics. Imran Sheikh, software. Neha Tiwari, field work and design.
Contact: kavya.rao@example.edu{{phone|, +91 90000 00000}}

Slide 2: The problem
Water tankers fill the tanks of apartment blocks, and nobody checks what is left before the next one comes. Tanks overflow, and clean water runs down the drain. This matters because the same city cuts the supply to its poorer wards for four days a week in summer. {{stats|In our own count of 60 blocks in May, 41 overflowed at least once, and the average loss was 900 liters each time.||People see the wet road in the morning and think that a pipe has burst.}}

Slide 3: Our solution
Second Drop is a float with a sensor that costs 350 rupees. It sits in the tank, measures the level every ten minutes, and tells the tanker company how much to bring. It solves the problem at the source, because the tanker never brings more than the tank can hold. Other sensors warn the owner, and ours talks to the driver, which is what makes it different. It uses a low-power radio (IoT) and a small model that learns how fast each block uses water.

Slide 4: Feasibility and impact
The parts are sold in every electronics market, and one gateway covers 200 buildings, so it can grow street by street. A block saves about 700 rupees a month, and the city can send the saved water to dry wards. Compared with a float valve, which only stops the flow, it prevents the wasted trip as well.

Slide 5: Plan and future
Month 1: ten blocks on one street. Month 2: connect two tanker companies. Month 3: publish the results.
{{risks|Risks: sensors may fail in hot tanks, so each one has a sealed case and a spare. Drivers may ignore the message, so the company pays only for the liters that were asked for.
}}Later we want to sell the data plan to housing societies for 50 rupees a month and add a check for water quality.` },
];
