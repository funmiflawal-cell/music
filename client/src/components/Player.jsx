import { useState, useEffect } from 'react';
import axios from '../utils/axios';
import SongCard from './SongCard';
import './Player.css';

const Player = () => {
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);

  useEffect(() => {
    // Listen for song play events
    const handlePlaySong = (e) => {
      setCurrentSong(e.detail);
      setIsPlaying(true);
    };

    window.addEventListener('playSong', handlePlaySong);
    return () => window.removeEventListener('playSong', handlePlaySong);
  }, []);

  useEffect(() => {
    let interval;
    if (isPlaying && currentSong) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.5;
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentSong]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleProgressChange = (e) => {
    setProgress(Number(e.target.value));
  };

  const handleVolumeChange = (e) => {
    setVolume(Number(e.target.value));
  };

  if (!currentSong) return null;

  return (
    <div className="player">
      <div className="player-container container">
        <div className="player-info">
          <img 
            src={currentSong.coverImage || '/default-cover.png'} 
            alt={currentSong.title}
            className="player-cover"
          />
          <div className="player-details">
            <h4 className="player-title">{currentSong.title}</h4>
            <p className="player-artist">
              {typeof currentSong.artist === 'object' 
                ? currentSong.artist?.username 
                : 'Artist'}
            </p>
          </div>
        </div>

        <div className="player-controls">
          <button className="control-btn" onClick={() => setProgress(0)}>
            ⏮
          </button>
          <button className="control-btn play-btn" onClick={togglePlay}>
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button className="control-btn">
            ⏭
          </button>
        </div>

        <div className="player-progress">
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleProgressChange}
            className="progress-bar"
          />
          <span className="time-current">{Math.floor(progress / 100 * (currentSong.duration || 180))}s</span>
          <span className="time-total">{currentSong.duration || 180}s</span>
        </div>

        <div className="player-volume">
          <span>🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
            className="volume-slider"
          />
        </div>
      </div>
    </div>
  );
};

export default Player;
