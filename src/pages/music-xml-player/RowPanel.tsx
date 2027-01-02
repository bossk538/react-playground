import React, { useState } from 'react';
import { foo, noteLengths, namedRows } from './utils';
import { Row, chton, PositionMap } from './Row';
import { Button } from '/src/components/Button';
import { NoteEntry } from './NoteEntry';
import './style.css';
import * as s from './MusicXMLPlayer.css';
import * as styles from '/src/components/Modal.css';
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalTitle,
  ModalTrigger,
} from '/src/components/Modal';
import { RowDesigner } from './RowDesigner';
import { PlacementDesigner } from './PlacementDesigner';
import { MappingDesigner } from './MappingDesigner';

const RowDropdown = ({ onNewRow }) => {
  const handleChange = (e) => {
    const row = e.target.value;
    let newRow;
    if (row === 'chromatic') {
      newRow = new Row([0,1,2,3,4,5,6,7,8,9,10,11]);
    } else if (row === 'random') {
      newRow = new Row();
    } else {
      newRow = new Row(JSON.parse(row));
    }
    onNewRow(newRow);
  };
  return <label>New Row:<select onChange={handleChange}>{ namedRows.map(({ name, value }) => (<option value={value}>{name}</option>)) }</select></label>;
};

export const RowPanel = ({ generate }) => {
  const [row, setRow] = useState(new Row([0,1,2,3,4,5,6,7,8,9,10,11]));
  const [row2d, setRow2d] = useState('');
  const [program, setProgram] = useState('');
  const [nmeasures, setNmeasures] = useState(12);
  const [lengths, setLengths] = useState(Array.from({ length: 12 }, (_, index) => ({
    octave: 4,
    type: 3,
    dots: 0,
    hasRest: false,
    restType: 4,
    restDots: 0,
    index,
  })));
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('report.pdf');
  const [openPlacement, setOpenPlacement] = useState(false);
  const [openMapping, setOpenMapping] = useState(false);
  const [mappingType, setMappingType] = useState(true);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    //args.onOpenChange?.(next);
  };
  const handleOpenPlacementChange = (next: boolean) => {
    setOpenPlacement(next);
  };

  const handleOpenMappingChange = (next: boolean) => {
    setOpenMapping(next);
  };

  const handleGenerate = (e, lo) => {
    const row2 = createRow2(row);
    const mapping = mappingType ? new PositionMap(row, row2) : new PitchMap(row, row2);
    const xmlData = foo(row.clone(), program, row2, nmeasures, lo ?? lengths, mapping);
    generate(xmlData);
  };
  const handleRow2 = (e) => {
    setRow2d(e.target.value);
  };
  const createRow2 = (row) => {
    const row2 = row.clone();
    if (row2d) {
      // P, I, R, RI plus number
      const str = row2d.toUpperCase();
      const match = str.match(/^([A-Za-z]{1,2})(\d{0,2})$/);
      if (!match) throw new Error(`Invalid format: ${str}`);
      const [, letters, digits] = match;
      const transpose = Number(digits || '0');
      if (Number.isNaN(transpose)) throw new Error(`Invalid transpose`);

      switch (letters) {
        case 'P':
          break;
        case 'R':
          row2.reverse();
          break;
        case 'I':
          row2.invert();
          break;
        case 'RI':
          row2.invert();
          row2.reverse();
          break;
        case 'IR':
          row2.reverse();
          row2.invert();
      }
      row2.transpose(transpose);
    }
    return row2;
  };

  const handleNote = ({ octave, type, dots, index, hasRest, restType, restDots }) => {
    const newLengths = [...lengths];
    newLengths[index] = { octave, type, dots, index, hasRest, restType, restDots };
    const newRow = row.clone();
    newRow.setOctave(index, octave);
    setRow(newRow);
    setLengths(newLengths);

    const row2 = createRow2(row);
    const xmlData = foo(row.clone(), program, row2, nmeasures, newLengths);
    generate(xmlData);
  };

  const handleNewRow = () => {
    const newRow = new Row();
    setRow(newRow);

    const row2 = createRow2(newRow);
    const xmlData = foo(newRow.clone(), program, row2, nmeasures, lengths);
    generate(xmlData);
  };

  const onNewRow = (newRow) => {
    setRow(newRow);
    const row2 = createRow2(newRow);
    const xmlData = foo(newRow.clone(), program, row2, nmeasures, lengths);
    generate(xmlData);
  }

  return (<div className={s.panel}><form>
    <ul>
      <li><h2>Create Row</h2></li>
      <li>
        <Modal open={open} onOpenChange={handleOpenChange}>
          <ModalTrigger>Edit Row</ModalTrigger>

          <ModalContent>
            <ModalTitle>Row Designer</ModalTitle>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleOpenChange(false);
              }}
            >
              <RowDesigner row={row} setRow={setRow} />

              <ModalFooter>
                <ModalClose>Cancel</ModalClose>
                <button type="submit" className={styles.button}>
                  Save
                </button>
              </ModalFooter>
            </form>
          </ModalContent>
        </Modal>
        <Modal open={openPlacement} onOpenChange={handleOpenPlacementChange}>
          <ModalTrigger>Edit Placement</ModalTrigger>
          <ModalContent>
            Placement Design
            <ModalTitle>Placement Designer</ModalTitle>
            <form>
              <PlacementDesigner row={row} />
              <ModalFooter>
                <ModalClose>Cancel</ModalClose>
              </ModalFooter>
            </form>
          </ModalContent>
        </Modal>
        <Modal open={openMapping} onOpenChange={handleOpenMappingChange}>
          <ModalTrigger>Create Mapping</ModalTrigger>
          <ModalContent>
            Create Mapping
            <ModalTitle>Mapping Builder</ModalTitle>
            <form>
              <MappingDesigner row={row} />
              <ModalFooter>
                <ModalClose>Cancel</ModalClose>
              </ModalFooter>
            </form>
          </ModalContent>
        </Modal>
      </li>
      <li><RowDropdown onNewRow={onNewRow} /></li>
      <li><label>Row2 (P,I,R,IR,RI + #):<input type="text" value={row2d} onChange={handleRow2} /></label></li>
      <li><label>Program:<input type="text" value={program} onChange={e => setProgram(e.target.value)} /></label></li>
      <li><label>Position/Pitch<input type="checkbox" value={mappingType} onChange={e => setMappingType(e.target.value)} /></label></li>
      <li><Button size="small" onClick={handleNewRow}>New Row</Button></li>
      <li><Button size="small" onClick={handleGenerate}>Generate</Button></li>
      <li><label>N Measures:<input type="number" onChange={e => setNmeasures(e.target.value)} value={nmeasures} min={1} /></label></li>
      { lengths.map((len, i) => (<li key={i}><NoteEntry len={len} index={i} handleNote={handleNote} note={chton(row.row[i])} /></li>)) }
    </ul>
  </form></div>);
};
