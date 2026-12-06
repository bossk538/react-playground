import React, { useRef, useState, useEffect } from 'react';
import { OpenSheetMusicDisplay as OSMD } from 'opensheetmusicdisplay';
import AudioPlayer from 'osmd-audio-player';
import * as s from './MusicXMLPlayer.css';
import { foo2 } from './utils';

export const RowDesigner = ({ row, setRow, handleRowUpdate }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [currRow, setCurrRow] = useState(row);
  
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
  console.log(`EFFECT2`, osmdRef, playerRef);
    //if (musicXmlData && osmdRef.current && playerRef.current) {
    const musicXmlData = foo2(currRow);
    if (musicXmlData && osmdRef.current) {
      setIsPlayerReady(false);
      setIsPlaying(false);
      
      // Visual load
      osmdRef.current.load(musicXmlData)
        .then(() => {
          osmdRef.current.render();
          osmdRef.current.cursor.show();
          
          // Audio load (Attaches the visual score instance to the synthesizer)
          return playerRef.current.loadScore(osmdRef.current);
        })
        .then(() => {
          setIsPlayerReady(true);
        })
        .catch((err) => console.error('Error loading file:', err));
    }
  }, [osmdRef.current, playerRef.current]);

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
  
  return (
    <div>
      <div ref={divRef} className={s.canvas} />
      <button onClick={handlePlayPause}>Play/Pause</button>
    </div>
  );
};
