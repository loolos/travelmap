import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { OutLink } from "../app/OutLink";
import { markActivityDone } from "../progress/store";
import { assetById, assetUrl } from "../data/content";
import {
  goodById,
  goods,
  scene,
  shelves,
  START,
  type Good,
} from "../games/bargain";
import { souvenirNoteId } from "../data/souvenirs";
import lab from "./Lab.module.css";
import styles from "./Hotspot.module.css";
import tiles from "../pages/CollectionPage.module.css";

const GRADE = ["沒買成", "多付了", "還不錯", "高手！"];
const photo = (g: Good) =>
  g.assetId && assetById.get(g.assetId) ? assetUrl(g.assetId) : undefined;

/** Khan el-Khalili haggling: pick something to buy, then pick what to say and see how it ends. */
export function BargainLab({ activityId }: { activityId: string }) {
  // ?good=<id> (from 紀念品圖鑑) starts with that item.
  const [params] = useSearchParams();
  const [good, setGood] = useState<Good | null>(
    () => goodById.get(params.get("good") ?? "") ?? null,
  );
  const [round, setRound] = useState(0);
  return good ? (
    <Haggle
      key={`${good.id}:${round}`}
      good={good}
      activityId={activityId}
      onAgain={() => setRound((r) => r + 1)}
      onPick={() => setGood(null)}
    />
  ) : (
    <div className={lab.lab}>
      <p className={lab.question}>在市集想買什麼？</p>
      <p className={lab.how}>
        <OutLink to="/notes/souvenirs">📖 紀念品圖鑑：砍價後行情</OutLink>
      </p>
      {shelves.map((shelf) => (
        <section key={shelf}>
          <h3 className={lab.how} style={{ margin: "4px 0 6px" }}>
            {shelf}
          </h3>
          <ul className={tiles.grid}>
            {goods
              .filter((g) => g.shelf === shelf)
              .map((g) => {
                const src = photo(g);
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      className={tiles.tile}
                      onClick={() => setGood(g)}
                    >
                      {src ? (
                        <img
                          className={tiles.thumb}
                          src={src}
                          alt=""
                          loading="lazy"
                        />
                      ) : (
                        <span className={tiles.icon} aria-hidden="true">
                          {g.icon}
                        </span>
                      )}
                      <span className={tiles.name}>{g.name}</span>
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Haggle({
  good,
  activityId,
  onAgain,
  onPick,
}: {
  good: Good;
  activityId: string;
  onAgain: () => void;
  onPick: () => void;
}) {
  // A new random game (price, seller, question, wording) each time this mounts.
  const [game] = useState(() => scene(good));
  const { nodes, prices: p, persona } = game;
  const [id, setId] = useState(START);
  const [log, setLog] = useState<string[]>([]);
  const n = nodes[id];
  const go = (label: string, next: string) => {
    setLog((l) => [...l, label]);
    setId(next);
    if (!nodes[next].choices?.length) markActivityDone(activityId);
  };
  const end = !n.choices?.length;
  const src = photo(good);
  const asset = good.assetId ? assetById.get(good.assetId) : undefined;
  return (
    <div className={lab.lab}>
      <p className={lab.question}>
        {good.icon} {good.name}
      </p>
      {src && (
        <figure style={{ margin: "0 0 8px" }}>
          <img
            src={src}
            alt={asset?.alt ?? good.name}
            style={{
              display: "block",
              width: "100%",
              maxHeight: 200,
              objectFit: "cover",
              borderRadius: 12,
            }}
          />
          {asset?.credit && (
            <figcaption
              style={{
                fontSize: "calc(11px * var(--fs))",
                color: "var(--muted)",
                marginTop: 2,
              }}
            >
              {asset.kind === "illustration"
                ? "示意圖"
                : `📷 ${asset.credit}（${asset.license}）`}
            </figcaption>
          )}
        </figure>
      )}
      <div className={styles.card} aria-live="polite">
        {log.length > 0 && (
          <p
            style={{
              color: "var(--muted)",
              fontSize: "calc(13px * var(--fs))",
              marginBottom: 6,
            }}
          >
            你：{log[log.length - 1]}
          </p>
        )}
        <p>🧔 {n.say}</p>
        {n.info && (
          <p
            style={{
              marginTop: 6,
              fontSize: "calc(14px * var(--fs))",
              color: "var(--muted)",
            }}
          >
            ℹ️ {n.info}
          </p>
        )}
        {n.ask && !end && (
          <p style={{ marginTop: 6 }}>
            目前開價：<b>${n.ask}</b>
          </p>
        )}
      </div>
      {!end && (
        <div className={styles.cards}>
          {n.choices!.map((c) => (
            <button
              key={c.next + c.label}
              type="button"
              className={styles.evidence}
              onClick={() => go(c.label, c.next)}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      {end && (
        <>
          <div className={lab.result}>
            <div>
              <strong>{GRADE[n.grade ?? 0]}</strong>
              <span>結果</span>
            </div>
            <div>
              <strong>${p.value}</strong>
              <span>真實價值（開價 ${p.open}）</span>
            </div>
          </div>
          <div className={lab.explain}>
            <p>{n.lesson}</p>
            <p>
              這次遇到<strong>{persona.label}</strong>，開價是真實價值的{" "}
              {Math.round(p.open / p.value)} 倍左右。
              {good.name}大約行情 ${good.fair[0]}–{good.fair[1]}
              {good.estimate ? "（粗估）" : ""}。
            </p>
            <p>
              <OutLink to={`/notes/souvenirs?item=${souvenirNoteId(good)}`}>
                📖 在紀念品圖鑑看{good.name}
              </OutLink>
            </p>
            <p>💡 {good.tip}</p>
            <p>
              議價小抄：先逛再買、準備小鈔、微笑說「La,
              shukran（不用，謝謝）」。談好價錢就要買，反悔很失禮。
            </p>
            <p
              style={{
                fontSize: "calc(13px * var(--fs))",
                color: "var(--muted)",
              }}
            >
              行情參考 2026 年開羅市集購物指南，以 1 美元約 50
              埃及鎊換算，實際付款多半用埃及鎊。
            </p>
          </div>
          <div className={lab.actions}>
            <button type="button" onClick={onAgain}>
              再談一次
            </button>
            <button type="button" className={lab.primary} onClick={onPick}>
              換一樣
            </button>
          </div>
        </>
      )}
    </div>
  );
}
