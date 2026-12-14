import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },

    instruction: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      default: null,
    },

    format: {
      type: String,
      enum: ["video", "github", "pdf", "ppt"],
      required: true,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
    },

    level: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },

    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },

    passingMarks: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (value) {
          return value <= this.totalMarks;
        },
        message: "Passing marks cannot exceed total marks",
      },
    },

    status: {
      type: String,
      enum: ["publish"],
      default: "publish",
    },

    deadline: {
      type: Date,
      required: true,
    },

    order: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
  },
);

const Assignment = mongoose.model("Assignment", assignmentSchema);

// Create Assignment Model
export default Assignment;
