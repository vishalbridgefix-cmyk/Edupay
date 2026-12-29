export const Messages = Object.freeze({
  // Success Messages
  SUCCESS: "Operation completed successfully",
  CREATED: "Resource created successfully",
  UPDATED: "Resource updated successfully",
  DELETED: "Resource deleted successfully",
  FETCHED: "Data fetched successfully",
  ALL_COURSES_FETCHED: "All published courses fetched successfully",

  // Schedule Messages
  SCHEDULE_TITLE_INVALID:
    "Schedule title is required and must be 120 characters or less",
  SCHEDULE_DATE_INVALID: "A valid session date is required",
  SCHEDULE_TIME_INVALID: "A valid session time is required",
  SCHEDULE_DATE_TIME_INVALID: "A valid session date and time is required",
  SCHEDULE_IDS_REQUIRED: "Course, module, and lesson IDs are required",
  SCHEDULE_ENROLLED_COURSES_ONLY:
    "You can only schedule lessons from enrolled courses",
  SCHEDULE_INSTRUCTOR_NOT_FOUND: "Course instructor was not found",
  SCHEDULE_MODULE_MISMATCH:
    "The selected module does not belong to this course",
  SCHEDULE_LESSON_MISMATCH:
    "The selected lesson does not belong to this module",
  SCHEDULE_SELECTION_INVALID:
    "The course, module, and lesson selection is invalid",
  SCHEDULE_PAST_DATE: "Schedules cannot be added before today",
  SCHEDULE_EDIT_PAST_DATE: "Schedules cannot be edited to a date before today",
  INVALID_LEARNER_OR_SCHEDULE_ID: "Invalid learner or schedule ID",
  SCHEDULE_NOT_FOUND: "Schedule not found",
  SCHEDULE_CREATED: "Schedule created successfully",
  SCHEDULES_FETCHED: "Learner schedules fetched successfully",
  SCHEDULE_FETCHED: "Learner schedule fetched successfully",
  SCHEDULE_UPDATED: "Schedule updated successfully",
  SCHEDULE_DELETED: "Schedule deleted successfully",

    // Learning Activity Messages
  LEARNING_ACTIVITY_CREATED: "Learning activity recorded successfully",
  LEARNING_ACTIVITY_STATS_FETCHED:
    "Learning activity stats fetched successfully",
  LEARNING_ACTIVITIES_FETCHED: "Learning activities fetched successfully",

  // Course Progress Messages
  INVALID_LEARNER_OR_COURSE_ID: "Invalid learner or course ID",
  INVALID_LEARNER_COURSE_OR_LESSON_ID: "Invalid learner, course, or lesson ID",
  ENROLLMENT_NOT_FOUND: "Enrollment not found",
  COURSE_PROGRESS_FETCHED: "Course progress fetched successfully",
  LESSON_NOT_IN_COURSE: "Lesson does not belong to this course",
  LESSON_AND_COURSE_COMPLETED: "Lesson completed and course completed",
  LESSON_MARKED_COMPLETED: "Lesson marked as completed",

  UPLOAD_IMAGE: "Please upload an image",
  SUCCESSFULLY_IMAGE_UPLOAD: "Image uploaded successfully",
  FAILED_IMAGE_UPLOAD: "Image upload failed",
  UPLOAD_COURSE_THUMBNAIL: "Please upload a course thumbnail",
  UPLOAD_THUMBNAIL_SUCCESSFULLY: "Course thumbnail uploaded successfully",
  UPLOAD_THUMBNAIL_FAILED: "Course thumbnail upload failed",

// Device Token Messages
DEVICE_TOKEN_REGISTERED: "Device token registered successfully.",
DEVICE_TOKEN_REQUIRED: "FCM device token is required.",
INVALID_DEVICE_TYPE: "Invalid device type.",
DEVICE_TOKEN_REGISTER_FAILED: "Failed to register device token.",
DEVICE_TOKEN_REMOVED: "Device token removed successfully.",
DEVICE_TOKEN_NOT_FOUND: "Device token not found.",
DEVICE_TOKEN_REMOVE_FAILED: "Failed to remove device token.",

// Notification Messages
NOTIFICATION_AUTH_REQUIRED: "User authentication required.",
NOTIFICATIONS_FETCHED: "Notifications fetched successfully.",
NOTIFICATIONS_FETCH_FAILED: "Failed to fetch notifications.",
INVALID_NOTIFICATION_ID: "Invalid notification ID.",
NOTIFICATION_NOT_FOUND: "Notification not found.",
NOTIFICATION_MARKED_READ: "Notification marked as read.",
NOTIFICATION_UPDATE_FAILED: "Failed to update notification.",
ALL_NOTIFICATIONS_MARKED_READ: "All notifications marked as read.",


// Firebase Notification Service Messages
INVALID_NOTIFICATION_USER_ID: "Invalid notification user ID.",
NOTIFICATION_SAVED_NO_DEVICES: "Notification saved. No registered devices found.",
NOTIFICATION_PROCESSED: "Notification processed successfully.",
NOTIFICATION_SEND_ERROR: "Failed to send notification.",



  // Authentication Messages
  LOGIN_SUCCESS: "Login successful",
  LOGOUT_SUCCESS: "Logout successful",
  REGISTER_SUCCESS: "Registration successful",
  INVALID_CREDENTIALS: "Invalid email or password",
  UNAUTHORIZED: "Authentication is required",
  FORBIDDEN: "You are not authorized to perform this action",
  TOKEN_EXPIRED: "Authentication token has expired",
  INVALID_TOKEN: "Invalid authentication token",
  ALREADY_PUBLISHED: "Course is already published",
  ALREADY_IN_DRAFT: "Course is already in Draft",
  MOVED_DRAFT_SUCCESSFULLY: "Course moved to Draft successfully",

  // Validation Messages
  VALIDATION_ERROR: "Validation failed",
  REQUIRED_FIELDS: "Please provide all required fields",
  INVALID_ID: "Invalid ID provided",
  INVALID_INPUT: "Invalid input data",

  // Resource Messages
  NOT_FOUND: "Resource not found",
  ALREADY_EXISTS: "Resource already exists",
  DUPLICATE_ENTRY: "Duplicate entry found",

  // Course Messages
  COURSE_CREATED: "Course created successfully",
  COURSE_UPDATED: "Course updated successfully",
  COURSE_DELETED: "Course deleted successfully",
  COURSE_FETCHED: "Courses fetched successfully",
  COURSE_NOT_FOUND: "Course not found",
  COURSE_ALREADY_EXISTS: "Course already exists",
  COURSE_PUBLISHED: "Course published successfully",
  COURSE_UNPUBLISHED: "Course unpublished successfully",

  // Extra Course Messages
  INVALID_COURSE_ID: "Invalid course id",
  COURSE_NOT_FOUND_OR_UNAUTHORIZED:
    "Course not found or you are not authorized to access it",
  INSTRUCTOR_COURSES_FETCHED: "Instructor courses fetched successfully",
  COURSE_DETAILS_FETCHED: "Course details fetched successfully",
  COMPLETE_COURSE_DETAILS:
    "Please complete all required course details before publishing",

  // Enrollment Messages
  ENROLLMENT_CREATED: "Course enrolled successfully",
  ENROLLMENT_COURSE_NOT_FOUND: "Published course not found",
  ENROLLMENT_ALREADY_EXISTS: "You are already enrolled in this course",
  ENROLLMENT_FAILED: "Unable to enroll in this course",

  // Instructor / Auth Messages
  INSTRUCTOR_AUTH_REQUIRED: "Instructor authentication is required",
  INSTRUCTOR_ID_NOT_FOUND: "Instructor id not found",

  // Server Messages
  INTERNAL_SERVER_ERROR: "Internal server error",
  DATABASE_ERROR: "Database operation failed",
  SOMETHING_WENT_WRONG: "Something went wrong",

  // Authentication Middleware Messages
  AUTH_TOKEN_REQUIRED: "Authentication token is required",
  USER_LOGGED_OUT: "You are logged out",
  INVALID_OR_EXPIRED_TOKEN: "Invalid or expired token",
  LOGIN_REQUIRED: "Please login first",

  // Authorization Messages
  INSTRUCTOR_ONLY: "Only instructors can manage courses",
  MESSAGING_NOT_AVAILABLE:
    "Messaging is only available between enrolled learners and their instructors.",
  CONVERSATION_DISTINCT_PARTICIPANTS:
    "A conversation must have two distinct participants.",
  SOCKET_AUTH_REQUIRED: "Authentication token is required.",
  SOCKET_TOKEN_REVOKED: "This authentication token has been revoked.",
  SOCKET_USERS_ONLY:
    "Only authenticated learners and instructors can connect.",
  SOCKET_AUTH_FAILED: "Socket authentication failed.",
  INVALID_MESSAGE_PAYLOAD: "Invalid message payload.",
  CONVERSATION_ACCESS_DENIED: "Conversation not found or access denied.",
  CONVERSATION_RECIPIENT_NOT_FOUND: "Conversation recipient was not found.",
  MESSAGE_SEND_FAILED: "Unable to send message.",

  // User Messages
  USER_FETCHED: "User Fetched successfully",
  USER_UPDATED: "User Updated successfully",

  // Module Messages
  MODULE_TITLE_REQUIRED: "Module title is required",
  MODULE_CREATED: "Module created successfully",
  MODULES_FETCHED: "Modules fetched successfully",
  INVALID_MODULE_ID: "Invalid module id",
  INVALID_MODULE_ORDER: "Order must be a positive integer",
  MODULE_NOT_FOUND: "Module not found",
  MODULE_UPDATED: "Module updated successfully",
  MODULE_DELETED: "Module deleted successfully",
  COURSE_VIEW_FORBIDDEN: "You are not allowed to view this course",

  // Assignment Messages
  ASSIGNMENT_CREATED: "Assignment created successfully",
  ASSIGNMENT_UPDATED: "Assignment updated successfully",
  ASSIGNMENT_STATUS_UPDATED: "Assignment status updated successfully",
  ASSIGNMENT_DELETED: "Assignment deleted successfully",
  ASSIGNMENT_NOT_FOUND: "Assignment not found",
  ASSIGNMENT_UNAUTHORIZED: "You are not authorized to manage this assignment",
  ASSIGNMENT_INVALID_STATUS: "Status must be either draft or publish",
  CARD_HOLDER_REQUIRED: "Card holder name is required",
  CARD_HOLDER_MIN: "Card holder name must be at least 3 characters",
  CARD_HOLDER_MAX: "Card holder name cannot exceed 100 characters",
  LAST_FOUR_REQUIRED: "Last four digits are required",
  LAST_FOUR_INVALID: "Last four digits must contain exactly 4 digits",
  EXPIRY_MONTH_REQUIRED: "Expiry month is required",
  EXPIRY_MONTH_INVALID: "Expiry month must be between 01 and 12",
  EXPIRY_YEAR_REQUIRED: "Expiry year is required",
  EXPIRY_YEAR_INVALID: "Expiry year must contain 4 digits",
  CARD_TYPE_INVALID: "Invalid card type",
  CARD_NOT_FOUND: "Saved card not found",
  CARD_CREATED: "Card saved successfully",
  CARDS_FETCHED: "Saved cards fetched successfully",
  CARD_UPDATED: "Saved card updated successfully",
  CARD_DELETED: "Saved card deleted successfully",
  SAVE_CARD_UPDATE_FIELD_REQUIRED: "At least one valid field is required",
  // Assignment Messages
  ASSIGNMENT_CREATED: "Assignment created successfully",
  ASSIGNMENT_UPDATED: "Assignment updated successfully",
  ASSIGNMENT_DELETED: "Assignment deleted successfully",
  ASSIGNMENT_NOT_FOUND: "Assignment not found",
  ASSIGNMENT_UNAUTHORIZED: "You are not authorized to manage this assignment",

  // Common
  NO_VALID_FIELDS: "No valid fields provided to update",

//User Messages
USER_FETCHED:"User Fetched successFully",
USER_UPDATED:"User Updated SuccesFully",

  // Assignment Messages
  ASSIGNMENT_TITLE_REQUIRED: "Assignment title is required",
  ASSIGNMENT_CREATED: "Assignment created successfully",
  ASSIGNMENT_FETCHED: "Assignments fetched successfully",
  ASSIGNMENT_UPDATED: "Assignment updated successfully",
  ASSIGNMENT_DELETED: "Assignment deleted successfully",
  ASSIGNMENT_NOT_FOUND: "Assignment not found",

  ASSIGNMENT_MODULE_REQUIRED: "Module ID is required",
  ASSIGNMENT_MODULE_NOT_FOUND: "Module not found",
  ASSIGNMENT_UNAUTHORIZED: "You are not authorized to manage this assignment",

  ASSIGNMENT_CREATION_FAILED: "Failed to create assignment",
  ASSIGNMENT_FETCH_FAILED: "Failed to fetch assignments",
  ASSIGNMENT_UPDATE_FAILED: "Failed to update assignment",
  ASSIGNMENT_DELETE_FAILED: "Failed to delete assignment",

  ASSIGNMENT_INVALID_FORMAT: "Invalid assignment format",
  ASSIGNMENT_INVALID_LEVEL: "Invalid assignment level",
  ASSIGNMENT_INVALID_URL: "Please provide a valid assignment URL",
  ASSIGNMENT_INVALID_DURATION: "Duration must be a non-negative number",

  ASSIGNMENT_INVALID_TOTAL_MARKS: "Total marks must be greater than zero",
  ASSIGNMENT_INVALID_PASSING_MARKS: "Passing marks cannot be negative",
  ASSIGNMENT_PASSING_MARKS_EXCEEDED: "Passing marks cannot exceed total marks",

  ASSIGNMENT_INVALID_DEADLINE: "Please provide a valid assignment deadline",

  ASSIGNMENT_PUBLISHED: "Assignment published successfully",
  ASSIGNMENT_ALREADY_PUBLISHED: "Assignment is already published",
  ASSIGNMENT_DRAFT: "Assignment moved to draft successfully",
//User Messages
USER_FETCHED:"User Fetched successFully",
USER_UPDATED:"User Updated SuccesFully",

  // Lesson Messages
  LESSON_CREATED: "Lesson created successfully",
  LESSON_FETCHED: "Lessons fetched successfully",
  LESSON_UPDATED: "Lesson updated successfully",
  LESSON_DELETED: "Lesson deleted successfully",
  LESSON_NOT_FOUND: "Lesson not found",
  LESSON_CREATION_FAILED: "Failed to create lesson",
  LESSON_FETCH_FAILED: "Failed to fetch lessons",
  LESSON_UPDATE_FAILED: "Failed to update lesson",
  LESSON_DELETE_FAILED: "Failed to delete lesson",
  LESSON_MODULE_REQUIRED: "Module ID is required",
  LESSON_MODULE_NOT_FOUND: "Module not found",
  LESSON_UNAUTHORIZED: "You are not authorized to modify this lesson",
  LESSON_UPLOAD_FAILED: "Lesson file upload failed",
  LESSON_SLIDES_UPLOADED: "Lesson slides uploaded successfully",
  LESSON_RESOURCE_UPLOADED: "Lesson resource uploaded successfully",
  LESSON_RESOURCE_DELETED: "Lesson resource deleted successfully",
  LESSON_RESOURCE_DELETE_FAILED: "Failed to delete lesson resource",
  LESSON_RESOURCE_NOT_FOUND: "Lesson resource not found",
});

