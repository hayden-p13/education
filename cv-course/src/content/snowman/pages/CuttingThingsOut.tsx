import { Code } from '../../../components/Code'
import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, Trust } from '../../../track/lesson'
import { explainOutLoud } from '../components/explainOutLoud'
import { CountApples } from '../widgets/Lesson05Count'
import { LiftOut } from '../widgets/Lesson05Lift'
import './lessons.css'
import './lesson05.css'

const PEEK = `mask = [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
    [1, 1, 0, 1, 1],
    [0, 1, 1, 1, 0],
]

print(sum(sum(row) for row in mask))`

export default function CuttingThingsOut() {
  return (
    <div className="sm">
      <p>
        In lesson 04 a detector drew a box around each thing it found. A box is a rough answer. It takes in wall and table along with
        the apple, and it says nothing about the apple’s shape. To lift the apple out of the photo, something has to decide for every
        pixel, one small square at a time: apple or not?
      </p>
      <p>
        Below, you point and the toy guesses. It starts with the apple already tapped. Look closely at the edge of what came out,
        then tap the leaf. Try
        the coffee, the mug around it and the handle, and finish with the wine glass.
      </p>

      <H3>Tap something to lift it out</H3>
      <LiftOut />

      <H3>What just happened</H3>
      <p>
        One tap rarely gave exactly what you had in mind. Tapping the apple left its leaf behind. Tapping the mug left the handle
        behind, and tapping the coffee gave you the coffee alone. You could tap again to add a missing part, or tap a lifted part to
        take it out.
      </p>
      <p>
        That is because a tap is only a hint. A finger on the coffee could mean “the coffee” or “the whole mug of coffee”, and both
        are sensible. <b>The model has to guess what you meant, and then guess where that thing ends.</b>
      </p>
      <p>
        The second guess is where the ragged edges come from. Look at the cut-outs again: a stem cut short, a bit of shadow taken
        along, the gap in the handle filled in, a wine glass full of holes.
      </p>
      <NewWord word={{ id: 'sm-mask', term: 'mask', def: 'a yes or no for every pixel of a photo, saying whether it belongs to the thing' }} />
      <NewWord word={{ id: 'sm-segmentation', term: 'segmentation', def: 'deciding, pixel by pixel, which thing or kind of thing each part of a photo belongs to' }} />
      <p>
        The number under the cut-out is its area: a count of pixels. It is smaller than the count for the box, because the box also
        holds pixels that are not the thing. It is not a size in centimeters. A small apple close to the camera can cover more pixels
        than a large one far away.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>
              A magazine picture often has a clear outline to follow. A photo has no printed line, only pixel values. The model
              decides pixel by pixel.
            </li>
            <li>So edges can come out ragged or too rounded, and holes or stray specks can appear.</li>
            <li>
              Thin and see-through things often go wrong: hair, stems, wire, glass. What shows through a glass really is the wall, so
              even a person has to decide what counts.
            </li>
            <li>You know what an apple is like on its hidden side. A mask covers only the pixels that show.</li>
          </ul>
        }
      >
        <p>
          Picture cutting a figure out of a magazine with scissors. You follow its outline, keep what is inside and drop the rest. A
          box would be one quick square cut around the figure, background and all. A mask is the careful cut.
        </p>
      </Analogy>
      <p>
        How does a model learn to cut? From examples, photos in which the right pixels have already been marked. People do that marking,
        often with a model’s help, or check it. Nobody writes it a rule for where an apple ends. It can repeat the habits of those examples, and it has the most trouble with
        things unlike them.
      </p>

      <H3>One patch of apple, or two apples?</H3>
      <p>
        Now you want to know how many apples there are. Suppose every pixel is marked either “apple” or “not apple”, and you count the
        separate patches of “apple”. Move the two apples apart, then together.
      </p>
      <CountApples />
      <p>
        With the apples apart, counting patches works. Once they touch, the two patches join into one and the count says 1.{' '}
        <b>To count things that touch, a mask has to say which apple each pixel belongs to, not only that it is apple.</b>
      </p>
      <p>
        Some kinds of model give only the first sort of answer, one mask for each kind of thing. That is enough to ask how much of a
        photo is road, sky or apple. Others give a separate mask for each thing, which is what counting needs. They can still slip:
        two apples merged into one, or one apple split in two by a fork lying across it.
      </p>
      <p>
        Push the apples until they overlap. The one behind gets fewer pixels, although it is the same size. Part of it is hidden, and
        hidden pixels belong to what is in front.
      </p>

      <H3>In your pocket</H3>
      <p>
        Two everyday tools need to know which pixels are the thing you care about. One blurs your room behind you on a video call and
        keeps you sharp. The other lifts a person or a pet out of a photo so you can paste it somewhere else.
      </p>
      <DatedBox date="December 2026">
        <p>
          Apple’s help page{' '}
          <a href="https://support.apple.com/en-us/102460" target="_blank" rel="noreferrer">
            on photo cutouts
          </a>{' '}
          says that on an iPhone you can touch and hold the subject of a photo, then copy or share it on its own. Google’s help page
          for{' '}
          <a href="https://support.google.com/meet/answer/10058482?hl=en" target="_blank" rel="noreferrer">
            Google Meet
          </a>{' '}
          describes a button that blurs your background. Neither page says how the pixels are chosen.
        </p>
      </DatedBox>
      <p>
        A wrong decision here is easy to picture: an ear or a wisp of hair that fades into the blur, or a chair back that stays sharp
        as though it were part of you.
      </p>
      <p>Models that work from a tap, like the toy at the top, are real too.</p>
      <DatedBox date="December 2026">
        <p>
          Researchers at Meta described a tapping model called{' '}
          <a href="https://arxiv.org/abs/2304.02643" target="_blank" rel="noreferrer">
            Segment Anything
          </a>{' '}
          in 2023. Because one tap can mean several things, it answers with several masks, such as the whole, a part and a smaller
          part, each with a score. The authors also list limits: it can miss fine structures, sometimes adds small stray patches, and
          its edges are less crisp than those of some slower methods.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <Trust
        can={[
          'A good first cut around a large, clear, solid thing, which you can then fix by hand or with more taps.',
          'A rough idea of which part of a photo a thing covers, and its area in pixels.',
          'Separating things that touch, if the tool gives each one its own mask and you check the count.',
        ]}
        careful={[
          'The exact edge matters, as in cutting out hair or measuring a narrow part.',
          'Glass, wire, thin stems or gaps you can see through are involved.',
          'Things are piled or overlapping. Hidden parts are not in any mask you can see.',
          'A pixel count is read as a size or weight. It depends on distance and viewing angle.',
        ]}
      />

      <H3>Explain it out loud</H3>
      {explainOutLoud({
        say: "Picture cutting a dog out of a magazine with scissors. You follow its outline, keep what is inside and drop the rest. Some phones can do something like that and lift your pet out of a photo. The catch is that a real photo has no line drawn around your pet. The computer has to decide, for every tiny spot, whether it is part of the pet or not. It learned to do this from photos where people had already marked, or checked, the right spots. So what you get is an educated guess. Fine things like whiskers are easy to get wrong, and so is a drinking glass, because you see the wall right through it.",
        tryIt: "Ask them to spread their fingers against a cluttered background and imagine cutting around the hand with big, blunt scissors. Which bits would they likely chop off, or leave with background still stuck to them?",
        asks: [
          {
            q: "With scissors I can see where the line is, so why does it slip?",
            a: "A magazine picture often has a clear line to follow, but a photo has only brightness and color to go on. It also cannot cut out what is hidden, so you only ever get the part that shows.",
          },
          {
            q: "Can it count apples that are touching?",
            a: "Knowing which spots are apple is not enough, because touching apples make a single blob. It has to say which apple each spot belongs to, and some programs do that while others do not.",
          },
        ],
        remember: "Cutting something out of a photo means deciding, spot by spot, what belongs to it, and that decision is a guess.",
      })}

      <Peek>
        <p>
          A mask can be written as a grid of ones and zeros, one for each pixel of the photo: 1 for “belongs”, 0 for “does not”. This
          tiny one is a ring with a hole in the middle. Adding up the ones gives its area.
        </p>
        <Code lang="python">{PEEK}</Code>
        <p>It prints:</p>
        <Code lang="text">{`11`}</Code>
        <p>
          Engineers call one mask per kind of thing “semantic segmentation”, and one mask per separate thing “instance segmentation”.
        </p>
      </Peek>
    </div>
  )
}
