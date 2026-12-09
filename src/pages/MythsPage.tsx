import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { placeById } from '../data/content';
import { ComicStrip } from '../interactions/ComicStrip';
import lab from '../interactions/Lab.module.css';
import { mythById, mythPath, myths, type Myth } from './mythData';
import tiles from './CollectionPage.module.css';
import day from './DayPage.module.css';

/** 神話與小故事: a shelf of short comics; each opens as a tap-through strip. */
export function MythsPage() {
  const { mythId } = useParams();
  const myth = mythId ? mythById.get(mythId) : undefined;
  if (!myth || myth.activityId)
    return (
      <div>
        <p className={day.lead}>點一本，翻一則古埃及的故事</p>
        <ul className={tiles.grid}>
          {myths.map((m) => (
            <li key={m.id}>
              <Link to={mythPath(m)} className={`${tiles.tile} ${day.roleTile}`}>
                <span className={tiles.icon} aria-hidden="true">
                  {m.icon}
                </span>
                <span className={tiles.name}>
                  <strong>{m.title}</strong>
                  <br />
                  <span className={day.tag}>{m.kind}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  return <Story key={myth.id} myth={myth} />;
}

function Story({ myth }: { myth: Myth }) {
  const navigate = useNavigate();
  const [finished, setFinished] = useState(false);
  const shelf = myths.filter((m) => !m.activityId);
  const next = shelf[(shelf.indexOf(myth) + 1) % shelf.length];
  return (
    <div className={lab.lab}>
      <div className={day.head}>
        <button type="button" className={day.back} onClick={() => navigate('/myths', { replace: true })} aria-label="回故事書架">
          ‹
        </button>
        <h2 className={day.role}>
          {myth.icon} {myth.title}
        </h2>
      </div>
      <p className={lab.question}>{myth.question}</p>
      <ComicStrip panels={myth.panels} finishLabel="看完了" finished={finished} onFinish={() => setFinished(true)} />
      {finished && (
        <div className={lab.explain}>
          {myth.outro.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
          <p className={day.links}>
            {myth.placeIds.map((id) => {
              const p = placeById.get(id);
              return (
                p && (
                  <Link key={id} to={`/place/${id}`} className={day.chip}>
                    📍 {p.nameZh}
                  </Link>
                )
              );
            })}
            <Link to={mythPath(next)} replace className={day.chip}>
              {next.icon} 下一則：{next.title}
            </Link>
          </p>
          <p>
            <span className={lab.tag}>{myth.kind}</span>{' '}
            {myth.kind === '書與電影'
              ? '小說和電影仍受著作權保護，這裡只講幕後小事。'
              : '故事流傳了幾千年，版本很多，這裡是簡化過的常見說法。'}
          </p>
        </div>
      )}
    </div>
  );
}
