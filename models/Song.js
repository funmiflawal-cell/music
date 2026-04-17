import mongoose from 'mongoose';

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    album: {
      type: String,
      default: 'Single',
    },
    duration: {
      type: Number,
      required: true,
    },
    genre: [{
      type: String,
    }],
    audioUrl: {
      type: String,
      required: true,
    },
    coverImage: {
      type: String,
    },
    lyrics: String,
    plays: {
      type: Number,
      default: 0,
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    isPromoted: {
      type: Boolean,
      default: false,
    },
    releaseDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

songSchema.index({ title: 'text', artist: 'text', genre: 'text' });

const Song = mongoose.model('Song', songSchema);

export default Song;
