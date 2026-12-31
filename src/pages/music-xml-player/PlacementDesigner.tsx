import React, { useRef, useState, useEffect, useMemo } from 'react';
import { OpenSheetMusicDisplay as OSMD } from 'opensheetmusicdisplay';
import AudioPlayer from 'osmd-audio-player';
import * as s from './MusicXMLPlayer.css';
import { foo4 } from './utils';
import { pitchMaps } from './Row';

export const PlacementDesigner = ({ row }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [program, setProgram] = useState('n+2.n+16n2t.n4r4.r8.n4t4t8t16r16n4');
  const [musicXmlData, setMusicXmlData] = useState(null);
  const [start, setStart] = useState(0);
  const [length, setLength] = useState(3);
  const [unitsPerMeasure, setUnitsPerMeasure] = useState(1);
  const [name, setName] = useState('');
  const [variant, setVariant] = useState(0);
  
  const cursorPos = useRef(0);
  const divRef = useRef(null);
  const osmdRef = useRef(null);
  const playerRef = useRef(null);

  // 1. Initialize OSMD and Audio Player once on mount
  useEffect(() => {
    if (divRef.current && !osmdRef.current) {
      osmdRef.current = new OSMD(divRef.current, {
        autoResize: true,
        drawingParameters: 'default',
        drawTitle: false,
      });
      
      setTimeout(() => {
        playerRef.current = new AudioPlayer();
      
        // Sync player events to toggle play state if audio ends naturally
        playerRef.current.on('end', () => setIsPlaying(false));
      }, 100);
    }

    // Cleanup audio player when component unmounts
    return () => {
      if (playerRef.current) {
	      try {
        playerRef.current.stop();
	      } catch(e) { console.warn(e.message) }
      }
    };
  }, []);

  // 2. Load and render new MusicXML files into both the visual and audio engines
  useEffect(() => {
    if (musicXmlData && osmdRef.current) {
      setIsPlayerReady(false);
      setIsPlaying(false);
      
      // Visual load
      requestAnimationFrame(() => {
        osmdRef.current.load(musicXmlData)
          .then(() => {
            osmdRef.current.render();
            osmdRef.current.cursor.show();
           
            // Audio load (Attaches the visual score instance to the synthesizer)
            return playerRef.current.loadScore(osmdRef.current);
          })
          .then(() => {
            setIsPlayerReady(true);
            osmdRef.current?.cursor?.reset();
            Array.from({ length: cursorPos.current }).forEach(() => osmdRef.current?.cursor?.next());
          })
          .catch((err) => console.error('Error loading file:', err));
      });
    }
  }, [osmdRef.current, playerRef.current, musicXmlData]);

  // 4. Play/Pause Controller
  const handlePlayPause = async () => {
    if (!isPlayerReady || !playerRef.current) return;

    // Resumes Web Audio context security policies in modern browsers
    if (playerRef.current.context && playerRef.current.context.state === 'suspended') {
      await playerRef.current.context.resume();
    }

    if (isPlaying) {
      playerRef.current.pause();
      setIsPlaying(false);
    } else {
      for (const instrument of osmdRef.current.Sheet.Instruments) {
	      for (const voice of instrument.Voices) {
		      voice.Volume = 2;
	      }
      }
      playerRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleProgramChange = (e) => {
    const newProgram = e.target.value;
    setProgram(newProgram);
  };

  useEffect(() => {
    let newXml;
    try {
      newXml = foo4(program, row, start, length);
    } catch (e) {
      console.warn(e.message);
    }
    if (newXml) {
      setMusicXmlData(newXml)
    }
  }, [program]);

  const handleKeydown = (event) => {
    event.preventDefault(); // Prevent standard browser focus shifting
    if (event.key === 'ArrowLeft') {
      if (cursorPos.current > 0) {
        cursorPos.current--;
        osmdRef.current.cursor.previous();
        if (event.altKey) {
        }
      }
    } else if (event.key === 'ArrowRight') {
      if (cursorPos.current < 11) {
        if (event.altKey) {
        } else {
          osmdRef.current.cursor.next();
        }
        cursorPos.current++;
      }
    } else if (event.key === 'ArrowUp') {
      if (event.altKey) {
      }
    } else if (event.key === 'ArrowDown') {
      if (event.altKey) {
      }
    } else if (event.key === 'Escape') {
      divRef.current.blur();
      event.stopPropagation();
    }
  };

  const handleStartPosition = (e) => {
    setStart(e.target.value);
  };

  const handleNumberNotes = (e) => {
    setLength(e.target.value);
  };

  const [saved, setSaved] = useState();
  useEffect(() => {
    const options = localStorage.getItem('placement_designs') ?? [];
    setSaved(options);
  }, []);
  const handleSetSaved = (e) => {
    console.log(e);
  };
  const handleSave = () => {
    if (saved.find(item => item.name === name)) {
      confirm('Overwrite?');
    }
    const newSaved = [...saved];
    newSaved.push({ name, value: program });
    setSaved(newSaved);
    localStorage.setItem('placement_designs', newSaved);
  };

  return (
    <div>
      <label>Program <textarea rows={4} cols={50} value={program} onChange={handleProgramChange} /></label>
      <label>Start position <input type="number" value={start} min={0} max={11} onChange={handleStartPosition} /></label>
      <label>Number of PCs <input type="number" value={length} min={1} max={12 - start} onChange={handleNumberNotes} /></label>
      <label>Units per measure <input type="number" value={unitsPerMeasure} min={1} max={32} onChange={e => setUnitsPerMeasure(e.target.value)} disabled={/m/.test(program)} /></label>
      <label>Name <input type="text" value={name} onChange={e => setName(e.target.value)} /></label>
      <label>Variant <input type="number" value={variant} min={0} onChange={e => setVariant(e.target.value)} /></label>
      {saved?.length > 0 && <label>Saved Placement Designs<select onChange={handleSetSaved}>{saved.map(item => (<option>{item.name}</option>))}</select></label>}
      <div ref={divRef} className={s.canvas} style={{ width: '100%' }} tabIndex={0} onKeyDown={handleKeydown} />
      <button type="button" onClick={handlePlayPause}>Play/Pause</button>
      <button type="button" disabled={name === ''} onClick={handleSave}>Save</button>
    </div>
  );
};
