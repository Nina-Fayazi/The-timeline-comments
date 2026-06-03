const express = require('express');
const mongoose = require('mongoose');
const Post = require('./models/Post');
const Comment = require('./models/Comment');

const app = express();


mongoose.connect('mongodb://localhost:27017/timeline_db')
  .then(() => console.log('Connected to MongoDB...'))
  .catch(err => console.error('Could not connect to MongoDB:', err));

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));


app.get('/', async (req, res) => {
  try {
    
    const posts = await Post.find().sort({ createdAt: -1 });
    
    
    const postsWithComments = await Promise.all(posts.map(async (post) => {
      const comments = await Comment.find({ post_id: post._id }).sort({ createdAt: 1 });
      return {
        ...post._doc,
        comments: comments
      };
    }));

    
    res.render('timeline', { posts: postsWithComments, error: null });
  } catch (err) {
    res.status(500).send("Error fetching timeline data");
  }
});


app.post('/posts', async (req, res) => {
  try {
    const newPost = new Post({ post: req.body.post });
    await newPost.save();
    res.redirect('/');
  } catch (err) {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.render('timeline', { posts: [], error: err.message });
  }
});


app.post('/posts/:id/comments', async (req, res) => {
  try {
    const newComment = new Comment({
      comment: req.body.comment,
      post_id: req.params.id
    });
    await newComment.save();
    res.redirect('/');
  } catch (err) {
    res.status(400).send(`Validation Error: ${err.message}`);
  }
});

app.listen(3000, () => console.log('Server is running on port 3000...'));