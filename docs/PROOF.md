# Proof it runs live

Newest last. Each entry is a real run of the sponsor's tech in this project.
- `hack prove -- <command>` runs the command with .env.local loaded and records what it printed.
- `hack prove --saw "what you saw"` records a run only a person can do: a camera on your face, a phone, a device.

## 2026-12-23 22:17 FAIL command: `npm run -s spike`
Commit: be93af1
Exit 1 in 1 s
```
instructions: 187 words. work: 158 words. model asked for: claude-sonnet-5-6
--- stderr
FAILED: The Claude API answered 400. tool_choice: type "tool" and "any" are not supported for this model.
```

## 2026-12-23 22:19 PASS command: `npm run -s spike`
Commit: be93af1
Exit 0 in 9 s
```
instructions: 187 words. work: 158 words. model asked for: claude-sonnet-5-6
answered in 8.8 s by claude-sonnet-5-6. stop reason: end_turn. tokens in: 1654, out: 1430
rows returned in the set schema: 11
- [must/text] Submit an original project
    instructions quote EXACT: "Participants of Dev Winter of Creativity are expected to submit an original project"
    work quote EXACT: "Last Look is an original project built for this hackathon."
- [must/text] Project demonstrates creativity
    instructions quote EXACT: "submit an original project that demonstrates creativity"
[2 lines left out]
    instructions quote EXACT: "demonstrates creativity, innovation, problem-solving ability, and practical implementation"
    work quote none sent
- [must/text] Project demonstrates problem-solving ability
    instructions quote EXACT: "innovation, problem-solving ability, and practical implementation"
    work quote EXACT: "Students lose marks for things they simply left out."
- [must/text] Project demonstrates practical implementation
    instructions quote EXACT: "problem-solving ability, and practical implementation"
    work quote EXACT: "Built with Next.js. The reading step uses the Claude API."
- [should/text] Submission may be software, AI, research, design, hardware or other work
    instructions quote EXACT: "submissions may include software applications, AI-powered solutions, research projects, business concepts, creative designs, hardware prototypes, digital products, and multidisciplinary innovations"
    work quote EXACT: "Built with Next.js. The reading step uses the Claude API."
- [must/text] Turn an idea into a meaningful project
    instructions quote EXACT: "encourage participants to transform ideas into meaningful projects"
    work quote none sent
- [must/text] Present the work clearly, with structure, so it is understandable
    instructions quote EXACT: "present their work in a clear, structured, and understandable manner"
    work quote none sent
- [should/text] Choose a subject or problem within the multidisciplinary scope
    instructions quote EXACT: "Participants may select any subject or problem within the hackathon's multidisciplinary scope."
    work quote EXACT: "Students lose marks for things they simply left out."
- [should/text] Project may belong to one or more listed areas
    instructions quote EXACT: "Projects may belong to one or more of the following areas:"
    work quote none sent
- [must/text] Focus on one primary area, or combine fields where appropriate
    instructions quote EXACT: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote none sent
quotes from the instructions found word for word: 11 of 11
quotes from the work found word for word: 5 of 5
quotes that failed the check: 0 of 16
on screen: 4 musts not found; 2 shoulds not found; 5 found; 0 to tick; 0 set aside
Still to do by hand: count the requirements in the instructions and compare with the rows above.
PASS: schema followed, quotes word for word within the limit, under 60 s.
```

