const sharps = [
  { step: 'C', alter: 0, octave: 4 },
  { step: 'C', alter: 1, octave: 4 },
  { step: 'D', alter: 0, octave: 4 },
  { step: 'D', alter: 1, octave: 4 },
  { step: 'E', alter: 0, octave: 4 },
  { step: 'F', alter: 0, octave: 4 },
  { step: 'F', alter: 1, octave: 4 },
  { step: 'G', alter: 0, octave: 4 },
  { step: 'G', alter: 1, octave: 4 },
  { step: 'A', alter: 0, octave: 4 },
  { step: 'A', alter: 1, octave: 4 },
  { step: 'B', alter: 0, octave: 4 },
];
const flats = [
  { step: 'C', alter: 0, octave: 4 },
  { step: 'D', alter: -1, octave: 4 },
  { step: 'D', alter: 0, octave: 4 },
  { step: 'E', alter: -1, octave: 4 },
  { step: 'E', alter: 0, octave: 4 },
  { step: 'F', alter: 0, octave: 4 },
  { step: 'G', alter: -1, octave: 4 },
  { step: 'G', alter: 0, octave: 4 },
  { step: 'A', alter: -1, octave: 4 },
  { step: 'A', alter: 0, octave: 4 },
  { step: 'B', alter: -1, octave: 4 },
  { step: 'B', alter: 0, octave: 4 },
];
const getPitchMap = (pc, preferAccidental) => {
  let pitchMap = sharps;
  switch (preferAccidental) {
    case 'flat':
      pitchMap = flats;
      break;
    case '4-1':
      if (pc === 10) {
        pitchMap = flats;
      }
      break;
    case '3-2':
      if ([3, 10].includes(pc)) {
        pitchMap = flats;
      }
      break;
    case '2-3':
      if ([3, 8, 10].includes(pc)) {
        pitchMap = flats;
      }
      break;
    case '1-4':
      if ([1, 3, 8, 10].includes(pc)) {
        pitchMap = flats;
      }
      break;
  }
  return pitchMap;
};
export const pitchMaps = {
  sharp: 'All sharps',
  flat: 'All flats',
  '4-1': 'One flat',
  '3-2': 'Two flat',
  '2-3': 'Two sharp',
  '1-4': 'One sharp',
};
export const chton = ({ pc, octave, preferAccidental }) => {
  const pitchMap = getPitchMap(pc, preferAccidental);
  const { step, alter } = pitchMap[pc];
  const acc = alter === 0 ? '' : alter === 1 ? '♯' : alter === -1 ? '♭' : 'X';
  return step + acc + octave;
};
const revNote = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};
const intervals = [
  'prime',
  'minor 2nd',
  'major 2nd',
  'minor 3rd',
  'major 3rd',
  'perfect 4th',
  'tritone',
  'perfect 5th',
  'minor 6th',
  'major 6th',
  'minor 7th',
  'major 7th',
];
function shuffle(array) {
  const result = [...array]; // copy so the original isn't changed
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); // 0 ≤ j ≤ i
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
const _nums = Array.from({ length: 12 }, (_, i) => i);

const pcMap = {
  0: 0,
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  T: 10,
  E: 11
};
const revPCMap = Object.keys(pcMap);
const mod = (n, d) => ((n % d) + d) % d;
const mod12 = (n) => ((n % 12) + 12) % 12;

type RowEntry = {
  pc: number;
  meta: RowMeta;
};
const charMap = char => ({
  pc: pcMap[char.toUpperCase()],
  octave: 4,
});
const numMap = num => ({
  pc: num,
  octave: 4,
});
export const combine1 = (row1, row2) => {
  return row1.getPitchClasses().map(pc => row2.getPitchClass(pc));
};
export const combine2 = (row1, row2) => {
  return row1.getPitchClasses().map(pc => row2.getPitchClasses().findIndex(n => n === pc));
};
export class PitchMap {
  constructor(row1: Row, row2: Row) {
    
  }
  map(row: Row) {
    const newRow = [];
    for (let i = 0; i < 12; i++) {
      const pc = row.getPitchClass(i);
      const mapped = this.row[pc];
      newRow.push({...mapped});
    }
    this.row = newRow;
    return this;
  }
}
export class PositionMap {
  constructor(row1: Row, row2: Row) {
  }
  map(row: Row) {
  }
  applyPermutation(str1, str2, str3) {
    const result = [];

    for (let i = 0; i < str2.length; i++) {
      // 1. Find where the current character of str2 was originally located in str1
      const originalIndex = str1.indexOf(str2[i]);

      // 2. Grab the character from that same original position in str3
      result.push(str3[originalIndex]);
    }

    return result;
  }
}

