import { Code } from '../../../components/Code'
import { H3 } from '../../../components/H3'
import { Analogy, NewWord, Peek, Trust } from '../../../track/lesson'
import { explainOutLoud } from '../components/explainOutLoud'
import { CoinPlate } from '../widgets/Lesson06Coin'
import { TraceBlocks } from '../widgets/Lesson06Trace'
import './lessons.css'
import './lesson06.css'

const word = {
  depth: { id: 'sm-depth', term: 'depth', def: 'how far away something is from the camera or the eye that is looking at it' },
  scale: { id: 'sm-scale', term: 'scale', def: 'how much real length one length in a photo stands for, at one particular distance' },
}

const PEEK = `def width_on_window(real_width, distance, window=10):
    return window * real_width / distance

print(width_on_window(4, 20))
print(width_on_window(8, 40))`

export default function TheFlatPhoto() {
  return (
    <div className="sm">
      <p>
        Lesson 01 showed that a photo is a grid of numbers. None of those numbers says how big anything is. To see why, close one
        eye, keep your head still, and imagine tracing what you see onto a window pane with a marker. You end up
        with a flat drawing of a deep world. Can you work backwards from the drawing to the world?
      </p>
      <p>
        Below, a toy block has already been traced on the glass: that is the dashed outline. Your own block is filled in. Move it nearer or farther, and make it wider or narrower, until it fits the dashed lines. Look for a block that is not the
        same size as the first one.
      </p>

      <H3>Find a second block with the same tracing</H3>
      <TraceBlocks />

      <H3>What just happened</H3>
      <p>
        A larger block, moved farther away, can fit the old tracing exactly: front, side and letter. So can a smaller one, moved
        closer. And there is not just one other answer but a whole family of them. Make the block wider and you only need to push it
        back in step.
      </p>
      <p>
        The side view shows why. Each corner of the block reaches your eye along a straight line. The window catches where that line
        passes through, and nothing about how far it traveled to get there. Any block that fits between the same lines, in the same
        proportions, leaves the same marks. <b>One picture cannot tell a small near thing from a large far one.</b>
      </p>
      <NewWord word={word.depth} />
      <p>
        A camera does the same job as your eye and the window. Light arrives from a direction and lands on one pixel. The pixel
        records how bright it was and what color, not how far it came. The depth of the world is flattened away.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>A real lens can bend straight lines, especially near the edges of a wide photo. A flat pane does not.</li>
            <li>
              A real lens also blurs what is out of focus. That blur is a weak hint about distance, though not a ruler you can read
              off an ordinary snapshot.
            </li>
            <li>
              Inside a camera the image lands upside down behind the lens. The window is the handy upright version of the same
              geometry.
            </li>
          </ul>
        }
      >
        <p>
          Picture tracing what you see onto a window pane while keeping one eye still. A mug on the sill and a water tower across
          town can come out the same height on the glass. <b>A photo records how big things look, not how big they are.</b>
        </p>
      </Analogy>
      <p>
        You are rarely fooled in daily life, because you know how big a mug usually is, you have a second eye, and you move your
        head. A model working from one photo can learn what sizes familiar things usually have, and guess well. It is still a guess.
        A doll’s cup photographed close up can pass for a real one.
      </p>

      <H3>Put a coin beside it</H3>
      <p>
        So how could a photo ever give a size? Put something in it whose size you already know. A coin is handy. Try one on the
        photo below, then ask a harder question: how much food is there?
      </p>
      <CoinPlate />
      <p>
        The coin lies flat on the table, so it shows how long a centimeter looks there. That is the photo’s scale at that distance,
        and you can count coins across other things on the table.
      </p>
      <NewWord word={word.scale} />
      <p>
        The pancake was not quite on the table. Its top is a little nearer to the camera than the coin, so it looks a little wider
        than it is, and the taller the stack, the bigger the error. <b>A coin gives a rough scale for widths near the table, and
        says nothing about height or amount.</b> From straight above, one pancake and a tall stack can make the very same photo.
      </p>
      <p>
        These stacks were worked out to match exactly, with narrower pancakes in the taller ones. In a real kitchen the photos would
        rarely be identical. But nobody looking at one could say how much of a small difference came from width and how much from
        height. A photo from the side would show the height here, and could still hide something else, such as a second stack
        behind the first.
      </p>

      <H3>Where you have seen it</H3>
      <p>
        Holiday photos use this on purpose. Someone stands far from the Leaning Tower of Pisa, holds a hand close to the camera,
        and seems to pinch the tower between their fingers or to prop it up. The hand is small and near, the tower is large and far,
        and the photo puts them side by side.
      </p>
      <p>
        It matters more when a phone app estimates a meal from a picture. Width on the plate can be estimated if something of known
        size is in view. How deep the bowl is, how high the rice is heaped and what is hidden underneath have to be guessed. Some
        devices add help, such as a second lens or a sensor that measures distance. Then they are no longer working from one flat
        photo alone, and they still cannot see inside the food.
      </p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Comparing how large things look in one photo.',
          'A rough width, when something of known size lies flat right beside what you measure, at the same height.',
          'A sensible guess at the size of a familiar thing, treated as a guess.',
        ]}
        careful={[
          'A size in centimeters comes from one ordinary photo with nothing of known size in it.',
          'The thing measured is nearer or farther than the reference, like the top of a tall stack.',
          'The photo was taken at a slant, so the scale changes from one part of the table to another.',
          'The question is how much: volume, weight or portion. Height and insides are hidden.',
        ]}
      />

      <H3>Explain it out loud</H3>
      {explainOutLoud({
        say: "Think of looking through a window with one eye closed and your head held still. Trace what you see on the glass with a marker. A small cup close by can leave the same outline as a big cup of the same kind far away. A camera is like that. It only knows which direction the light came from, not how far it went. So from one ordinary photo, a computer cannot measure how big something is. It can only guess from what is usual, after seeing lots of photos of cups and such. Put a coin right beside the cup, and you get a rough idea of how wide the cup is. A coin lies flat, though, so it tells you little about height.",
        tryIt: 'Ask them to close one eye and hold a thumb at arm’s length so that it just covers something far away, such as a light switch across the room. Then ask which is really bigger, the thumb or the thing it hides.',
        asks: [
          {
            q: 'I can tell how far away things are, so why can’t the computer?',
            a: 'You use both eyes, you move your head and you know the things around you. A single ordinary photo has only the tracing, so a program has to guess from what it has seen before.',
          },
          {
            q: 'Is a photo really just a tracing on glass?',
            a: 'Not quite, since a real lens can bend straight lines and blurs what is out of focus. The puzzle about size is still there, though.',
          },
        ],
        remember: 'A photo shows how big something looks, not how big it is.',
      })}

      <Peek>
        <p>
          The window rule is one line of arithmetic. A thing’s width on the glass is its real width divided by its distance, times
          the distance from your eye to the glass. Here the glass is 10 cm from the eye.
        </p>
        <Code lang="python">{PEEK}</Code>
        <p>It prints:</p>
        <Code lang="text">{`2.0\n2.0`}</Code>
        <p>
          A block 4 cm wide at 20 cm and one 8 cm wide at 40 cm both cover 2 cm of glass. Engineers call this the pinhole camera
          model.
        </p>
      </Peek>
    </div>
  )
}