## 2026-12-23 23:20 PASS command: `npm run spike`
Commit: f88cad2
Exit 0 in 8 s
```
> last-look@0.1.0 spike
> node spike/spike.mjs
instructions: 187 words. work: 158 words. model asked for: claude-sonnet-5-6
answered in 7.4 s by claude-sonnet-5-6. stop reason: end_turn. tokens in: 1815, out: 1200
rows returned in the set schema: 11
- [must/text] Submit a project
    instructions quote EXACT: "Participants of Dev Winter of Creativity are expected to submit an original project"
    work quote EXACT: "Last Look is an original project built for this hackathon."
[4 lines left out]
    instructions quote EXACT: "submit an original project that demonstrates creativity, innovation, problem-solving ability, and practical implementation."
    work quote none sent
- [must/quality] Project demonstrates innovation
    instructions quote EXACT: "demonstrates creativity, innovation, problem-solving ability, and practical implementation."
    work quote none sent
- [must/quality] Project demonstrates problem-solving ability
    instructions quote EXACT: "demonstrates creativity, innovation, problem-solving ability, and practical implementation."
    work quote none sent
- [must/quality] Project demonstrates practical implementation
    instructions quote EXACT: "demonstrates creativity, innovation, problem-solving ability, and practical implementation."
    work quote none sent
- [should/quality] Turn an idea into a meaningful project
    instructions quote EXACT: "encourage participants to transform ideas into meaningful projects"
    work quote none sent
- [should/quality] Present the work clearly
    instructions quote EXACT: "present their work in a clear, structured, and understandable manner."
    work quote none sent
- [should/quality] Present the work in a structured way
    instructions quote EXACT: "present their work in a clear, structured, and understandable manner."
    work quote none sent
- [should/quality] Present the work understandably
    instructions quote EXACT: "present their work in a clear, structured, and understandable manner."
    work quote none sent
- [must/text] Focus on one primary area or combine multiple fields
    instructions quote EXACT: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote none sent
quotes from the instructions found word for word: 11 of 11
quotes from the work found word for word: 1 of 1
quotes that failed the check: 0 of 12
on screen: 1 should not found; 1 shoulds not found; 1 found; 9 to tick; 0 set aside
Still to do by hand: count the requirements in the instructions and compare with the rows above.
PASS: schema followed, quotes word for word within the limit, under 60 s.
```

## 2026-12-24 01:45 PASS command: `node spike/demo-line.mjs 3`
Commit: 08e2990
Exit 0 in 21 s
```
run 1: 6.7 s, model claude-sonnet-5-6, 8 rows. primary area row: covered
    rule quote: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote found by code: "Primary area: Education & Learning Innovation."
run 2: 7.3 s, model claude-sonnet-5-6, 10 rows. primary area row: covered
    rule quote: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote found by code: "Primary area: Education & Learning Innovation."
run 3: 6.6 s, model claude-sonnet-5-6, 9 rows. primary area row: covered
    rule quote: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote found by code: "Primary area: Education & Learning Innovation."
typed line: "Primary area: Education & Learning Innovation."
row covered in 3 of 3 live runs
```

## 2026-12-24 20:17 PASS command: `node spike/demo-line.mjs 3`
Commit: 05868cd
Exit 0 in 21 s
```
run 1: 6.9 s, model claude-sonnet-5-6, 10 rows. primary area row: covered
    rule quote: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote found by code: "Primary area: Education & Learning Innovation."
run 2: 7.3 s, model claude-sonnet-5-6, 10 rows. primary area row: covered
    rule quote: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote found by code: "Primary area: Education & Learning Innovation."
run 3: 7.2 s, model claude-sonnet-5-6, 10 rows. primary area row: covered
    rule quote: "They should focus on one primary area or combine multiple fields where appropriate."
    work quote found by code: "Primary area: Education & Learning Innovation."
typed line: "Primary area: Education & Learning Innovation."
row covered in 3 of 3 live runs
```

## 2026-12-24 20:17 PASS command: `node spike/short-counts.mjs 3`
Commit: 05868cd
Exit 0 in 11 s
```
run 1: 3.9 s, 3 missing
    Cites at least 2 sources: found 1 of 2: "Smith, Plant Biology, 2020."
    Table or list of at least 5 measurements: found 4 of 5: "day 1, 2 cm", "Day 3, 4 cm", "Day 5, 7 cm", "Day 7, 9 cm"
run 2: 3.8 s, 3 missing
    Cites at least 2 sources: found 1 of 2: "Smith, Plant Biology, 2020."
    Table or list of at least 5 measurements: found 4 of 5: "day 1, 2 cm", "Day 3, 4 cm", "Day 5, 7 cm", "Day 7, 9 cm"
run 3: 3.6 s, 3 missing
    Cites at least 2 sources: found 1 of 2: "Smith, Plant Biology, 2020."
    Table or list of at least 5 measurements: found 4 of 5: "day 1, 2 cm", "Day 3, 4 cm", "Day 5, 7 cm", "Day 7, 9 cm"
both short counts called missing in 3 of 3 live runs
```
