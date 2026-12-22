import React, { useRef, useState, useEffect } from 'react';
import { OpenSheetMusicDisplay as OSMD } from 'opensheetmusicdisplay';
import AudioPlayer from 'osmd-audio-player';
import * as s from './MusicXMLPlayer.css';
import { foo4 } from './utils';
import { pitchMaps } from './Row';

export const PlacementDesigner = ({ }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [program, setProgram] = useState('n+2.n+16n2t.n4r4.r8.n4t4t8t16r16n4');
  const [musicXmlData, setMusicXmlData] = useState(null);
  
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
    //console.log(`MXLD`, musicXmlData);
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
    const newXml = foo4(program);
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

  return (
    <div>
      <label>Program <textarea rows={4} cols={50} value={program} onChange={handleProgramChange} /></label>
      <div ref={divRef} className={s.canvas} style={{ width: '100%' }} tabIndex={0} onKeyDown={handleKeydown} />
      <button type="button" onClick={handlePlayPause}>Play/Pause</button>
    </div>
  );
};
