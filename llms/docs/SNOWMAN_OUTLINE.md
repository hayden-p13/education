# Tokens to Agents (working name): the Ms. Snowman track (layout)

Status: layout for review. Binding spec: `plans/ms-snowman.md`. Reader: "The Ms. Snowman reader" in `AGENTS.md`. The track follows the ML Ms. Snowman track (fixed routes in the spec). Numbers under "Go deeper" refer to `OUTLINE.md`; those lessons do not exist yet, so the links stay hidden.

## 1. The arc

It starts with something on every phone: a keyboard that suggests your next word. Each lesson fixes a weakness of the one before (new words, words that mean alike, long sentences) until the simple guesser has become a model that reads a whole conversation at once, learns from huge amounts of text and behaves like an assistant. The last part asks what you can trust it with: why answers change, why some are invented, what it can see, and what happens when it can act. The job stays the same from start to finish (guess the next piece of text); what changes is how good the guess is and what is built around it.

**Readers who skipped ML.** A lesson that uses an ML idea opens with its two-line reminder and a link, shown under "Builds on (ML)" below. The reminder is enough to carry on. A lesson has one reminder of at most two sentences, even when it leans on two ML lessons; the box then links both. The desk of dials is the ML track's analogy, used the same way: each setting of the dials gives a different model, and after measuring how wrong the results are, every dial is turned a hair toward "less wrong". To avoid a second desk, the context window is a pinboard (lesson 10).

**Shared words.** These come word for word from the ML track's shared word list, wherever this track defines them:
- **model:** the thing learning produces: it takes in a new case and gives back an answer
- **dial (parameter):** a number inside a model that training adjusts
- **training:** adjusting a model's dials using examples
- **practice examples (training set):** the examples a model learns from
- **neural network:** a model made of many simple steps, each a small sum and a bend, arranged in layers
- **layer:** a group of steps that work side by side and pass their results to the next group

## 2. Lessons

Every lesson: 10 to 15 minutes, one question, no required code or formulas, a "Where the analogy breaks" note, a closed "Peek under the hood" fold, and a short "Tell a friend" line to finish. Everything runs in the browser from files shipped with the app. A toy that is hand-made says so on screen.

### Part 1: Turning language into numbers

**1. How does my phone guess the next word?** `/snowman/01-guess-the-next-word`
- **Builds on (ML):** `/snowman/01-learning-from-examples`
    > Some things are too messy to write rules for, so we show a computer examples. What it works out from them is called a model.
- **Idea:** a language model gives every possible next word a chance of coming next, based on what came before.
- **Analogy:** a huge tally of "what came next" in things people wrote.
- **Breaks:** today's models keep no tally and no list of sentences. They compute the chances from learned numbers, so they can continue a sentence nobody has written. "Guess the next word" describes the job, not the limit of what doing it well takes.
- **Play:** (a) click suggested words to build a sentence, then slide "how many words back it looks" (1, 2, 3) and see the suggestions get sensible, then run out of examples. (b) Guess a hidden next word yourself, then compare with the tally. Data: a real counting model built in the browser from a few thousand words we write.
- **Everyday:** phone keyboard, finishing a friend's sentence.
- **Chance is not score:** the chances of all possible next words add to 100%, but nothing guarantees they are truthful or match how often things really happen. This "chance" is also not the ML track's "score" (how strongly a model leans toward an answer).
- **Terms:** model (shared wording), language model, probability (as a percentage).
- **Go deeper:** 03.

**2. What if it meets a word it has never seen?** `/snowman/02-pieces-of-words`
- **Builds on (ML):** none.
- **Idea:** text is cut into pieces (tokens). Common words stay whole, rare ones are built from parts.
- **Analogy:** a box of building bricks: one fixed box of shapes builds any word.
- **Breaks:** pieces are chosen by how often letter groups occur, not by meaning or syllables, so cuts can look odd. The model receives piece numbers, not letters, which is one reason it can stumble on spelling and letter counting.
- **Play:** (a) type anything and watch it split into colored pieces with their numbers. (b) press "glue the most frequent pair" and watch bricks form from single letters. Data: a small merge table trained offline, run in the browser.
- **Everyday:** names, typos, emoji, and other languages, many of which split into more pieces than English for the same meaning.
- **Terms:** token, vocabulary.
- **Go deeper:** 02.

