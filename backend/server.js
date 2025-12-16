import express from "express";
import dotenv from "dotenv";
import connectDB from "./database/db.js";
import userRoute from "./routes/user.route.js";
import blogRoute from "./routes/blog.route.js";
import commentRoute from "./routes/comment.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";
// import path from "path"; // Local mein path ki jarurat nahi hai abhi

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// CORS: Allow both local dev and deployed frontend
const allowedOrigins = [
  "http://localhost:5173",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Postman / server-to-server
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ===========================================
//  1. API ROUTES (Sabse Pehle Aayenge)
// ===========================================
app.use("/api/v1/user", userRoute);
app.use("/api/v1/blog", blogRoute);
app.use("/api/v1/comment", commentRoute);


// ===========================================
//  2. STATIC FILES (Local Dev ke liye Commented)
//  Ye code tabhi chahiye jab tum 'npm run build' karke deploy karo.
//  Abhi ye crash kar raha hai kyunki 'dist' folder nahi hai.
// ===========================================

// const _dirname = path.resolve();
// app.use(express.static(path.join(_dirname, "/frontend/dist")));
// app.get("*", (_, res) => {
//   res.sendFile(path.resolve(_dirname, "frontend", "dist", "index.html"));
// });


// Start server and connect to DB
app.listen(PORT, () => {
  console.log(`Server listening at port ${PORT}`);
  connectDB();
});