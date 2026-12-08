import React, { useEffect, useMemo, useState } from 'react';
import { articles } from './content/articles';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Gem,
  Mail,
  Menu,
  Moon,
  PenLine,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  X
} from 'lucide-react';

type Market = 'US' | 'UK';
type Status = 'idle' | 'submitting' | 'pending' | 'already' | 'confirmed' | 'error';
type ArchetypeKey = 'velvet_widow' | 'library_siren' | 'crimson_heiress' | 'thorned_muse';

const archetypes: Record<ArchetypeKey, {
  name: string;
  line: string;
  verdict: string;
  refusal: string;
  firstMove: string;
  palette: string[];
}> = {
  velvet_widow: {
    name: 'The Velvet Widow',
    line: 'Composure as armour.',
    verdict: 'You do not wear black to hide. You wear it because nothing else holds its shape under pressure.',
    refusal: 'Cuteness, visible trying, thin black fabric and social warmth performed on demand.',
    firstMove: 'Wear only your heaviest black pieces for seven days. Let weight, not novelty, change the wardrobe.',
    palette: ['#0B0A08', '#2F3030', '#6E1423', '#EDE4D0', '#C6A15B']
  },
  library_siren: {
    name: 'The Library Siren',
    line: 'Intellect, worn close to the body.',
    verdict: 'You win the room before you have finished the sentence. Precision is your seduction.',
    refusal: 'Slouch, costume academia, loose proportions and anything that looks chosen for approval.',
    firstMove: 'Take the best blazer you own and correct the sleeve. One centimetre of cuff changes everything.',
    palette: ['#3A261A', '#0B0A08', '#EDE4D0', '#6E1423', '#C6A15B']
  },
  crimson_heiress: {
    name: 'The Crimson Heiress',
    line: 'Inherited polish, with a bad reputation.',
    verdict: 'One deliberate excess, always, and never two. Everything around it stays severe.',
    refusal: 'Moderation, logos, trend-stacking and the instruction to tone it down.',
    firstMove: 'Before leaving the house, find the second loud thing and remove it.',
    palette: ['#0B0A08', '#6E1423', '#C6A15B', '#8A6B43', '#EDE4D0']
  },
  thorned_muse: {
    name: 'The Thorned Muse',
    line: 'Romance, with the thorns left on.',
    verdict: 'Softness that has never once apologised. Every soft element is pinned down by a hard one.',
    refusal: 'All soft, no thorn: lace with lace, ribbon with ruffle, romance with no edge.',
    firstMove: 'Name the hard element in today’s outfit. If you cannot name it, add the boot, the leather or the black knit.',
    palette: ['#0B0A08', '#EDE4D0', '#6E1423', '#8A6472', '#C6A15B']
  }
};


const affiliatePick = {
  title: 'The Oxblood Find',
  eyebrow: 'Affiliate edit',
  description: 'A single dark-elegance piece selected for the wardrobe mood: oxblood, old-money polish, and enough severity to avoid costume gothic.',
  url: 'https://etsy.me/49JyKis',
  videoUrl: '',
  disclosure: 'Affiliate disclosure: if you buy through this link, The Oxblood Edit may earn a commission at no extra cost to you.'
};