**3. How can it tell that "puppy" is a bit like "dog"?** `/snowman/03-a-map-of-meaning`
- **Builds on (ML):** `/snowman/02-things-as-numbers`
    > A computer can describe a thing by a list of measurements, such as a fruit’s weight and color. Things with similar numbers land close together, and here the things are words.
- **Idea:** each word gets a position, learned from the company it keeps. Words used alike sit close, so what is learned about one helps with the other.
- **Analogy:** places on a map.
- **Breaks:** the real map has hundreds or thousands of directions, not two, and they have no tidy names. Close means "used in similar ways", not "means the same": "hot" and "cold" are neighbors. Inside a chatbot a word's position shifts with its sentence (lesson 5).
- **Play:** (a) click a word to light up its nearest neighbors. (b) drag a new word to where you think it belongs, then reveal its real neighbors. Data: a few hundred words taken from the public-domain GloVe vectors, with neighbors computed offline in the full space and a flat picture for display. The screen says these are a separate set of word vectors, not the inside of a chatbot.
- **Everyday:** supermarket shelves, where things you might pick instead of each other sit together (tea and coffee, jam and honey).
- **Terms:** embedding.
- **Go deeper:** 04.

**4. Why did older programs lose the thread?** `/snowman/04-losing-the-thread`
- **Builds on (ML):** `/snowman/06-neural-networks`
    > A neural network is a model made of many simple steps, each a small sum and a bend, arranged in layers. Numbers go in one end and numbers come out the other.
- **Idea:** earlier networks read one word at a time and had to squeeze everything so far into one fixed-size memory, so early details tended to fade.
- **Analogy:** one sticky note that you rewrite after every word.
- **Breaks:** the note is a list of numbers, not words, and the program learns what to keep. Better designs held on to things much longer; fading was a strong tendency, not a hard cut-off.
- **Play:** (a) you are the program: a story appears word by word and vanishes, you keep at most five words on your note, then answer a question about the start. Little words pass on their own in gray, so there are 15 decisions in the short story and 18 in the long one. (b) make the note bigger and try a longer story. (c) watch a note that starts blank and blends each new word in, so an older word always holds less and the first all but disappears though no word is thrown out. Data: hand-written stories and a simplified, calculated blend; no model.
- **Everyday:** taking a phone message with no scrollback.
- **Terms:** neural network (shared wording), memory (state).
- **Go deeper:** 05.

### Part 2: How a large language model works

**5. How does a word know which other words matter?** `/snowman/05-which-words-matter`
- **Builds on (ML):** `/snowman/06-neural-networks`
    > A neural network is a model made of many simple steps, each a small sum and a bend, arranged in layers. A layer is a group of steps that work side by side and pass their results to the next group.
- **Idea:** attention lets each word collect information from earlier words, taking more from some than others. Nothing has to survive on one note.
- **Analogy:** each word asks around the table ("who says what kind of bank I am?") and listens to some neighbors more than others.
- **Breaks:** it is not human attention: nothing concentrates or decides. It is arithmetic, done many times side by side and layer upon layer. In chatbots a word looks only backwards. The lines you see are not a reliable explanation of why the model answered as it did.
- **Play:** (a) guess which word "he" takes most from, then click any word and see how much it takes from each earlier word. (b) set how much "bank" takes from "river" or "money" and read the six words it is then closest to; with the clue after "bank", nothing changes. The surprise: plain "bank" is already on the money side. (c) pick a text length and see how many looks that makes. Data: hand-made shares in (a), labeled as an illustration; real GloVe word numbers in (b), mixed by the reader's share; calculated counts in (c).
- **Example rule:** the clue must come before the word that needs it, because of the backwards-only rule. "The trophy did not fit because it was too big" is the wrong example here.
- **Everyday:** what "it" or "they" refers to.
- **Terms:** attention, transformer, layer (shared wording).
- **Go deeper:** 06, 07, 08.

**6. Why can it learn from ordinary writing?** `/snowman/06-learning-from-text`
- **Builds on (ML):** `/snowman/04-getting-better`, `/snowman/05-learned-or-memorized`
    > Training is adjusting a model’s dials using examples, each turned a hair toward “less wrong”. The real test is examples the model has never seen.
