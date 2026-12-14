export const API_URL = {
  Auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    register: "/auth/register",
    uploadImg: "/upload/image",
  },

  SavedCard: {
    list: "/learner/saveCard",
  },

  Enrollment: {
    create: "/learner/enrollment",
  },

  Course: {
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

  navigation: {
    Curriculum: "/instructor/curriculum",
    Course: "/instructor/my-courses",
    CourseBuilder: "/instructor/course-builder",
    CourseBuilderEdit: "/instructor/course-builder-edit",
  },
};
