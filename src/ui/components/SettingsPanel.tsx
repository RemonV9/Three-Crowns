import { useState } from 'react';
import { strings } from '../../data/strings';
import { getAudioPrefs, setAudioPrefs } from '../audio/audio';

interface Props {
  onClose: () => void;
  onResetTips: () => void;
}

export function SettingsPanel({ onClose, onResetTips }: Props) {
  const [audio, setAudio] = useState(getAudioPrefs);
  const t = strings.settings;
  const toggle = (key: 'music' | 'sound') => {
    const next = { ...audio, [key]: !audio[key] };
    setAudio(next);
    setAudioPrefs(next);
  };
  return (
    <div className="settings-backdrop" onClick={onClose}>
      <div className="settings panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal>
        <h3>{t.title}</h3>
        {(['music', 'sound'] as const).map((key) => (
          <button key={key} type="button" className={`settings-toggle${audio[key] ? ' is-on' : ''}`} onClick={() => toggle(key)}>
            <span>{t[key]}</span>
            <strong>{audio[key] ? t.on : t.off}</strong>
          </button>
        ))}
        <button type="button" className="btn-small" onClick={onResetTips}>
          {t.resetTips}
        </button>
        <p className="settings-note">{t.note}</p>
        <button type="button" className="btn-seal" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </div>
  );
}
