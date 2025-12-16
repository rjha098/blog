import { Blog } from "../models/blog.model.js";
import Comment from "../models/comment.model.js";
import cloudinary from "../utils/cloudinary.js";
import getDataUri from "../utils/dataUri.js";

/* ================= CREATE BLOG ================= */
export const createBlog = async (req, res) => {
  try {
    const { title, category } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        success: false,
        message: "Blog title and category is required.",
      });
    }

    const blog = await Blog.create({
      title,
      category,
      author: req.id,
    });

    return res.status(201).json({
      success: true,
      blog,
      message: "Blog Created Successfully.",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Failed to create blog",
    });
  }
};

/* ================= UPDATE BLOG ================= */
export const updateBlog = async (req, res) => {
  try {
    const { blogId } = req.params;
    const { title, subtitle, description, category } = req.body;

    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found!",
      });
    }

    // Update fields safely
    if (title) blog.title = title;
    if (subtitle) blog.subtitle = subtitle;
    if (description) blog.description = description;
    if (category) blog.category = category;

    // Handle thumbnail safely (THIS FIXES 500 ERROR)
    if (req.file) {
      const fileUri = getDataUri(req.file);
      const upload = await cloudinary.uploader.upload(fileUri);
      blog.thumbnail = upload.secure_url;
    }

    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog,
    });
  } catch (error) {
    console.log("UPDATE BLOG ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Error updating blog",
    });
  }
};

/* ================= GET ALL BLOGS ================= */
export const getAllBlogs = async (_, res) => {
  try {
    const blogs = await Blog.find()
      .sort({ createdAt: -1 })
      .populate("author", "firstName lastName photoUrl")
      .populate({
        path: "comments",
        sort: { createdAt: -1 },
        populate: {
          path: "userId",
          select: "firstName lastName photoUrl",
        },
      });

    res.status(200).json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching blogs",
    });
  }
};

/* ================= GET PUBLISHED BLOGS ================= */
export const getPublishedBlog = async (_, res) => {
  try {
    const blogs = await Blog.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .populate("author", "firstName lastName photoUrl")
      .populate({
        path: "comments",
        sort: { createdAt: -1 },
        populate: {
          path: "userId",
          select: "firstName lastName photoUrl",
        },
      });

    res.status(200).json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get published blogs",
    });
  }
};

/* ================= TOGGLE PUBLISH ================= */
export const togglePublishBlog = async (req, res) => {
  try {
    const { blogId } = req.params;

    const blog = await Blog.findById(blogId);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found!",
      });
    }

    blog.isPublished = !blog.isPublished;
    await blog.save();

    res.status(200).json({
      success: true,
      message: blog.isPublished ? "Blog Published" : "Blog Unpublished",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update publish status",
    });
  }
};

/* ================= GET OWN BLOGS ================= */
export const getOwnBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.id })
      .populate("author", "firstName lastName photoUrl")
      .populate({
        path: "comments",
        populate: {
          path: "userId",
          select: "firstName lastName photoUrl",
        },
      });

    res.status(200).json({ success: true, blogs });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching blogs",
    });
  }
};

/* ================= DELETE BLOG ================= */
export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    if (blog.author.toString() !== req.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }

    await Blog.findByIdAndDelete(id);
    await Comment.deleteMany({ postId: id });

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting blog",
    });
  }
};

/* ================= LIKE BLOG ================= */
export const likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }

    await blog.updateOne({ $addToSet: { likes: req.id } });

    res.status(200).json({ success: true, message: "Blog liked" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Like failed" });
  }
};

/* ================= DISLIKE BLOG ================= */
export const dislikeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res
        .status(404)
        .json({ success: false, message: "Blog not found" });
    }

    await blog.updateOne({ $pull: { likes: req.id } });

    res.status(200).json({ success: true, message: "Blog disliked" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Dislike failed" });
  }
};

/* ================= TOTAL LIKES ================= */
export const getMyTotalBlogLikes = async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.id }).select("likes");

    const totalLikes = blogs.reduce(
      (sum, blog) => sum + (blog.likes?.length || 0),
      0
    );

    res.status(200).json({
      success: true,
      totalBlogs: blogs.length,
      totalLikes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch total likes",
    });
  }
};
