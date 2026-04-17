import express from 'express';
import User from '../models/User.js';
import Song from '../models/Song.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get('/', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('favoriteSongs', 'title artist album coverImage')
      .populate('playlists', 'name description coverImage');

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (user) {
      const { username, bio, avatar, socialLinks } = req.body;

      if (username) user.username = username;
      if (bio !== undefined) user.profile.bio = bio;
      if (avatar !== undefined) user.profile.avatar = avatar;
      
      if (socialLinks) {
        user.profile.socialLinks = {
          ...user.profile.socialLinks,
          ...socialLinks,
        };
      }

      const updatedUser = await user.save();
      
      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role,
        profile: updatedUser.profile,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/users/:id/favorite
// @desc    Add/remove song from favorites
// @access  Private
router.post('/:id/favorite', protect, async (req, res) => {
  try {
    const { songId } = req.body;
    
    if (req.params.id !== req.userId.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const alreadyFavorite = user.favoriteSongs.includes(songId);

    if (alreadyFavorite) {
      user.favoriteSongs = user.favoriteSongs.filter(
        id => id.toString() !== songId
      );
    } else {
      user.favoriteSongs.push(songId);
    }

    await user.save();
    const updatedUser = await User.findById(user._id)
      .populate('favoriteSongs', 'title artist album coverImage');

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/artists
// @desc    Get all artists
// @access  Public
router.get('/artists', async (req, res) => {
  try {
    const artists = await User.find({ role: 'artist' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(artists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/stats
// @desc    Get platform statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalArtists = await User.countDocuments({ role: 'artist' });
    const totalSongs = await Song.countDocuments();
    const promotedSongs = await Song.countDocuments({ isPromoted: true });

    res.json({
      totalUsers,
      totalArtists,
      totalSongs,
      promotedSongs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
