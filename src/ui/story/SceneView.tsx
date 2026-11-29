import { useState } from 'react';
import type { Place } from '../../data/dialogue';
import { generalsById } from '../../data/generals';
import { storyCharacters, type StoryLine } from '../../data/story';
import { strings } from '../../data/strings';
import { GeneralArt } from '../art/GeneralArt';
import { PhaseIcon } from '../art/CardParts';
import { Backdrop } from './Backdrop';
import './story.css';

interface Props {
  place: Place;
  lines: StoryLine[];
  onDone: () => void;
}

/** Hooded silhouette for speakers who are not generals. */
function Silhouette({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 220" className="general-art art-portrait" aria-hidden>
      <path d="M30 220 C34 170 60 150 100 146 C140 150 166 170 170 220 Z" fill={color} opacity="0.92" />
      <path d="M56 100 C52 40 80 22 100 22 C120 22 148 40 144 100 C142 130 124 150 100 152 C76 150 58 130 56 100 Z" fill={color} />
      <ellipse cx="100" cy="98" rx="30" ry="34" fill="#141016" />
      <circle cx="88" cy="96" r="3.5" fill="#e8e2d6" opacity="0.8" />
      <circle cx="112" cy="96" r="3.5" fill="#e8e2d6" opacity="0.8" />
    </svg>
  );
}

const isSpeaker = (who: string) => who !== 'you' && who !== 'narrator';

/**
 * Visual-novel style scene: backdrop, up to two portraits (the speaker in
 * front, the other dimmed) and a dialogue box. Tap to advance, Skip to end.
 */
export function SceneView({ place, lines, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const line = lines[index]!;

  // The two most recent characters who have spoken so far, in order of first appearance.
  const seen: string[] = [];
  for (const l of lines.slice(0, index + 1)) if (isSpeaker(l.who) && !seen.includes(l.who)) seen.push(l.who);
  const onStage = seen.slice(-2);
  const moodOf = (who: string) =>
    [...lines.slice(0, index + 1)].reverse().find((l) => l.who === who)?.mood ?? 'neutral';

  const next = () => (index < lines.length - 1 ? setIndex(index + 1) : onDone());

  const name =
    line.who === 'you'
      ? strings.townTalk.governor
      : line.who === 'narrator'
        ? null
        : (generalsById[line.who]?.name ?? storyCharacters[line.who]?.name ?? line.who);
  const general = generalsById[line.who];

  return (
    <div className="scene" onClick={next} role="dialog" aria-modal>
      <Backdrop place={place} />
      {onStage.map((who, i) => {
        const pos = onStage.length === 1 ? 'is-center' : i === 0 ? 'is-left' : 'is-right';
        const active = who === line.who;
        return (
          <div key={who} className={`scene-portrait ${pos}${active ? '' : ' is-listening'}`}>
            {generalsById[who] ? (
              <GeneralArt key={moodOf(who)} id={who} variant="portrait" expression={moodOf(who)} />
            ) : (
              <Silhouette color={storyCharacters[who]?.color ?? '#777'} />
            )}
          </div>
        );
      })}
      <button
        type="button"
        className="btn-small scene-skip"
        onClick={(e) => {
          e.stopPropagation();
          onDone();
        }}
      >
        {strings.townTalk.skip}
      </button>
      <div className={`scene-box${line.who === 'narrator' ? ' is-narrator' : ''}`} key={index}>
        {name && (
          <span className="scene-name">
            {general && <PhaseIcon phase={general.phase} size={20} />} {name}
          </span>
        )}
        <p>{line.text}</p>
        <small>
          {index + 1}/{lines.length} · {strings.townTalk.tapToContinue}
        </small>
      </div>
    </div>
  );
}

/** Converts a Bond scene ('her' / 'you') into story lines for one general. */
export function bondLines(generalId: string, lines: { who: 'her' | 'you'; mood?: StoryLine['mood']; text: string }[]): StoryLine[] {
  return lines.map((l) => ({ ...l, who: l.who === 'her' ? generalId : 'you' }));
}
