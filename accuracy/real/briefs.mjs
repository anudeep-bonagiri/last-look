// Fifteen real, published assignment sheets and hackathon rules, each with a piece of work written for this test.
// The published text is not copied here: `from` and `to` are the first and last words of the part a student would paste.
// The work is made up. {{id|text}} marks a line that is in the complete version and taken out of the other one.
// {{id|text||other text}} is swapped instead, so nothing else changes. `ask` is a few words of the rule that line answers.
// `about` tells the row for this gap apart from the other rows on the same sentence.
export const BRIEFS = [
  { id: 'uwm', name: 'Research symposium abstract', who: 'University of Wisconsin-Milwaukee',
    url: 'https://uwm.edu/undergraduate-research/symposium/symposium-abstract-guidelines/',
    from: 'An abstract of your research', to: '(preliminary or expected results are acceptable).',
    gaps: [
      { id: 'dept', what: "the mentor's department", ask: 'email address, and department', about: /department/i },
      { id: 'concl', what: 'the conclusion', ask: 'Interpret your results', about: /conclu|interpret|broader|larger|impact/i },
    ],
    work: `Title: Shade at Bus Stops and How Long Riders Wait in Summer Heat

Presenters: Lena Ortiz, lortiz@example.edu, and Marcus Bell, mbell@example.edu
Faculty mentor: Dr. Priya Raman, praman@example.edu{{dept|, Department of Geography}}

Most bus stops in Milwaukee have no shade, and riders who give up on a bus often call a car or skip the trip. City planners know how many people board, but not how many leave before the bus comes. The goal of this study was to find out whether a small shade changes how long people are willing to wait on a hot day. We chose two stops on the same route with the same schedule and the same number of daily boardings. One had a new canvas shade and the other had only a pole. On twelve weekdays in July we sat across the street from noon to two and timed every rider from the moment they arrived until they boarded or walked away. We also wrote down the air temperature every fifteen minutes from the same thermometer. In total we timed 286 riders. At the stop with no shade, 21 percent of riders left before the bus came, compared with 6 percent at the shaded stop. At the bare stop most of the people who left did so after about nine minutes, while almost nobody at the shaded stop left before fifteen. The difference was largest on the three days that were above 33 degrees. {{concl|These results suggest that shade is not only a comfort but a way to keep people riding, and that a canvas roof may cost a city less than the riders it loses each summer. Transit agencies could use a simple count like ours to decide which stops need shade first.||We used the same two chairs, the same stopwatch and the same clipboard on all twelve days, and we swapped sides of the street every hour. Each of us timed one stop on odd days and the other stop on even days, and we did not talk to any of the riders.}}` },

  { id: 'uvawise', name: 'Graduate discussion post', who: "University of Virginia's College at Wise",
    url: 'https://uvawise.libguides.com/c.php?g=1338336&p=11023456',
    from: 'Discussion board prompt: What roles', to: 'at the end of your discussion post.',
    gaps: [
      { id: 'cite', what: 'the second of two in-text citations', short: true, ask: 'at least two in-text citations', about: /citation/i, not: /direct|quot/i },
      { id: 'pledge', what: 'the honor pledge', ask: 'The UVA Wise honor pledge should be included', about: /pledge/i },
    ],
    work: `Principals, teachers and students all shape a curriculum, but they do it at different distances from the classroom. The principal works furthest away. In my building she sets the calendar, decides which standards get a common test, and finds the money for materials. None of that is teaching, but all of it decides what teaching is possible. When she moved our planning hour so that the whole grade could meet together, our units started to line up for the first time in years.

Teachers turn that frame into lessons. We decide the order, the examples and how long to stay on something that is not landing. Harmon (2021) puts it plainly: "A plan becomes a curriculum only when a teacher changes it on a Tuesday" (p. 48). I think of that line often, because the best change I made last year was dropping a week of vocabulary drills after two days.

Students plan too, even when nobody asks them. Their questions tell us what was unclear, and their work tells us what to teach again. {{cite|One study of ninth grade science classes found that units revised with student feedback were finished by more of the class than units that were not (Okoye & Lind, 2019). ||In my own ninth grade science class, the unit we rewrote after a student survey was finished by more of the class than the one we left alone. }}This year I ask three students to look at each unit before I teach it, and they have cut two projects that nobody would have finished.

I believe the teacher has the most important role. A principal can make a good plan possible and students can make it better, but the teacher is the only person who sees the plan and the students at the same moment. When a lesson fails at ten in the morning, there is no meeting to call. The teacher has to decide what happens at ten past ten. That is curriculum planning as well, and it is the part no one else can do.

I would like to know how others handle this in schools where every teacher must follow the same script.

References
Harmon, J. (2021). The working plan: Curriculum in real classrooms. Tidewater Press.
{{cite|Okoye, A., & Lind, P. (2019). Student feedback and unit revision in ninth grade science. Journal of Classroom Practice, 12(3), 201-219.
}}
{{pledge|On my honor as a student, I have neither given nor received unauthorized aid on this assignment.
}}` },

  { id: 'lumen', name: 'Social psychology study proposal', who: 'Lumen Learning, on LibreTexts',
    url: 'https://socialsci.libretexts.org/Courses/Lumen_Learning/Book%3A_Introduction_to_Psychology_(Lumen)/03%3A_Resources-_Course_Assignments/3.12%3A_Assignment-_Social_Psychology',
    from: 'For this assignment, you will design', to: 'In what way will the results of this study be beneficial?',
    gaps: [
      { id: 'article', what: 'the second of two journal articles', short: true, ask: 'at least TWO peer-reviewed journal articles', about: /article|two|peer/i },
      { id: 'bias', what: 'how bias is controlled', ask: 'How will you control against bias?', about: /bias/i },
      { id: 'stats', what: 'the statistical analysis', ask: 'What kind of statistical analysis will you need to do?', about: /statistic/i },
    ],
    work: `Do Birds of a Feather Really Flock Together?

Introduction
This proposal tests the saying "birds of a feather flock together". It is based on the similarity-attraction theory, which says that we like people who seem to be like us. My hypothesis is that students will choose to sit closer to a stranger who shares their taste in music than to a stranger who does not.

Background
I chose this topic because my own friends all listen to the same three bands, and I could not tell which came first, the friendship or the bands. Marsh and Teller (2014) asked 120 first-year students to rate strangers after reading a short profile. Students rated the stranger higher when the profile matched their own answers, even when the match was about something small, such as a favorite snack. {{article|Dunmore (2018) followed 64 pairs of roommates for a year and found that pairs who shared hobbies at the start spent more evenings together, but were not closer friends by spring. ||}}My study builds on this work by measuring what people do, where they sit, and not only what they say.

Method
The participants will be 60 students between 18 and 22 who are taking an introductory psychology course. I will sample them by drawing names at random from the course list and inviting them by email. {{bias|To control against bias, the assistant who sets out the chairs and measures the distance will not know which profile a participant has read, and participants will be told that the study is about reading speed. }}The independent variable is whether the stranger's music profile matches the participant's own. The dependent variable is the distance in centimeters between the two chairs. Each participant will fill in a short music survey, read a one-page profile of a partner, walk into a room where the partner is already seated, and take a chair from a stack and sit down. I will collect the data by measuring the gap between the chairs with a tape after the participant leaves, and by writing it on a numbered sheet.

Results and discussion
I will compare the average distance in the matching group with the average distance in the other group. {{stats|An independent samples t-test will show whether the difference is larger than chance would give. }}If the matching group sits clearly closer, the hypothesis is supported. If the two averages are about the same, or the matching group sits further away, it is not. The results could help colleges that assign roommates or study groups, because they would show whether one small shared interest is enough to break the ice.

References
Marsh, L., & Teller, R. (2014). Small matches and first impressions. Journal of Social Judgment, 9(2), 88-101.
{{article|Dunmore, K. (2018). Shared hobbies and roommate friendship. College Relationships Quarterly, 22(1), 15-33.
}}` },

  { id: 'lcs', name: 'School lab report', who: 'Lawrence County Schools Virtual Academy',
    url: 'https://resources.finalsite.net/images/v1731526180/lcschoolsorg/tgorxyfl1dhypklyuqcd/VirtualAcademyLabReportFormat.pdf',
    from: 'Purpose/Problem: 5 pts', to: 'you may want to explore in the future.',
    gaps: [
      { id: 'dv', what: 'the dependent variable', ask: 'Dependent variable (DV)', about: /dependent variable/i, not: /independent/i },
      { id: 'error', what: 'the sources of error', ask: 'Identify possible sources of error.', about: /error/i },
      { id: 'use', what: 'how the findings could be used', ask: 'you should explain applications of the experiment', about: /applicat|real world|used/i },
    ],
    work: `How Water Temperature Changes the Time a Sugar Cube Takes to Dissolve

Purpose
The purpose of this experiment is to find out how the temperature of water changes the time a sugar cube takes to dissolve. I am doing it because iced tea never seems to get sweet, and I want to know if the cold is the reason.

Hypothesis
If the water is hotter, then the sugar cube will dissolve in less time, because the water molecules move faster and hit the sugar more often.

Variables
Independent variable: the temperature of the water.
{{dv|Dependent variable: the time in seconds until no sugar can be seen.
}}Controlled variables: the amount of water (200 mL), the type of sugar cube, the glass, and no stirring.

Materials
Kettle, digital thermometer, stopwatch, three glasses of the same size, measuring jug, nine sugar cubes, ice, water.

Procedure
1. I measured 200 mL of water into a glass.
2. I brought the water to 10 C with ice, or to 40 C or 80 C with the kettle, and checked it with the thermometer.
3. I dropped in one sugar cube and started the stopwatch.
4. I stopped the watch when I could not see any sugar.
5. I repeated each temperature three times.

Data
Table 1. Time for one sugar cube to dissolve
Temperature (C) | Trial 1 (s) | Trial 2 (s) | Trial 3 (s) | Mean (s)
10 | 312 | 305 | 319 | 312
40 | 141 | 138 | 147 | 142
80 | 52 | 55 | 49 | 52
In the cold water the cube kept its shape and shed grains from the bottom. In the hottest water it fell apart at once and left a syrupy swirl.

Analysis
The time went down every time the temperature went up. The cold water at 10 C took 312 seconds on average, which is six times as long as the 52 seconds at 80 C. The biggest drop came between 10 C and 40 C. The range was 14 seconds at 10 C, 9 seconds at 40 C and 6 seconds at 80 C, so the hot trials were also closer to each other. A graph of the means falls steeply at first and then flattens.

Conclusion
My hypothesis was that hotter water would dissolve the cube in less time because its molecules move faster. The hypothesis was supported by my results, since the mean time fell from 312 to 142 to 52 seconds as the water got hotter. This answers my question: cold water is the reason iced tea stays bitter for so long.

{{error|One possible source of error is that the hot water cooled while I was timing it, so its real temperature was lower than the one I wrote down. I think this added only a few seconds. Deciding by eye when the sugar was gone could have moved each time by about 5 seconds.

}}If I did this again, I would keep each glass in a water bath and run five trials. {{use|A cafe could use this result by melting sugar into a little hot water first and then adding ice. }}I would also like to find out whether stirring matters more than heat.` },

  { id: 'nisod', name: 'Student essay contest', who: 'NISOD and CCCSE',
    url: 'https://www.nisod.org/membership/student-essay-contest/',
    from: 'Essays are limited to a maximum of 500 words.', to: 'conciseness, articulation, and organization.',
    gaps: [
      { id: 'goal', what: 'how the encouragement helped reach the goal', ask: 'describe how that encouragement helped you reach your goal', about: /goal|helped/i },
    ],
    work: `The Desk by the Door

I had already filled in the form to drop out of Coastal Bend College when Ms. Alvarez, who runs the front desk of the tutoring center, asked me what the paper in my hand was. I told her it was nothing. She said that nothing did not usually need a signature.

That semester I was working nights at a bakery and failing algebra. I was thirty-four, and I sat at the back so nobody would ask me anything. Ms. Alvarez did not give me a speech. She moved a chair to the end of her own desk, next to the door, and told me it was mine from two to three every day. If I did not come, she would call.

I came because I did not want her to call. For the first week I only slept in the chair with my book open. She let me. In the second week she asked me to explain a problem to her, because, she said, she had forgotten how to do it. I found out later that she had taught algebra for eleven years. She never told me that I was good at it. She told me that I had done four problems yesterday and five today.

When my son was sick in November, I missed three days. She called each day at two. She did not ask when I was coming back. She read me the homework over the phone and told me the chair was still there.

{{goal|I passed algebra in December with a B, tore up the form, and signed up for spring. Because of that hour a day I finished the courses I needed, and this May I will graduate with a degree in accounting, which is the goal I had given up on the day she saw the paper in my hand.||The tutoring center has a new carpet now, and the desk has moved to the other side of the room. The chair is still at the end of it. Last week there was somebody asleep in it, with a book open, and she was typing very quietly.}}` },

  { id: 'occc', name: 'Evaluation essay', who: 'Oklahoma City Community College',
    url: 'https://libguides.occc.edu/comp1/essay3',
    from: 'The essay should include the folllowing:', to: 'is better or worse and why using criteria.',
    gaps: [
      { id: 'quote', what: 'the quote from the third source', short: true, ask: 'Quotes from at least three sources', about: /quot/i },
      { id: 'source', what: 'the third source in the list', short: true, ask: 'A minimum of three scholarly and/or college-level research sources', about: /source/i, not: /quot/i },
      { id: 'para', what: 'the sixth paragraph', short: true, ask: 'six paragraphs minimum', about: /paragraph/i },
    ],
    work: `Is the Free Bus Worth It?

In 2023 the city of Harlow made every bus ride free. Supporters said it would fill empty seats, and critics said it would fill them with trouble. A program like this should be judged by three criteria: whether more people ride, whether the people who need it most gain from it, and whether the city can keep paying for it. By those criteria the free bus is a success, though not yet a safe one.

The plan itself is simple. The city removed the fare boxes and replaced the lost money with a small tax on downtown parking. Drivers no longer sell tickets, so buses stop for less time. As the transport researcher Elena Voss explains, "the fare is often the slowest part of the trip" (Voss 41).{{para|

||  }}The first test is ridership. In the first year the number of rides rose from 2.1 million to 3.4 million. Some of these were short trips that people used to walk, but most were not. A survey by the state university found that "nearly half of new riders had driven alone the year before" (Adeyemi and Clark 112). That is the change the city wanted.

The second test is fairness. A free ride matters little to someone who never counted the cost. It matters a great deal to a night cleaner who takes four buses a day. {{quote|One economist who studied twelve such programs concludes that "the poorest tenth of riders gained the most, in money and in time" (Lindqvist 77). ||Riders with the lowest pay saved the most, both in money and in time. }}In Harlow a full-time worker with two transfers now keeps about ninety dollars a month.

The third test is money. The parking tax covered the cost in the first year with a little left over. It will not cover new buses, and the oldest ones are due to be replaced in four years. The city has not said where that money will come from, and this is the weakest part of the plan.

Judged by who rides, who gains and who pays, the program works today and needs a plan for tomorrow. It would be a mistake to end it, and a bigger one to pretend that it runs for nothing.

Works Cited

Adeyemi, Tola, and Ruth Clark. "Who Rides When Riding Is Free." Journal of Urban Transit, vol. 18, no. 2, 2024, pp. 101-119.

{{source|Lindqvist, Per. "Twelve Cities Without Fares." Public Economics Review, vol. 40, no. 1, 2022, pp. 60-84.

}}Voss, Elena. The Slow Door: Boarding and Delay on City Buses. Northfield University Press, 2020.` },

  { id: 'iit', name: 'Software project memo and readme', who: 'Illinois Institute of Technology, CS 445',
    url: 'http://www.cs.iit.edu/~virgil/cs445/mail.spring2020/project/project-deliverables.html',
    from: 'The README file is mandatory.', to: 'solutions you found to those challenges.',
    gaps: [
      { id: 'bugs', what: 'the known bugs', ask: 'Known bugs', about: /bug/i },
      { id: 'cyclo', what: 'the cyclomatic complexity', ask: 'Cyclomatic complexity for your code.', about: /cyclomatic|complexity/i },
      { id: 'hours', what: 'the hours spent on the submission', ask: 'The number of hours you spent preparing your submission.', about: /prepar|submission/i },
    ],
    work: `README

Configuration: copy config.sample.json to config.json and set the port and the path of the database file.
Build and deploy: run ./gradlew build, then java -jar build/libs/parkpay.jar. The service listens on port 8080.
Copyright and license: Copyright 2020 Noor Haddad. Released under the MIT License.
{{bugs|Known bugs: a ticket bought at exactly midnight is dated the day before.
}}Credits: the date handling follows an example from the course notes, and the icons are from the Feather set.

MEMO
To: the instructor
From: Noor Haddad
Subject: Status of the ParkPay project

The project is done. It meets all of the requirements except one: the search by license plate finds only exact matches, and the brief asks for partial matches as well.

Code repo: https://github.com/example/parkpay
Lines of code, without comments, white space and unit tests: 1,842
Lines of code in unit tests, without comments and white space: 963
Unit test coverage: 91 percent, measured with JaCoCo
{{cyclo|Cyclomatic complexity: the highest value for any method is 9.
}}Hours needed to get the code working: 38
{{hours|Hours spent preparing this submission: 5
}}
Challenges and how I solved them
The tests failed at random because they shared one database file. I gave each test its own file in a temporary folder.
Two requests at the same moment could sell the same ticket number. I moved the counter into the database and let it hand out the numbers.` },

  { id: 'cs50', name: 'Python final project readme', who: 'Harvard CS50P',
    url: 'https://cs50.harvard.edu/python/project/',
    from: 'Create a README.md text file', to: 'all aspects of its functionality.',
    gaps: [
      { id: 'video', what: 'the address of the video', ask: 'the URL of your video', about: /url|video/i },
      { id: 'choice', what: 'why the design was chosen', ask: 'if you debated certain design choices, explaining why you made them', about: /design|choice|why/i },
    ],
    work: `# Pantry
{{video|#### Video Demo: https://youtu.be/example-pantry
}}#### Description:

Pantry is a command line program that tells you what to cook before your food goes bad. You type in what you buy, and it keeps a list with a date for each item. When you ask for dinner, it suggests recipes that use the items closest to their date. I wrote it because I throw away a bag of spinach almost every week.

You start it with python project.py and choose from four actions: add an item, remove an item, show the list, and suggest dinner. When you add an item, the program asks for a name and a number of days. If you leave the number empty, it looks the item up in a small table of common foods. When you show the list, the items that end soonest come first, and anything with fewer than two days left is marked with a star. When you ask for dinner, the program scores each recipe by how many of your items it uses, counts starred items twice, and prints the best three.

project.py holds the main function and everything the user sees. It also has the three functions that do the work: add_item puts a new item in the list, days_left counts the days until an item ends, and score_recipe gives a recipe its number.

test_project.py holds the tests for those three functions. They cover an empty list, an item that ended yesterday, a recipe that uses nothing you have, and a recipe that uses the same item twice.

foods.csv is the table of common foods and how many days they usually last. I filled it in by hand from the labels in my own kitchen.

recipes.json holds forty recipes, each with a name and a list of what it needs. To add one, copy an entry and change the words.

{{choice|I went back and forth on where to keep the pantry itself. I first used a database, but one person with fifty items does not need one, and nobody could open the file to fix a typing mistake. I changed it to a plain CSV file, so you can open it in any editor. I also decided not to let the program guess dates from the name of a brand, because a wrong guess about food is worse than a question.||The pantry itself is saved in a file called pantry.csv, which the program makes the first time you run it. It has one line for each item, with the name and the date on which it ends. If you delete the file, the program starts again with an empty list. The list can hold as many items as you like, and it is sorted again each time you add one.}}

requirements.txt lists the two libraries the program needs. One prints the table in color, and the other reads dates that are written in different ways.` },

  { id: 'initia', name: 'Hackathon submission files', who: 'Initia',
    url: 'https://docs.initia.xyz/hackathon/submission-requirements',
    from: 'Your project should implement at least one supported Native Feature', to: 'connect it to a local environment if necessary.]',
    gaps: [
      { id: 'steps', what: 'the third of 3 to 4 steps', short: true, ask: 'Provide 3-4 clear steps', about: /step|run/i },
      { id: 'demo', what: 'the video address', ask: 'demo_video_url | Public Loom or YouTube URL', about: /video/i },
      { id: 'for', what: 'who it is for', ask: 'who it is for', about: /who/i },
    ],
    work: `.initia/submission.json
{
  "project_name": "Tidepool",
  "repo_url": "https://github.com/example/tidepool",
  "commit_sha": "4f1c0a9be27d5538c6a1f0e94bd7723c81e5a604",
  "rollup_chain_id": "tidepool-1",
  "deployed_address": "0x7b3e91c04ad25f68",
  "vm": "move",
  "native_feature": "auto-signing",
  "core_logic_path": "contracts/sources/pool.move",
  "native_feature_frontend_path": "web/src/Play.jsx"{{demo|,
  "demo_video_url": "https://youtu.be/example-tidepool"}}
}

README.md
## Initia Hackathon Submission
- **Project Name**: Tidepool

### Project Overview
Tidepool is a small game where players raise sea creatures on the chain and trade them. Most chain games stop you for a wallet pop-up on every move, and this one does not. {{for|It is for people who like short phone games and have never used a wallet. }}Players get a game that feels as quick as any other, and they really own what they raise.

### Implementation Detail
- **The Custom Implementation**: I wrote a breeding rule in Move that mixes the colors of two creatures and keeps rare colors rare. The rule and the market around it are my own and do not come from a Blueprint.
- **The Native Feature**: I used auto-signing. A player approves one session at the start, and then every feed, swap and trade goes through with no pop-up, so a turn takes one tap.

### How to Run Locally
1. Clone the repo and run npm install in the web folder.
2. Copy .env.example to .env and keep the test chain address that is in it.
{{steps|3. Run npm run dev and open http://localhost:5173 in your browser.
}}` },

  { id: 'amd', name: 'Hackathon, track 1 entry', who: 'AMD AI DevMaster Hackathon',
    url: 'https://github.com/AMD-DEV-CONTEST/Radeon-hackathon-2026-07/blob/main/README.md',
    from: '### Track 1: Development of Multimodal', to: 'practical value of the tool)',
    gaps: [
      { id: 'users', what: 'the target users', ask: 'Target users & application scenarios', about: /user/i },
      { id: 'rocm', what: 'how it was adapted for Radeon', ask: 'Adaptation description for AMD Radeon GPU / ROCm', about: /adapt|rocm|radeon/i },
      { id: 'deps', what: 'the dependency list', ask: 'environment configuration, startup guide and dependency list', about: /depend/i },
    ],
    work: `Captionist: project profile

Background
Small museums film their tours but rarely add captions or picture descriptions, because doing it by hand takes about six hours for each hour of film. Captionist does the first pass on one computer in the building, so the film never leaves it.

{{users|Target users
Volunteers and staff at small museums and local archives who have no video team.

}}Application scenarios
Adding captions to a guided tour, describing each object for blind visitors, and cutting a one-minute clip for the front page.

System architecture
A web page sends the film to a local server. The server splits it into sound and still frames, runs the two models one after the other, and joins their answers on a timeline that a person can edit.

Models and algorithms
Speech goes to a Whisper medium model. Still frames go to a small vision language model with four-bit weights. A scene is cut when the color histogram of two frames differs by more than a set amount.

{{rocm|Adaptation for AMD Radeon and ROCm
Both models run on a Radeon PRO W7900 with ROCm 6.2. We replaced the CUDA-only attention kernel with the PyTorch version, and set the batch size to 8 to fit the 48 GB of memory.

}}README

Source code: https://github.com/example/captionist, the complete repository with the web page, the server and the tests.

Environment configuration: Ubuntu 24.04 and Python 3.11. Set MODEL_DIR to the folder that holds the weights.

Startup guide: run ./start.sh, wait for "ready", and open http://localhost:7860.

{{deps|Dependencies: torch 2.5, transformers 4.46, ffmpeg 6, gradio 5 and pysubs2.

}}Demo video
https://youtu.be/example-captionist, 4 minutes 10 seconds. It shows one tour film going from the upload button to the finished captions, on the Radeon card, with the terminal in view.

Supplementary material
A poster that shows three museums and the hours each one saved: https://example.org/captionist-poster` },

  { id: 'womenai', name: 'Hackathon readme list', who: 'Women in AI Club, AI Innovation Hackathon',
    url: 'https://womeninairclub.github.io/women-in-ai-research-club/assets/docs/AI_Innovation_Hackathon_2026_Submission_Format.pdf',
    from: 'README.md Requirements', to: 'External resources / attributions',
    gaps: [
      { id: 'data', what: 'the dataset information', ask: 'Dataset information', about: /data/i },
      { id: 'limits', what: 'the limitations', ask: 'Limitations', about: /limit/i },
      { id: 'future', what: 'the future scope', ask: 'Future scope', about: /future/i },
    ],
    work: `# LeafLine

Team name: The Greenhouse
Team members: Asha Menon, Ritika Sen, Fatima Noor
Problem statement: PS-04, early detection of crop disease for small farms

The problem
A tomato farmer often notices leaf blight a week after it starts, when half of the row is already lost. The nearest expert may be two hours away.

Our solution
LeafLine is a phone page. The farmer takes a picture of a leaf and gets the likely disease and the first thing to do, in Hindi or Marathi.

Key features
Works without a signal after the first visit. Reads the answer aloud. Says "not sure" and gives a phone number when the score is low.

Technology stack
React, FastAPI, PyTorch, SQLite

Method
{{data|We trained on 14,200 pictures of tomato leaves from the open PlantVillage set, and tested on 310 pictures that we took ourselves on two farms in Nashik. }}We cropped each picture to the leaf, turned and dimmed copies of it, trained for 20 rounds, and kept the version with the best score on pictures it had not seen.

Workflow
Phone camera, then crop, then model, then a lookup table of first steps, then the spoken answer.

Models used
MobileNetV3 for the picture, and the phone's own voice for reading aloud.

Install
pip install -r requirements.txt
npm install

Use
Run uvicorn app:app and npm start, open the page on a phone, and take a picture of one leaf.

Results
It named the right disease for 268 of 310 test pictures. It took 0.9 seconds on a phone that costs 90 dollars.

Screenshots and demo
https://example.org/leafline-demo

{{limits|Limitations
It knows only four tomato diseases, and it does poorly on wet leaves and in evening light.

}}{{future|Future scope
Next we want to add chili and onion, and send a weekly map of outbreaks to the district office.

}}Credits
Icons from Phosphor. The first steps come from the state farm handbook.` },

  { id: 'hackindia', name: 'Hackathon final submission', who: 'HackIndia, Conversation AI Hackathon',
    url: 'https://hackindia.org/2026/conversation-ai-hackathon-2026',
    from: 'All submissions must include:', to: 'including licensing terms',
    gaps: [
      { id: 'license', what: 'the license of the repo', ask: 'an open-source or commercial-compatible license', about: /licen/i },
      { id: 'limits', what: 'the known limitations', ask: 'any known limitations', about: /limit/i },
      { id: 'terms', what: 'the license terms of outside models', ask: 'including licensing terms', about: /licen/i },
    ],
    work: `Bedside: a talking patient for sales practice

Repository
https://github.com/example/bedside, public, with the full source code.{{license| Released under the Apache 2.0 license.}}

README

Setup
1. Install Node 22 and Python 3.11.
2. Run make install.
3. Put your speech and model keys in .env.
4. Run make dev and open http://localhost:3000 in Chrome.

Dependencies
three.js, FastAPI, faster-whisper, Piper and the Anthropic SDK. The exact versions are in package.json and requirements.txt.

Architecture overview
The browser records the voice and streams it to the server. The server writes it down, asks the language model for the next line, turns that line into sound, and sends the sound back with a list of mouth shapes. The browser moves the face from that list, so no video is ever made on the server.

Demo video
https://youtu.be/example-bedside, 4 minutes. One full practice talk with Dr. Rao, a skeptical heart specialist: a voice goes in, and the avatar answers in real time.

Technical write-up

Approach
We move a 3D face from mouth shapes instead of making video frames. That is what keeps the delay short: 240 ms from the first sound to the first lip movement on our test laptop.

Key design decisions
We chose a 3D face over a photo, because it needs no graphics card on the server. We send one sentence at a time, so the doctor can be interrupted. We keep the last 20 turns in memory, so the doctor remembers what was promised.

{{limits|Known limitations
The mouth lags on words that start with p or b. Only English works. Safari on older iPhones drops the first second of sound.

}}Third-party models and APIs
{{terms|Whisper small, MIT license. Piper voices, MIT license. The Claude API, under Anthropic's commercial terms, paid per use. The face model comes from Ready Player Me, free for apps under its developer terms.||Whisper small writes down what the user says. Piper makes the voice. The Claude API writes the doctor's lines. The face model comes from Ready Player Me.}}` },

  { id: 'space', name: 'Space Apps project page', who: 'NASA Space Apps Challenge',
    url: 'https://www.spaceappschallenge.org/resources/project-submission-guide/',
    from: 'High-Level Project Summary', to: 'make sure you have permission to use them.',
    gaps: [
      { id: 'nasa', what: 'the NASA data used', ask: 'Provide specific details about what NASA data and resources you used.', about: /nasa/i },
      { id: 'why', what: 'why it is important', ask: 'Why is it important?', about: /important|matters/i },
      { id: 'tools', what: 'the tools and languages used', ask: 'What tools, coding languages, hardware, or software did you use', about: /tool|language|software/i },
    ],
    work: `Project name: Night Shift

High-level summary
Night Shift is a web map that shows how street lights in a city changed over ten years, block by block. The challenge asked for a way to make light pollution visible to people who are not scientists, and our map does that by letting you type your address and drag a slider through the years. {{why|This is important because bright nights harm sleep, birds and the view of the sky, and a town cannot fix what its people cannot see.}}

Project demo
A 28-second video: https://youtu.be/example-nightshift

Final project
https://example.org/nightshift, open to everyone with no login.

Details
What it does: you type an address and see how bright that block was each year from 2014 to 2024, and which blocks changed the most.
How it works: we cut the pictures of the night into squares of 500 meters, take the middle value for each square and year, and color the squares by the change.
Benefits: a resident can bring one picture to a council meeting instead of a report.
What we hope to achieve: we want three towns to use it when they next replace their street lights.
{{tools|Tools: Python and rasterio for the pictures, JavaScript and Leaflet for the map, and a borrowed laptop.
}}
Use of SI tools
We used a chatbot to fix errors in our Python code and to shorten the text on the page. The files it helped with say so in a comment on the first line. We made no images or sound with it.

{{nasa|NASA data
We used the Black Marble night lights product VNP46A4 from the Suomi NPP satellite, the yearly files for 2014 to 2024, downloaded from NASA's LAADS archive.

}}Other data and references
Street and address data from OpenStreetMap, under the Open Database License. City borders from Natural Earth, public domain. The slider is the noUiSlider library, MIT license. All photos on the page were taken by our team.` },

  { id: 'ucla', name: 'C++ project report', who: 'UCLA, CS 31',
    url: 'http://web.cs.ucla.edu/classes/winter05/cs31/hw/hwReqs.html',
    from: 'A summary project cover page', to: 'Corresponding output for your test runs.',
    gaps: [
      { id: 'run', what: 'the fourth of 4 test runs', short: true, ask: 'Input for at least 4 test runs.', about: /input|test/i },
      { id: 'bugs', what: 'the known bugs', ask: 'list of known bugs in your solution', about: /bug/i },
      { id: 'quit', what: 'how to quit', ask: 'Specify all sentinels and how to quit.', about: /quit|sentinel/i },
    ],
    work: `Name: Daniel Whitlock (Danny)
Student ID: 003 418 227
Course: CS 31, section 2B, TA: Mei Tanaka
Project 2: Change Maker
Submitted: 3 February 2005, 9:40 pm
Compiler: g++ 3.3.4
{{bugs|Known bugs: an amount with more than two decimals is cut off, not rounded.
}}Lessons learned: comparing two doubles with == does not work, so I now keep money in cents as an int.

Description
The program asks for a price and the money handed over, and prints the fewest coins and bills that make the change. It then asks for the next sale. It keeps a running total of the day's sales and prints it at the end.

Implementor's documentation
The amount is turned into cents. A loop goes through an array of values from 2000 down to 1. At each value it divides, prints the count if it is not zero, and keeps the remainder. My version skips a value if the drawer has run out of it, which was not asked for.

User documentation
Type the price, press Enter, then type the money handed over and press Enter. Both must be numbers from 0.01 to 500.00. There is one option: start the program with -q to hide the prompts. The output is one line for each kind of bill or coin, such as "2 x 25c". {{quit|Type -1 as the price to quit; that is the only sentinel.}}

Source code
// change.cpp
#include <iostream>
using namespace std;
const int KINDS = 9;
const int VALUE[KINDS] = {2000, 1000, 500, 100, 50, 25, 10, 5, 1};
int toCents(double amount) { return int(amount * 100 + 0.5); }   // no more doubles after this
void giveChange(int cents) {                                     // largest value first
  for (int i = 0; i < KINDS; i++) {
    if (cents / VALUE[i] > 0) cout << cents / VALUE[i] << " x " << VALUE[i] << "c" << endl;
    cents = cents % VALUE[i];
  }
}

Input for the test runs
Run 1: price 3.75, paid 5.00
Run 2: price 19.99, paid 20.00
Run 3: price 8.00, paid 8.00
{{run|Run 4: price 12.00, paid 10.00
}}
Output of the test runs
Run 1 gave 1 x 100c and 1 x 25c
Run 2 gave 1 x 1c
Run 3 gave "No change"
{{run|Run 4 gave "Not enough money"
}}` },

  { id: 'byu', name: 'End of semester reflection', who: 'Brigham Young University, Reflective Writing',
    url: 'https://reflectivewriting.byu.edu/prompts/',
    from: "Describe two principles you've learned", to: 'might apply in those three areas.',
    gaps: [
      { id: 'second', what: 'the second of two principles', short: true, ask: 'Describe two principles', about: /\btwo\b/i },
      { id: 'life', what: 'how it applies to personal life', ask: 'your personal life', about: /personal/i },
    ],
    work: `The first principle I learned in this class is to write the bad version first. I used to spend an evening on one opening sentence. Now I write the whole thing quickly, knowing I will throw half of it away. In future classes this will help me start papers before the night they are due. In my profession, nursing, it will help me with care notes, because a rough note at the bedside is worth more than a perfect one from memory at the end of a shift. {{life|In my personal life I used it last month to write a letter to my father that I had put off for a year.||I now have a folder of bad first versions, and some of them are worse than I remembered.}}

{{second|The second principle is to ask who will read it and what they already know. My first essay in this class explained things to people who knew them and skipped the things they did not. In my other courses I will use this for lab reports, since the reader was not in the room. At work I will talk to a patient differently than to a doctor about the same medicine. At home it has made me a better listener, because I have to find out what my sister knows before I give her advice.||My first essay in this class took three weeks, and I rewrote its opening eleven times before I showed it to anyone. My last one took four days. The grade was better, but what I noticed most was that I slept. I still like a good opening sentence. I just no longer wait for one.}}` },
];

export const complete = (work) => work.replace(/\{\{\w+\|([\s\S]*?)(?:\|\|[\s\S]*?)?\}\}/g, '$1');
export const withGaps = (work) => work.replace(/\{\{\w+\|[\s\S]*?(?:\|\|([\s\S]*?))?\}\}/g, (_, other = '') => other);
