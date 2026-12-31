import { describe, it, expect, beforeEach } from 'vitest';
import { foo4 } from './utils';

describe('Row Class', () => {

  // Arrange: Initialize a fresh instance before every test
  beforeEach(() => {
//    row = new Row();
  });

  describe.skip('foo4', () => {
    it('should initialize default correctly', () => {
      //basic usage
      //expect(foo4('n1r4t8n32')).toEqual(['n1', 'r4', 't8', 'n32']);
      //with dots
      //expect(foo4('n1.r4..t8n32...')).toEqual(['n1.', 'r4..', 't8', 'n32...']);
      //with octaves
      //expect(foo4('n+1n++32n-2n--4')).toEqual(['n+1', 'n++32', 'n-2', 'n--4']);
      expect(foo4('n+1...n++32n-2i.n--4')).toEqual([
       {
         dots: 3,
         length: "1",
         octaves: 1,
         type: "n",
       },
       {
         dots: 0,
         length: "32",
         octaves: 2,
         type: "n",
       },
       {
         dots: 0,
         length: "2",
         octaves: -1,
         type: "n",
       },
       {
         dots: 0,
         length: "4",
         octaves: -2,
         type: "n",
       },
      ]);
    });
  });
});