const questions: Array<{ q: string; options: Array<{ text: string; score: ArchetypeKey }> }> = [
  {
    q: 'It is seven in the morning and you have nine minutes. What do you reach for?',
    options: [
      { text: 'The heaviest coat I own, over whatever is underneath.', score: 'velvet_widow' },
      { text: 'Trousers that end exactly at the ankle bone, and a knit that fits.', score: 'library_siren' },
      { text: 'Black everything, and every piece of gold I own.', score: 'crimson_heiress' },
      { text: 'A skirt with movement, thick tights, and the boots that make noise.', score: 'thorned_muse' }
    ]
  },
  {
    q: 'What do you want the room to assume before you speak?',
    options: [
      { text: 'That I survived something and did not ask for help.', score: 'velvet_widow' },
      { text: 'That I know more than the room does.', score: 'library_siren' },
      { text: 'That there is a story about me, and it is not flattering.', score: 'crimson_heiress' },
      { text: 'That I am soft, and to be wrong about what that costs.', score: 'thorned_muse' }
    ]
  },
  {
    q: 'Choose the texture you would build an entire winter around.',
    options: [
      { text: 'Heavy wool that falls rather than floats.', score: 'velvet_widow' },
      { text: 'Fine merino, close to the body.', score: 'library_siren' },
      { text: 'Matte silk, in oxblood.', score: 'crimson_heiress' },
      { text: 'Lace, lined where it matters.', score: 'thorned_muse' }
    ]
  },
  {
    q: 'Your lip.',
    options: [
      { text: 'Deep red, matte, blotted once.', score: 'velvet_widow' },
      { text: 'Brown-red satin, barely there and deliberate.', score: 'library_siren' },
      { text: 'True oxblood, lined to the edge and no further.', score: 'crimson_heiress' },
      { text: 'Stained, pressed in with a finger, hours old.', score: 'thorned_muse' }
    ]
  },
  {
    q: 'Which mistake have you actually made?',
    options: [
      { text: 'Thin black on a thin silhouette. I looked like a shadow.', score: 'velvet_widow' },
      { text: 'Elbow patches and academic costume.', score: 'library_siren' },
      { text: 'Gold and velvet and red, all in one evening.', score: 'crimson_heiress' },
      { text: 'Lace with lace. A nightdress with ambitions.', score: 'thorned_muse' }
    ]
  },
  {
    q: 'Your one piece of jewellery.',
    options: [
      { text: 'A single heavy gold earring, plain enough to last a decade.', score: 'velvet_widow' },
      { text: 'A signet ring that looks older than me.', score: 'library_siren' },
      { text: 'A real gold chain, worn every day.', score: 'crimson_heiress' },
      { text: 'A tarnished locket, high at the throat.', score: 'thorned_muse' }
    ]
  }
];


function sessionId() {
  const key = 'oxblood_session_id';
  let value = localStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    localStorage.setItem(key, value);
  }
  return value;
}

