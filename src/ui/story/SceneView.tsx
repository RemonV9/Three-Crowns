import { useState } from 'react';
import type { Scene } from '../../data/dialogue';
import { getGeneral } from '../../data/generals';
import { strings } from '../../data/strings';
import { GeneralArt } from '../art/GeneralArt';
import { PhaseIcon } from '../art/CardParts';
import { Backdrop } from './Backdrop';
import './story.css';

interface Props {
  generalId: string;
  scene: Scene;
  onDone: () => void;
}

/** Visual-novel style scene: backdrop, a large portrait and a dialogue box. Tap to advance. */
export function SceneView({ generalId, scene, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const g = getGeneral(generalId);
  const line = scene.lines[index]!;
  const herLine = line.who === 'her';
  // Keep her last expression while the Governor speaks.
  const mood = [...scene.lines.slice(0, index + 1)].reverse().find((l) => l.who === 'her')?.mood ?? 'neutral';

  const next = () => (index < scene.lines.length - 1 ? setIndex(index + 1) : onDone());

  return (
    <div className="scene" onClick={next} role="dialog" aria-modal>
      <Backdrop place={scene.place} />
      <div className={`scene-portrait${herLine ? '' : ' is-listening'}`}>
        <GeneralArt key={mood} id={g.id} variant="portrait" expression={mood} />
      </div>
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
      <div className="scene-box" key={index}>
        <span className="scene-name">
          {herLine ? (
            <>
              <PhaseIcon phase={g.phase} size={20} /> {g.name}
            </>
          ) : (
            strings.townTalk.governor
          )}
        </span>
        <p>{line.text}</p>
        <small>
          {index + 1}/{scene.lines.length} · {strings.townTalk.tapToContinue}
        </small>
      </div>
    </div>
  );
}
