import { Code } from '../../../components/Code'
import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, Trust } from '../../../track/lesson'
import { explainOutLoud } from '../components/explainOutLoud'
import { snowmanWord } from '../glossary'
import { SCENE, SCENE_COLOR } from '../logic/scene'
import { GrainLab } from '../widgets/GrainLab'
import { ColorPhoto, Photo } from '../widgets/PixelImage'
import { SlideStencil } from '../widgets/SlideStencil'
import './lessons.css'

export default function SpottingEdges() {
  return (
    <div className="sm">
      <p>
        You can find the edge of a plate without trying. A computer has only the numbers, here from 0 for black to 100 for white.
        (Camera files often run to 255.) So it needs a test it can do with arithmetic.
      </p>
      <div className="pair">
        <figure>
          <ColorPhoto pixels={SCENE_COLOR} label="A drawn photo seen from above: a red apple with a stem and a leaf on a white plate, on a blue striped tablecloth, with a slanting shadow that falls over the right side of the cloth and the edge of the plate." />
          <figcaption>What you see</figcaption>
        </figure>
        <figure>
          <Photo img={SCENE} label="The same drawing in gray: the brightness of each small square and nothing else." />
          <figcaption>What the computer works with here: one brightness number per square</figcaption>
        </figure>
      </div>

      <H3>Slide the stencil</H3>
      <p>
        The small outlined square on the photo is a stencil, three squares wide and three tall. It adds up the three numbers under
        its right side, then takes away the three under its left side. The number left over is called the response. Drag the stencil
        over bare cloth, then over the rim of the plate.
      </p>
      <SlideStencil />

      <H3>What just happened</H3>
      <p>
        Where the two sides look alike, the sums match and cancel to zero. Where one side is brighter, something is left over.{' '}
        <b>A large leftover, plus or minus, means the brightness changes sharply here.</b>
      </p>
      <NewWord word={snowmanWord('sm-response')} />
      <NewWord word={snowmanWord('sm-edge')} />
      <Analogy
        breaks={
          <ul>
            <li>A craft stencil only lets paint through or blocks it. This one does arithmetic and gives a number at every spot.</li>
            <li>
              It finds changes in brightness, not the outlines of objects. A shadow or a stripe can give as strong a response as the
              rim of a plate, or stronger. Grain in a dim photo gives a response too.
            </li>
            <li>
              It can miss a real outline. A white plate on a white cloth changes the numbers very little, so there is little to find.
            </li>
            <li>It looks only at a small patch, three squares by three. It has no idea what a plate is.</li>
          </ul>
        }
      >
        <p>
          Picture a small stencil with plus squares on one side and minus squares on the other. Lay it on the photo. Add up what shows
          through the plus squares, take away what shows through the minus squares, and write down the result. Move one square along.
          Repeat until you have covered the whole photo.
        </p>
      </Analogy>
      <p>The same small test at every spot turns the photo into a new picture of responses. It is simple, and very quick.</p>
      <NewWord word={snowmanWord('sm-filter')} />

      <H3>Change the question, add grain</H3>
      <p>
        Swap where the pluses and minuses sit and the stencil asks something else. Then turn up the grain, the speckle you get in a
        photo taken in poor light, and watch the bare cloth.
      </p>
      <GrainLab />
      <p>
        Two things are worth keeping from this. First, <b>the pattern of pluses and minuses chooses the question.</b> A stencil that
        compares left with right cannot see an edge that runs straight across.
      </p>
      <p>
        Second, smoothing the photo before testing it removes much of the false response from grain, because one odd number gets
        averaged with its neighbors. It does not remove a shadow or a stripe: those are real changes in brightness. And smoothing has a
        price. Do too much and real edges spread out and weaken.
      </p>

      <H3>In your pocket</H3>
      <p>
        A phone that scans a document has to find the four sides of the page. Is a test like this enough? A page often has sharper
        changes inside it, black letters on white paper, than at its sides.
      </p>
      <DatedBox date="December 2026">
        <p>
          In 2016 Dropbox{' '}
          <a href="https://dropbox.tech/machine-learning/fast-and-accurate-document-detection-for-scanning" target="_blank" rel="noreferrer">
            described building its phone scanner
          </a>
          . Its engineers first tried a well-known method for finding edges that starts from tests like this one. It picked out the text inside the
          page strongly and the sides of the page only weakly. They replaced it with a program that had learned from example photos which edges to pick out.
        </p>
      </DatedBox>
      <p>That is the gap between an edge and an outline. Closing it takes something that has learned what pages look like.</p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Marking where brightness changes sharply, the same way every time.',
          'Doing it very fast, even on a small device.',
          'Tracing clear, well-lit shapes against a background that contrasts with them.',
        ]}
        careful={[
          'A shadow, reflection or pattern is present. It counts as an edge too.',
          'The object and its background are about equally bright.',
          'The photo is dim and grainy and has not been smoothed.',
          'An edge is being read as the outline of an object.',
        ]}
      />

      <H3>Explain it out loud</H3>
      {explainOutLoud({
        say: "Imagine running your finger along a table with your eyes shut until it reaches a place mat. You know you have got there, because what you feel suddenly changes. A computer does with brightness what your finger does with touch. All over a photo, it looks a tiny way to each side of a spot and asks whether one side is much brighter than the other. If they are about the same, nothing is going on there. If they are very different, it notes an edge. But it has no idea what it is looking at. So the border of a shadow gets noted just like the rim of a plate.",
        tryIt: "Ask them to find a shadow falling across a table or a wall, and to look at its border through a hand curled into a tube. Then have them look the same way at the rim of a cup. Through that little hole, what, if anything, tells them which border belongs to a real thing?",
        asks: [
          {
            q: "So does the computer see the shape of the plate?",
            a: "No, it only gets the places where the brightness jumps. Joining the right ones into an outline takes more work, often by a program that has learned from examples.",
          },
          {
            q: "Is it just like feeling with a finger?",
            a: "Not quite, because a finger follows a single path, while the computer runs its little test all over the photo. It also notices only brightness here, so a white plate on a white cloth can slip past.",
          },
        ],
        remember: "An edge is a sudden change in brightness, which is not the same thing as the outline of an object.",
      })}

      <Peek>
        <p>The three stencils on this page, written as grids of numbers. The average one is also divided by nine.</p>
        <Code lang="python">{`across = [[-1, 0, 1],
          [-1, 0, 1],
          [-1, 0, 1]]

down = [[-1, -1, -1],
        [ 0,  0,  0],
        [ 1,  1,  1]]

average = [[1, 1, 1],
           [1, 1, 1],
           [1, 1, 1]]   # / 9`}</Code>
        <p>
          With the OpenCV library, running one over a whole photo takes one line. Here the photo is tiny: cloth (62) on the left,
          shadow (37) on the right. The numbers are stored as decimals so that negative responses survive.
        </p>
        <Code lang="python">{`import cv2
import numpy as np

photo = np.array([[62, 62, 62, 37, 37]] * 3, np.float32)
across = np.array([[-1, 0, 1]] * 3, np.float32)

response = cv2.filter2D(photo, -1, across)
print(response[1])   # the middle row`}</Code>
        <p>It prints:</p>
        <Code lang="text">{`[  0.   0. -75. -75.   0.]`}</Code>
        <p>The two spots beside the change answer −75, the same number the stencil gives at the edge of the shadow above.</p>
      </Peek>
    </div>
  )
}