async function subscribeToNewsletter(payload: {
  email: string;
  market: Market;
  source: string;
  archetype?: ArchetypeKey | null;
}) {
  const response = await fetch('/api/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: payload.email.trim().toLowerCase(),
      market: payload.market,
      source: payload.source,
      archetype: payload.archetype || null,
      consent: true,
      sessionId: sessionId()
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The request failed.');
  return data;
}

function track(type: string, meta: Record<string, unknown> = {}) {
  try {
    navigator.sendBeacon?.(
      '/api/event',
      new Blob([JSON.stringify({ type, sessionId: sessionId(), path: location.pathname, meta })], {
        type: 'application/json'
      })
    );
  } catch {}
}

function Header() {
  const [open, setOpen] = useState(false);
  const nav = [
    ['The Code', 'code'],
    ['Quiz', 'quiz'],
    ['Journal', 'journal'],
    ['Dispatch', 'dispatch']
  ];

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[rgba(198,161,91,.16)] bg-[rgba(11,10,8,.82)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button onClick={() => go('home')} className="text-left">
          <div className="font-display text-sm tracking-[.28em] text-[#EDE4D0]">THE OXBLOOD EDIT</div>
          <div className="text-[10px] uppercase tracking-[.25em] text-[#C6A15B]">True elegance does not shout</div>
        </button>

        <nav className="hidden items-center gap-7 md:flex">
          {nav.map(([label, id]) => (
            <button key={id} onClick={() => go(id)} className="text-xs uppercase tracking-[.22em] text-[#A99C86] transition hover:text-[#EDE4D0]">
              {label}
            </button>
          ))}
          <button onClick={() => go('dispatch')} className="btn !min-h-0 !px-4 !py-3">Join</button>
        </nav>

        <button onClick={() => setOpen(!open)} className="md:hidden">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[rgba(198,161,91,.16)] bg-[#0B0A08] px-4 py-4 md:hidden">
          {nav.map(([label, id]) => (
            <button key={id} onClick={() => go(id)} className="block w-full py-3 text-left text-xs uppercase tracking-[.22em] text-[#EDE4D0]">
              {label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pt-28 sm:pt-32">
      <div className="candle right-[-8rem] top-[-6rem]" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-[1.08fr_.92fr] lg:px-8 lg:pb-28">
        <div className="reveal">
          <div className="mb-5 inline-flex border border-[rgba(198,161,91,.28)] bg-[rgba(25,21,18,.72)] px-3 py-2 text-[10px] uppercase tracking-[.25em] text-[#C6A15B]">
            Dark elegance · US / UK editorial desk
          </div>
          <div className="premium-rule mb-7 max-w-[14rem]"></div>
          <h1 className="font-headline max-w-4xl text-5xl leading-[.94] tracking-[-.035em] text-[#F8F2E7] sm:text-7xl lg:text-8xl">
            Dress like a secret.
          </h1>
          <p className="mt-6 max-w-2xl text-[15px] leading-8 text-[#D8CCB7] sm:text-lg sm:leading-9">
            The Oxblood Edit is a media desk for women building a dark, polished, recognisable wardrobe:
            gothic old money without costume, vamp beauty without noise, and a buying system that stops the February collapse.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button className="btn" onClick={() => document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })}>
              Take the quiz <ArrowRight size={16} />
            </button>
            <button className="btn secondary" onClick={() => document.getElementById('code')?.scrollIntoView({ behavior: 'smooth' })}>
              Read The Code
            </button>
          </div>
          <div data-stat className="mt-8 grid max-w-2xl grid-cols-3 border-y border-[rgba(198,161,91,.18)] py-5">
            {[
              ['4', 'Villainess archetypes'],
              ['12', 'Core wardrobe pieces'],
              ['21', 'Outfit formulas']
            ].map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-2xl text-[#C6A15B]">{n}</div>
                <div className="mt-1 text-[10px] uppercase tracking-[.18em] text-[#A99C86]">{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card reveal overflow-hidden p-3">
          <div className="editorial-img" />
          <div className="grid grid-cols-5 gap-1 p-3">
            {['#6E1423', '#0B0A08', '#EDE4D0', '#C6A15B', '#3A3030'].map((c) => (
              <div key={c} className="h-9" style={{ background: c }} />
            ))}
          </div>
          <div className="px-3 pb-4 text-xs leading-6 text-[#A99C86]">
            Visual rule: one loud thing. Candlelight. Oxblood against black. Parchment where the eye needs relief.
          </div>
        </div>
      </div>
    </section>
  );
}

function NewsletterForm({ source, archetype }: { source: string; archetype?: ArchetypeKey | null }) {
  const [email, setEmail] = useState('');
  const [market, setMarket] = useState<Market>('US');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    const confirmed = new URLSearchParams(window.location.search).get('confirmed');
    if (confirmed === 'ok') setStatus('confirmed');
    if (confirmed === 'already') setStatus('already');
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email.includes('@')) {
      setStatus('error');
      setError('Enter a valid email address.');
      return;
    }
    if (!consent) {
      setStatus('error');
      setError('Tick the consent box first.');
      return;
    }

    try {
      setStatus('submitting');
      const data = await subscribeToNewsletter({ email, market, source, archetype });
      setStatus(data.already ? 'already' : 'pending');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Something failed.');
    }
  }

  if (['pending', 'already', 'confirmed'].includes(status)) {
    return (
      <div className="card border-[#C6A15B] p-6 text-center">
        <Check className="mx-auto mb-3 text-[#C6A15B]" />
        <div className="font-display text-sm uppercase tracking-[.2em] text-[#EDE4D0]">
          {status === 'pending' && 'One more step'}
          {status === 'already' && 'Already with us'}
          {status === 'confirmed' && 'Your place is confirmed'}
        </div>
        <p className="mt-3 text-sm leading-6 text-[#A99C86]">
          {status === 'pending'
            ? 'We sent a confirmation email. Click the button inside and the letters begin.'
            : 'The desk has your address. The next letter arrives on Sunday.'}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" type="email" />
        <button className="btn" disabled={status === 'submitting'}>{status === 'submitting' ? 'Sending...' : 'Join the dispatch'}</button>
      </div>
      <div className="flex gap-2">
        {(['US', 'UK'] as Market[]).map((m) => (
          <button type="button" key={m} onClick={() => setMarket(m)} className={`border px-3 py-2 text-xs uppercase tracking-[.18em] ${market === m ? 'border-[#C6A15B] text-[#EDE4D0]' : 'border-[rgba(198,161,91,.18)] text-[#A99C86]'}`}>
            {m}
          </button>
        ))}
      </div>
      <label className="flex items-start gap-3 text-xs leading-5 text-[#A99C86]">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#6E1423]" />
        <span>Yes, send me The Sunday Dispatch and tell me when The Oxblood Code opens. One letter a week. Unsubscribe in one click.</span>
      </label>
      {status === 'error' && <div className="text-sm text-[#C6A15B]">{error}</div>}
    </form>
  );
}

function ProductSection() {
  return (
    <section id="code" className="border-y border-[rgba(198,161,91,.16)] bg-[rgba(237,228,208,.035)] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
        <div className="card p-6 sm:p-8 reveal">
          <div className="aspect-[4/5] border border-[rgba(198,161,91,.25)] bg-[#0B0A08] p-8">
            <div className="flex h-full flex-col justify-between border border-[rgba(237,228,208,.16)] p-6 text-center">
              <div className="text-[10px] uppercase tracking-[.3em] text-[#C6A15B]">The Oxblood Edit</div>
              <div>
                <div className="font-display text-4xl leading-tight text-[#EDE4D0]">THE OXBLOOD CODE</div>
                <div className="mt-4 font-headline italic text-xl text-[#CFC3AD]">FW2026 Edition</div>
              </div>
              <div className="text-xs uppercase tracking-[.22em] text-[#A99C86]">12 pieces · 21 formulas · 30 days</div>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4 text-xs uppercase tracking-[.28em] text-[#C6A15B]">First paid edition · $27</div>
          <h2 className="font-headline text-4xl leading-tight text-[#F8F2E7] sm:text-6xl">
            The wardrobe method beneath the whole media desk.
          </h2>
          <p className="mt-6 max-w-2xl text-base leading-8 text-[#CFC3AD]">
            Forty pages: the five-colour strip, the twelve-piece capsule with its buying order,
            twenty-one outfit formulas, the Fit File, and three honest budgets for every key piece.
            It is being written now. It is not for sale yet, and we will not pretend otherwise.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              ['Five-colour strip', 'Oxblood, jet, parchment, antique gold and the grey that holds them together.'],
              ['Twelve-piece capsule', 'Specified by cut, fabric, weight and length, not brand names.'],
              ['Twenty-one formulas', 'Outfits written as equations you can execute at 7am.'],
              ['The Fit File', 'Shoulders, hems, GSM and the alterations that make mid-price read expensive.']
            ].map(([title, body]) => (
              <div key={title} className="card p-5">
                <div className="font-display text-sm uppercase tracking-[.18em] text-[#EDE4D0]">{title}</div>
                <p className="mt-2 text-sm leading-6 text-[#A99C86]">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 card p-5">
            <div className="mb-4 flex items-center gap-2 text-sm uppercase tracking-[.2em] text-[#C6A15B]">
              <Mail size={16} /> Waitlist
            </div>
            <NewsletterForm source="product_waitlist" />
          </div>
        </div>
      </div>
    </section>
  );
}

function QuizSection() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<ArchetypeKey | null>(null);

  const progress = Math.round((answers.length / questions.length) * 100);

  function choose(index: number) {
    const next = [...answers, index];
    setAnswers(next);

    if (next.length === questions.length) {
      const scores: Record<ArchetypeKey, number> = {
        velvet_widow: 0,
        library_siren: 0,
        crimson_heiress: 0,
        thorned_muse: 0
      };

      next.forEach((choice, i) => {
        const key = questions[i].options[choice].score;
        scores[key] += i === 1 || i === 4 ? 2 : 1;
      });

      const winner = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0] as ArchetypeKey;
      setResult(winner);
      track('quiz_completed', { archetype: winner });

      fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionId(), archetype: winner, scores, answers: next, market: 'US' })
      }).catch(() => {});
    } else {
      setStep(step + 1);
    }
  }

  function restart() {
    setStep(0);
    setAnswers([]);
    setResult(null);
  }

  return (
    <section id="quiz" className="py-20 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <div className="mb-4 text-xs uppercase tracking-[.28em] text-[#C6A15B]">The Villainess Quiz</div>
          <h2 className="font-headline text-4xl text-[#F8F2E7] sm:text-6xl">Which woman lives in your wardrobe?</h2>
          <p className="mx-auto mt-5 max-w-2xl text-[#CFC3AD]">
            Six questions. Four verdicts. The result becomes your entry point into the desk.
          </p>
        </div>

        <div className="card p-5 sm:p-8">
          {!result ? (
            <>
              <div className="mb-6 h-1 bg-[rgba(237,228,208,.12)]">
                <div className="h-1 bg-[#6E1423] transition-all" style={{ width: `${progress}%` }} />
              </div>
              <div className="text-xs uppercase tracking-[.22em] text-[#C6A15B]">Question {step + 1} of {questions.length}</div>
              <h3 className="mt-4 font-headline text-3xl leading-tight text-[#EDE4D0]">{questions[step].q}</h3>
              <div className="mt-8 grid gap-3">
                {questions[step].options.map((option, i) => (
                  <button
                    key={option.text}
                    onClick={() => choose(i)}
                    className="quiz-option group border border-[rgba(198,161,91,.18)] bg-[rgba(11,10,8,.55)] p-5 text-left text-[#D8CCB7] hover:border-[#C6A15B] hover:bg-[rgba(110,20,35,.18)]"
                  >
                    <span className="flex items-center justify-between gap-5">
                      <span>{option.text}</span>
                      <ChevronRight className="shrink-0 text-[#C6A15B] opacity-40 transition group-hover:translate-x-1 group-hover:opacity-100" size={18} />
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr]">
              <div className="border border-[rgba(198,161,91,.18)] p-6">
                <div className="mb-4 text-xs uppercase tracking-[.24em] text-[#C6A15B]">Your verdict</div>
                <h3 className="font-display text-3xl leading-tight text-[#F8F2E7]">{archetypes[result].name}</h3>
                <p className="mt-3 font-headline text-xl italic text-[#CFC3AD]">{archetypes[result].line}</p>
                <div className="mt-6 grid grid-cols-5 gap-1">
                  {archetypes[result].palette.map((c) => <div key={c} className="h-10" style={{ background: c }} />)}
                </div>
                <button onClick={restart} className="btn secondary mt-6 w-full">Retake quiz</button>
              </div>
              <div>
                <p className="text-lg leading-8 text-[#EDE4D0]">{archetypes[result].verdict}</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="card p-5">
                    <div className="text-xs uppercase tracking-[.2em] text-[#C6A15B]">Refusal</div>
                    <p className="mt-3 text-sm leading-6 text-[#A99C86]">{archetypes[result].refusal}</p>
                  </div>
                  <div className="card p-5">
                    <div className="text-xs uppercase tracking-[.2em] text-[#C6A15B]">First move</div>
                    <p className="mt-3 text-sm leading-6 text-[#A99C86]">{archetypes[result].firstMove}</p>
                  </div>
                </div>
                <div className="mt-6 card p-5">
                  <div className="mb-4 text-xs uppercase tracking-[.2em] text-[#C6A15B]">Send the verdict to the desk</div>
                  <NewsletterForm source="quiz_result" archetype={result} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function EditorialPillars() {
  const pillars = [
    [Moon, 'Dark elegance', 'A wardrobe that reads composed, not theatrical.'],
    [Gem, 'Gothic old money', 'Polish, weight, tailoring and the refusal of obvious logos.'],
    [ShieldCheck, 'Fit discipline', 'Shoulders, hems, GSM, alterations and pieces that survive trend cycles.'],
    [PenLine, 'Commercial editorial', 'Every article must grow the list, sell the Code or create affiliate intent.']
  ];

  return (
    <section id="edit" className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(([Icon, title, body]) => {
            const I = Icon as typeof Moon;
            return (
              <div key={String(title)} className="card p-6 transition hover:-translate-y-1 hover:border-[#C6A15B]">
                <I className="mb-5 text-[#C6A15B]" />
                <div className="font-display text-sm uppercase tracking-[.2em] text-[#EDE4D0]">{String(title)}</div>
                <p className="mt-3 text-sm leading-6 text-[#A99C86]">{String(body)}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


function AffiliateSection() {
  function clickAffiliate() {
    track('affiliate_click', {
      url: affiliatePick.url,
      placement: 'homepage_oxblood_find'
    });
  }

  return (
    <section id="affiliate-edit" className="border-y border-[rgba(198,161,91,.16)] bg-[rgba(237,228,208,.025)] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:px-8">
        <div>
          <div className="mb-4 text-xs uppercase tracking-[.28em] text-[#C6A15B]">{affiliatePick.eyebrow}</div>
          <h2 className="font-headline text-4xl leading-[1.02] tracking-[-.02em] text-[#F8F2E7] sm:text-6xl">
            A piece worth opening in another tab.
          </h2>
          <p className="mt-6 max-w-2xl text-[15px] leading-8 text-[#D8CCB7] sm:text-lg sm:leading-9">
            {affiliatePick.description}
          </p>

          <div className="mt-8 card p-5 sm:p-6">
            <div className="mb-3 font-display text-sm uppercase tracking-[.2em] text-[#EDE4D0]">
              {affiliatePick.title}
            </div>
            <p className="text-sm leading-7 text-[#A99C86]">
              Buy only if it solves a real wardrobe problem: colour, texture, proportion or a missing statement piece. No random aesthetic spending.
            </p>
            <a
              href={affiliatePick.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              onClick={clickAffiliate}
              className="btn mt-6 w-full sm:w-auto"
            >
              View the Etsy find <ExternalLink size={15} />
            </a>
            <p className="mt-4 text-[11px] leading-5 text-[#8F8370]">
              {affiliatePick.disclosure}
            </p>
          </div>
        </div>

        <div className="affiliate-video card overflow-hidden">
          {affiliatePick.videoUrl ? (
            <video
              src={affiliatePick.videoUrl}
              autoPlay
              muted
              loop
              playsInline
              controls
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="affiliate-video-placeholder">
              <div className="affiliate-video-frame">
                <div className="text-[10px] uppercase tracking-[.3em] text-[#C6A15B]">Video slot</div>
                <div className="mt-5 font-headline text-3xl italic leading-tight text-[#F8F2E7]">
                  Add the product video here.
                </div>
                <p className="mt-5 text-sm leading-7 text-[#A99C86]">
                  Send the public video URL or upload the file, and this frame becomes the moving product visual.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Journal() {
  return (
    <section id="journal" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 text-xs uppercase tracking-[.28em] text-[#C6A15B]">The Journal</div>
            <h2 className="font-headline text-4xl leading-[1.02] tracking-[-.02em] text-[#F8F2E7] sm:text-6xl">
              Editorial assets, not posts.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-[#A99C86]">
            Written to rank, to pin and to sell. Every piece ends at the same place: the list, then The Oxblood Code.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {articles.map((a, i) => (
            <a key={a.slug} href={`/journal/${a.slug}`} className="cover group block">
              <div className="cover-frame">
                <img src={a.heroPortrait} alt={a.heroAlt} loading="lazy" className="cover-img" />
                <div className="cover-wash" />
                <div className="cover-body">
                  <div className="mb-3 flex items-center gap-3 text-[10px] uppercase tracking-[.26em] text-[#C6A15B]">
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <span className="h-px w-6 bg-[rgba(198,161,91,.55)]" />
                    <span>{a.section}</span>
                  </div>
                  <h3 className="font-headline text-[26px] leading-[1.08] text-[#F8F2E7]">{a.title}</h3>
                  <p className="cover-dek">{a.dek}</p>
                  <span className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[.24em] text-[#C6A15B]">
                    Read the piece <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Dispatch() {
  return (
    <section id="dispatch" className="relative overflow-hidden border-y border-[rgba(198,161,91,.16)] py-20 sm:py-28">
      <div className="candle left-[-12rem] top-[4rem]" />
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="card p-6 sm:p-10 lg:p-14">
          <Mail className="mx-auto mb-5 text-[#C6A15B]" />
          <div className="mb-3 text-xs uppercase tracking-[.28em] text-[#C6A15B]">The Sunday Dispatch</div>
          <h2 className="font-headline text-4xl leading-tight text-[#F8F2E7] sm:text-6xl">
            One letter. Every Sunday.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#CFC3AD]">
            On dark dressing, the pieces worth the money, the ones that are not, and the hour The Oxblood Code opens at $27.
          </p>
          <div className="mx-auto mt-8 max-w-xl text-left">
            <NewsletterForm source="dispatch_section" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[rgba(198,161,91,.16)] py-12">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 text-sm text-[#A99C86] sm:px-6 lg:grid-cols-[1.2fr_.8fr_.8fr] lg:px-8">
        <div>
          <div className="font-display text-lg tracking-[.25em] text-[#EDE4D0]">THE OXBLOOD EDIT</div>
          <p className="mt-4 max-w-md leading-7">
            A dark elegance media desk for women in the US and UK. Built to become a commercial editorial property:
            newsletter, digital editions, affiliate curation and seasonal guides.
          </p>
        </div>
        <div>
          <div className="mb-4 text-xs uppercase tracking-[.22em] text-[#C6A15B]">Desk</div>
          <div className="space-y-2">
            <button onClick={() => document.getElementById('code')?.scrollIntoView({ behavior: 'smooth' })}>The Oxblood Code</button><br />
            <button onClick={() => document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })}>Villainess Quiz</button><br />
            <button onClick={() => document.getElementById('journal')?.scrollIntoView({ behavior: 'smooth' })}>Journal</button>
          </div>
        </div>
        <div>
          <div className="mb-4 text-xs uppercase tracking-[.22em] text-[#C6A15B]">Compliance</div>
          <p className="leading-7">
            Affiliate links will be marked clearly. The Code is not for sale until the finished PDF exists.
            No false credentials, no fake reviews, no invented testing claims.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    track('page_view', { title: document.title });
  }, []);

  const confirmed = useMemo(() => new URLSearchParams(window.location.search).get('confirmed'), []);

  return (
    <div className="grain min-h-screen">
      <Header />
      {confirmed === 'error' && (
        <div className="fixed bottom-4 left-4 right-4 z-50 border border-[#C6A15B] bg-[#0B0A08] p-4 text-sm text-[#EDE4D0] sm:left-auto sm:w-96">
          Confirmation failed. Try subscribing again.
        </div>
      )}
      <main>
        <Hero />
        <EditorialPillars />
        <ProductSection />
        <QuizSection />
        <AffiliateSection />
        <Journal />
        <Dispatch />
      </main>
      <Footer />
    </div>
  );
}
