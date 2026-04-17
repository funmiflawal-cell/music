import { Link } from 'react-router-dom';
import './SongCard.css';

const SongCard = ({ song }) => {
  const handlePlay = (e) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('playSong', { detail: song }));
  };

  return (
    <Link to={`/songs/${song._id}`} className="song-card">
      <div className="song-card-image">
        <img 
          src={song.coverImage || '/default-cover.png'} 
          alt={song.title}
        />
        <button className="play-overlay" onClick={handlePlay}>
          ▶
        </button>
      </div>
      <div className="song-card-info">
        <h3 className="song-card-title">{song.title}</h3>
        <p className="song-card-artist">
          {typeof song.artist === 'object' ? song.artist?.username : 'Artist'}
        </p>
        {song.isPromoted && (
          <span className="promoted-badge">🔥 Promoted</span>
        )}
      </div>
    </Link>
  );
};

export default SongCard;
