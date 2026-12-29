export const PPT_VIEWER_URL =
  "https://view.officeapps.live.com/op/embed.aspx?src={{url}}";

export const API_URL = {
  Auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    register: "/auth/register",
    uploadImg: "/upload/image",
  },

  User: {
    getProfile: "/users/getProfile",
    updateProfile: "/users/updateProfile",
  },

  Learner: {
    overview: "/learner/dashboard/overview",
    continueLearning: "/learner/dashboard/continue-learning",
    upcomingSchedule: "/learner/dashboard/upcoming-schedule",
    recommendedCourses: "/learner/dashboard/recommended-courses",
  },

  LearnerProgress: {
    get: (courseId) => `/learner/courses/${courseId}/progress`,
    complete: (courseId, lessonId) =>
      `/learner/courses/${courseId}/lessons/${lessonId}/complete`,
    activity: "/learner/learning-activity",
  },

  SavedCard: {
    list: "/learner/saveCard",
  },

  Enrollment: {
    create: "/learner/enrollment",
  },

  Certificate: {
    list: "/learner/certificates",
  },

  Course: {
    list: "/instructor/courses",
    getCourses: "/instructor/courses/getCourses",
    createCourse: "/instructor/courses",
    updateCourse: "/instructor/courses",
    deleteCourse: "/instructor/courses",
    getCourseById: "/instructor/courses",
    publishCourse: "/instructor/courses/publish",
    draftCourse: "/instructor/courses/draft",
    uploadThumbnail: "/upload/course-thumbnail",
  },

  InstructorLearners: {
    list: "/instructor/learners",
  },

  InstructorEarnings: {
    getEarnings: "/instructor/earnings",
  },

  navigation: {
    Curriculum: "/instructor/curriculum",
    Course: "/instructor/my-courses",
    CourseBuilder: "/instructor/course-builder",
    CourseBuilderEdit: "/instructor/course-builder-edit",
  },

  Module: {
    create: (courseId) => `/instructor/modules/create-module/${courseId}`,
    getAll: (courseId) => `/instructor/modules/get-modules/${courseId}`,
    update: (moduleId) => `/instructor/modules/${moduleId}`,
    delete: (moduleId) => `/instructor/modules/${moduleId}`,
  },

  Lesson: {
    create: (moduleId) => `/instructor/lessons/${moduleId}`,
    getAll: (moduleId) => `/instructor/lessons/module/${moduleId}`,
    getById: (lessonId) => `/instructor/lessons/getLesson/${lessonId}`,
    uploadSlides: (lessonId) => `/instructor/lessons/${lessonId}/upload-slides`,
    uploadResource: (lessonId) =>
      `/instructor/lessons/${lessonId}/upload-resource`,
    getResourceFile: (lessonId, resourceId) =>
      resourceId
        ? `/instructor/lessons/${lessonId}/resource?resourceId=${encodeURIComponent(resourceId)}`
        : `/instructor/lessons/${lessonId}/resource`,
    deleteResource: (lessonId, resourceId) =>
      `/instructor/lessons/${lessonId}/resources/${resourceId}`,
    update: (lessonId) => `/instructor/lessons/${lessonId}`,
    delete: (lessonId) => `/instructor/lessons/${lessonId}`,
  },

  Assignment: {
    create: (moduleId) => `/instructor/assignments/modules/${moduleId}`,
    getAll: (moduleId) => `/instructor/assignments/modules/${moduleId}`,
    getById: (assignmentId) => `/instructor/assignments/${assignmentId}`,
    update: (assignmentId) => `/instructor/assignments/${assignmentId}`,
    delete: (assignmentId) => `/instructor/assignments/${assignmentId}`,
    upload: (assignmentId) => `/instructor/assignments/${assignmentId}/upload`,
  },
};