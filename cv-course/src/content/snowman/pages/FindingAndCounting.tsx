import { Code } from '../../../components/Code'
import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, Trust } from '../../../track/lesson'
import { explainOutLoud } from '../components/explainOutLoud'
import { DrawBox } from '../widgets/Lesson04Mug'
import { Shelf } from '../widgets/Lesson04Shelf'
import './lesson04.css'

const word = {
  detector: { id: 'sm-detector', term: 'detector', def: 'a model that looks at a photo and draws a box around each thing it finds, with a name and a score' },
  box: { id: 'sm-box', term: 'box', def: 'an upright rectangle that says roughly where one thing is in a photo' },
  overlap: { id: 'sm-overlap', term: 'overlap', def: 'for two boxes, how much of all the area they cover is covered by both, from 0% (apart) to 100% (identical)' },
}

const PEEK = `def overlap(a, b):
    w = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    h = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return w * h / (area(a) + area(b) - w * h)

def clean_up(boxes, limit):
    kept = []
    for score, box in sorted(boxes, reverse=True):
        if all(overlap(box, other) < limit for _, other in kept):
            kept.append((score, box))
    return kept

# (score, (left, top, right, bottom)): a front can, its label, a can behind it
boxes = [(97, (150, 70, 202, 152)),
         (58, (150, 110, 202, 144)),
         (66, (159, 53, 211, 135))]

for limit in (0.3, 0.45, 0.6):
    print(limit, [score for score, _ in clean_up(boxes, limit)])`

