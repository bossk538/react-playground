import { describe, it, expect, beforeEach } from 'vitest';
import { Row, chromatic, PositionMap, PitchMap } from './Row';

describe('Row Class', () => {
  let row; //: Row;
  const chromo = '0123456789TE';

  // Arrange: Initialize a fresh instance before every test
  beforeEach(() => {
//    row = new Row();
  });

  describe('Constructor', () => {
    const set1 = ['0','1','2','3','4','5','6','7','8','9','T','E'];
    const set2 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const set3 = '0123456789TE';
    it('should initialize default correctly', () => {
      const row = new Row();
      expect(row.toString().split('')).toEqual(expect.arrayContaining(set1));
      expect(row.row.length).toBe(12);
    });
    it('should initialize correctly from various representations', () => {
      const row1 = new Row(set1);
      expect(row1.toString()).toEqual(chromo);

      const row3 = new Row(set2);
      expect(row1.toString()).toEqual(chromo);

      const row2 = new Row(set3);
      expect(row2.toString()).toEqual(chromo);
    });
  });
  describe('multiply()', () => {
    it('should multiply by 5 and 7', () => {
      const row = new Row(chromo);
      row.multiply(5);
      expect(row.toString()).toBe('05T3816E4927');
      row.multiply(5);
      expect(row.toString()).toEqual(chromo);

      const row2 = new Row(chromo);
      row2.multiply(7);
      expect(row2.toString()).toBe('07294E6183T5');
      row2.multiply(7);
      expect(row2.toString()).toEqual(chromo);
    });
  });
  describe('pitches()', () => {
    it('should render all sharps when selected', () => {
      const row = new Row('1234567890TE');
      expect(row.pitches()).toEqual([
        { "alter": 1, "octave": 4, "step": "C", },
        { "alter": 0, "octave": 4, "step": "D", },
        { "alter": 1, "octave": 4, "step": "D", },
        { "alter": 0, "octave": 4, "step": "E", },
        { "alter": 0, "octave": 4, "step": "F", },
        { "alter": 1, "octave": 4, "step": "F", },
        { "alter": 0, "octave": 4, "step": "G", },
        { "alter": 1, "octave": 4, "step": "G", },
        { "alter": 0, "octave": 4, "step": "A", },
        { "alter": 0, "octave": 4, "step": "C", },
        { "alter": 1, "octave": 4, "step": "A", },
        { "alter": 0, "octave": 4, "step": "B", },
      ]);
    });
    it('should render all flats when selected', () => {
      const row2 = new Row('1234567890TE', { preferAccidental: 'flat' });
      expect(row2.pitches()).toEqual([
        { "alter": -1, "octave": 4, "step": "D", },
        { "alter": 0, "octave": 4, "step": "D", },
        { "alter": -1, "octave": 4, "step": "E", },
        { "alter": 0, "octave": 4, "step": "E", },
        { "alter": 0, "octave": 4, "step": "F", },
        { "alter": -1, "octave": 4, "step": "G", },
        { "alter": 0, "octave": 4, "step": "G", },
        { "alter": -1, "octave": 4, "step": "A", },
        { "alter": 0, "octave": 4, "step": "A", },
        { "alter": 0, "octave": 4, "step": "C", },
        { "alter": -1, "octave": 4, "step": "B", },
        { "alter": 0, "octave": 4, "step": "B", },
      ]);
    });
  });
  describe('invert()', () => {
    it('should invert a row', () => {
      const row = new Row(chromo);
      expect(row.invert().toString()).toBe('0ET987654321');
    });
  });
  describe('transpose()', () => {
    it('should transpose a row', () => {
      const row1 = new Row(chromo);
      expect(row1.transpose(5).toString()).toBe('56789TE01234');
      expect(row1.transpose(-5).toString()).toEqual(chromo);

      const row2 = new Row(chromo);
      expect(row2.transpose(-7).toString()).toBe('56789TE01234');
      expect(row2.transpose(7).toString()).toEqual(chromo);
    });
  });
  describe('reverse()', () => {
    it('should transpose a row', () => {
      const row = new Row(chromo);
      expect(row.reverse().toString()).toBe('ET9876543210');
      expect(row.reverse().toString()).toEqual(chromo);
    });
  });
  describe('octave placement', () => {
    it('should give octaves', () => {
      const row = new Row('01392E4T7856');
      expect(row.getOctaves()).toEqual([4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
      expect(row.invert().getOctaves()).toEqual([4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]);
      expect(row.invert().getOctaves()).toEqual([4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]);
      
      const row1 = new Row('0123456789TE');
      expect(row1.multiply(5).getOctaves()).toEqual([4, 4, 3, 4, 3, 4, 3, 3, 3, 3, 3, 3]);
    });
  });
  describe('swap', () => {
    it('should swap pitches', () => {
      const row = new Row('0123456789TE');
      row.swap(1, 0);
      row.swap(2, 1);
      row.swap(3, 2);
      row.swap(4, 3);
      expect(row.toString()).toBe('1234056789TE');
    });
  });
  describe('Apply Permutations', () => {
    it('should permute by position', () => {
      const row1 = new Row('0123456789TE');
      const row2 = new Row('1032547698ET');
      const row3 = new Row('ET9876543210');
      const positionMap = new PositionMap(row1, row2);

      expect(positionMap.apply(row3).toString()).toBe('TE8967452301');
    });
    it('should apply inverse permute by position to get original row', () => {
      const row1 = new Row('0123456789TE');
      const row2 = new Row('123456789TE0');
      const row3 = new Row('ET9876543210');

      const positionMap = new PositionMap(row1, row2);
      const row4 = positionMap.apply(row3);
      positionMap.inverse();

      expect(positionMap.apply(row4).toString()).toBe('ET9876543210');
    });
    it('should permute by pitch class', () => {
      const row1 = new Row('0123456789TE');
      const row2 = new Row('3456789TE012');
      const row3 = new Row('ET9876543210');
      const pitchMap = new PitchMap(row1, row2);

      expect(pitchMap.apply(row3).toString()).toBe('210ET9876543');
    });
    it('should inverse permute by pitch class to get original row', () => {
      const row1 = new Row('0123456789TE');
      const row2 = new Row('3456789TE012');
      const row3 = new Row('ET9876543210');

      const pitchMap = new PitchMap(row1, row2);
      const row4 = pitchMap.apply(row3);
      pitchMap.inverse();

      expect(pitchMap.apply(row4).toString()).toBe('ET9876543210');
    });
  });
});