- **Idea:** in ordinary text the next word is already there to check the guess against, so nobody has to label anything. That makes a huge number of practice examples, and more of them, with a bigger model, has made guesses much better.
- **Analogy:** the ML track's desk of dials, now with billions of dials and the next word as the answer.
- **Breaks:** the answer key records what someone wrote next, not what is true (lesson 9). No single dial means anything, and all are adjusted together by calculation. Training keeps no filing cabinet of pages, yet text repeated often can be memorized word for word. Size alone is not the whole story: the choice of text matters, and lesson 7 adds more training.
- **Play:** (a) type any sentence and watch it turn into practice examples with their answers, one per word, with no one labeling them; compare with the fruit, where a person had to name each one. (b) drag a "how much has it read" slider and see a tiny model's writing go from letter soup to words to sentences. Data: (a) computed live; (b) samples recorded offline from a tiny model we train.
- **Everyday:** a fill-in-the-blank book that comes with its own answers.
- **Terms:** training, practice examples (training set), dial (parameter), all in the shared wording.
- **Go deeper:** 11, 12, 13.

**7. How did a word guesser become an assistant?** `/snowman/07-from-guesser-to-assistant`
- **Builds on (ML):** `/snowman/04-getting-better`, `/snowman/07-good-enough`
    > Training is adjusting a model’s dials using examples, toward “less wrong” as people define it. Bad examples teach bad habits.
- **Idea:** after reading, the model is trained further on example conversations and on people's (and programs') judgments of which answers are better.
- **Analogy:** a very well-read newcomer who is then coached for the help desk.
- **Breaks:** coaching turns the same dials; there is no separate rulebook it consults. Lessons do not stick perfectly, and rewarding answers people like can teach it to agree too readily.
- **Play:** (a) send the same message to the model before and after coaching. (b) rate pairs of answers and see which habit your ratings would reward. Data: recorded outputs from a small open model and its chat version, labeled with model and date; the rating effect is a labeled illustration.
- **Everyday:** asking "How do I boil an egg?" and getting more questions back instead of an answer.
- **Terms:** base model, fine-tuning, feedback.
- **Go deeper:** 15.

### Part 3: Living with it

**8. Why do I get a different answer each time?** `/snowman/08-rolling-the-dice`
- **Builds on (ML):** none.
- **Idea:** the model gives chances; the app then picks one piece, often by a weighted random draw, and repeats.
- **Analogy:** a spinner wheel with bigger slices for likelier words.
- **Breaks:** the wheel is rebuilt after every piece. A big slice means "likely to come next", not "likely to be true". Turning the setting to its lowest still may not give identical answers from a real service.
- **Play:** (a) spin to write a sentence one word at a time. (b) drag the "adventurousness" slider (temperature) and watch slices even out or sharpen. Data: a small branching tree of chances recorded offline from a small open model, labeled with model and date.
- **Everyday:** asking twice for birthday message ideas.
- **Terms:** sampling, temperature.
- **Go deeper:** 09.

**9. Why does it sometimes make things up?** `/snowman/09-making-things-up`
- **Builds on (ML):** `/snowman/05-learned-or-memorized`, `/snowman/07-good-enough`
    > Doing well on familiar examples does not show how a model handles new ones. “Usually right” is not “right this time”, and how much that matters depends on what you use the answer for.
- **Idea:** the same machinery writes true and false sentences. Where its training gave it little to go on, it can still produce a fluent, specific answer.
- **Analogy:** an exam candidate who fills every blank with something plausible.
- **Breaks:** the candidate knows when they are guessing. A model's sense of that is partial and unreliable, especially on new kinds of question, and what it writes can sound sure either way, so do not read it as deliberate lying. Training and scoring that reward "I don't know" can reduce the problem without removing it. It is not searching a database and returning the wrong row. Some models write out their working first; that helps, but it is not a reliable record of how the answer was reached.
- **Play:** (a) spot the invented answer among equally confident ones. (b) compare spinner wheels for a very common fact and for an obscure one, including a case where one big slice is wrong. Data: recorded from a small open model and checked by us, labeled with model and date.
- **Everyday:** a made-up book title or quote.
- **Terms:** hallucination.
- **Go deeper:** 24, 23, 16.

**10. Does it remember me?** `/snowman/10-the-pinboard`
- **Builds on (ML):** `/snowman/04-getting-better`
    > Training is adjusting a model’s dials using examples. When training stops, the dials stay put while you use it.
