# Ms. Snowman: computer vision beginner track (layout)

Status: **layout for review**. No app code or lesson prose yet. The binding spec is `plans/ms-snowman.md` (branch `home`); the reader is "The Ms. Snowman reader" in `AGENTS.md`.

## The arc

A computer gets an ordinary photo and, at first, has nothing but numbers. Lesson by lesson we get more out of those numbers: edges, then a name, then a place, then an outline. Then we ask what a single photo cannot say (size and distance), what a second view and time add, how to ask about a picture in words, and how a computer can make a picture instead of reading one. The track ends where a sensible user needs to be: knowing when to believe what it says.

**Reading order.** The Ms. Snowman machine learning (ML) track comes first. It teaches learning from examples, training, testing on new examples, neural networks and the score cut-off, with the "desk of dials" as the picture for training. CV does not teach these again. Every CV lesson that needs one opens with one reminder of at most two sentences, with links, written so that a reader who skipped ML can carry on.

## Lesson shape

Every lesson, 10 to 15 minutes:

1. The question, in everyday words, with one or two lines recalling earlier lessons, in one reminder of at most two sentences.
2. **Play first.** The first interaction comes before the explanation.
3. The idea in words, with the main analogy.
4. **Where the analogy breaks** (required).
5. A second play where the lesson has one.
6. **Trust it for / be careful when.** Two short lists.
7. **Explain it out loud.** For a reader who has only their voice. Always visible, four parts: **Say it** (80 to 130 words, about a minute, everyday speech, from something the listener knows to the point of the lesson); **Try it with them** (something to do with hands, eyes or things in the room, that works over a phone call); **If they ask** (one or two likely questions with two-sentence answers, one on where the analogy breaks); **If they remember one thing** (one sentence). No digits, percentages, scores or number words as quantities, nothing about the page, and no unexplained technical term. Code: `src/content/snowman/components/explainOutLoud.tsx`.
8. **Peek under the hood** (closed, optional).
9. **Go deeper**, linking to full lessons.

**Shared words.** These come from the ML track and are used word for word.

| Term | Plain definition |
| --- | --- |
| layer | a group of steps that work side by side and pass their results to the next group |
| score | a number saying how strongly a model leans toward an answer; not a reliable percentage chance |
| cut-off (threshold) | the score at which the system acts, for example raises the alarm |
| miss | something that was there and the system did not flag |
| false alarm | the system flagged something that was not there |
| practice examples (training set) | the examples a model learns from |

"Score" means only this. What a stencil gives at one spot is its "response".

Running picture: a kitchen table with a plate, an apple, a cup and a cat. Shelves, falls and food portions appear where they fit.

## Lessons

### 01 What does a computer see when it looks at a photo?

- **Route:** `/snowman/01-a-grid-of-numbers`
- **Builds on:** nothing
- **Builds on (ML):** none
- **One idea:** A photo, to a computer, is a grid of numbers. Nothing in the grid says "apple".
- **Analogy:** A paint-by-numbers sheet, seen from the other side: the computer gets the numbers, not the picture.
- **Where it breaks:** Each number says how bright a spot is, not the name of a paint: bigger is brighter, but twice the number does not mean twice the light. Nothing marks where one object ends. A color photo has three numbers per spot (red, green, blue). In many cameras each spot measures only one of the three and estimates the other two from its neighbors.
- **Play:**
  - Click a square in a tiny picture and change its number. You see the number and the shade are the same thing.
  - Drag a detail slider on the apple from a few big squares to many small ones, and a brightness slider. Every number changes, yet you still see an apple. That gap is the whole problem.
  - Look at a red apple and a green leaf that share one gray number, then switch to color and to the red, green and blue numbers.
