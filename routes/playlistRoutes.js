import express from 'express';
import Playlist from '../models/Playlist.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/playlists
// @desc    Get all public playlists
// @access  Public
router.get('/', async (req, res) => {
  try {
    const playlists = await Playlist.find({ isPublic: true })
      .populate('owner', 'username profile.avatar')
      .populate('songs', 'title artist album coverImage')
      .sort({ createdAt: -1 });

    res.json(playlists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/playlists/:id
// @desc    Get single playlist
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('owner', 'username profile.avatar')
      .populate('songs', 'title artist album duration coverImage');

    if (playlist) {
      res.json(playlist);
    } else {
      res.status(404).json({ message: 'Playlist not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/playlists
// @desc    Create a new playlist
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, isPublic, coverImage } = req.body;

    const playlist = await Playlist.create({
      name,
      description,
      owner: req.userId,
      isPublic: isPublic !== undefined ? isPublic : true,
      coverImage,
    });

    const populatedPlaylist = await Playlist.findById(playlist._id)
      .populate('owner', 'username profile.avatar');

    res.status(201).json(populatedPlaylist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/playlists/:id
// @desc    Update a playlist
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this playlist' });
    }

    const { name, description, isPublic, coverImage } = req.body;

    if (name) playlist.name = name;
    if (description) playlist.description = description;
    if (isPublic !== undefined) playlist.isPublic = isPublic;
    if (coverImage) playlist.coverImage = coverImage;

    const updatedPlaylist = await playlist.save();
    const populatedPlaylist = await Playlist.findById(updatedPlaylist._id)
      .populate('owner', 'username profile.avatar');

    res.json(populatedPlaylist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/playlists/:id
// @desc    Delete a playlist
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this playlist' });
    }

    await Playlist.deleteOne({ _id: req.params.id });
    res.json({ message: 'Playlist removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/playlists/:id/songs
// @desc    Add song to playlist
// @access  Private
router.post('/:id/songs', protect, async (req, res) => {
  try {
    const { songId } = req.body;
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to modify this playlist' });
    }

    if (!playlist.songs.includes(songId)) {
      playlist.songs.push(songId);
      await playlist.save();
    }

    const updatedPlaylist = await Playlist.findById(playlist._id)
      .populate('owner', 'username profile.avatar')
      .populate('songs', 'title artist album duration coverImage');

    res.json(updatedPlaylist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/playlists/:id/songs/:songId
// @desc    Remove song from playlist
// @access  Private
router.delete('/:id/songs/:songId', protect, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to modify this playlist' });
    }

    playlist.songs = playlist.songs.filter(
      id => id.toString() !== req.params.songId
    );

    await playlist.save();
    const updatedPlaylist = await Playlist.findById(playlist._id)
      .populate('owner', 'username profile.avatar')
      .populate('songs', 'title artist album duration coverImage');

    res.json(updatedPlaylist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/playlists/user/me
// @desc    Get current user's playlists
// @access  Private
router.get('/user/me', protect, async (req, res) => {
  try {
    const playlists = await Playlist.find({ owner: req.userId })
      .populate('songs', 'title artist album coverImage')
      .sort({ createdAt: -1 });

    res.json(playlists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
