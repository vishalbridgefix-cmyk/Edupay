export const LESSON_FORMATS = [
  { value: "video", label: "Video" },
  { value: "article", label: "Article" },
  { value: "slides", label: "Slides" },
  { value: "resources", label: "Resource" },
];

export const LESSON_SETTINGS = [
  {
    name: "duration",
    label: "Duration",
    type: "text",
  },
  {
    name: "difficulty",
    label: "Difficulty",
    type: "select",
    options: [
      { value: "easy", label: "Beginner" },
      { value: "medium", label: "Intermediate" },
      { value: "hard", label: "Advanced" },
    ],
  },
  {
    name: "previewAccess",
    label: "Preview access",
    type: "select",
    options: [
      { value: "enrolled_learners", label: "Enrolled learners" },
      { value: "everyone", label: "Everyone" },
      { value: "preview_only", label: "Preview only" },
    ],
  },
  {
    name: "completionRule",
    label: "Completion rule",
    type: "select",
    options: [
      { value: "mark_as_complete", label: "Mark as complete" },
      { value: "watch_entire_video", label: "Watch entire video" },
      { value: "complete_assessment", label: "Complete assessment" },
    ],
  },
];

export const RESOURCE_CONFIG = {
  allowedFormats: ["PDF", "PPT", "ZIP"],
  maxSize: "25 MB",
};

export const CURRICULUM_VIEWS = {
  CURRICULUM: "curriculum",
  EDITOR: "editor",
};