- **Idea:** while answering, the model works from what it learned in training plus the text in front of it now. That text has a size limit (the context window).
- **Analogy:** a pinboard: the model can read what is pinned up, and the board is only so big.
- **Breaks:** a full board does not get equal care everywhere; details in long texts can be missed. When it fills, different apps do different things: refuse, drop the oldest, or replace older messages with a summary. Chatting does not retrain the model as you go, though a company may use saved chats to train a later one, depending on your settings. "Memory" features pin selected notes from earlier chats back up, sometimes chosen automatically.
- **Play:** (a) add messages and files to a small board until it is full, choose what the app does (refuse, drop, summarize), then ask about the first message. (b) switch memory on, start a new chat and see which note comes along. Data: scripted, no model.
- **Everyday:** telling an assistant your allergy and asking again next week.
- **Terms:** context window, memory feature.
- **Go deeper:** 20, 17.

**11. How can it answer questions about my own documents?** `/snowman/11-looking-things-up`
- **Builds on (ML):** `/snowman/02-things-as-numbers`
    > Things with similar numbers land close together. Whole pages can get numbers too, so a question can be matched with the pages nearest to it.
- **Idea:** a search step finds the relevant pages and pins them to the board, and the model answers from them.
- **Analogy:** an open-book exam with a helper who fetches pages.
- **Breaks:** the helper can fetch the wrong page, and the model can misread or ignore the right one. This adds reading, not training. It is a real look-up, but an extra part of the app, not how the model works on its own.
- **Play:** (a) pick a question about a made-up café staff handbook and see which pages are fetched, by closeness, as on the map of meaning. (b) remove or swap a page and see the answer change. Data: precomputed matches, and answers recorded from a small open model, labeled with model and date.
- **Everyday:** a help chat that quotes the returns policy.
- **Terms:** retrieval, source.
- **Go deeper:** 21.

**12. Can it do things, not just talk?** `/snowman/12-tools-and-agents`
- **Builds on (ML):** `/snowman/07-good-enough`
    > Mistakes have different costs. A wrong suggestion is cheap, but a wrong payment or deleted file is not.
- **Idea:** the model writes a request ("run this search"), an ordinary program carries it out and hands back the result. An agent repeats this until the job seems done.
- **Analogy:** a manager behind a door who passes notes to a runner.
- **Breaks:** the model also reads everything the runner brings back, and can mistake instructions hidden in a web page or email for yours. Early mistakes can carry through later steps. What it can do is exactly what the program allows.
- **Play:** (a) be the gatekeeper: approve or refuse each step of an errand (book a table). (b) open the email with a planted instruction and see what happens if you approve everything. Data: scripted.
- **Everyday:** booking, calendar, sending a message.
- **Ends the track with:** a one-screen "what to trust, what to check, what to never hand over" card built from lessons 8 to 12.
- **Terms:** tool, agent, prompt injection.
- **Go deeper:** 22, 25.

## 3. The finished sample: lesson 1

It is the front door, so it sets the voice and the level for the other eleven. Its toy is a real model (a counting model) running in the browser, needs no outside data or license, and tests the whole format: play first, analogy and break note, ML reminder, term definitions, peek fold, hidden Go deeper links. It is built after the user reviews the ML sample and the framework is copied. Lesson 5, the test of whether a hard idea works in this format, goes in the first batch after it.

## 4. Facts checked on the web (2026-12-22)

Main text keeps to the lasting idea; the specifics go in dated boxes.