- **Everyday:** Zooming far into a phone photo until you see squares.
- **Terms:** pixel, resolution.
- **Go deeper:** 00 The map (`/course/00-the-map`); 01.2 Calibration, color and back-projection (`/course/01-2-calibration-and-back-projection`).
- **Sources (checked December 2026):**
  - Stored pixel values are gamma encoded, so they are not proportional to light: W3C, CSS Color Module Level 4, https://www.w3.org/TR/css-color-4/ (sRGB and linear-light sections).
  - Single sensor with a color filter array, one color per pixel, the other two estimated (Bayer the most common): Gunturk et al., "Demosaicking: color filter array interpolation", IEEE Signal Processing Magazine 22(1), 2005, https://www.ece.lsu.edu/ipl/papers/IEEE_SPM2005.pdf. Stated once, in the dated box.


### 02 How can a computer spot an edge?

- **Route:** `/snowman/02-spotting-edges`
- **Builds on:** 01
- **Builds on (ML):** none
- **One idea:** Slide one small test over every spot, asking "do the numbers change sharply here?"
- **Analogy:** A small stencil with plus and minus squares. Lay it on the photo, add up what shows through the plus squares, take away what shows through the minus squares, move one step, repeat.
- **Where it breaks:** A craft stencil only lets paint through or blocks it. This one gives a number at every spot, its response. It finds changes in brightness, not the outlines of objects: a shadow or a stripe can give as strong a response as the rim of a plate, and grain in a dark photo gives a response too.
- **Play:**
  - Drag the stencil over a small picture and watch the running sum. With an edge stencil, the response is zero on flat areas and far from zero on edges, plus or minus depending on which side is brighter.
  - Swap stencils (left to right, top to bottom, blur), then add grain and blur before testing. You learn that the stencil chooses the question, and that smoothing first removes many false edges caused by grain, but not shadows or stripes, and that too much blur smears real edges.
- **Pictures:** a color drawing of the table beside the gray numbers the stencil works on.
- **Everyday:** A phone's document scanner finding the sides of a page.
- **Terms:** filter, edge, response (the number the stencil gives at one spot).
- **Go deeper:** 02.1 Filters and edges (`/course/02-1-filters-and-edges`).

### 03 How does a computer know there is a cat in the photo?

- **Route:** `/snowman/03-what-is-in-the-photo`
- **Builds on:** 02
- **Builds on (ML):** ML 01 `/snowman/01-learning-from-examples`; ML 04 `/snowman/04-getting-better`; ML 06 `/snowman/06-neural-networks`
- **Opens with (ML reminder):** "A model learns from examples, and training is adjusting a model's dials using examples. In a neural network, a layer is a group of steps that work side by side and pass their results to the next group."
- **One idea:** The stencils of lesson 02 are now learned and stacked in layers, and the end of the stack gives a score to each name on a fixed list.
- **Analogy:** A chain of spotters. The first ones report edges, the next combine edges into corners and fur-like patches, later ones report larger parts, and a final vote scores each name.
- **Where it breaks:** Spotters in the middle often do not match a tidy word such as "ear"; many give a strong response to mixtures. This lesson's kind of model has a fixed list, so shown a giraffe it still picks from the list, sometimes with a high score. Other kinds compare the picture with whatever words you type. Not every modern model is built from stencils: some cut the picture into patches and compare them with each other.
- **Play:**
  - Draw a shape on a small grid and watch each stencil's response and how each name's score moves. Draw something not on the list and see a confident wrong answer. (A toy built by hand, and labeled as one.)
  - Drag a gray square over the picture to hide parts, and see which parts the score depends on.
