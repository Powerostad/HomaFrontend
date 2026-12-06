import { useEffect, useRef, useState } from 'react';
import { Armchair, Calendar, CalendarDays, Check, Clock, Coffee, Compass, Eye, Home, Layers, Palette, Search, Sofa, Wallet } from 'lucide-react';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { MOODS } from '@/pages/RoomRedesign/intake/studioOnboarding';
import { StylePhoto } from '@/pages/RoomRedesign/intake/StylePhoto';
import { StudioProgress } from '@/pages/RoomRedesign/intake/StudioProgress';
import '@/pages/RoomRedesign/intake/studio-home-intake.css';

const questions = [
  { title: 'برای کجا دنبال ایده می‌گردی؟', options: [
    ['کل خونه، اتاق به اتاق', Home], ['یکی از اتاق‌های خونه', Sofa],
    ['فقط برای انتخاب چند وسیله', Armchair], ['فعلاً فقط می‌خوام ایده بگیرم', Eye],
  ] },
  { title: 'کی می‌خوای خرید کنی؟', options: [
    ['همین هفته', Calendar], ['این ماه', CalendarDays], ['چند ماه دیگه', Clock], ['فعلاً عجله ندارم', Coffee],
  ] },
  { title: 'کجای کار برات سخت‌تره؟', options: [
    ['نمی‌دونم از کجا شروع کنم', Compass], ['جور کردن وسایل با هم', Palette],
    ['پیدا کردن مدل دلخواهم', Search], ['انتخاب با بودجه‌ای که دارم', Wallet],
  ] },
  { title: 'چطور راحت‌تر انتخاب می‌کنی؟', options: [
    ['چند گزینه رو مقایسه کنم', Layers], ['اول توی اتاقم ببینمش', Eye],
    ['از وسایل فعلی‌ام شروع کنم', Sofa], ['هما یه گزینه پیشنهاد بده', Check],
  ] },
] as const;

// Each pair shows the same type of room. The column maps to a Studio mood.
const pairs = [
  { row: 1, columns: [0, 2] }, { row: 0, columns: [1, 3] },
  { row: 2, columns: [0, 1] }, { row: 1, columns: [3, 1] }, { row: 0, columns: [2, 0] },
];
export type StudioAnswers = { choices: (number | null)[]; looks: (number | null)[] };
export function summarizeAnswers({ choices, looks }: StudioAnswers) {
  const preferences = choices.flatMap((choice, index) => choice == null ? [] : [questions[index].options[choice][0]]);
  const votes = MOODS.map((_, index) => looks.filter(value => value === index).length);
  const styles = MOODS.filter((_, index) => votes[index] > 0 && votes[index] === Math.max(...votes));
  return { preferences, styles };
}

export function ProfileQuestions({ answers, update, done, exit, resume }: {
  answers: StudioAnswers; update: (value: StudioAnswers) => void;
  done: () => void; exit: () => void; resume: boolean;
}) {
  const { siteText: copy, siteDirection, siteLocale } = useSiteTranslation();
  const [page, setPage] = useState(resume ? 4 + Math.max(0, answers.looks.length - 1) : 0);
  const heading = useRef<HTMLHeadingElement>(null);
  const pairIndex = page - questions.length;
  const pair = pairs[pairIndex];
  const browsing = answers.choices[0] === 3;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [page]);

  function answer(value: number | null) {
    const choices = [...answers.choices];
    choices[page] = value;
    if (page === 0 && value === 3) choices.length = 1;
    update({ ...answers, choices });
    setPage(page === 0 && value === 3 ? questions.length : page + 1);
  }
  function pick(value: number | null) {
    const looks = [...answers.looks];
    looks[pairIndex] = value;
    update({ ...answers, looks });
    if (pairIndex === pairs.length - 1) done();
    else setPage(page + 1);
  }

  return <main className="sf-questions" dir={siteDirection()}>
    <StudioProgress progress={Math.round(((page + 1) / (questions.length + pairs.length)) * 100)} label="پیشرفت تکمیل پروفایل"
      back={() => page === 0 ? exit() : setPage(page === 4 && browsing ? 0 : page - 1)} />
    <section className="sf-question" key={page}>
      <h1 ref={heading} tabIndex={-1}>{copy(pair ? 'کدوم فضا بیشتر به دلت می‌شینه؟' : questions[page].title)}</h1>
      {pair ? <>
        <span className="sf-counter">{copy('{{current}} از {{total}}', {
          current: (pairIndex + 1).toLocaleString(siteLocale()), total: pairs.length.toLocaleString(siteLocale()),
        })}</span>
        <div className="sf-pair">
          {pair.columns.map(col => <button key={col} type="button" aria-pressed={answers.looks[pairIndex] === col}
            aria-label={copy(MOODS[col].name)} onClick={() => pick(col)}>
            {pairIndex === 0
              ? <img src={'/images/home-story/style-' + (col === 0 ? 'modern' : 'classic') + '.webp'} alt="" />
              : <StylePhoto row={pair.row} col={col} label={copy(MOODS[col].name)} />}
          </button>)}
        </div>
        <p>{copy('روی عکسی بزن که بیشتر دوست داری.')}</p>
      </> : <div className="sf-options">
        {questions[page].options.map(([label, Icon], index) => <button key={label} type="button"
          aria-pressed={answers.choices[page] === index} onClick={() => answer(index)}>
          <Icon size={19} strokeWidth={1.55} aria-hidden="true" />{copy(label)}
          {answers.choices[page] === index && <Check size={17} />}
        </button>)}
      </div>}
    </section>
    <footer className="sf-foot">
      {pair && <button className="sf-primary" type="button" onClick={() => pick(null)}>{copy('هیچ‌کدوم، ادامه')}</button>}
      <button type="button" className="sf-skip" onClick={() => {
        if (pair) update({ ...answers, looks: answers.looks.slice(0, pairIndex) });
        else update({ choices: answers.choices.slice(0, page), looks: [] });
        done();
      }}>{copy('رد کردن سؤال‌های باقی‌مونده')}</button>
    </footer>
  </main>;
}
