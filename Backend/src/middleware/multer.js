import multer from "multer";
import { HttpStatusCode } from "../constants/httpStatus.js";
import { Messages, validationMessages } from "../constants/messages.js";

const storage = multer.memoryStorage();

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
});

export default upload;

const lessonUpload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024,
  },
});

const createLessonUploadMiddleware = (fieldName) => (req, res, next) => {
  lessonUpload.single(fieldName)(req, res, (error) => {
    if (error) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? validationMessages.LESSON_FILE_TOO_LARGE
            : Messages.LESSON_UPLOAD_FAILED,
      });
    }

    next();
  });
};
const assignmentUpload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

export const uploadAssignmentFile = (req, res, next) => {
  assignmentUpload.single("file")(req, res, (error) => {
    if (error) {
      return res.status(HttpStatusCode.BAD_REQUEST).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Assignment file size must not exceed 50 MB"
            : "Assignment file upload failed",
      });
    }

    next();
  });
};
export const uploadLessonSlides = createLessonUploadMiddleware("slides");
export const uploadLessonResource = createLessonUploadMiddleware("resource");