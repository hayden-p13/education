import { Link } from 'react-router-dom'
import { H3 } from '../../../components/H3'
import { Math } from '../../../components/Math'
import { Analogy, DatedBox, NewWord, Peek, TellAFriend, Trust } from '../../../track/lesson'
import { ATTENTION, TRANSFORMER } from '../../glossary/words05'
import { BankMix } from '../widgets/BankMix'
import { LookBack } from '../widgets/LookBack'
import { LookPairs } from '../widgets/LookPairs'
import './lesson05.css'

export default function WhichWordsMatter() {
  return (
    <>
      <p>
        “The old dog lay by the door because he was tired.” Who was tired? You knew at once, although “dog” is a long way back. A
        program with one small note might have lost it. What if each word could look straight back at the words before it, and pick
        out the ones it needs?
      </p>

      <H3>Where does a word look?</H3>
      <p>Each word takes a share from itself and from earlier words. Before you see the shares, make a guess.</p>
      <LookBack />
      <p>
        In our picture, “he” takes most from “dog”, however far back “dog” is. And no word takes anything from a word that comes
        after it, which is how chatbots work.
      </p>

      <H3>Taking changes the word</H3>
      <p>
        <Link to="/snowman/03-a-map-of-meaning">Lesson 3</Link> gave each word a list of numbers, and words with similar lists sit
        close together. A river has a bank, and you keep money in a bank. So before “bank” has looked around, which words would you
        expect it to be closest to? Check, then give it some of its clue.
      </p>
      <BankMix />
      <p>
        <b>On its own, “bank” is already on the money side.</b> These numbers were learned from news and encyclopedia text,
        where banks that lend come up far more than riverbanks. A little of “river” is not enough to pull it away: money words stay
        until “river” makes up around half. (“west” turns up on the way because of the West Bank, a place often in the news.) That is the use of looking back. The same word starts the same way every time, and the
        words around it change what it becomes.
      </p>

      <H3>What this is called</H3>
      <NewWord word={ATTENTION} />
      <p>
        In a real model nobody sets the shares by hand. Each piece of text works them out from the numbers it carries, and training
        sets the dials that decide how. The result is a new list of numbers for each piece: a new spot on a map like lesson 3’s. <b>Nothing has to survive on one note</b>, because every earlier piece is still there to look at.
      </p>
      <p>
        One round of looking is not enough. A model does many of them side by side, each free to look for something different, and
        then does it all again in the next layer, using what the layer before found.
      </p>
      <NewWord id="layer" />
      <NewWord word={TRANSFORMER} />

      <H3>The price of looking back</H3>
      <p>Every word looks at every word before it. Guess what happens to the work when a text gets twice as long, then check.</p>
      <LookPairs />
      <p>
        Twice the text is close to four times the looking. Engineers have ways to save some of this work, but it is one reason the
        amount of text a chatbot can read at once has a limit.
      </p>

      <Analogy
        breaks={
          <ul>
            <li>
              <b>Nothing concentrates or decides.</b> The word “attention” is borrowed from people. Underneath it is arithmetic.
            </li>
            <li>
              In chatbots a word looks only backward. Some models, built for other jobs such as sorting or searching text, look both
              ways.
            </li>
            <li>
              The shares are not a dependable account of why a model answered as it did. Researchers have argued about how much they
              explain.
            </li>
            <li>Looking back says nothing about the order of the words. Models have to be given that separately.</li>
            <li>Words in our examples are whole. A model works with tokens (lesson 2), which can be parts of words.</li>
          </ul>
        }
      >
        <p>
          Picture each word asking around the table: “I am ‘bank’. Who here says what kind?” It listens closely to some neighbors,
          barely to others, and its meaning shifts.
        </p>
      </Analogy>

      <H3>Where it came from</H3>
      <DatedBox date="December 2026">
        <p>
          In 2014 researchers added a form of attention to a translation program of the note-carrying kind, so that while writing
          the translation it could look back at the words of the original sentence. A 2017 paper, “Attention Is All You Need”, dropped the one-word-at-a-time reading and built
          the whole model around attention. It called the design the Transformer. Sources:{' '}
          <a href="https://arxiv.org/abs/1409.0473">the 2014 paper</a>, <a href="https://arxiv.org/abs/1706.03762">the 2017 paper</a>.
        </p>
      </DatedBox>

      <H3>What to trust</H3>
      <Trust
        can={[
          'Using a clue that appeared well before the word that needs it.',
          'Telling apart meanings of one word from the words around it.',
        ]}
        careful={[
          'Someone shows you which words a model “looked at” as proof of its reasons.',
          'The text is very long. Being able to look back does not mean every detail gets used.',
          'The sentence is unclear even to a person. The model may still pick one reading with no warning.',
        ]}
      />

      <H3>Tell a friend</H3>
      <TellAFriend
        prompt="A friend asks how a chatbot knows what “it” refers to. Explain it in three sentences."
        answer="Each piece of text can look back at all the pieces before it and take in more from some than from others. A word such as “it” can take a lot from the thing it stands for, so its numbers then carry that information. Training sets how this looking is done, and it can get it wrong."
      />

      <Peek>
        <p>
          Each piece makes three lists of numbers: what it is looking for (<i>q</i>), what it offers to be found by (<i>k</i>) and
          what it passes on (<i>v</i>). The share piece <i>i</i> takes from an earlier piece <i>j</i> grows with how well{' '}
          <i>q</i> and <i>k</i> match:
        </p>
        <Math>{String.raw`\text{share}_{ij} = \frac{e^{\,q_i \cdot k_j}}{\sum_{m \le i} e^{\,q_i \cdot k_m}} \qquad \text{result}_i = \sum_{j \le i} \text{share}_{ij}\, v_j`}</Math>
        <p>
          Real models also divide each match by a fixed number before this, to keep it in a sensible range.
        </p>
      </Peek>

      <p>
        All of this has dials, and they start out set at random, so at first the looking makes no sense. The next question is how reading ordinary text can set them.
      </p>
    </>
  )
}