| Fact | Source | Effect on the layout |
|---|---|---|
| Sizes vary by model and product; several current Claude models list 1M tokens, others 500K or 200K. | [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows), [paid chat plans](https://support.claude.com/en/articles/8606394-how-large-is-the-context-window-on-paid-claude-plans) | Dated box, lesson 10. No number in main text. |
| Overflow differs: the API rejects an input that is too long; paid Claude chat with code execution on summarizes earlier messages; chat interfaces can also drop first in, first out. | Same two pages | Lesson 10 shows all three, not only "the oldest falls off". |
| Accuracy and recall degrade as context grows; information in the middle of long inputs was used worse. | [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows), [Lost in the Middle (2023, older models)](https://arxiv.org/abs/2307.03172) | Lesson 10 break note. |
| ChatGPT memory can draw on past chats and saved memories, keeps only some details, and can be turned off. | [Memory FAQ](https://help.openai.com/en/articles/8590148-memory-faq) (shows only a relative update date) | Notes can be chosen automatically. |
| ChatGPT individual chats can train models unless the user opts out (page dated 2026-03-13). Claude consumer chats are used if the user allows it, or if flagged for safety review, among other cases (dated 2026-03-16). | [OpenAI](https://openai.com/policies/how-your-data-is-used-to-improve-model-performance/), [Anthropic](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training) | "Depending on your settings." Dated box, lesson 10. |
| Temperature 0 does not guarantee identical outputs. One test: 1,000 runs, 80 different answers, traced to how requests are batched; it can be engineered away. | [Glossary](https://platform.claude.com/docs/en/about-claude/glossary), [Thinking Machines, 2025-09-10](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) | Lesson 8 says "may not", never "cannot". |
| The same text in different languages can need very different numbers of tokens, up to about 15 times in the worst cases studied. | [Petrov et al., 2023](https://arxiv.org/abs/2305.15425) | Lesson 2: "many languages", not "all". |
| GloVe pretrained vectors are under the Public Domain Dedication and License v1.0; the code is Apache 2.0. | The official page, https://nlp.stanford.edu/projects/glove/, read on its [Internet Archive snapshot of 2025-12-31](https://web.archive.org/web/20251231234834/https://nlp.stanford.edu/projects/glove/) because the live page timed out on 2026-12-22 | Lesson 3 can ship a subset. |
| SmolLM2 135M and 1.7B, base and instruct, are Apache 2.0; mainly English; the instruct versions add supervised tuning and preference optimization. | [135M](https://huggingface.co/HuggingFaceTB/SmolLM2-135M), [135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct), [1.7B](https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B), [1.7B-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct) | A base and chat pair exists for lesson 7. |
| Guessing is rewarded by common training and scoring, one argued cause of hallucination. | [Kalai et al., 2025](https://arxiv.org/abs/2509.04664) | Supports the exam analogy. |
| Models show some ability to judge what they know, calibrated in some formats and weaker on new tasks. | [Kadavath et al., 2022](https://arxiv.org/abs/2207.05221) | Corrects "has no way to tell" to "partial and unreliable". |
| Written-out reasoning often left out a hint the model had used (often shown under 20% of the time in the settings tested). | [Chen et al., 2025](https://arxiv.org/abs/2505.05410) | Lesson 9: not a reliable record. |

**No primary source checked:** what ChatGPT's chat app does when a conversation overflows; words per English token (the Anthropic glossary gives characters per token only, and it differs by model); how widely models that write out their working are used; how often current assistants hallucinate (no rate is planned in the text).

## Claims in lessons 2 and 3, and their sources (checked 2026-12-22)

| Claim on the page | Source | Note |
|---|---|---|
| Llama 3 (April 2024) has a vocabulary of about 128,000 tokens | [Meta, Introducing Meta Llama 3](https://ai.meta.com/blog/meta-llama-3/), 18 April 2024: "a vocabulary of 128K tokens" | |
| The same text can need up to about 15 times as many pieces in one language as another; more pieces can cost more and leave less room | [Petrov et al., arXiv 2305.15425](https://arxiv.org/abs/2305.15425) (abstract: up to 15 times; unequal cost, latency and context limits); [Ahia et al., arXiv 2305.13707](https://arxiv.org/abs/2305.13707) (cost) | |
| Cutting text into pieces is very common; many models use byte-pair encoding | [Hugging Face LLM course, byte-pair encoding](https://huggingface.co/learn/llm-course/chapter6/5) | Page softened from "the usual way" |
| A model can learn much of a token's spelling from text alone | [Itzhak and Levy, arXiv 2108.11193](https://arxiv.org/abs/2108.11193) | |
| Pieces are often blamed for letter-counting errors, and studies disagree | For: [Zhang et al., arXiv 2410.19730](https://arxiv.org/abs/2410.19730). Against as the main cause: [Fu et al., arXiv 2412.18626](https://arxiv.org/abs/2412.18626) | Page softened from "one reason" |
| Some large models use thousands of numbers per token | [GPT-3 paper, arXiv 2005.14165](https://arxiv.org/html/2005.14165), Table 2.1: 12,288 for the 175B model | Page dropped "often" |
| Opposites often get similar word vectors because they appear in similar contexts | [Etcheverry and Wonsever, ACL 2019](https://aclanthology.org/P19-1319/) | Also checked on the shipped data (tests) |

## Claims in lessons 4 and 5, and their sources (checked 2026-12-23)

| Claim on the page | Source | Note |
|---|---|---|
| Long short-term memory was published in 1997 by Hochreiter and Schmidhuber, to hold information over long stretches | [Neural Computation 9(8), 1735-1780](https://doi.org/10.1162/neco.1997.9.8.1735), abstract as given by Crossref | Dated box, lesson 4 |
| A 2014 study found an early neural translation program got worse quickly on longer sentences | [Cho et al., arXiv 1409.1259](https://arxiv.org/abs/1409.1259), abstract | Dated box, lesson 4 |
| Google described a translation system built with long short-term memory in 2016 | [Wu et al., arXiv 1609.08144](https://arxiv.org/abs/1609.08144) | Dated box, lesson 4 |
| Attention was added to translation in 2014; a fixed-length summary of the sentence was a bottleneck | [Bahdanau et al., arXiv 1409.0473](https://arxiv.org/abs/1409.0473) | Dated box, lesson 5 |
| The 2017 Transformer paper dropped recurrence for attention; word order is supplied separately (section 3.5); the decoder cannot look ahead (3.2.3); cost grows with the square of the length (table 1) | [Vaswani et al., arXiv 1706.03762](https://arxiv.org/abs/1706.03762) | Dated box and break notes, lesson 5 |
| Some models look both ways | [Devlin et al., BERT, arXiv 1810.04805](https://arxiv.org/abs/1810.04805) | Break note, lesson 5 |
| Researchers have argued about how much attention shares explain | [Jain and Wallace, arXiv 1902.10186](https://arxiv.org/abs/1902.10186); [Wiegreffe and Pinter, arXiv 1908.04626](https://arxiv.org/abs/1908.04626) | Break note, lesson 5 |

The plays in lessons 4 and 5 use no model. Lesson 4's stories are written for the course, and its blur play is a simplified blend that says so on screen. Lesson 5's shares in the first play are hand-made and say so on screen. Its "bank" play uses real GloVe word numbers (below); the count of looks is computed.

## Data shipped with the written lessons

| Lesson | Data | Source and license | Rebuild |
|---|---|---|---|
| 1 | The text the guesser has read | Written for this course | none |
| 2 | A table of 3,000 gluings, trained for this page | Project Gutenberg ebooks 11, 12, 55, 271, 1342 and 1661 (public domain in the US), with the Project Gutenberg header and footer removed, plus the lesson 1 sentences counted ten times so that everyday words stay whole. Only the table ships, not the books. | `scripts/train-pieces.mjs` |
| 3 (kinds) | The colors on the map | Our own grouping of the word list, added afterwards and used only for color, shape and group names | `src/content/snowman/logic/mapKinds.ts` |
| 3 | 281 words and 3 held-out words: 6 nearest neighbors each and a flat position | GloVe `glove.6B`, 300 dimensions (Wikipedia 2014 and Gigaword 5), by Pennington, Socher and Manning, from [stanfordnlp/glove](https://huggingface.co/stanfordnlp/glove); PDDL v1.0 as stated on the official page (see above). The download is not in the repo. | `scripts/build-map.mjs` |
| 5 | "bank" mixed with "river" or "money" at 9 shares: the 6 nearest words and two similarities at each | The same GloVe file and license. Vectors scaled to length 1; the mix is scaled again; nearest by cosine among the 50,000 most common words, leaving out "bank", the clue and their plurals. | `scripts/build-bank.mjs` |

The lesson 3 word list is everyday things, weather, places, actions and describing words. It has no words for groups of people. Every word and its shown neighbors were read for offensive or stereotyped pairs; repeat that check after any change to the list.

Every word in the lesson 5 table was read the same way (banking, central, credit, bankers, financial, investment, lending, west, branch, flows, along, tributary, valley, creek, basin, confluence, estuary, funds, cash, fund, pay, amount, donations): none is offensive or stereotyped. "west" comes from the West Bank, and the page says so.

## 5. Open questions

1. **Which model to record.** License is settled, quality is not tested. Recommendation: try SmolLM2 1.7B base and instruct first, since recording happens offline and size does not reach the reader; if it cannot show the point of lessons 7, 9 or 11, pick a larger open-license model. 135M is likely too weak.
2. **Course name.** "Tokens to Agents" is the working name. Recommendation: keep it.

**Settled:** the Ms. Snowman / Full switch stays hidden in this course until a full lesson exists; recorded outputs come from an open model and are labeled with model and date; the full course keeps a skippable lesson 00 until the ML course can be linked.
