import { Link } from 'react-router-dom'
import { Code } from '../../../components/Code'
import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, Trust } from '../../../track/lesson'
import { explainOutLoud } from '../components/explainOutLoud'
import { H, SCENE, SCENE_COLOR, W } from '../logic/scene'
import { Lesson01Apple } from '../widgets/Lesson01Apple'
import { Lesson01Color } from '../widgets/Lesson01Color'
import { Lesson01Squares } from '../widgets/Lesson01Squares'
import { ColorPhoto, Photo } from '../widgets/PixelImage'
import './lessons.css'
import './lesson01.css'

export default function GridOfNumbers() {
  return (
    <div className="sm">
      <p>
        You glance at a kitchen table and see an apple. You do not have to work at it. A computer that is handed a photo of the same
        table starts with something much plainer. Below is a very small picture, exactly as a computer holds it.
      </p>

      <H3>Here is everything it gets</H3>
      <Lesson01Squares />

      <H3>A photo is a grid of numbers</H3>
      <p>
        The numbers and the shades are the same thing written two ways. Each number says how bright one small square is: 0 is black,
        100 is white, and <b>bigger is brighter</b>. Change a number and the picture changes. There is no hidden copy of the picture
        somewhere else.
      </p>
      <NewWord word={{ id: 'sm-pixel', term: 'pixel', def: 'one small square of a photo, stored as a number, or as a few numbers for color' }} />
      <Analogy
        breaks={
          <ul>
            <li>
              A number on a paint-by-numbers sheet names a paint. A number here says how bright the spot is. Bigger is brighter, but
              twice the number does not mean twice the light, because the usual photo files store brightness on a bent scale.
            </li>
            <li>A paint-by-numbers sheet has printed outlines. A photo has none: nothing marks where one object ends and the next begins.</li>
            <li>One number per spot gives only a gray picture. A color photo has three numbers per spot.</li>
          </ul>
        }
      >
        <p>
          Think of a paint-by-numbers sheet, seen from the other side. You look at the finished painting. The computer gets only the
          sheet of numbers, with no painting and no title on the box.
        </p>
      </Analogy>
      <p>
        So when a program answers “that is an apple”, it has worked that out from numbers. <b>Nothing in the grid says “apple”.</b>
      </p>

      <H3>Same apple, different numbers</H3>
      <p>
        This picture starts with only 16 squares, far too few. Slide the detail up until you are sure what it is. Then move the
        brightness and watch the small window of numbers.
      </p>
      <Lesson01Apple />
      <p>
        At every brightness you still see an apple, although not one number stayed the same. You also saw one when the grid was 32
        squares across and when it was 128, which are completely different lists of numbers. <b>That gap is the whole problem.</b> What
        stays the same to you is nowhere to be found by checking numbers one by one. A rule such as “the square in the middle is 35”
        breaks as soon as a cloud passes.
      </p>
      <NewWord word={{ id: 'sm-resolution', term: 'resolution', def: 'how many pixels a photo has, often given as squares across by squares down' }} />
      <p>
        You have met this if you have ever zoomed far into a photo on your phone until it broke into flat squares. That is the bottom of
        the photo. There is nothing finer stored underneath.
      </p>

      <H3>What about color?</H3>
      <p>The picture below starts with one number per square. One part of it is a red apple and one is a green leaf.</p>
      <Lesson01Color />
      <p>
        With one number, this red and this green come out nearly the same. The colors in this drawing were picked to do that, and real photos can do it too.
        Three numbers, for red, green and blue light, pull them apart. Color files often give each of the three from 0 to 255 instead of
        0 to 100. These lessons use 0 to 100 to keep the numbers easy.
      </p>
      <DatedBox date="December 2026">
        <p>
          <b>Many of the color numbers you save are estimates.</b> Many digital cameras use a single sensor covered with a checkered
          pattern of red, green and blue filters, so{' '}
          <a href="https://www.ece.lsu.edu/ipl/papers/IEEE_SPM2005.pdf" target="_blank" rel="noreferrer">
            each spot measures only one of the three colors
          </a>
          . Software then estimates the other two from the neighbors.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Doing exact arithmetic on a photo, such as making every square brighter.',
          'Reading exactly the same numbers from the same saved file every time.',
          'Keeping tiny differences that you would never see, such as one square being 61 and its neighbor 62.',
        ]}
        careful={[
          'Two photos of one thing are treated as the same. New light or a new angle changes the numbers.',
          'A number is read as a fact about the object. It says how bright that spot came out, not what is there.',
          'Someone wants to zoom in past the pixels. Software can add detail there, but it is a guess.',
          'The exact color matters. The light and the camera’s own processing shift the numbers.',
        ]}
      />

      <H3>Where one thing ends</H3>
      <p>Here is a kitchen table seen from above, stored the same way, {W} squares across and {H} down.</p>
      <div className="pair">
        <figure>
          <ColorPhoto pixels={SCENE_COLOR} label="A drawn photo of a table from above: a red apple on a white plate, on a blue striped tablecloth, with a shadow across one side." />
          <figcaption>What you see</figcaption>
        </figure>
        <figure>
          <Photo img={SCENE} label="The same table with one brightness number per square." />
          <figcaption>One number per square</figcaption>
        </figure>
      </div>
      <p>
        You see the rim of the plate at once. No number in this grid says “rim”. The first step toward finding things is to look for
        places where the numbers change sharply, and that is the subject of{' '}
        <Link to="/snowman/02-spotting-edges">the next lesson</Link>.
      </p>

      <H3>Explain it out loud</H3>
      {explainOutLoud({
        say: "Imagine reading a photo out over the phone without ever saying what is in it. You may not say apple or table. All you can do is go through it spot by spot, saying how light each tiny spot is: dark, dark, a bit lighter, bright, dark again. That is what a computer gets from a photo, a very long list saying how bright each spot is, and what color. Nothing in the list says where the apple stops and the table starts. You see the apple at once, so it feels easy. For the computer, working out from that list that an apple is there is the hard part.",
        tryIt: "Ask them to curl a hand into a loose tube and look through it at a wall or a sleeve, then tell you only how bright it is, never what it is. Have them move along a little and do it again. From those words alone, can you guess what they are looking at?",
        asks: [
          {
            q: "Then why is it so easy for me?",
            a: "Your eyes and brain do a huge amount of work before you notice anything. A computer has to be built or taught to do that work, starting from that list alone.",
          },
          {
            q: "Does it really go through the spots like someone reading them out?",
            a: "Not quite, since it can compare neighboring spots and work on many of them at once. But it starts from the same raw material, with no names and no outlines.",
          },
        ],
        remember: "A computer starts with how bright each tiny spot is, not with things or their names.",
      })}

      <Peek>
        <p>In the Python language, with the NumPy library, a tiny gray photo is just a table of numbers. Adding 10 brightens all of it.</p>
        <Code lang="python">{`import numpy as np

gray = np.array([[82, 79, 81],
                 [80, 31, 78],
                 [83, 29, 84]])
print(gray.shape)
print(gray + 10)`}</Code>
        <Code lang="text">{`(3, 3)
[[92 89 91]
 [90 41 88]
 [93 39 94]]`}</Code>
        <p>
          A color photo of 1,920 by 1,080 pixels, a common screen size, has three numbers for each pixel: more than six million numbers.
        </p>
        <Code lang="python">{`color = np.zeros((1080, 1920, 3), dtype=np.uint8)
print(color.shape, color.size)   # (1080, 1920, 3) 6220800`}</Code>
      </Peek>
    </div>
  )
}
