import { Code } from '../../../components/Code'
import { H3 } from '../../../components/H3'
import { Analogy, NewWord, Peek, Trust } from '../../../track/lesson'
import { explainOutLoud } from '../components/explainOutLoud'
import { DrawSpot } from '../widgets/Lesson03Draw'
import { HideParts } from '../widgets/Lesson03Hide'
import './lesson03.css'

const PEEK = `flat = [[-1, -1, -1],
        [ 2,  2,  2],
        [-1, -1, -1]]

def response(patch, stencil):
    return sum(p * s for pr, sr in zip(patch, stencil) for p, s in zip(pr, sr))

level = [[0, 0, 0], [1, 1, 1], [0, 0, 0]]
upright = [[0, 1, 0], [0, 1, 0], [0, 1, 0]]
print(response(level, flat), response(upright, flat))

def cat_score(tips, eyes, whiskers):
    return 4 * min(tips, 2) / 2 + 3 * min(eyes, 2) / 2 + 3 * min(whiskers, 4) / 4

print(cat_score(2, 2, 4))  # the whole cat
print(cat_score(1, 2, 4))  # one ear hidden
print(cat_score(2, 0, 4))  # one eye hidden, so no pair`

export default function WhatIsInThePhoto() {
  return (
    <div className="sm">
      <p>
        You see a cat before you have had time to think about it. A computer has a grid of numbers, and in lesson 02 it got one tool:
        slide a small stencil over every spot and write down the response. A large response says that something changes there. It
        does not say “cat”.
      </p>
      <p>
        How far can you get with stencils alone? Below is a cat, drawn in ink on a small grid. Try the other drawings, especially the
        giraffe. Then start a blank page and draw something of your own.
      </p>

      <H3>Draw it, and see what the toy calls it</H3>
      <DrawSpot />

      <H3>What just happened</H3>
      <p>
        The work went in three steps. First, five stencils went over the whole drawing. Each one asks a tiny question: is there a level
        line here, an upright one, a slant one way or the other, a small blob?
      </p>
      <p>
        Second, the toy looked at where those answers landed and put parts together. A rising slant that meets a falling slant makes a
        point, like the tip of an ear. Two blobs level with each other make a pair, like eyes. Short level lines stacked one above
        another might be whiskers.
      </p>
      <p>
        Third, each name on the list collected points for the parts it cares about. That total is its score, and the highest one wins.{' '}
        <b>Nowhere in the chain does anything ask whether this is a cat at all.</b> It only asks which of its three names collected
        most.
      </p>
      <NewWord id="layer" />
      <NewWord id="score" />
      <p>Try the giraffe: it gets a cat score of 7, which does not mean a 70 percent chance of a cat. It earned that 7 with two pointed ears and two spots on its side, which the toy takes for a pair of eyes.</p>
      <Analogy
        breaks={
          <ul>
            <li>
              The toy’s parts have tidy names because a person invented them. Inside a trained model, many spotters in the middle
              match no word such as “ear”. A single one often gives a strong response to a mixture of things.
            </li>
            <li>
              This kind of model has a fixed list. Show it a giraffe and it still picks from the list, sometimes with a high score.
            </li>
            <li>Other kinds compare the picture with whatever words you type, so their list is not fixed in advance.</li>
            <li>Not every modern model is built from stencils. Some cut the picture into patches and compare the patches with each other.</li>
          </ul>
        }
      >
        <p>
          Picture a chain of spotters. The first ones report edges and lines. The next ones only read those reports, and combine them
          into corners and fur-like patches. Later ones report larger parts, such as something ear-like. At the end, a vote gives each
          name on the list a score. No single spotter sees a cat.
        </p>
      </Analogy>
      <p>
        A person chose every stencil and every point in this toy. <b>In a real model, nobody chooses the stencils. Training finds
        them,</b> starting from many photos that already carry the right names. In picture models of this kind, the first stencils it
        finds often look much like the edge stencils of lesson 02, although nobody asked for edges.
      </p>
      <p>
        The numbers inside the stencils and the vote are dials. Each setting of the dials gives a different model. After measuring how
        wrong the results are, every dial is turned a hair toward “less wrong”. For a photo labeled “cat”, that means toward a slightly
        higher cat score.
      </p>
      <p>
        The desk of dials has limits as a picture: large models have billions of dials, a single one usually means nothing by itself,
        and nobody turns them one at a time.
      </p>

      <H3>Hide part of the picture</H3>
      <p>
        Which parts of the drawing earn the score? You can find out without looking inside: hide a piece and watch what moves. Before
        you try, guess which matters more to the cat score, its ears or its chin. Then try the giraffe’s neck.
      </p>
      <HideParts />
      <p>
        The score rests on the parts that the vote counts, and on nothing else. You can rub out the mouth and chin and the cat score does not care. The giraffe’s
        long neck and legs, the things that make it a giraffe to you, do nothing for or against “cat”. One of its spots does, because
        without it the toy has no pair of “eyes”.
      </p>
      <p>
        People test real models the same way, by covering patches and watching the scores. It can reveal that a model leans on something
        nobody intended, such as the background behind an animal rather than the animal.
      </p>

      <H3>In your pocket</H3>
      <p>
        Type “dog” into the search box of a photo library and it can turn up pictures you never labeled. A model has been through them.
        One way to build this is what you just played with: give every photo a score for each name on a long list, then show the photos
        that scored high for “dog”. Another kind of model can compare a photo directly with typed words.
      </p>
      <p>
        Either way, expect the same two kinds of slip. A dog that is mostly hidden behind a sofa may not turn up. Something that merely
        shares a dog’s parts, such as a fox or a stuffed toy, may.
      </p>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Naming things that are on its list, in pictures much like the ones it learned from.',
          'Finding likely candidates quickly in thousands of photos, for you to check.',
        ]}
        careful={[
          'Something outside its list turns up. A fixed-list model still gives it a listed name.',
          'A high score is read as a percentage chance, or as proof.',
          'The telling part is hidden, or the thing is seen from an unusual side.',
          'The picture is unlike its examples, for instance a drawing when it learned from photos.',
        ]}
      />

      <H3>Explain it out loud</H3>
      {explainOutLoud({
        say: "Think about guessing the animal in a child's drawing. You notice lines, then shapes like pointed ears and round eyes, and together they say cat. A computer can do something a bit like that, in rounds, with each round building on the one before. The first looks for tiny things, such as short lines. Later ones put those together into bigger parts. At the end, each name on its list collects points, and the name with the most wins. Nobody wrote those rules down. The program picked them up from lots of photos that already had names. But it can only pick from its list. Show it something the list lacks, and you still get one of those names.",
        tryIt: "Describe an animal to them by its parts only: pointed ears, whiskers, a long tail. Let them guess. If they say cat, tell them you were thinking of a fox, and ask which clues led them astray.",
        asks: [
          {
            q: "Does it understand what a cat is?",
            a: "It has learned which patterns tend to go with the word cat in its examples. That is not the same as knowing that a cat is alive, purrs or chases mice.",
          },
          {
            q: "Are there really little ear spotters inside?",
            a: "Some parts inside respond to things we can name, but many match no word at all. And not every program of this kind is built the same way, so treat the spotters as a picture to help you imagine it.",
          },
        ],
        remember: "It picks the name on its list with the most evidence, which is not the same as knowing what the thing is.",
      })}

      <Peek>
        <p>
          The toy’s level-line stencil, written as numbers, and its vote for “cat”. Its plus squares count double, so that a line
          stands out. What it prints is shown after the code.
        </p>
        <Code lang="python">{PEEK}</Code>
        <Code lang="text">{`6 0
10.0
8.0
7.0`}</Code>
        <p>The level stencil answers 6 to a level line and 0 to an upright one.</p>
      </Peek>
    </div>
  )
}
