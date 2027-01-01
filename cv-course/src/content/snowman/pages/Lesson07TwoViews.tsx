import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, DatedBox, NewWord, Peek, Trust } from '../../../track/lesson'
import { explainOutLoud } from '../components/explainOutLoud'
import { GapLab } from '../widgets/Lesson07Gap'
import { TwoViews } from '../widgets/Lesson07Views'
import './lessons.css'
import './lesson07.css'

const word = {
  viewpoint: { id: 'sm-viewpoint', term: 'viewpoint', def: 'the place a picture is taken from' },
  shift: { id: 'sm-shift', term: 'shift', def: 'how far a thing sits from its old place when you compare a picture from one viewpoint with a picture from another; here we also call it the jump' },
}

export default function TwoViewsLesson() {
  return (
    <div className="sm">
      <p>
        One photo cannot tell a small thing close by from a large thing far away: both can fill the same patch of the picture. You
        have two eyes, though, a little way apart. So try giving a computer a second camera, placed one step to the side and facing
        the same way, and see what changes between the two pictures.
      </p>

      <H3>Move the mug and watch it jump</H3>
      <p>
        Bring the mug close, then push it back. Watch how far it jumps from the left picture to the right one, and watch the clock
        on the wall.
      </p>
      <TwoViews />

      <H3>What just happened</H3>
      <p>
        Neither camera turned and nothing in the room moved between the two pictures. Only the place of looking changed. Still, the
        mug and the clock sit in different spots, and they did not move by the same amount. <b>Near things shift more than far
        things.</b>
      </p>
      <NewWord word={word.viewpoint} />
      <NewWord word={word.shift} />
      <p>
        So the shift can be turned around. If you know how far apart the cameras are and how zoomed in they are, a big shift means
        near and a small shift means far, and simple arithmetic gives the distance. Engineers call this shift “disparity”.
      </p>
      <p>
        Did you notice how unevenly it works? Near the cameras, a small move of the mug changes the jump a lot. Far back, the same
        move changes it by a pixel or less. And the clock, on the far wall, hardly jumps at all. The farther away a thing is, the
        less its shift has to say about exactly how far it is.
      </p>
      <Analogy
        breaks={
          <ul>
            <li>
              To get a real distance, you need the gap between the viewpoints and the zoom of the camera. Your thumb jumping tells
              you “near”, not a number of centimeters.
            </li>
            <li>
              The same point has to be found in both pictures. You do that without trying. A computer has to search for it, and
              sometimes cannot.
            </li>
            <li>
              The step has to be sideways. Just turning a camera on the spot slides near and far things alike, so it tells you
              nothing about distance.
            </li>
            <li>Your brain also uses other clues, which is why one eye closed does not leave you lost.</li>
          </ul>
        }
      >
        <p>
          Hold up a thumb at arm’s length. Close one eye, then swap. <b>Your thumb jumps against the wall behind it.</b> Bring the
          thumb close to your nose and swap again: it jumps much farther. Your eyes are two viewpoints, and the size of the jump is a
          clue to how close the thumb is.
        </p>
      </Analogy>

      <H3>Change the gap, then paint the mug</H3>
      <p>
        Now the mug stays where it is and you choose how far apart the cameras are. A very small matching program also runs on the
        two pictures. It takes what is inside a little frame on the left and hunts for it on the right. Try three things: widen the
        gap while watching the star and the clock, paint the mug plain, then change what the frame is on.
      </p>
      <GapLab />
      <p>
        A wide gap makes the far clock jump more, so misreading the jump by a pixel matters much less. That is the good news. The
        price is that the two cameras now see more different things. The mug stands in front of part of the wall, and which part
        depends on where you look from. With a narrow gap both cameras see the star. With a wide gap only the left one does, and
        <b> a thing seen by only one camera has no shift to measure.</b>
      </p>
      <p>
        Then the paint. On the striped mug each stretch looks unlike its neighbors, so the frame fits in one place. In the middle of
        the plain mug, the frame holds nothing but the same gray, and it fits equally well in many places. The computer has no way
        to pick. The outline still works, because there the gray meets the wall and makes a mark that can be found. Bare wall fails
        for the same reason as the plain middle. Real matching programs are far more elaborate and often fill such gaps by assuming
        a surface carries on smoothly, but that is a guess, not something they saw.
      </p>
      <p>
        There is another kind of guess. A model learned from examples can look at a single new photo and estimate what is near and
        what is far, much as you can with one eye shut. It may only say what is in front of what, and even when it offers numbers,
        they are an educated guess. <b>A guess is not a measurement.</b>
      </p>

      <H3>Where you have seen it</H3>
      <p>
        Comparing two cameras is used in products you can buy. The blurred background of a portrait photo is one place: the phone
        needs to know which parts are far before it can blur them.
      </p>
      <DatedBox date="December 2026">
        <ul>
          <li>
            On some iPhones with two back cameras, the difference between the two pictures is used to work out which things are
            nearer than others. Apple notes that a single point of it is not a good estimate of real distance. Source:{' '}
            <a href="https://developer.apple.com/documentation/avfoundation/capturing-photos-with-depth">Apple, Capturing photos with depth</a>.
          </li>
          <li>
            Some robot vacuums carry two front cameras to judge depth, together with other sensors. Narwal says this of its Freo Z10
            Ultra and Flow. Source:{' '}
            <a href="https://us.narwal.com/blogs/robot-vacuum/navigation-and-obstacle-avoidance">Narwal, navigation and obstacle avoidance</a>.
          </li>
          <li>
            Some cars do too. Subaru says its EyeSight system uses two cameras, which work somewhat like human eyes, and judges the
            distance to people walking and cycling. Source:{' '}
            <a href="https://www.subaru.eu/safety/preventive/">Subaru, preventive safety</a>.
          </li>
        </ul>
      </DatedBox>
      <p>Not every phone or robot does it this way. Some use other sensors, some guess from one picture, and many mix methods.</p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Telling near from far when things are fairly close and have visible detail.',
          'Real distances, when the gap and zoom are known and the same point is found in both pictures.',
        ]}
        careful={[
          'The thing is far away, so its shift is tiny and the distance rough.',
          'The surface is plain, shiny or see-through, or repeats like a fence, so the matching can fail or pick the wrong place.',
          'Part of the scene is hidden from one of the cameras.',
          'A depth picture made from a single photo is read as if it had been measured.',
        ]}
      />

      <H3>Explain it out loud</H3>
      {explainOutLoud({
        say: "Hold a finger up and look at it with one eye, then the other. It seems to jump against the wall, because your eyes look from different spots. Bring it closer and it jumps farther. A computer can use this. It takes a picture, steps a camera to the side, keeps it pointing the same way, and takes another. Then it takes a small piece of the first picture and looks for that same piece in the second. If the piece has shifted a lot, that thing is near. If it has hardly moved, it is far. With the gap between the cameras and their zoom known, simple arithmetic gives the distance. A plain wall spoils it, since every piece looks alike.",
        tryIt: "Ask them to hold a thumb out at arm’s length, close one eye, and then swap eyes a few times. Then have them bring the thumb near their nose, do it again, and say what changed.",
        asks: [
          {
            q: "Can it tell from a lone photo?",
            a: "A lone photo does not say how far away things are, but a program that has learned from many photos can make a guess. That guess can look convincing and still be wrong, so it is not a measurement.",
          },
          {
            q: "Is it really the same as my eyes?",
            a: "The jump is the same idea, but your brain uses other clues too and finds matching spots without effort. A camera system has to search for them, and on a blank wall it can come up empty.",
          },
        ],
        remember: "Looking from a step to the side, near things move more than far things, and that movement gives away the distance.",
      })}

      <Peek>
        <p>For two cameras side by side that face the same way, the whole rule is one line:</p>
        <Math>{String.raw`\text{distance} = \frac{\text{zoom} \times \text{gap}}{\text{shift}}`}</Math>
        <p>
          Zoom and shift are both counted in pixels, and the distance comes out in the same unit as the gap. The zoom here is 280 pixels.
          With cameras 6 cm apart, a shift of 14 pixels means 280 × 6 ÷ 14 = 120 cm. Halve the shift and the distance doubles. Real
          cameras are never perfectly lined up, so software first measures how they sit and straightens the two pictures.
        </p>
      </Peek>
    </div>
  )
}
