import React, { useState, useEffect, useRef } from 'react';
import { OpenSheetMusicDisplay as OSMD } from 'opensheetmusicdisplay';
import AudioPlayer from 'osmd-audio-player';
import { RowPanel } from './RowPanel';
import { Button } from '/src/components/Button';
import './style.css';
import * as s from './MusicXMLPlayer.css';

export default function MusicXMLPlayer() {
  const [musicXmlData, setMusicXmlData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  
  const divRef = useRef(null);
  const osmdRef = useRef(null);
  const playerRef = useRef(null);

  // 1. Initialize OSMD and Audio Player once on mount
  useEffect(() => {
    if (divRef.current && !osmdRef.current) {
      osmdRef.current = new OSMD(divRef.current, {
        autoResize: true,
        drawingParameters: 'default'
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
    if (musicXmlData && osmdRef.current && playerRef.current) {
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
  }, [musicXmlData]);

  // 3. File Upload Handler
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      setMusicXmlData(e.target.result);
    };
    reader.readAsText(file);
  };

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
// OpenSheetMusicDisplay
      for (const instrument of osmdRef.current.Sheet.Instruments) {
	      for (const voice of instrument.Voices) {
		      voice.Volume = 2;
	      }
      }
      playerRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleDownload = () => {
    const score = 'row';
    const blob = new Blob([musicXmlData], { type: 'application/vnd.recordare.musicxml+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${score}.musicxml`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateScore = (xmlData) => {
    setMusicXmlData(xmlData);
  };
  console.log(`DATA`, musicXmlData);

  return (
    <div className={s.mainContent}>
      <nav>
        {/* Upload controls */}
        <div style={{ marginBottom: '15px' }}>
          <input
            type="file"
            accept=".musicxml,.xml"
            onChange={handleFileUpload}
          />
          {fileName && <span>Loaded: <strong>{fileName}</strong></span>}
          {musicXmlData && (
            <Button onClick={handleDownload} >
              Download .musicxml File
            </Button>
          )}
        </div>

        {/* Audio controls */}
        {musicXmlData && (
          <div style={{ marginBottom: '15px' }}>
            <Button
              onClick={handlePlayPause}
              disabled={!isPlayerReady}
              style={{
                padding: '10px 20px',
                fontSize: '14px',
                cursor: isPlayerReady ? 'pointer' : 'not-allowed',
                backgroundColor: !isPlayerReady ? '#ccc' : isPlaying ? '#ff4d4d' : '#4CAF50',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                fontWeight: 'bold'
              }}
            >
              {!isPlayerReady ? 'Loading Synthesizer...' : isPlaying ? 'Pause' : 'Play Audio'}
            </Button>
          </div>
        )}
      </nav>

      <main>
        <RowPanel generate={generateScore} />
        {/* Visual Canvas Target */}
        <div ref={divRef} className={s.canvas} />
      </main>
    </div>
  );
}

