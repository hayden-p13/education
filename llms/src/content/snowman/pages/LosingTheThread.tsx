import { Link } from 'react-router-dom'
import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, DatedBox, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { MEMORY } from '../../glossary/words04'
import { LONG, SHORT } from '../logic/note'
import { BlurNote } from '../widgets/BlurNote'
import { NoteGame } from '../widgets/NoteGame'
import './lesson04.css'

export default function LosingTheThread() {
  return (
    <>
      <p>
        Someone phones with a message, and you have no way to hear it again. All you have is one small sticky note. The guesser from{' '}
        <Link to="/snowman/01-guess-the-next-word">lesson 1</Link> could only see the last few words. A later kind of program read a
        whole text, one word at a time, and carried a note like yours along the way. Try doing its job.
      </p>

      <H3>Be the program</H3>
      <p>
        A short story goes by one word at a time, and you cannot go back. For each word that matters, decide whether it goes on your note. At the
        end you will be asked about the story, and you do not know what the questions are.
      </p>
      <NoteGame story={SHORT} />

      <H3>A bigger note, a longer story</H3>
      <p>Surely a bigger note fixes it. Here the note holds eight words, and there is more to remember.</p>
      <NoteGame story={LONG} />

      <H3>What made it hard</H3>
      <p>
        The note has a fixed size, however long the story gets. Each new word has to compete with everything you already wrote down.
        And <b>you had to choose before you knew what would matter</b>. A detail that looked dull at the start may be the very thing
        someone asks about at the end.
      </p>

      <H3>Blurring instead of swapping</H3>
      <p>
        A program like this does not keep some words and throw out others. The note starts blank. Each new word is blended into it,
        and whatever was there fades a little to make room. Read a sentence this way, and keep an eye on the first word. Then try the other settings.
      </p>
      <BlurNote />
      <p>
        No word was ever thrown out, yet the start can all but disappear. Let each word take only a little and the start lasts
        longer, but then the newest word hardly registers. A single fixed note cannot be generous to both.
      </p>

      <H3>How older programs read</H3>
      <p>
        Many language programs of the 2010s used a neural network that works through text in order. It takes in one word, updates its
        note, and moves to the next word, using the same dials at every step. By the last word, the note is all it has of the earlier
        ones.
      </p>
      <NewWord id="neural-network" />
      <NewWord word={MEMORY} />
      <p>Engineers call this design a <i>recurrent</i> network, because the note goes back in with each new word.</p>

      <Analogy
        breaks={
          <ul>
            <li>
              <b>The note is a list of numbers, not words.</b> The program does not keep or throw out whole words. Every new word
              changes the numbers a little or a lot, so old things tend to blur rather than vanish all at once.
            </li>
            <li>Nobody tells it what to keep. Training sets the dials that decide, from many examples.</li>
            <li>
              Fading was a strong tendency, not a hard limit. Some designs could hold on to the right thing across a long stretch.
            </li>
            <li>You know what an umbrella is and what people tend to ask. The program has only what training taught it.</li>
          </ul>
        }
      >
        <p>
          Picture one sticky note that you rewrite after every word. It never gets bigger. To make room for something new, something
          old has to be squeezed to fit.
        </p>
      </Analogy>

      <H3>People noticed</H3>
      <DatedBox date="December 2026">
        <p>
          In 1997 two researchers, Sepp Hochreiter and Jürgen Schmidhuber, published a design called long short-term memory, built to
          hold on to things for longer. Google described a translation system made with it in 2016. A 2014 study of an early neural
          translation program found that its translations got worse quickly as sentences got longer. Sources:{' '}
          <a href="https://doi.org/10.1162/neco.1997.9.8.1735">the 1997 paper</a>,{' '}
          <a href="https://arxiv.org/abs/1409.1259">the 2014 study</a>,{' '}
          <a href="https://arxiv.org/abs/1609.08144">Google’s 2016 description</a>.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <p>Here “it” means a program that reads in order and carries one fixed-size note.</p>
      <Trust
        can={['Short texts, where little has to be carried.', 'Jobs where what matters was said a moment ago.']}
        careful={[
          'A name or a number from far back has to come out exactly.',
          'The text keeps getting longer and the note does not.',
          'You assume it reread the start. It cannot.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks why older translation programs struggled with long sentences. Explain it in three sentences."
        answer="Many of them read one word at a time and kept what they had read in a memory of fixed size. The longer the sentence, the more had to be squeezed into the same space. So details from early on tended to fade, even though better designs held on longer."
      />

      <Peek>
        <p>At every word, the new note is worked out from the old note and the word, each written as a list of numbers:</p>
        <Math>{String.raw`\text{new note} = f(A \cdot \text{old note} + B \cdot \text{word})`}</Math>
        <p>
          <i>A</i> and <i>B</i> are tables of dials, the same at every step, and <i>f</i> is the small bend from the neural network
          lesson. Long short-term memory adds “gates”: more dials that decide how much of the old note to keep.
        </p>
      </Peek>

      <p>
        What if nothing had to fit on one note, and a word could simply look back at every word before it? That is the next lesson.
      </p>
    </>
  )
}
