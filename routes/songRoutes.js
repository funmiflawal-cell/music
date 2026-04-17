import express from 'express';
import Song from '../models/Song.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/songs
// @desc    Get all songs with filtering, sorting, and promotion features
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { genre, search, promoted, sort } = req.query;
    
    let query = {};
    
    if (genre) {
      query.genre = genre;
    }
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (promoted === 'true') {
      query.isPromoted = true;
    }
    
    let sortOption = {};
    if (sort === 'plays') {
      sortOption = { plays: -1 };
    } else if (sort === 'newest') {
      sortOption = { releaseDate: -1 };
    } else if (sort === 'likes') {
      sortOption = { likes: -1 };
    } else {
      sortOption = { createdAt: -1 };
    }

    const songs = await Song.find(query)
      .populate('artist', 'username profile.avatar')
      .sort(sortOption)
      .limit(50);

    res.json(songs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/songs/:id
// @desc    Get single song
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id)
      .populate('artist', 'username email profile');
    
    if (song) {
      // Increment play count
      song.plays += 1;
      await song.save();
      
      res.json(song);
    } else {
      res.status(404).json({ message: 'Song not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/songs
// @desc    Create a new song (Artists only)
// @access  Private/Artist
router.post('/', protect, async (req, res) => {
  try {
    const { title, album, duration, genre, audioUrl, coverImage, lyrics } = req.body;

    const song = await Song.create({
      title,
      artist: req.userId,
      album,
      duration,
      genre: genre || [],
      audioUrl,
      coverImage,
      lyrics,
    });

    const populatedSong = await Song.findById(song._id)
      .populate('artist', 'username profile.avatar');

    res.status(201).json(populatedSong);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/songs/:id
// @desc    Update a song
// @access  Private/Artist
router.put('/:id', protect, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (song.artist.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this song' });
    }

    const { title, album, duration, genre, coverImage, lyrics, isPromoted } = req.body;

    if (title) song.title = title;
    if (album) song.album = album;
    if (duration) song.duration = duration;
    if (genre) song.genre = genre;
    if (coverImage) song.coverImage = coverImage;
    if (lyrics) song.lyrics = lyrics;
    if (isPromoted !== undefined) song.isPromoted = isPromoted;

    const updatedSong = await song.save();
    const populatedSong = await Song.findById(updatedSong._id)
      .populate('artist', 'username profile.avatar');

    res.json(populatedSong);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/songs/:id
// @desc    Delete a song
// @access  Private/Artist
router.delete('/:id', protect, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    if (song.artist.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this song' });
    }

    await Song.deleteOne({ _id: req.params.id });
    res.json({ message: 'Song removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/songs/:id/like
// @desc    Like/unlike a song
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    const alreadyLiked = song.likes.includes(req.userId);

    if (alreadyLiked) {
      song.likes = song.likes.filter(id => id.toString() !== req.userId);
    } else {
      song.likes.push(req.userId);
    }

    await song.save();
    const updatedSong = await Song.findById(song._id)
      .populate('artist', 'username profile.avatar');

    res.json(updatedSong);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/songs/featured/promoted
// @desc    Get promoted/featured songs for homepage
// @access  Public
router.get('/featured/promoted', async (req, res) => {
  try {
    const promotedSongs = await Song.find({ isPromoted: true })
      .populate('artist', 'username profile.avatar')
      .sort({ plays: -1 })
      .limit(10);

    res.json(promotedSongs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/songs/trending
// @desc    Get trending songs based on recent plays
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const trendingSongs = await Song.find()
      .populate('artist', 'username profile.avatar')
      .sort({ plays: -1 })
      .limit(20);

    res.json(trendingSongs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
