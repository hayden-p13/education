import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { EMBEDDING } from '../../glossary/words03'
import { MAP_WORDS } from '../logic/mapData'
import { indexOf } from '../logic/mapLayout'
import { MapExplore } from '../widgets/MapExplore'
import { MapPlace } from '../widgets/MapPlace'
import './lesson03.css'

const neighbors = (w: string) => MAP_WORDS[indexOf(w)].n.map((i) => MAP_WORDS[i].w)

export default function MapOfMeaning() {
  return (
    <>
      <p>
        The guesser from lesson 1 treats “puppy” and “dog” as two unrelated strings of letters. Whatever it has read about one tells
        it nothing about the other. You know they are close. How could a computer get a hint of that from text alone?
      </p>
      <p>
        One answer is to give every word a <b>position</b>, so that words with something in common sit near each other, like towns on a
        map. Here is such a map. Explore it.
      </p>

      <H3>Find a word’s neighbors</H3>
      <p>
        Tap a word. The lines point to its closest neighbors. Try an animal, then something from a kitchen, then an action such
        as “walk”. Then ask yourself whether similar words have gathered, and press <b>Color by kind</b> to check.
      </p>
      <MapExplore />
      <p>
        Two things to know about what you are seeing. These positions come from GloVe, a ready-made list of numbers for each word, built by
        Stanford researchers in 2014 from billions of words of Wikipedia and news. It is <b>a separate
        set of numbers, not the inside of a chatbot</b>. And the flat map is a <b>squashed view</b>. A screen has two directions, left to
        right and top to bottom, while each word has 300 numbers, as if it sat in a space with 300 directions. Flattening that, as with
        a flat map of the round Earth, gets some distances wrong. The neighbors are worked out from all 300 numbers, among the{' '}
        {MAP_WORDS.length} words here, so a line can sometimes run a long way across the picture.
      </p>

      <H3>Put a new word on the map</H3>
      <p>
        Three words have been left off. For each one, decide where it belongs before you look. Ask yourself which words you expect to
        be its neighbors, then check.
      </p>
      <MapPlace />

      <H3>Where a position comes from</H3>
      <p>
        Nobody sat down and placed these words. A program counted, across all that text, which words turn up near which. Then it gave
        each word a list of 300 numbers, and kept nudging the numbers until words that keep similar company ended up with similar ones.
      </p>
      <NewWord id="measurement" />
      <p>
        You can think of each of the 300 numbers as a measurement of the word. With fruit, a person chose what to measure, such as
        weight and color. Here nobody chose, and no number has a name. The whole list is what counts.
      </p>
      <NewWord word={EMBEDDING} />
      <p>Why would the company a word keeps say anything about it? Fill in these blanks, which we wrote for this lesson:</p>
      <ul className="map-gaps">
        <li>
          I took the <span className="blank" /> for a walk.
        </li>
        <li>
          Please feed the <span className="blank" /> before you leave.
        </li>
      </ul>
      <p>
        “Dog” fits both, and so does “puppy”. Words that can fill the same blanks tend to appear among the same neighbors in text, and
        so they end up close on the map.
      </p>

      <H3>Close does not mean the same</H3>
      <p>Now try these blanks:</p>
      <ul className="map-gaps">
        <li>
          The water is very <span className="blank" /> today.
        </li>
        <li>
          We want to <span className="blank" /> a car.
        </li>
      </ul>
      <p>
        “Hot” and “cold” both fit the first. “Buy” and “sell” both fit the second. Opposites are talked about in much the same way, so
        they often sit close together. On this map, the nearest neighbor of “big” is “{neighbors('big')[0]}”, and the nearest
        neighbor of “fast” is “{neighbors('fast')[0]}”.
      </p>
      <p>
        So <b>close means “used in similar ways”, not “means the same”</b>. A program that relies on these positions alone can easily
        mix up a word with its opposite.
      </p>

      <Analogy
        breaks={
          <ul>
            <li>
              <b>The real map has far more than two directions</b>: 300 numbers for each word here, and thousands inside some large
              models. Squashing that flat pushes some neighbors apart.
            </li>
            <li>The directions have no tidy names. There is no “animal” direction you can simply read off.</li>
            <li>
              Here each spelling gets one spot, whatever it means this time. “Orange” has to serve as both a fruit and a color, so its
              neighbors include both “{neighbors('orange')[1]}” and “{neighbors('orange')[3]}”.
            </li>
            <li>
              Inside a chatbot a word does not stay put. Its position shifts with the sentence around it, which is the subject of
              lesson 5.
            </li>
            <li>A shop assistant chooses where things go. Nobody chose these spots.</li>
          </ul>
        }
      >
        <p>
          Think of supermarket shelves. Tea sits near coffee, and jam near honey. You can find your way because things you might pick
          instead of each other are kept together. The word map works in a similar way, with words that could stand in for each other.
        </p>
      </Analogy>

      <H3>Why it helps</H3>
      <p>
        Positions let a program carry what it learned about one word over to its neighbors. Suppose it has often read about walking a
        dog and never about walking a puppy. To a tally, the puppy is a complete stranger. A model that works with positions can see
        that “puppy” sits near “dog” and make a sensible guess. It can be wrong in the same way, carrying over something that is true
        of one word and false of its neighbor.
      </p>
      <p>
        Language models use the same idea with numbers of their own. They turn each token (lesson 2) into a list of numbers before
        doing anything else with it, and they learn those lists during training.
      </p>

      <H3>What to trust</H3>
      <p>
        Word positions learn from what people wrote, so <b>they pick up the biases in that writing</b>, including unfair stereotypes
        about groups of people. We kept this map to everyday things, which does not remove the biases from GloVe as a whole.
      </p>
      <Trust
        can={['Finding words that are used in similar ways.', 'Widening a search to related words.', 'Letting what a program learned about one word carry over to a similar one.']}
        careful={[
          'Close is taken to mean “same meaning”.',
          'A word has more than one sense.',
          'The positions are used to judge people, where their biases do harm.',
          'A flat picture is read as the exact distances.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks how a computer can tell that “puppy” is a bit like “dog”. Explain it in three sentences."
        answer="It reads a huge amount of text and notes which words turn up around which. Each word gets a long list of numbers, its position, so that words used in similar ways land close together. Close does not mean identical, though: “hot” and “cold” end up near each other too."
      />

      <Peek>
        <p>
          “Close” here is measured by the angle between two lists of numbers, seen as arrows from a common starting point. For two
          arrows <i>a</i> and <i>b</i> of length 1, multiply them number by number and add up the results:
        </p>
        <Math>{String.raw`\text{similarity} = a_1 b_1 + a_2 b_2 + \dots + a_{300}\, b_{300}`}</Math>
        <p>
          The larger the result, the closer the two words. Engineers call this <i>cosine similarity</i>. The flat map was drawn with a
          method called t-SNE, which tries to keep near things near and does not keep large distances faithful.
        </p>
      </Peek>

      <p>Words now have places. The next question is how a program keeps track of a whole sentence of them.</p>
    </>
  )
}