- **Everyday:** Searching your photo library for "dog".
- **Terms:** layer and score (shared words, below); response, as in lesson 02.
- **Go deeper:** 04.1 Convolutional networks (`/course/04-1-convolutional-networks`); 04.2 Transformers and pretraining (`/course/04-2-transformers-and-pretraining`).
- **Sources (checked December 2026):**
  - First-layer filters learned on natural images resemble edge (Gabor) filters and color blobs: Yosinski et al., 2014, https://arxiv.org/abs/1411.1792.
  - Covering parts of the input with a gray square and watching the output: Zeiler and Fergus, 2013, https://arxiv.org/abs/1311.2901.
  - Hiding image patches can expose reliance on the background (a deliberately biased husky and wolf classifier that used snow): Ribeiro et al., 2016, https://arxiv.org/abs/1602.04938.
  - Photo search through a fixed list of labels: Apple, "A Multi-Task Neural Architecture for On-Device Scene Analysis", https://machinelearning.apple.com/research/on-device-scene-analysis.
  - A model that compares pictures with typed words: Radford et al., 2021 (CLIP), https://arxiv.org/abs/2103.00020. The lesson does not claim that a particular photo app searches this way.


### 04 How does a computer find things and count them?

- **Route:** `/snowman/04-finding-and-counting`
- **Builds on:** 03
- **Builds on (ML):** ML 01 `/snowman/01-learning-from-examples`; ML 07 `/snowman/07-good-enough`
- **Opens with (ML reminder):** "A model learned from examples; nobody wrote it rules for what a can looks like. The cut-off is the score at which the system acts, for example raises the alarm; moving it only trades one mistake, a miss or a false alarm, for the other."
- **One idea:** A detector draws a box, with a name and a score, around each thing it finds. The count is the number of boxes kept.
- **Analogy:** A room of eager helpers, each drawing a frame around what they spotted. Many frame the same can, so you keep the most confident frame and throw away those lying largely on top of it.
- **Where it breaks:** Some newer detectors learn to give one frame per object and need no overlap clean-up. A box is a rough location: it includes background and says nothing about shape.
- **Play:**
  - Drag your own box around a mug and watch how much the two boxes overlap, to see what "close enough" means.
  - On a shelf of cans, drag the "how much overlap means the same object" slider. If even a little overlap counts as "same can", neighboring cans get swallowed and the count drops. If it takes nearly total overlap, double boxes survive. The cans are drawn with boxes that really overlap, and no setting is promised to be right on a crowded shelf.