export default function FindingAndCounting() {
  return (
    <div className="sm">
      <p>
        “There is a mug in this photo” is a start. To pick the mug up, or to count the mugs, a computer also has to say where each
        one is. The usual way to say where is to draw a rectangle around it. So first: how would you tell whether a rectangle is in
        the right place? Try it yourself.
      </p>

      <H3>Draw a box around the mug</H3>
      <DrawBox />

      <H3>What just happened</H3>
      <p>
        You and another person will never draw exactly the same rectangle. So “is this box right?” cannot mean “is it identical?”
        It has to mean “is it close enough?”, and for that we need a number.
      </p>
      <NewWord word={word.box} />
      <NewWord word={word.overlap} />
      <p>
        Try “Much too big”. It holds the whole mug, and its overlap is still low, because most of what it covers is not mug. A box
        that leaves off the handle does much better. <b>Overlap punishes both kinds of sloppiness:</b> missing part of the thing,
        and taking in a lot of what is not the thing.
      </p>
      <p>
        Where does “close enough” start? Nothing in the pictures decides that. People testing a system have to pick a line.
      </p>
      <DatedBox date="December 2026">
        <p>
          A well-known public test of detectors, PASCAL VOC, counted a box as correct only if its overlap with a person’s box was
          more than 50%. Its organizers wrote that they set this line low on purpose, partly because people’s own boxes are not
          exact. Source:{' '}
          <a href="http://host.robots.ox.ac.uk/pascal/VOC/pubs/everingham10.pdf">Everingham and others, The PASCAL Visual Object Classes challenge</a>.
        </p>
      </DatedBox>
      <NewWord word={word.detector} />
      <p>
        A detector learns from many photos in which people have already drawn boxes like yours and written a name on each. For a new
        photo it proposes boxes, and many detectors propose far more than there are things: several slightly different boxes around
        the same mug.
      </p>
      <p>
        Two steps tidy this up. First, boxes whose score is under a cut-off are dropped. Set the cut-off high and faint but real
        things are lost. Set it low and boxes around nothing get through.
      </p>
      <NewWord id="cut-off" />
      <NewWord id="miss" />
      <NewWord id="false-alarm" />
      <p>
        Second, the clean-up. Several confident boxes on one mug all pass the cut-off, so something has to decide which boxes are
        repeats.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>
              A helper would know that two frames are on the same can. The clean-up does not. It never looks at the picture again,
              only at how much the rectangles overlap.
            </li>
            <li>A box is a rough location. It takes in background and says nothing about the thing’s shape.</li>
            <li>
              Some newer detectors learn to give one box per object and need no overlap clean-up. That does not promise that their
              count is right.
            </li>
          </ul>
        }
      >
        <p>
          Picture a room of eager helpers, each drawing a frame around whatever they spotted. Many frame the same can. So you keep
          the most confident frame, throw away the frames lying largely on top of it, and move on to the next most confident one
          still left. <b>The count is the number of frames you keep.</b>
        </p>
      </Analogy>
      <DatedBox date="December 2026">
        <p>
          One such system is DETR, published in 2020. Its authors write that their approach removes the need for hand-designed steps
          such as this clean-up (engineers call it non-maximum suppression). Source:{' '}
          <a href="https://arxiv.org/abs/2005.12872">Carion and others, End-to-End Object Detection with Transformers</a>.
        </p>
      </DatedBox>

      <H3>Count the cans</H3>
      <p>
        Everything now hangs on one phrase, “largely on top of it”. How much is largely? Below, every box has already passed the
        cut-off, and nothing has been thrown away yet. Move the slider left and watch the count. Try to find a setting where every
        can has exactly one box.
      </p>
      <Shelf />
      <p>
        At the far left, a little overlap is enough to call two boxes the same can. Neighbors swallow each other: cans standing
        further back lose their boxes, and the count drops. At the far right, only nearly identical boxes count as repeats, so
        double boxes survive and the count is too high.
      </p>
      <p>
        In between there is no good place either. The yellow can is tucked behind a red one, so their two boxes overlap a lot,
        although they are two cans. Another red can has one box around all of it and one around only its label, and those two
        overlap less, although they are one can. <b>Any setting strict enough to remove the label box also removes the yellow can.</b>
      </p>
      <p>
        Did you see the count show 8, at 40%? One can has no box there, a miss, and another has two, and the second one counts as a false
        alarm. The two errors cancel. <b>A correct total does not show that the right things were found.</b>
      </p>
      <p>
        This shelf was drawn to show the problem. On a shelf with space between the cans, many settings would work. The trouble
        grows as things crowd and hide one another.
      </p>

      <H3>Where you have seen it</H3>
      <p>
        The squares a phone camera puts around faces while you frame a picture are boxes like these. You may also see them on
        screens that count products on a shelf or cars in a street. Where a tool counts this way, what it counts is boxes, and a
        person has decided the cut-off and, where there is a clean-up, how much overlap means “the same one”.
      </p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Finding and roughly placing things it has learned, when each stands clear of the others.',
          'A quick first count that a person can check against the picture, with the boxes drawn on it.',
        ]}
        careful={[
          'Things are packed tightly, stacked or partly hidden.',
          'Only a number is shown, with no picture and boxes to check it against.',
          'Money or safety rests on the count, and nobody has compared it with counts made by hand on photos like yours.',
          'A box is read as the size or the shape of the thing.',
        ]}
      />

      <H3>Explain it out loud</H3>
      {explainOutLoud({
        say: "Imagine a crowd of eager helpers, each drawing a frame around a can they spot in a photo of a shelf. Lots of them frame the same can. So you keep the best frame, throw out others that mostly cover the same patch, and do that all along the shelf. The frames left over are your count. A computer counting things often does all of this itself: it draws the frames and tidies them up. The trouble starts when cans crowd together. A frame around a can hiding behind another can look like a repeat, and get thrown out. Or a sloppy frame can survive, so the same can is counted again.",
        tryIt: "Ask them to hold one hand in front of the other so that most of the back hand is hidden. Now imagine a frame around each hand. Would someone who only knew how much the frames overlap think these were different hands, or the same hand framed again?",
        asks: [
          {
            q: "If the total is right, is everything fine?",
            a: "Not necessarily, since it can miss a real can and count another can again, and those mistakes cancel out. You have to look at which things got a frame.",
          },
          {
            q: "Do the helpers look carefully before throwing a frame out?",
            a: "No, and that is where the story breaks, because this clean-up never looks at the photo again, only at how much the frames overlap. Some newer programs give a single frame per thing without that step, though they can still miscount.",
          },
        ],
        remember: "The count is just the number of frames that survived, so check the frames and not only the total.",
      })}

      <Peek>
        <p>
          Engineers call this measure of overlap “intersection over union”: the shared area divided by all the area covered. The
          clean-up takes a few lines. The three boxes here are a front can, its label and a can behind it.
        </p>
        <Code lang="python">{PEEK}</Code>
        <Code lang="text">{`0.3 [97]
0.45 [97, 58]
0.6 [97, 66, 58]`}</Code>
        <p>
          Each line shows a setting and the scores of the boxes that survive. At 0.45 the label’s box (58) stays and the can behind
          (66) is gone.
        </p>
      </Peek>
    </div>
  )
}
