import { Link } from 'react-router-dom'
import { H3 } from '../../../components/H3'
import { Analogy, DatedBox, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { TOKEN, VOCABULARY } from '../../glossary/words02'
import { encode, split, visible } from '../logic/piecesReal'
import { cut, LETTERS, STEPS } from '../logic/piecesToy'
import { PiecesCutter } from '../widgets/PiecesCutter'
import { PiecesGlue } from '../widgets/PiecesGlue'
import './lesson02.css'

const num = (n: number) => n.toLocaleString('en-US')
const texts = (s: string) => split(s).map((p) => visible(p.text))
const quoted = (parts: string[]) => parts.map((p) => `“${p}”`).join(', ')
const WORD = 'strawberry'
const LETTER = 'r'

export default function PiecesOfWords() {
  const end = STEPS.length
  return (
    <>
      <p>
        <Link to="/snowman/01-guess-the-next-word">Lesson 1</Link> built a guesser that knows only the words it has read. So what
        happens when you type a word it has never seen, such as a new nickname or a typo? Try it on a machine that cuts text the way
        many language models do.
      </p>

      <H3>Cut it up</H3>
      <p>
        The first sentence is made of everyday words, and each one stays whole. Now tap the other examples, then type your own: your
        name, a word you made up, a word in another language. Watch which words break.
      </p>
      <PiecesCutter />

      <H3>What you just saw</H3>
      <p>
        Common words such as “the” usually arrive whole. Rarer ones arrive in parts: “puppy” after a space is cut into{' '}
        {quoted(texts(' puppy'))}, while “dog” is a single piece. Nothing is ever turned away. A word the machine has never seen is
        built from smaller pieces, down to single letters. Some rarer characters even take more than one piece.
      </p>
      <NewWord word={TOKEN} />
      <NewWord word={VOCABULARY} />
      <p>
        The vocabulary here is small. We let a program find it in six old novels in English and in the sentences we wrote for lesson 1,
        which is why it knows “Elizabeth” and “Scarecrow” as single pieces but has to assemble “internet” out of smaller ones.
      </p>
      <p>
        The space matters too. “␣dog”, with its space, is one token. Without the space, “dog” is cut into {quoted(texts('dog'))}.
        Capital letters are different symbols as well, so “Dog” is cut differently again.
      </p>

      <H3>Fill the box yourself</H3>
      <p>
        Who decided where to cut? No person did. The method is called <b>byte-pair encoding</b>, and it has one move: find the two
        neighboring pieces that occur together most often, and <b>glue them into a new piece</b>. Then do it again.
      </p>
      <p>
        Below, the whole reading material is ten words, each with the number of times it occurs. At the start the box holds only the{' '}
        {LETTERS.length} letters. Each shape in the box is a token. Press the button and watch which shapes appear first. Keep an eye on the new word underneath.
      </p>
      <PiecesGlue />

      <H3>What the gluing did</H3>
      <p>
        The first shapes were not words. They were letter groups that many words share, such as “alk” and “ing”. Each gluing adds one shape to the box
        and makes the list shorter to write.
      </p>
      <p>
        “stalking” was never on the list, yet it comes out as {quoted(cut('stalking', end))}: a single letter and a shape made for
        another word. “stumped” stays mostly single letters, because the list gave the program little reason to glue them.
      </p>
      <p>
        <b>The box is filled once, before you ever type.</b> Typing a new word does not add a shape to it. A bigger box means fewer
        pieces per sentence but more shapes to keep track of, so whoever builds a model picks a size and stops there.
      </p>

      <Analogy
        breaks={
          <ul>
            <li>
              A builder chooses bricks by what looks right. These shapes were chosen only by how often letters sat side by side. They
              are not syllables and they carry no meaning of their own, so some cuts look strange.
            </li>
            <li>
              The model does not see the bricks’ letters. It receives a row of numbers. A number is only a label: token{' '}
              {num(encode(' dog')[0])} is not “more” of anything than token {num(encode(' dog')[0] - 1)}.
            </li>
            <li>
              Real boxes are far bigger than this one and are filled from different text, so another model can cut the same sentence
              differently. Not every model uses this exact method, though cutting text into pieces is very
              common.
            </li>
          </ul>
        }
      >
        <p>
          Picture a box of building bricks. It holds a fixed set of shapes, some large and ready-made, many small. You can build any
          word from them, even one nobody has built before. A familiar word may be one big brick. A strange one takes a handful of
          small ones.
        </p>
      </Analogy>

      <H3>Why counting letters can be hard</H3>
      <p>
        How many times does “{LETTER}” appear in “{WORD}”? You can look: {[...WORD].filter((c) => c === LETTER).length}. The model
        here gets this instead: {encode(` ${WORD}`).join(', ')}, the labels for {quoted(texts(` ${WORD}`))}. No letter is in sight. A model can pick up much of how a token is spelled
        from what it reads, but that is something it has to learn, not something it can see. Pieces are often blamed when a chatbot
        miscounts letters. Studies disagree on how large a part they play, since keeping an accurate count is hard for these models
        too.
      </p>
      <p>
        Pieces also cost differently across languages. Text in a language that was rare in the reading material breaks into many small
        parts. Switch between the sentence and the Greek example above and compare characters with pieces.
      </p>
      <DatedBox date="December 2026">
        <p>
          Meta’s Llama 3 models (April 2024) have a vocabulary of about 128,000 tokens. A 2023 study of the piece-cutting used by
          language models found that the same text could need up to about 15 times as many pieces in one language as in another, in
          the worst cases. Exact figures change from model to model.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <p>Here “it” means a language model that reads pieces.</p>
      <Trust
        can={[
          'Taking in words it has never seen, including names, slang and typos.',
          'Handling text whose pieces it met often while learning.',
        ]}
        careful={[
          'The task is about single letters: counting, spelling backwards, rhymes by spelling.',
          'A rare name or code must come out exactly right.',
          'You work in a language that splits into many pieces, which can cost more and leave less space for the rest of your text.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks what a chatbot does with a word it has never seen. Explain it in three sentences."
        answer="It does not read whole words. It cuts text into pieces from a fixed set, where common words are one piece and rare ones are put together from smaller parts, so any word can be built. The pieces were chosen by gluing together letters that often appear side by side, and the model only gets their numbers."
      />

      <Peek>
        <p>
          A computer stores text as <i>bytes</i>, numbers from 0 to 255. An English letter takes one byte. A Greek letter takes two and
          an emoji usually four. This box starts with those 256 bytes, so no text is ever outside it. The glued pieces are numbered
          from 256 on, in the order they were made. When one character needs several tokens, the machine above shows them together.
        </p>
      </Peek>

      <p>
        One puzzle is left. “puppy” is two tokens and “dog” is one, and their numbers are just labels. So how can a model tell that a
        puppy is a bit like a dog? That is the next lesson.
      </p>
    </>
  )
}
