import { Row } from './Row';

const _work = (title) => {
  const out = [];
  out.push(`<work>`);
  out.push(`<work-title>`);
  out.push(title);
  out.push(`</work-title>`);
  out.push(`</work>`);
  return out;
};

const _partList = (parts, meausre) => {
  const out = [];
  out.push(`<part-list>`);
  for (const part of parts) {
    out.push(`<score-part id="${ids[part]}">`);
    out.push(`
      <part-name>${part}</part-name>
      <score-instrument id="P1-I1">
        <instrument-name>Violin</instrument-name>
      </score-instrument>
      <midi-instrument id="P1-I1">
        <midi-channel>1</midi-channel>
        <midi-program>41</midi-program>
        <volume>100</volume>
      </midi-instrument>
    `);
    out.push(part);
    out.push(`</score-part>`);
  }
  out.push(`</part-list>`);
  return out;
};

const partList = ['Violin 1'];
const ids = {
  'Violin 1': 'P1',
  'Violin 2': 'P2',
  'Viola': 'P3',
  'Cello': 'P4'
};
export const noteLengths = [
  { type: 'breve', name: 'breve',   dur: [128,192,224,240] },
  { type: 1,       name: 'whole',   dur: [64,96,112,120] },
  { type: 2,       name: 'half',    dur: [32,48,56,60] },
  { type: 4,       name: 'quarter', dur: [16, 24,28,30] },
  { type: 8,       name: 'eighth',  dur: [8,12,14,15] },
  { type: 16,      name: '16th',    dur: [4,6,7] },
  { type: 32,      name: '32nd',    dur: [2,3] },
  { type: 64,      name: '64th',    dur: [1] },
];
const revNoteLengths = noteLengths.reduce((acc, curr) => {
  acc[curr.type] = curr;
  return acc;
}, {});

const _notes = (row, part, measure, program, row2, lengths, mapping) => {
  const out = [];
  const pitches = row.pitches();
  for (const t of program) {
    if (t === 'm5') {
      row.multiply(5);
    } else if (t === 'm7') {
      row.multiply(7);
    } else if (t === 'i') {
      row.invert();
    } else if (t === 'r') {
      row.reverse();
    } else if (t === 'X') {
      row.permute(mapping);
    } else if (t === 'c') {
      row.compose1(row2);
    } else if (/^-?\d+$/.test(t)) {
      row.transpose(Number(t));
    }  
  }
  for (let i = 0; i < pitches.length; i++) {
    const pitch = pitches[i];
    const pitchNum = Row.pitchNumber(pitch);
    const cfg = lengths[i];
    const type = noteLengths[cfg.type];
    const dur = type.dur[cfg.dots];

    if (cfg.hasRest) {
      const restType = noteLengths[cfg.restType];
      const restDur = restType.dur[cfg.restDots];
      out.push(`<note>`);
      out.push(`<rest />`);
      out.push(`<duration>${restDur}</duration>`);
      out.push(`<type>${restType.name}</type>`);
      for (let d = 0; d < cfg.restDots; d++) {
        out.push(`<dot />`);
      }
      out.push(`</note>`);
    }

    out.push(`<note>`);
    out.push(...Row.pitchXml(pitch));
    out.push(`<duration>${dur}</duration>`);
    out.push(`<voice>1</voice>`);
    out.push(`<type>${type.name}</type>`);
    for (let d = 0; d < cfg.dots; d++) {
      out.push(`<dot />`);
    }
    out.push(`<staff>1</staff>`);
    out.push(`</note>`);
  }
  return out;
};

const _part = (row, part, program, row2, nmeasures, lengths, mapping) => {
  const out = [];
  out.push(`<part id="${ids[part]}">`);
  for (let measure = 1; measure <= nmeasures; measure++) {
    out.push(`<measure number="${measure}">`);
    out.push(..._notes(row, part, measure, program, row2, lengths, mapping));
    out.push(`</measure>`);
  }
  out.push(`</part>`);
  return out;
};

export const foo = (row, text, row2, nmeasures, lengths, mapping) => {
  const program = text.split(' ');
  const out = [];
  out.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  out.push(`<score-partwise version="4.0">`);
  out.push(..._work('Untitled'));
  out.push(..._partList(partList));
  for (const part of partList) {
    out.push(..._part(row, part, program, row2, nmeasures, lengths, mapping));
  }
  out.push(`</score-partwise>`);
  return out.join('');
};

