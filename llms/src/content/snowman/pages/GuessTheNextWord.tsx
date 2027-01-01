import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { LANGUAGE_MODEL, PROBABILITY } from '../../glossary/words'
import { SENTENCES } from '../logic/corpus'
import { choices, model, percent, table, tokenize, total } from '../logic/tally'
import { BeatTheTally } from '../widgets/BeatTheTally'
import { Coverage } from '../widgets/Coverage'
import { NextWord } from '../widgets/NextWord'
import './lesson01.css'

const WORD_COUNT = SENTENCES.reduce((n, s) => n + tokenize(s).length - 1, 0)
const EXAMPLE = ['I', 'will']
const after = choices(model, EXAMPLE, 2)
const shares = table(after, 3).filter((r) => r.word !== null)

export default function GuessTheNextWord() {
  return (
    <>
      <p>
        Type “see you” on a phone and it may offer “soon” before you touch another key. Something is guessing what you will
        write. Below is a small guesser of your own. Build a message by tapping the words it offers, then change how far back it looks.
      </p>

      <H3>Write a message</H3>
      <p>
        Start a sentence with the setting on <b>1 word</b>. After three or four words, tap <b>2 words</b> and <b>3 words</b> and compare
        what it offers. Watch the marked words: they are all it can see.
      </p>
      <NextWord />

      <H3>What it is doing</H3>
      <p>
        It has read a small collection of everyday sentences that we wrote for this lesson, about {(globalThis.Math.round(WORD_COUNT / 100) * 100).toLocaleString('en-US')} words
        in all. From them it keeps a <b>tally</b>: for every one, two or three words in a row, which word came next, and how many times.
      </p>
      <p>
        Take “{EXAMPLE.join(' ')}”. It has read those two words {total(after)} times. {shares.map((r) => `“${r.word}” came next ${r.count} times`).join(', ')}, and
        other words the rest of the time. {shares[0].count} out of {total(after)} is about {percent(shares[0].count, total(after))}, so that is the
        figure beside “{shares[0].word}”. To see it, tap “I” and “will” above, then choose <b>2 words</b>.
      </p>
      <NewWord id="model" />
      <NewWord word={LANGUAGE_MODEL} />
      <NewWord word={PROBABILITY} />
      <p>
        So the job has a plain description: <b>look at the words so far, give every possible next word a chance</b>. Write one of them
        down, look again, and repeat.
      </p>

      <Analogy
        breaks={
          <ul>
            <li>
              <b>Today’s language models keep no tally</b> and no list of sentences to look things up in. They work the chances out from
              numbers a computer adjusted while practicing on huge amounts of text. So they can still make a sensible suggestion when the
              last few words have never been written in that order, which is exactly where a tally gets stuck. They can still repeat some
              often-read text word for word.
            </li>
            <li>
              A tally treats every new string of words as a total stranger. A large model can use what it picked up about similar words
              and similar sentences.
            </li>
            <li>
              “Guess the next word” describes the job. It does not limit what doing the job well can take. To guess the next word of a
              worked sum or a recipe, it helps a great deal to have learned something about sums or cooking.
            </li>
            <li>
              Real models often guess parts of words, not only whole words (lesson 2 shows why), and a chatbot gets more training so that it answers
              you instead of just carrying on your sentence (lesson 7).
            </li>
          </ul>
        }
      >
        <p>
          Picture a huge notebook of tally marks. Each page is headed with a few words, and under the heading is a mark for every time
          some word followed them. To guess, you find the page and read off which words have the most marks.
        </p>
      </Analogy>

      <H3>Look further back</H3>
      <p>
        With one word to go on, the guesser wanders. Each step makes sense next to the one before, but the sentence as a whole often
        does not. With two words it holds together better. With three it sounds very sensible, and there is a catch: it is often
        offering a single word at 100%, because it has read those three words in only one place. It is copying its own text back to you.
      </p>
      <p>
        Then you step off the path it knows, and it has nothing at all. The longer the string of words, the less likely it is that
        anyone in its collection ever wrote exactly that.
      </p>
      <Coverage />
      <p>
        Notice the trade: the further back it looks, the better it guesses when it has read those words, and the more often it has not
        read them at all and cannot guess.
      </p>
      <p>
        More text would help, but people keep writing new sentences, so <b>no collection holds every string of words</b>. To do much
        better, and certainly to chat, a program needs something other than a tally. The later lessons build it.
      </p>

      <H3>Can you beat the tally?</H3>
      <p>
        Here are sentences the guesser has never read, each with the last word hidden. You see the whole sentence. The tally looks only
        at the last two words. Pick the word you think was written.
      </p>
      <BeatTheTally />
      <p>
        When the last two words are a stock phrase, the tally does well. When the clue sits earlier in the sentence, it cannot use it.
        Keeping hold of a clue from far back is a theme that runs through the next few lessons.
      </p>

      <H3>A chance is not a promise</H3>
      <p>
        A share of 60% means this: of every 100 times it read those same last words, this word came next 60 times. It does <b>not</b> mean the sentence
        has a 60% chance of being true. It does not even mean real people write that word 60% of the time, only that this collection
        did. A tally built from different writing would give different chances.
      </p>
      <p>
        The chances of all the possible next words add up to 100%. Adding up neatly does not make them accurate.
      </p>

      <H3>What to trust</H3>
      <p>Here “it” means a tally guesser like the one above.</p>
      <Trust
        can={[
          'Suggesting a likely next word in the kind of writing it learned from.',
          'Finishing stock phrases, such as greetings and thank-you messages.',
          'Showing what was common in its text.',
        ]}
        careful={[
          'A high percentage is read as “this is true”.',
          'Your writing is unlike the text it learned from.',
          'The clue to the next word is further back than it looks.',
          'A fluent sentence is taken as a sign that anyone meant it.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks how a phone can guess the next word. Explain it in three sentences."
        answer="A simple guesser reads lots of sentences and counts which word tends to follow the last word or two. When you type, it offers the ones that followed most often, each with its share. Looking further back makes the guesses better, until you write something it has never seen and it is stuck, which is why today’s chatbots use something cleverer than a tally."
      />

      <Peek>
        <p>
          The chance of a word after some words is one count divided by another. Here <i>w</i> is the next word:
        </p>
        <Math>{String.raw`\text{chance of } w = \frac{\text{times } w \text{ came next}}{\text{times those words were read}}`}</Math>
        <p>
          Engineers call this an <i>n-gram model</i>. Looking two words back is a <i>trigram</i> model, because it counts three words in a row:
          two to look at and one to guess.
        </p>
      </Peek>

      <p>
        One question is left hanging. The tally knows only the words in its text. What should a model do with a word it has never seen
        at all? That is the next lesson.
      </p>
    </>
  )
}
