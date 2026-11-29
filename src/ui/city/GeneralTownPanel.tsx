import { useState } from 'react';
import { bondConfig, giftOrder, gifts as giftDefs, type GiftId } from '../../data/bond';
import { buildings } from '../../data/buildings';
import { dialogue } from '../../data/dialogue';
import { getGeneral } from '../../data/generals';
import { strings } from '../../data/strings';
import {
  bondOf,
  bondProgress,
  canTalk,
  claimBlueprint,
  giveGift,
  isFavorite,
  pendingBlueprints,
  pendingScene,
  talk,
  type BondGain,
} from '../../engine/bond';
import type { BlueprintResult } from '../../engine/city';
import type { GameState } from '../../engine/state';
import { GeneralArt } from '../art/GeneralArt';
import { play as playSfx } from '../audio/audio';

const t = strings.townTalk;

interface Props {
  id: string;
  game: GameState;
  onChange: (update: (g: GameState) => GameState) => void;
  onScene: (level: number) => void;
}

function blueprintMessage(name: string, r: BlueprintResult): string {
  switch (r.kind) {
    case 'built':
      return t.built(name);
    case 'exp':
      return r.levelsGained > 0 ? t.levelUp(name, r.level) : t.exp(name, r.level, Math.round(r.exp * 100));
    case 'max':
      return t.max(name);
    case 'noSpace':
      return t.noSpace;
  }
}

/** Panel that opens when you tap a general walking through Heartstead. */
export function GeneralTownPanel({ id, game, onChange, onScene }: Props) {
  const g = getGeneral(id);
  const lines = dialogue[id];
  const [chat, setChat] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const bond = bondProgress(bondOf(game, id).xp);
  const now = Date.now();
  const scene = pendingScene(game, id);
  const proposal = pendingBlueprints(game, id).length > 0;

  const gainText = (gain: BondGain) => {
    if (gain.to > gain.from) playSfx('levelUp');
    return gain.to > gain.from ? t.bondUp(gain.to) : t.gained(gain.gained);
  };

  const doTalk = () => {
    const gain = talk(game, id, now);
    if (!gain) return;
    onChange((s) => talk(s, id, now)?.state ?? s);
    const pool = lines?.chats ?? [g.intro];
    setChat(pool[Math.floor((now / 1000) % pool.length)] ?? g.intro);
    setResult(gainText(gain));
  };

  const doAccept = () => {
    const r = claimBlueprint(game, id, now);
    if (!r) return;
    onChange((s) => claimBlueprint(s, id, now)?.state ?? s);
    setResult(blueprintMessage(buildings[r.building].name, r.result));
  };

  const doGift = (gift: GiftId) => {
    const r = giveGift(game, id, gift);
    if (!r) return;
    onChange((s) => giveGift(s, id, gift)?.state ?? s);
    setResult(`${r.favorite ? `${t.favorite} ` : ''}${gainText(r)}`);
  };

  const minutesLeft = Math.ceil((bondConfig.talkCooldownMs - (now - bondOf(game, id).lastTalk)) / 60000);
  const owned = giftOrder.filter((gift) => (game.gifts[gift] ?? 0) > 0);

  return (
    <div className="gp">
      <div className="gp-head">
        <span className="gp-card">
          <GeneralArt id={id} variant="card" expression={chat ? 'happy' : 'neutral'} />
        </span>
        <div style={{ flex: 1 }}>
          <h3>{g.name}</h3>
          <div className="gp-bond">
            <span>{t.bond(bond.level)}</span>
            {bond.needed > 0 && (
              <span className="bar">
                <span style={{ width: `${(bond.into / bond.needed) * 100}%` }} />
              </span>
            )}
          </div>
        </div>
      </div>

      {scene !== null && (
        <div className="gp-section">
          <button type="button" className="btn-seal" onClick={() => onScene(scene)}>
            {t.story}
          </button>
        </div>
      )}

      {proposal && lines && (
        <div className="gp-section">
          <h4>{t.proposal}</h4>
          <p className="gp-quote">{lines.proposal}</p>
          <button type="button" className="btn-seal" onClick={doAccept}>
            {t.accept}
          </button>
        </div>
      )}

      <div className="gp-section">
        {chat && <p className="gp-quote">{chat}</p>}
        {canTalk(game, id, now) ? (
          <button type="button" className="btn-small" onClick={doTalk}>
            {t.talk}
          </button>
        ) : (
          <p className="gp-note">{t.talkAgain(Math.max(1, minutesLeft))}</p>
        )}
      </div>

      <div className="gp-section">
        <h4>{t.gift}</h4>
        {owned.length === 0 ? (
          <p className="gp-note">{t.noGifts}</p>
        ) : (
          <div className="gp-gifts">
            {owned.map((gift) => (
              <button
                key={gift}
                type="button"
                className={`gp-gift${isFavorite(id, gift) ? ' is-fav' : ''}`}
                onClick={() => doGift(gift)}
              >
                <span>
                  {isFavorite(id, gift) ? '♥ ' : ''}
                  {giftDefs[gift].name}
                </span>
                <strong>×{game.gifts[gift]}</strong>
              </button>
            ))}
          </div>
        )}
      </div>

      {result && <p className="gp-result">{result}</p>}
    </div>
  );
}