export const foo3 = (row) => {
  const notes = row.pitches().map(({ step, alter, octave }) => `
    <note>
      <staff>1</staff>
      <voice>1</voice>
      <type>1</type>
      <duration>1</duration>
      <pitch>
        <step>${step}</step>
        <alter>${alter}</alter>
        <octave>${octave}</octave>
      </pitch>
    </note>
  `);

  return `<?xml version="1.0" encoding="UTF-8"?>
    <score-partwise version="4.0">
      <part-name>C</part-name>
      <part-list>
        <score-part id="theToneRow">
          <midi-instrument id="P1-I1">
            <midi-channel>1</midi-channel>
            <midi-program>41</midi-program>
            <volume>100</volume>
          </midi-instrument>
        </score-part>
      </part-list>
      <part id="theToneRow">
        <measure>
          ${notes.join('')}
        </measure>
      </part>
    </score-partwise>`;
};

export const foo2 = (row) => {
  const notes = row.pitches().map(({ step, alter, octave }) => `
    <note>
      <pitch>
        <step>${step}</step>
        <alter>${alter}</alter>
        <octave>${octave}</octave>
      </pitch>
      <duration>16</duration>
      <voice>1</voice>
      <type>whole</type>
      <staff>1</staff>
    </note>
  `);
  return `<?xml version="1.0" encoding="UTF-8"?>
    <score-partwise version="4.0">
      <part-list>
        <score-part id="P1">
          <score-instrument id="theInstrument">
            <instrument-name>The Instrument</instrument-name>
          </score-instrument>
          <midi-instrument id="theInstrument">
            <midi-channel>1</midi-channel>
            <midi-program>41</midi-program>
            <volume>100</volume>
          </midi-instrument>
        </score-part>
      </part-list>
      <part id="P1">
        <measure number="1">
          ${notes.join('')}
        </measure>
      </part>
    </score-partwise>
  `;
};

export const foo4 = (program: string, row: Row, start: number, length: number) => {
  const step = 'C';
  const alter = 0;
  const octave = 4;
  const regex = /\s*(n+|t|r|\[\d+\]|m)(\++|-+|)(16?|2|4|8|32|64|breve|)(\.*)/gy;
  const out = [];
  let last = {};
  let consumed = 0;
  const pitches = row.pitches().slice(start);
  let currentMeasure = [];
  const measures = [currentMeasure];

  for (const match of program.matchAll(regex)) {
    const [token, rawType, plusMinus, matchedLength, dots] = match;
    consumed += token.length; // includes any leading whitespace

    const octaveChange = plusMinus.startsWith('-') ? -plusMinus.length : plusMinus.length;
    const length = matchedLength || last.length; // no length given: reuse the previous one
    if (!length) throw new Error(`"${token.trim()}" needs a length`);
    let pitchNumber = 0;
    let type = rawType;
    if (rawType.startsWith('[')) {
      type = 'n';
      pitchNumber = Number(rawType.replace(/\D/g, ''));
    } else if (rawType.startsWith('n')) {
      type = 'n';
      pitchNumber = rawType.length - 1;
    } else if (rawType === 't') {
      pitchNumber = last.pitchNumber;
    }

    if (pitchNumber >= length) throw new Error(`pitch number must be in range of 0 to ${length - 1}`);

    const result = {
      type,
      octaveChange,
      length,
      nDots: dots.length,
      pitchNumber,
    };

    if (type === 't') {
      if (!last.type) throw new Error('there is no note to tie to');
      if (last.type === 'r') throw new Error('you can\'t tie a rest');
      if (octaveChange !== 0) throw new Error('you can\'t change octave on a tie');
      last.tie = last.type === 'n' ? 'start' : 'middle';
    } else if (last.type === 't') {
      last.tie = 'end';
    }

    if (type === 'm') {
      if (currentMeasure.length === 0) throw new Error(`you can't have an empty measure`);
      currentMeasure = [];
      measures.push(currentMeasure);
    } else {
      currentMeasure.push(result);
    }
    last = result;
  }

  const rest = program.slice(consumed).trimStart();
  if (rest) {
    throw new Error(`Unexpected input at ${program.length - rest.length}: "${rest}"`);
  }
  if (last.type === 't') last.tie = 'end';

  const noteMap = ({ type, octaveChange, length, nDots, tie, pitchNumber }) => {
    let pitch = '<rest />';
    let tied = '';
    if (type === 'n' || type === 't') {
      const { step, alter, octave } = pitches[pitchNumber];
      pitch = `
            <pitch>
              <step>${step}</step>
              <alter>${alter}</alter>
              <octave>${octave + octaveChange}</octave>
            </pitch>`;
    }
    if (tie === 'start') {
      tied = `
            <tie type="start" />
            <notations>
              <tied type="start" />
            </notations>
      `;
    }
    if (type === 't') {
      if (tie === 'middle') {
        tied = `
              <tie type="stop" />
              <tie type="start" />
              <notations>
                <tied type="stop" />
                <tied type="start" />
              </notations>
        `;
      } else {
        tied = `
              <tie type="stop" />
              <notations>
                <tied type="stop" />
              </notations>
        `;
      }
    }
    const dots = Array.from({ length: nDots }).map(() => '<dot />').join('');
    const noteType = revNoteLengths[length];
    const duration = noteType.dur?.[dots] ?? 1;
    return `
          <note>${pitch}${dots}${tied}
            <duration>${duration}</duration>
            <type>${noteType.name ?? 'whole'}</type>
            <voice>1</voice>
            <staff>1</staff>
          </note>`;
  };

  const measureMap = (measure, index) => {
    const notes = measure.map(noteMap);
    let attributes = '';
    if (index === 0) {
      attributes = `
          <attributes>
            <divisions>8</divisions>
            <clef>
              <sign>G</sign>
              <line>2</line>
            </clef>
          </attributes>
	  `;
    }
    return `
        <measure number="${index + 1}">
	  ${attributes}
          ${notes.join('')}
        </measure>
    `;
  };

  const notes = measures.flat(1).map(noteMap);
  const part = measures.map(measureMap);

  return `<?xml version="1.0" encoding="UTF-8"?>
    <score-partwise version="4.0">
      <part-list>
        <score-part id="P1">
          <score-instrument id="theInstrument">
            <instrument-name>The Instrument</instrument-name>
          </score-instrument>
          <midi-instrument id="theInstrument">
            <midi-channel>1</midi-channel>
            <midi-program>41</midi-program>
            <volume>100</volume>
          </midi-instrument>
        </score-part>
      </part-list>
      <part id="P1">
        ${part}
      </part>
    </score-partwise>`;
};