- **Everyday:** The boxes around faces in a phone camera. Counting products on a shelf.
- **Terms:** detector, box, overlap.
- **Go deeper:** 05.1 How detectors work (`/course/05-1-how-detectors-work`); 05.2 Measuring and counting (`/course/05-2-measuring-and-counting`); Shelf 02 Detecting dense, small products (`/deep/shelf/02-dense-detection`).
- **Sources (checked December 2026):**
  - PASCAL VOC (correct means overlap above 50%, set deliberately low partly because people's boxes are not exact; repeat detections count as false): http://host.robots.ox.ac.uk/pascal/VOC/pubs/everingham10.pdf
  - DETR (removes the need for hand-designed steps such as non-maximum suppression): https://arxiv.org/abs/2005.12872
  - Not separately sourced, so kept out of the "Fact checked" boxes: that many detectors propose several boxes per object, and the everyday uses of boxes.

### 05 Which dots belong to the apple?

- **Route:** `/snowman/05-cutting-things-out`
- **Builds on:** 04
- **Builds on (ML):** ML 01 `/snowman/01-learning-from-examples`
- **Opens with (ML reminder):** "A model learned from examples. Here each example is a photo in which the right dots have already been marked."
- **One idea:** A model can decide which pixels belong to a thing, giving its outline and not only a box. The outline is a good estimate, not exact. Some kinds of model also keep two apples apart.
- **Analogy:** Cutting a figure out of a magazine with scissors.
- **Where it breaks:** There is no printed line to follow. The model decides pixel by pixel, so edges can be ragged or too rounded, holes can appear, and fine things such as hair or glass go wrong. The result is an area in pixels, not in centimeters.
- **Play:**
  - The toy opens with the apple already lifted, flaws showing. Tap an object to lift it out; tap again to add or remove a part. You learn that a tap is a hint: it may pick a part or the whole, so another tap can be needed, and the model still guesses where the thing ends.
  - Switch between "all apple" and "apple 1, apple 2", to see why counting needs the second.
- **Everyday:** Video-call background blur; lifting a subject out of a phone photo.
- **Terms:** mask, segmentation.
- **Go deeper:** 06.1 Segmentation models (`/course/06-1-segmentation-models`); 06.2 Segment Anything and measurement (`/course/06-2-segment-anything`).
- **Sources (checked December 2026):**
  - Apple, photo cutouts by touch and hold (page dated May 27, 2026): https://support.apple.com/en-us/102460
  - Google Meet, button to blur the background: https://support.google.com/meet/answer/10058482?hl=en
  - Segment Anything (several masks for one ambiguous point, with scores; misses fine structures, small stray pieces, less crisp edges): https://arxiv.org/abs/2304.02643
  - Neither help page says how pixels are chosen, and the lesson says so. That hair, wire and glass often go wrong, and that some models give one mask per kind, is general knowledge kept out of the "Fact checked" boxes.

### 06 Why can't one photo tell you how big something is?

- **Route:** `/snowman/06-the-flat-photo`
- **Builds on:** 01
- **Builds on (ML):** none
- **One idea:** Taking a photo flattens the world. A small near thing and a large far thing can give exactly the same picture.
- **Analogy:** Tracing what you see onto a window pane while keeping one eye still.
- **Where it breaks:** A real lens can bend straight lines and blurs what is out of focus, which a flat pane does not. Inside a camera the image lands upside down behind the lens; the window is the convenient, upright version of the same geometry.
- **Play:**
  - Drag a toy block nearer or farther and resize it while watching the window. Find two blocks that trace to the same outline.
  - Lay a coin flat on the table beside the food. You learn that it gives a rough scale for widths there, and says nothing about the height or amount of the food.
- **Everyday:** Holding the Leaning Tower between your fingers in a holiday photo. Estimating a food portion.
- **Terms:** depth, scale.
- **Go deeper:** 01.1 The camera model (`/course/01-1-the-camera-model`); Food 03 Metric scale (`/deep/food/03-metric-scale`).
- **Sources:** no "Fact checked" box. The everyday examples (Leaning Tower photos, devices with a second lens or distance sensor) and lens bending and blur are general knowledge.

### 07 How can two views show how far away something is?

- **Route:** `/snowman/07-two-views`
- **Builds on:** 06
- **Builds on (ML):** ML 01 `/snowman/01-learning-from-examples`
- **Opens with (ML reminder):** "A model learned from examples can make an educated guess about a new photo."
- **One idea:** Step sideways, facing the same way, and near things shift more than far things. The shift reveals distance.
- **Analogy:** Hold up a thumb and close one eye, then the other. The thumb jumps against the wall.
- **Where it breaks:** To get real distances you must know how far apart the viewpoints are and how zoomed-in the camera is, and find the same point in both pictures. Just turning the camera tells you nothing about distance. The middle of a plain wall gives nothing to match, though its outline may. Far things barely shift, so their distance is rough. Your brain also uses other clues, and a model can guess depth from a single photo from experience. That guess may only say what is in front of what. A guess is not a measurement.
- **Play:**
  - Drag an object nearer and see how far it jumps between the left and right views.
  - Widen the gap between the two cameras, then paint the object plain. You learn that a wider gap helps with far things but hides more from one camera, and that a plain middle has nothing to match.
- **Everyday:** Some phones compare two cameras to judge distance, as do some robot vacuums and cars (sources below).
- **Terms:** viewpoint, shift (disparity named once).
- **Go deeper:** 03.1 Two-view geometry (`/course/03-1-two-view-geometry`); 03.2 Stereo, SfM and SLAM (`/course/03-2-stereo-sfm-and-slam`); 08.1 Depth and point clouds (`/course/08-1-depth-and-point-clouds`).
- **Sources (checked December 2026):**
  - Apple, dual-camera iPhones infer relative distance from disparity; a single point is not a good estimate of real distance: https://developer.apple.com/documentation/avfoundation/capturing-photos-with-depth
  - Narwal, Freo Z10 Ultra and Flow use two front cameras as a stereo pair with structured light: https://us.narwal.com/blogs/robot-vacuum/navigation-and-obstacle-avoidance
  - Subaru, EyeSight uses two cameras and judges distance to pedestrians and cyclists: https://www.subaru.eu/safety/preventive/
  - Not separately sourced, outside the box: that shiny, see-through or repeating surfaces break matching; that real matchers fill blank areas by assuming smooth surfaces.

### 08 How does a computer follow someone in a video?

- **Route:** `/snowman/08-following-in-video`
- **Builds on:** 04
- **Builds on (ML):** none
- **One idea:** Video is a series of photos. A tracker finds things in each one, then matches them to the earlier ones so each keeps its name tag.
- **Analogy:** Handing out name tags at each snapshot, giving each tag to whoever is closest to where its owner was heading.
- **Where it breaks:** Many trackers judge only by position and movement, not by looks, so two people crossing can swap tags. Some also compare appearance, and still make mistakes. Other methods follow the movement of individual dots instead of boxes.
- **Play:**
  - Step through frames and give out the tags yourself, then compare with the rule. Send two people behind a pillar and watch a tag swap, or a person come back with a brand new tag.
  - Scrub a stick figure lying down on a sofa and one falling. A single picture can look the same. Watching the movement helps a lot, but a slow fall can still look like lying down on purpose.
- **Everyday:** Sports broadcasts marking players; fall detection at home.
- **Terms:** frame, tracking, pose.
- **Go deeper:** 07.1 Motion and tracking (`/course/07-1-motion-and-tracking`); 07.2 Pose and action (`/course/07-2-pose-and-action`); Fall 03 From pose sequences to a fall decision (`/deep/fall/03-temporal-classifier`); Fall 04 False alarms versus missed falls (`/deep/fall/04-false-alarms`).

### 09 How can you ask a computer about a picture?

- **Route:** `/snowman/09-asking-about-pictures`
- **Builds on:** 03
- **Builds on (ML):** ML 01 `/snowman/01-learning-from-examples`; ML 02 `/snowman/02-things-as-numbers`
- **Opens with (ML reminder):** "A model learned from examples, here pictures together with words about them. Things can be described as lists of numbers, and things with similar numbers land close together."
- **One idea:** Pictures and words can be turned into the same kind of numbers, so a model can take both in. Its answer is written to be likely, and nothing has checked it.
- **Analogy:** A gallery floor plan where photos and captions about the same thing hang in the same room.
- **Where it breaks:** The real "floor plan" has hundreds of directions, not two, and its sense of closeness is weak at counting and at left versus right. A chat model does more than fetch a nearby caption: many read the picture as a string of small pieces next to your question and writes a new answer, so it can name things that are not there.
- **Play:**
  - Drag a phrase onto a small map of photos and see which ones are nearest.
  - Shrink a photo of a price label until you cannot read it, then compare with a recorded example answer. You learn that fluent does not mean seen. (Examples are labeled as illustrations unless captured from a named, dated model.)
- **Everyday:** Asking an assistant what is in your fridge photo; apps that describe scenes for blind users.
- **Terms:** vision-language model, hallucination.
- **Go deeper:** 04.2 Transformers and pretraining (`/course/04-2-transformers-and-pretraining`); 09 Vision-language models (`/course/09-vision-language-models`).

### 10 How can a computer make a picture that never happened?

- **Route:** `/snowman/10-making-pictures`
- **Builds on:** 01, 09
- **Builds on (ML):** ML 01 `/snowman/01-learning-from-examples`; ML 04 `/snowman/04-getting-better`
- **Opens with (ML reminder):** "A model learns from examples instead of following written rules. Training is adjusting a model's dials using examples."
- **One idea:** A model practices removing speckle from real pictures. Then it gets pure speckle and removes it a little at a time, and a picture appears that no camera took.
- **Analogy:** A photo restorer who has practiced on millions of speckled photos, now handed a sheet of pure speckle and told "there is a cat under this". The restorer cleans a little, looks again, cleans a little more.
- **Where it breaks:** There is nothing under the speckle. The restorer invents it, so a different sheet gives a different cat. The model does not normally copy from an album of its practice photos, although it can reproduce a near copy of one. Many image makers clean a small compressed sketch and enlarge it at the end, and some build pictures piece by piece instead. The words steer the result but do not guarantee it.
- **Play:**
  - A toy made of dots forming a shape. Drag forward to bury the shape in speckle, then run it backwards. Press "new speckle" and get a different result. (A toy, labeled as one.)
  - A "how strictly to follow the words" slider. Loose gives variety that can drift from the request; very strict gives near-identical, exaggerated results.
- **Everyday:** A picture made from a typed sentence. Erasing a stranger from a holiday photo, where the model invents what was behind them.
- **Terms:** noise (introduced as "speckle"), prompt.
- **Trust it for / be careful when:** Fine for illustration and drafts. A generated picture is not evidence that anything happened, however real it looks. Ask where a picture came from instead of relying on spotting odd details.
- **Go deeper:** 10 Generative vision and world models (`/course/10-generative-world-models`).

### 11 Why does it work in the demo and fail in your kitchen?

- **Route:** `/snowman/11-when-to-believe-it`
- **Builds on:** 03
- **Builds on (ML):** ML 05 `/snowman/05-learned-or-memorized`; ML 07 `/snowman/07-good-enough`
- **Opens with (ML reminder):** "A model can memorize its practice examples, so it must be tested on ones it has never seen. Different mistakes have different costs, and bad examples teach bad habits."
- **One idea:** A model is good at what resembles its examples. New light, new cameras and new things can break it, and you may get no warning.
- **Analogy:** A driver who has only practiced in one sunny town.
- **Where it breaks:** A person notices the snow and slows down. A model can go on answering just as confidently. Sometimes its scores sag, but you cannot count on that to warn you. It can also have leaned on a clue you never intended, such as the background.
- **Play:**
  - Dim, blur, tilt or restyle a photo and watch a toy model's answer and score. You learn that the score can stay high while the answer goes wrong.
  - A checklist on a made-up product ("our app counts your pantry"): pick the questions worth asking before trusting it.
- **Everyday:** A plant app that struggles with a dim, blurry photo; a shelf counter after new packaging arrives.
- **Terms:** practice examples (training set), drift.
- **Box, dated:** where models run (on the phone or on a server) and what that means for privacy.
- **Go deeper:** 11 Shipping vision (`/course/11-shipping-vision`); Fall 05 Privacy and edge deployment (`/deep/fall/05-privacy-and-edge`); Shelf 06 Shipping the shelf counter (`/deep/shelf/06-shipping`).

## Order check

| CV lesson | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 | 11 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Builds on (CV) | none | 01 | 02 | 03 | 04 | 01 | 06 | 04 | 03 | 01, 09 | 03 |
| Builds on (ML) | none | none | 01, 04, 06 | 01, 07 | 01 | none | 01 | none | 01, 02 | 01, 04 | 05, 07 |

Every entry points backwards. ML 03 (drawing the line) is not named by any CV lesson; a reader who takes ML in order has it. Lesson 06 returns to the camera after recognition on purpose: the recognition story runs unbroken, and size and distance make more sense once the reader has met outlines measured in pixels (lesson 05).

## Coverage

Full core lessons with a counterpart: 00, 01.1, 01.2, 02.1, 03.1, 03.2, 04.1, 04.2, 05.1, 05.2, 06.1, 06.2, 07.1, 07.2, 08.1, 09, 10, 11.

| Topic | Where it lives now |
| --- | --- |
| Learning from examples, training, testing | ML 01 to 05. CV 03 links the full lessons 04.1 and 04.2. |
| Misses, false alarms, the score cut-off | ML 07. The full lessons 05.2 (from CV 04) and Fall 04 (from CV 08) link back to CV. |
| 02.2 Features, homography and RANSAC | No counterpart. A tool for lining up photos; the reader meets "find the same point in two views" in lesson 07. |
| 08.2 NeRF, splatting and feed-forward 3D | No counterpart. Builds on two-view geometry and depth; not needed to judge what vision can be trusted with. |
| Advanced track (13 lessons) | No counterpart. Research depth, written for a different reader. |
| Most case-study chapters | Engineering of one product. Lessons link to the few that help. |

## Technical proposal (CV only)

The framework in `src/track/` is built in the ML course first and copied here unchanged after the user has reviewed the ML sample. It brings the track types, registry, home, sidebar, switch, links, the reminder box, lesson components, `mlRoutes.ts`, `mlTerms.ts`, styles and tests. CV adds only its data and wiring.

**Data.** `src/content/snowman/` with `config.ts`, `index.ts` (the lesson list, kept out of `allEntries`), `glossary.ts`, `pages/`, `widgets/` and `logic/`. Each entry is a `TrackEntry`: `deeper` lists full CV lesson routes, and `reminder: { text, ml }` (or `{ text, here }`) holds the one reminder written above, at most two sentences.

**Links.** CV has its full lessons, so "Go deeper" and "Simpler version" are both live, derived from `deeper` against the real registry. ML links use the framework's `mlHref` and show only once ML is published; the reminder text always shows.

| File | Change |
| --- | --- |
| `app/track.ts`, `app/trackSearch.ts` | Build the track from the two lesson lists; search within it. |
| `app/App.tsx` | Add `/snowman` and its eleven lesson routes. |
| `app/TopBar.tsx` | The switch; the URL decides the active side. Switching from a lesson goes to its first counterpart, else the other home. Hide the Advanced button under `/snowman` and show the track's progress count. |
| `app/Layout.tsx`, `app/Sidebar.tsx` | Show the framework's track sidebar under `/snowman`. |
| `app/PageShell.tsx` | "Simpler version" on full lessons. The framework's `TrackPage` renders track lessons. |
| `app/SearchPalette.tsx` | Current track only. |
| `app/Glossary.tsx` | Plain words shown when a lesson links to one; the full glossary is unchanged. |
| `app/Home.tsx` | One card pointing to `/snowman`. `/` stays the full course home. |
| `scripts/lessonMeta.mjs` | Skip `snowman`. |
| `scripts/readingTime.ts` | Treat `src/track` as shared and skip `Peek`; copied from ML. |

At 400px the switch stays in the top bar, with tighter spacing. The track keeps its own progress under `cv-course-snowman-progress-v1`.

**CV tests, added to the copied ones:** every `deeper` route resolves in the real registry, and "Simpler version" on a full lesson lists exactly the Snowman lessons that name it.

Existing widgets are written for engineers, so Snowman widgets are new, plain components. They reuse the existing pure logic where it fits (kernel, box overlap, tracker, mask helpers, the toy denoiser).

## Sample lesson: 02, "How can a computer spot an edge?"

It is built.

- It needs only one earlier CV idea (a photo is numbers) and no ML, so it can be judged on its own.
- It tests a real mechanism, understood by playing, with no formula.
- The analogy has a sharp, visible place where it breaks (a shadow gets the same response as an edge).
- It has a finished full lesson to link to and from, so the two-way link is tested for real.

The skeleton would include lesson 01 as a short placeholder.

## Open question

**Real photos or drawn scenes?** Recommendation: a handful of photos you take yourself (kitchen table, shelf, a price label), drawn scenes inside widgets, no borrowed images. The sample does not wait on this; it starts with drawn scenes.

## To verify before publishing

- The product examples: two-view distance in robot vacuums, cars and phones; lifting a subject out of a phone photo; many photo searches accepting typed words.
- Any recorded model answer used in lesson 09, with model name and date.
- The content of the dated box in lesson 11.
- The ML reminders and shared words, checked again once the ML lessons are written.
