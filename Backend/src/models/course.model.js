import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    thumbnail: {
      type: String,
      default: "",
<<<<<<< HEAD
=======
      trim: true,
>>>>>>> 53371ef03052a04a9f8d3d9b5df16cecbd8802dd
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    difficultyLevel: {
      type: String,
      required: true,
      enum: ["Beginner", "Intermediate", "Advanced"],
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Draft",
    },
<<<<<<< HEAD
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: null,
    },
=======

>>>>>>> 53371ef03052a04a9f8d3d9b5df16cecbd8802dd
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
<<<<<<< HEAD

    lessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lesson",
      },
    ],
=======
>>>>>>> 53371ef03052a04a9f8d3d9b5df16cecbd8802dd
  },
  { timestamps: true },
);

// Create Course Model
const Course = mongoose.model("Course", courseSchema);

export default Course;