export class Row {
  constructor(init, options = {}) {
    if (typeof init === 'string') {
      this.row = init.split('').map(charMap);
    } else if (Array.isArray(init)) {
      if (typeof init[0] === 'object') {
        throw new Error('Not implemented');
      } else if (typeof init[0] === 'number') {
        this.row = init.map(numMap);
      } else if (typeof init[0] === 'string') {
        this.row = init.map(charMap);
      }
    } else {
      this.row = shuffle(_nums).map(numMap);;
    }
    this.maxOctave = 5;
    this.minOctave = 3;
    if (this.row.length !== 12) {
      throw new Error(`Row must have 12 tones`);
    }
    this.options = options;
  }
  serialize() {
    return JSON.stringify({ row: this.row });
  }
  toString() {
    return this.row.map(({ pc }) => revPCMap[pc]).join('');
  }
  #minMax(pc, octave) {
    return Math.min(this.maxOctave, Math.max(this.minOctave, octave));
  }
  clone() {
    const dataCopy = structuredClone(this);
    return Object.assign(
      Object.create(Object.getPrototypeOf(this)),
      dataCopy
    );
  }
  static #toInt({ pc, octave }) {
    return pc + 12 * octave;
  }
  static #assign(item, p) {
    item.pc = mod12(p);
    item.octave = Math.floor(p / 12);
  }
  transpose(interval) {
    for (const entry of this.row) {
      const pc = Row.#toInt(entry);
      const newPc = interval + pc;
      entry.octave = Math.floor(newPc / 12);
      entry.pc = mod12(newPc);
    }
    return this;
  }
  swap(i, j) {
    if (i >= 0 && i < 12 && j >= 0 && j < 12 && i !== j) {
      [this.row[i], this.row[j]] = [this.row[j], this.row[i]];
    }
    return this;
  }
  multiply(factor) {
    const pc0 = Row.#toInt(this.row[0]);
    const oc5 = [0, 0, -1, 0, -1, 0, -1, -1, -1, -1, -1, -1];
    const oc7 = [0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1];
    let index = 0;
    for (const entry of this.row) {
      const pc = Row.#toInt(entry);
      const newPc = pc0 + factor * (pc - pc0)
      entry.pc = mod12(newPc);
      if (factor === 5) {
        entry.octave += oc5[index];
      } else if (factor === 7) {
        entry.octave += oc7[index];
      }
      index++;
    }
    return this;
  }
  invert() {
    const pc0 = Row.#toInt(this.row[0]);
    const o0 = Math.floor(pc0 / 12);
    for (const entry of this.row) {
      const pc = Row.#toInt(entry);
      const newPc = pc0 - pc + pc0;
      entry.octave = Math.floor(newPc / 12);
      entry.pc = mod12(newPc);
    }
    return this;
  }
  reverse() {
    this.row.reverse();
    return this;
  }
  pitches() {
    return this.row.map(({ pc, octave }) => {
      const pitchMap = getPitchMap(pc, this.options?.preferAccidental);
      const { step, alter } = pitchMap[pc];
      return {
        step,
        alter,
        octave,
      };
    });
  }
  preferAccidental(prefer) {
    this.options ??= {};
    this.options.preferAccidental = prefer;
    return this;
  }
  static #pitchXml({ pc, octave}) {
    return `<pitch><step>${chromatic[pc].step}</step><alter>${chromatic[pc].alter}</alter><octave>${octave}</octave></pitch>`;
  }
  static pitchXml({ step, alter, octave}) {
    return `<pitch><step>${step}</step><alter>${alter}</alter><octave>${octave}</octave></pitch>`;
  }
  static pitchNumber({ step, alter, octave}) {
    return revNote[step] + (alter ?? 0) + 12 * octave;
  }
  intervals(opt) {
    let prev = Row.#toInt(this.row[0]);
    const out = [];
    for (let i = 1; i < 12; i++) {
      const curr = Row.#toInt(this.row[i]);
      if (opt === 'class') {
        out.push(Math.abs(curr - prev) % 12);
      } else if (opt === 'abs') {
        out.push(Math.abs(curr - prev));
      } else if (opt === 'names') {
        out.push(intervals[Math.abs(curr - prev)]);
      } else {
        out.push(curr - prev);
      }
    }
    return out;
  }
  pitchesXml() {
    return this.row.map(Row.#pitchXml);
  }
  compose1(row) {
    const newRow = [];
    for (let i = 0; i < 12; i++) {
      const pc = row.getPitchClass(i);
      const mapped = this.row[pc];
      newRow.push({...mapped});
    }
    this.row = newRow;
    return this;
  }
  compose2(row) {
    const newRow = [];
    for (let i = 0; i < 12; i++) {
      const pc = row.getPitchClass(i);
      const mapped = this.row[pc];
      newRow.push({...mapped});
    }
    this.row = newRow;
    return this;
  }
  getPitchClass(i) {
    return this.row[i].pc;
  }
  getPitchClasses() {
    return this.row.map(item => item.pc);
  }
  setOctaves(octaves) {
    for (let i = 0; i < 12; i++) {
      this.row[i].octave = octaves[i];
    }
  }
  getOctaves() {
    return this.row.map(item => item.octave);
  }
  octaveVector() {
    return this.getOctaves().join('');
  }
  setOctave(index, octave) {
    this.row[index].octave = octave;
  }
  transposeOctave(index, j) {
    this.row[index].octave += j;
    return this;
  }
  contour(strategy, options) {
    if (strategy === 'closest') { // also can be a threshold so 5ths and 4ths are preserved, etc.
      for (let i = 1; i < 12; i++) {
        const pc0 = Row.#toInt(this.row[i - 1]);
        const pc1 = Row.#toInt(this.row[i]);
        if (Math.abs(pc0 - pc1) > 6) {
          // need to adjust octave
        }
      }
    } else if (strategy === 'invert') {
    } else if (strategy === 'clamp') {
    }
  }
}
