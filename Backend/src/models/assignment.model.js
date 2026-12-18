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
    publicId: {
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
    grade: {
      type: Number,
      default: null,
      min: 0,
    },
    grading: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    gradingBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    instructorFeedback: {
      type: String,
      default: "",
      trim: true,
    },
    submitted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Assignment = mongoose.model("Assignment", assignmentSchema);

// Create Assignment Model
export default Assignment;
