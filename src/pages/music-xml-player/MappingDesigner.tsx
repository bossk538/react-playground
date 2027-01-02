import React, { useRef, useState, useEffect } from 'react';
import { OpenSheetMusicDisplay as OSMD } from 'opensheetmusicdisplay';
import AudioPlayer from 'osmd-audio-player';
import * as s from './MusicXMLPlayer.css';
import { foo2 } from './utils';
import { pitchMaps } from './Row';

export const MappingDesigner = ({ row, setRow, handleRowUpdate }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [currRow, setCurrRow] = useState(row);
  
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
    //if (musicXmlData && osmdRef.current && playerRef.current) {
    const musicXmlData = foo2(currRow);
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
  }, [osmdRef.current, playerRef.current, currRow]);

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

  const transposeUp = () => {
    currRow.transpose(1);
    setCurrRow(currRow.clone());
  };
  const transposeDown = () => {
    currRow.transpose(-1);
    setCurrRow(currRow.clone());
  };
  const invert = () => {
    currRow.invert(1);
    setCurrRow(currRow.clone());
  };
  const reverse = () => {
    currRow.reverse(1);
    setCurrRow(currRow.clone());
  };
  const multiply = (factor) => {
    currRow.multiply(factor);
    setCurrRow(currRow.clone());
  };
  
  return (
    <div>
      <button type="button" onClick={transposeUp}>Up</button>
      <button type="button" onClick={transposeDown}>Down</button>
      <button type="button" onClick={invert}>Invert</button>
      <button type="button" onClick={reverse}>Reverse</button>
      <button type="button" onClick={() => multiply(5)}>M5</button>
      <button type="button" onClick={() => multiply(7)}>M7</button>
      <select onChange={e=>setCurrRow(row => row.clone().preferAccidental(e.target.value))}>
        {Object.entries(pitchMaps).map(([value, name]) => (<option value={value}>{name}</option>))}
      </select>
      <div ref={divRef} className={s.canvas} style={{ width: '100%' }} />
      <button type="button" onClick={handlePlayPause}>Play/Pause</button>
      <button type="button" onClick={() => setRow(currRow.clone())}>Update</button>
    </div>
  );
};
