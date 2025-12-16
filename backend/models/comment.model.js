// import mongoose from 'mongoose';

// const commentSchema = new mongoose.Schema(
//   {
//     content: {
//       type: String,
//       required: true,
//     },
//     postId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Blog'
//     },
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User'
//     },
//     likes: {
//       type: Array,
//       default: [],
//     },
//     numberOfLikes: {
//       type: Number,
//       default: 0,
//     },
//   },
//   { timestamps: true }
// );

// const Comment = mongoose.model('Comment', commentSchema);

// export default Comment;

import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog'
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    likes: {
      type: Array, // Ya [mongoose.Schema.Types.ObjectId] bhi rakh sakte ho
      default: [],
    },
    numberOfLikes: {
      type: Number,
      default: 0,
    },
    // ✅ NEW: Replies section add kiya hai
    replies: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
    }]
  },
  { timestamps: true }
);

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;