import { useState } from 'react';
import { OutLink } from '../app/OutLink';
import { markActivityDone } from '../progress/store';
import styles from './Lab.module.css';
import { ComicStrip } from './ComicStrip';
import { mythById } from '../pages/mythData';

export function HorusSetComic({ activityId }: { activityId: string }) {
  const [finished, setFinished] = useState(false);

  return (
    <div className={styles.lab}>
      <p className={styles.question}>為什麼艾德夫神殿到處都是老鷹？</p>
      <ComicStrip
        panels={mythById.get('horus-set')!.panels}
        finishLabel="到神殿找找看"
        finished={finished}
        onFinish={() => {
          setFinished(true);
          markActivityDone(activityId);
        }}
      />

      {finished && (
        <div className={styles.explain}>
          <p>
            艾德夫神殿就是獻給荷魯斯的。門口有黑色花崗岩的鷹像，外圍走廊的牆上刻著一整齣「荷魯斯的勝利」：
            荷魯斯一次次用長矛刺向變成小河馬的賽特。這齣戲以前每年都會在神殿裡演出。
          </p>
          <p>
            回到<OutLink to="/place/edfu">艾德夫</OutLink>的「找找看」，去牆上找那隻河馬。眼睛的符號可以在<OutLink to="/glyphs">象形文字小字典</OutLink>裡打勾。
          </p>
          <p>
            還想看更多？<OutLink to="/myths">📖 神話與小故事</OutLink>
          </p>
          <p>
            <span className={styles.tag}>神話</span> 這個故事流傳了幾千年，版本很多，細節常常不一樣。這裡是比較溫和的常見說法。
          </p>
        </div>
      )}
    </div>
  );
}
