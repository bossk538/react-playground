import React, { useState } from 'react';
import { noteLengths } from './utils';
import { Row } from './Row';
import { Button } from '/src/components/Button';
import './style.css';
import * as s from './MusicXMLPlayer.css';

export const NoteEntry = ({ len, handleNote, index, note }) => {
  const [type, setType] = useState(len.type)
  const [dots, setDots] = useState(len.dots);
  const [octave, setOctave] = useState(len.octave);
  const [hasRest, setHasRest] = useState(len.hasRest);
  const [restType, setRestType] = useState(len.restType);
  const [restDots, setRestDots] = useState(len.restDots);

  return (
    <section className={s.panel}>
      <h3>{index + 1}: {note}</h3>
      <label>
        Note type:
        <select value={type} onChange={e => setType(Number(e.target.value))}>
          { noteLengths.map(({ name }, idx) => (<option key={idx} value={idx}>{name}</option>)) }
        </select>
      </label>
      <label>
        Dots:
        <input type="number" value={dots} onChange={e => setDots(e.target.value)} />
      </label>
      <label>
        Octave:
        <input type="number" value={octave} onChange={e => setOctave(e.target.value)} />
      </label>
      <label>
        Initial rest:
        <input type="checkbox" value={hasRest} onChange={e => setHasRest(e.target.checked)} />
      </label>
      <label>
        Rest Note type:
        <select value={restType} onChange={e => setRestType(Number(e.target.value))}>
          { noteLengths.map(({ name }, idx) => (<option key={idx} value={idx}>{name}</option>)) }
        </select>
      </label>
      <label>
        Rest Dots:
        <input type="number" value={restDots} onChange={e => setRestDots(e.target.value)} />
      </label>
      <Button size="small" onClick={() => handleNote({ octave, type, dots, hasRest, restType, restDots, index })}>Set</Button>
    </section>
  );
};