const _rows = [
//'Composer', 'Piece', 'Starting Note', 'Pitch Classes (Relative to 0)', 'Structural Description',
  ['Arnold Schoenberg', 'Suite for Piano, Op. 25', 'E', '0 1 3 9 2 e 4 t 7 8 5 6', 'Landmark early row; structured so the final four notes can be reordered or transposed to spell out the B-A-C-H motif.'],
  ['Arnold Schoenberg', 'Variations for Orchestra, Op. 31', 'B♭', '0 2 1 9 e 0 4 7 8 3 5 6', 'Famous for strict hexachordal combinatoriality, allowing complex polyphonic layering without immediate pitch duplication.'],
  ['Arnold Schoenberg', 'Moses und Aron', 'A', '0 1 7 5 6 4 t 8 9 e 2 3', 'Driving force of the entire unfinished opera; highly recognized for its deep inversional symmetry.'],
  ['Arnold Schoenberg', 'Violin Concerto, Op. 36', 'A', '0 1 6 2 3 4 8 5 7 e t 9', 'Packed heavily with narrow intervals (minor seconds) and open intervals (perfect fifths) to maintain a highly lyrical, expressive violin line.'],
  ['Alban Berg', 'Violin Concerto', 'G', '0 3 7 e 2 5 9 1 4 6 8 t', 'Tonal tone row made of interlocking G minor, D major, A minor, and E major triads, ending in a whole-tone fragment to quote a Bach chorale.'],
  ['Alban Berg', 'Lyric Suite', 'F', '0 e 7 6 4 5 t 9 2 3 8 1', 'An all-intervallic row containing exactly one of every interval from a minor second to a major seventh. Secretly encodes personal initials.'],
  ['Alban Berg', 'Lulu', 'B♭', '0 4 5 1 6 8 3 7 e 9 2 t', 'A "master series" from which Berg mathematically generated dozens of secondary rows for different opera characters.'],
  ['Alban Berg', 'Kammerkonzert', 'F', '0 1 3 8 4 9 t 7 6 5 e 2', 'Features a musical cryptogram spelling out "Schoenberg" within its pitch structure.'],
  ['Anton Webern', 'Symphony, Op. 21', 'A', '0 9 t e 7 8 3 2 5 4 1 6', 'A palindromic row where the second half is the retrograde inversion of the first half mirrored around a central tritone.'],
  ['Anton Webern', 'Concerto for 9 Instruments, Op. 24', 'B', '0 e 3 4 8 7 9 5 6 1 2 t', 'A derived row where a single 3-note micro-cell undergoes prime, retrograde-inversion, retrograde, and inversion shifts to form the 12 pitches.'],
  ['Anton Webern', 'String Quartet, Op. 28', 'B♭', '0 e 2 1 5 6 3 4 8 9 6 7', 'Built completely from three iterations (transposed/inverted) of the four-note B-A-C-H motif.'],
  ['Igor Stravinsky', 'Movements for Piano and Orchestra', 'E', '0 1 7 5 6 e 9 8 t 3 4 2', 'Represents Stravinsky’s late-career pivot to serialism, treating the row with hexachordal rotations.'],
  ['Igor Stravinsky', 'Abraham and Isaac', 'A', '0 1 3 5 6 2 4 8 7 9 e t', 'Late sacred work utilizing a row heavily favoring scale-like steps and micro-intervals.'],
  ['Aaron Copland', 'Inscape', 'C', '0 3 2 4 1 e 5 7 6 8 t 9', 'Combines full 12-tone rows specifically optimized to outline massive chords alongside contrapuntal voices.'],
  ['Milton Babbitt', 'Composition for Twelve Instruments', 'B', '0 1 4 9 5 8 3 t 2 e 6 7', 'Rigorously engineered for full all-interval combinatoriality across pairs, triplets, and quartets of notes.'],
  ['Karlheinz Stockhausen', 'Zeitmaße', 'E♭', '0 1 8 e 7 3 2 5 4 t 9 6', 'Used as the architectural spine for complex woodwind interplay during the early dawn of European total serialism.'],
  ['Luigi Dallapiccola', 'Quaderno musicale di Annalibera', 'B', '0 1 5 8 t 4 3 7 9 2 e 6', 'Renowned for its singing, lyrical quality; Dallapiccola reused this exact row across multiple independent vocal and orchestral works.'],
];
/*

Work	Start	Row (as heard)	P0	Intervals	Pitches
Schoenberg – Waltz, Op. 23 No. 5	C♯	19E786T24305	08T6759132E4	8281T442E95	C♯ A B G A♭ F♯ B♭ D E E♭ C F
Schoenberg – Suite for Piano, Op. 25	E	45716382E09T	01392E4T7856	12659569191	E F G C♯ F♯ E♭ A♭ D B C A B♭
Schoenberg – Variations for Orchestra, Op. 31	B♭	T463592178E0	06857E439T12	629245E6131	B♭ E F♯ E♭ F A D C♯ G A♭ B C
Schoenberg – Klavierstück, Op. 33a	B♭	T50E96137824	0721E8359T46	77ET9724162	B♭ F C B A F♯ C♯ E♭ G A♭ D E
Schoenberg – String Quartet No. 4, Op. 37	D	219T5340876E	0E78312T6549	E817T188EE5	D C♯ A B♭ F E♭ E C A♭ G F♯ B
Berg – Lyric Suite (1st mvt)	F	5409728136TE	0E742938T156	E89T7652341	F E C A G D A♭ C♯ E♭ F♯ B♭ B
Berg – Violin Concerto	G	7T269048E135	037E2591468T	34433443222	G B♭ D F♯ A C E A♭ B C♯ E♭ F
Webern – Symphony, Op. 21	A	967845ET2103	09TE78215436	911816E4EE3	A F♯ G A♭ E F B B♭ D C♯ C E♭
Webern – Concerto, Op. 24	B	ET2376845019	0E348795612T	E414E281718	B B♭ D E♭ G F♯ A♭ E F C C♯ A
Webern – String Quartet, Op. 28	B♭	T90E34126587	0E21563487T9	E3E41914E3E	B♭ A C B E♭ E C♯ D F♯ F A♭ G


*/
const _val_map = {
  'B': 11,
  'E♭': 3,
  'B♭': 10,
  'F': 5,
  'A': 9,
  'C': 0,
  'E': 4,
  'G': 7
};
const _make_array = (startPitch, row) => {
  const r0 = row.split(' ').map(char => char === 't' ? 10 : char === 'e' ? 11 : Number(char));
  const r1 = new Row(r0);
  r1.transpose(_val_map[startPitch]);
  return r1.serialize();
};
const _process_rows = (rows) => {
  return rows.map(([composer, piece, startPitch, row, description]) => {
    return {
      name: `${piece} (${composer})`,
      value: _make_array(startPitch, row),
    };
  });
};
const _rand = { name: 'Random', value: 'random' };
const _chro = { name: 'Chromatic Scale', value: 'chromatic' };

export const namedRows = [_chro, ..._process_rows(_rows), _rand];