// Joi Validation Messages
export const validationMessages = Object.freeze({
  // Course Title
  COURSE_TITLE_REQUIRED: "Course title is required",
  COURSE_TITLE_MIN: "Course title must be at least 3 characters",
  COURSE_TITLE_MAX: "Course title cannot exceed 100 characters",
  COURSE_TITLE_INVALID: "Course title must be a string",

  // Course Description
  COURSE_DESCRIPTION_REQUIRED: "Course description is required",
  COURSE_DESCRIPTION_MIN: "Description must be at least 10 characters",
  COURSE_DESCRIPTION_MAX: "Description cannot exceed 2000 characters",
  COURSE_DESCRIPTION_INVALID: "Course description must be a string",

  // Thumbnail
  THUMBNAIL_INVALID: "Thumbnail must be a valid string",

  // Category
  COURSE_CATEGORY_REQUIRED: "Course category is required",
  COURSE_CATEGORY_INVALID: "Course category must be a string",

  // Difficulty Level
  DIFFICULTY_REQUIRED: "Difficulty level is required",
  DIFFICULTY_INVALID: "Difficulty must be Beginner, Intermediate, or Advanced",

  // Duration
  DURATION_REQUIRED: "Course duration is required",
  DURATION_INVALID: "Duration must be a number",
  DURATION_POSITIVE: "Duration must be greater than zero",

  // Price
  PRICE_REQUIRED: "Course price is required",
  PRICE_INVALID: "Price must be a number",
  PRICE_NEGATIVE: "Price cannot be negative",

  // Requirements
  REQUIREMENTS_INVALID: "Requirements must be an array",
  REQUIREMENT_ITEM_INVALID: "Each requirement must be a string",

  // Learning Outcomes
  LEARNING_OUTCOMES_INVALID: "Learning outcomes must be an array",
  LEARNING_OUTCOME_ITEM_INVALID: "Each learning outcome must be a string",

  // Lessons
  LESSONS_INVALID: "Lessons must be an array",
  LESSON_ID_INVALID:
    "Each lesson ID must be a valid 24-character MongoDB ObjectId",

  // Status
  STATUS_INVALID: "Status must be Draft or Published",
  STATUS_NOT_ALLOWED: "You cannot provide course status",

  // Update Course
  UPDATE_FIELD_REQUIRED: "At least one field is required for update",

  // Module Title
  MODULE_TITLE_REQUIRED: "Module title is required",
  MODULE_TITLE_MIN: "Module title must be at least 3 characters",
  MODULE_TITLE_MAX: "Module title cannot exceed 120 characters",
  MODULE_TITLE_INVALID: "Module title must be a string",

  // Module Description
  MODULE_DESCRIPTION_MAX: "Module description cannot exceed 500 characters",
  MODULE_DESCRIPTION_INVALID: "Module description must be a string",

  // Module Order
  MODULE_ORDER_INVALID: "Module order must be a number",
  MODULE_ORDER_INTEGER: "Module order must be a whole number",
  MODULE_ORDER_MIN: "Module order must be at least 1",
  MODULE_ORDER_NOT_ALLOWED:
    "You cannot provide module order while creating a module",

  // General Module Validation
  MODULE_UPDATE_FIELD_REQUIRED:
    "At least one field is required to update the module",
  MODULE_VALIDATION_FAILED: "Module validation failed",

  // General Joi Validation
  FIELD_NOT_ALLOWED: "This field is not allowed",
  FIELD_REQUIRED: "This field is required",
  VALUE_INVALID: "Invalid value provided",
  COURSE_VALIDATION_FAILED: "Course validation failed",
  ENROLLMENT_COURSE_REQUIRED: "Course ID is required",
  ENROLLMENT_COURSE_INVALID: "Course ID must be a valid MongoDB ID",
  ENROLLMENT_PAYMENT_METHOD_REQUIRED: "Payment method is required",
  ENROLLMENT_PAYMENT_METHOD_INVALID: "Payment method must be card or qr",
  ENROLLMENT_VALIDATION_FAILED: "Enrollment validation failed",

  // Lesson Validation
  LESSON_TITLE_REQUIRED: "Lesson title is required",
  LESSON_TITLE_MIN: "Lesson title must be at least 3 characters",
  LESSON_TITLE_MAX: "Lesson title cannot exceed 100 characters",
  LESSON_CONTENT_TYPE_REQUIRED: "Lesson content type is required",
  LESSON_CONTENT_TYPE_INVALID:
    "Content type must be video, article, slides or resources",
  LESSON_DURATION_INVALID: "Lesson duration must be a non-negative number",
  LESSON_ORDER_INVALID: "Lesson order must be a positive integer",
  LESSON_URL_INVALID: "Please provide a valid URL",
  LESSON_RESOURCE_NAME_REQUIRED: "Resource name is required",
  LESSON_RESOURCE_URL_REQUIRED: "Resource URL is required",

  // Lesson Success Messages
  LESSON_CREATED: "Lesson created successfully",
  LESSON_FETCHED: "Lessons fetched successfully",
  LESSON_UPDATED: "Lesson updated successfully",
  LESSON_DELETED: "Lesson deleted successfully",

  // Error Messages
  LESSON_NOT_FOUND: "Lesson not found",
  LESSON_CREATION_FAILED: "Failed to create lesson",
  LESSON_FETCH_FAILED: "Failed to fetch lessons",
  LESSON_UPDATE_FAILED: "Failed to update lesson",
  LESSON_DELETE_FAILED: "Failed to delete lesson",
  LESSON_MODULE_REQUIRED: "Module ID is required",
  LESSON_MODULE_NOT_FOUND: "Module not found",
  LESSON_UNAUTHORIZED: "You are not authorized to modify this lesson",

  // Assignment Validation
  ASSIGNMENT_VALIDATION_FAILED: "Assignment validation failed",
  ASSIGNMENT_UPDATE_FIELD_REQUIRED:
    "At least one field is required to update the assignment",
  // Lesson Error Messages
  LESSON_NOT_FOUND: "Lesson not found",
  LESSON_CREATION_FAILED: "Failed to create lesson",
  LESSON_FETCH_FAILED: "Failed to fetch lessons",
  LESSON_UPDATE_FAILED: "Failed to update lesson",
  LESSON_DELETE_FAILED: "Failed to delete lesson",
  LESSON_MODULE_REQUIRED: "Module ID is required",
  LESSON_MODULE_NOT_FOUND: "Module not found",
  LESSON_UNAUTHORIZED: "You are not authorized to modify this lesson",

  // Assignment Validation
  ASSIGNMENT_TITLE_REQUIRED: "Assignment title is required",
  ASSIGNMENT_TITLE_MIN: "Assignment title must be at least 3 characters",
  ASSIGNMENT_TITLE_MAX: "Assignment title cannot exceed 100 characters",
  ASSIGNMENT_TITLE_INVALID: "Assignment title must be a string",

  ASSIGNMENT_INSTRUCTIONS_REQUIRED: "Assignment instructions are required",
  ASSIGNMENT_INSTRUCTIONS_INVALID: "Assignment instructions must be a string",

  ASSIGNMENT_URL_REQUIRED: "URL is required for video assignments",
  ASSIGNMENT_URL_INVALID: "Please provide a valid assignment URL",

  ASSIGNMENT_FORMAT_REQUIRED: "Assignment format is required",
  ASSIGNMENT_FORMAT_INVALID: "Format must be video, github, pdf or ppt",

  ASSIGNMENT_DURATION_INVALID: "Duration must be at least 1",

  ASSIGNMENT_LEVEL_REQUIRED: "Assignment level is required",
  ASSIGNMENT_LEVEL_INVALID: "Level must be easy, medium or hard",

  ASSIGNMENT_TOTAL_MARKS_REQUIRED: "Total marks are required",
  ASSIGNMENT_TOTAL_MARKS_INVALID: "Total marks must be a number",
  ASSIGNMENT_TOTAL_MARKS_MIN: "Total marks must be greater than zero",

  ASSIGNMENT_PASSING_MARKS_INVALID: "Passing marks must be a number",
  ASSIGNMENT_PASSING_MARKS_NEGATIVE: "Passing marks cannot be negative",

  ASSIGNMENT_PASSING_MARKS_EXCEEDED: "Passing marks cannot exceed total marks",

  ASSIGNMENT_DEADLINE_INVALID: "Please provide a valid assignment deadline",

  ASSIGNMENT_UPDATE_FIELDS_REQUIRED:
    "Please provide at least one field to update",
  LESSON_FILE_REQUIRED: "Please select a lesson file to upload",
  LESSON_FILE_TOO_LARGE: "Lesson files cannot exceed 25 MB",
  LESSON_SLIDES_FILE_INVALID: "Slides must be PPT or PPTX files",
  LESSON_RESOURCE_FILE_INVALID: "Lesson resources must be PDF files",
  LESSON_SLIDES_FORMAT_INVALID:
    "PPT/PPTX files can only be uploaded to slides lessons",
  LESSON_RESOURCE_FORMAT_INVALID:
    "PDF files can only be uploaded to resource lessons",
  LESSON_RESOURCE_ID_REQUIRED: "Resource ID is required",
  LESSON_RESOURCE_ID_INVALID: "Invalid resource ID",
  ASSIGNMENT_FILE_REQUIRED: "Assignment file is required",
ASSIGNMENT_FILE_INVALID: "Invalid assignment file type",
ASSIGNMENT_GITHUB_UPLOAD_NOT_SUPPORTED: "GitHub assignments do not support file uploads",
ASSIGNMENT_FILE_FORMAT_MISMATCH: "Uploaded file does not match the assignment format",
ASSIGNMENT_FILE_UPLOADED: "Assignment file uploaded successfully",
INVALID_LEARNER_AUTHENTICATION: "Invalid learner authentication",
ASSIGNMENT_GRADING_UPDATED: "Assignment grading updated successfully",
ASSIGNMENT_GRADING_UPDATE_FAILED: "Failed to update assignment grading",
ASSIGNMENT_GRADE_RANGE: "Grade must be between 0 and",
});
