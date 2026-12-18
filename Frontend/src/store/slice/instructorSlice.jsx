import { createSlice } from "@reduxjs/toolkit";
import api from "../../service/api";
import { STATUS_CODES } from "../../enums/statusCode";
import { API_URL } from "../../service/apiConstant";
import { toast } from "react-toastify";

const initialState = {
  courses: [],
  courseDetails: {},
  learners: [],
  learnerStats: [],
  modules: [],
  lessonDetails: {},
  earnings: {
    totalEnrollments: 0,
    estimatedRevenue: 0,
    platformCommissionRate: 10,
    platformFee: 0,
    instructorEarnings: 0,
    monthlyEnrollments: {},
    monthlyRevenue: [],
    courseEnrollments: [],
  },
};

const instructorSlice = createSlice({
  name: "instructor",
  initialState,
  reducers: {
    fetchCoursesSuccess: (state, action) => {
      state.courses = action.payload;
    },

    createCourseSuccess: (state, action) => {
      state.courses.push(action.payload);
    },

    updateCourseSuccess: (state, action) => {
      state.courses = state.courses.map((course) =>
        course._id === action.payload._id ? action.payload : course,
      );
      state.courseDetails = action.payload;
    },

    deleteCourseSuccess: (state, action) => {
      state.courses = state.courses.filter(
        (course) => course._id !== action.payload,
      );
    },

    fetchCourseByIdSuccess: (state, action) => {
      state.courseDetails = action.payload;
    },

    publishCourseSuccess: (state, action) => {
      state.courseDetails = action.payload;
      state.courses = state.courses.map((course) =>
        course._id === action.payload._id ? action.payload : course,
      );
    },

    draftCourseSuccess: (state, action) => {
      state.courseDetails = action.payload;
      state.courses = state.courses.map((course) =>
        course._id === action.payload._id ? action.payload : course,
      );
    },

    fetchModulesSuccess: (state, action) => {
      state.modules = action.payload.map((module) => {
        const existingModule = state.modules.find(
          (item) => item._id === module._id,
        );

        return {
          ...module,
          lessons: existingModule?.lessons || module.lessons || [],
        };
      });
    },

    createModuleSuccess: (state, action) => {
      state.modules.push(action.payload);
    },

    updateModuleSuccess: (state, action) => {
      state.modules = state.modules.map((module) =>
        module._id === action.payload._id
          ? { ...action.payload, lessons: module.lessons || [] }
          : module,
      );
    },

    deleteModuleSuccess: (state, action) => {
      state.modules = state.modules.filter(
        (module) => module._id !== action.payload,
      );
    },

    fetchLessonsSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.lessons = action.payload.lessons;
      }
    },

    fetchLessonByIdSuccess: (state, action) => {
      state.lessonDetails = action.payload;
    },

    createLessonSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.lessons = [...(module.lessons || []), action.payload.lesson];
      }
    },

    updateLessonSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.lessons = module.lessons?.map((lesson) =>
          lesson._id === action.payload.lesson._id
            ? action.payload.lesson
            : lesson,
        );
      }

      state.lessonDetails = action.payload.lesson;
    },

    deleteLessonSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.lessons = module.lessons?.filter(
          (lesson) => lesson._id !== action.payload.lessonId,
        );
      }

      if (state.lessonDetails?._id === action.payload.lessonId) {
        state.lessonDetails = {};
      }
    },

    fetchInstructorLearnersSuccess: (state, action) => {
      state.learners = action.payload.learners || [];
      state.learnerStats = action.payload.stats || [];
    },

    fetchInstructorEarningsSuccess: (state, action) => {
      state.earnings = action.payload;
    },
  },
});

export const {
  fetchCoursesSuccess,
  createCourseSuccess,
  updateCourseSuccess,
  deleteCourseSuccess,
  fetchCourseByIdSuccess,
  publishCourseSuccess,
  draftCourseSuccess,
  fetchInstructorLearnersSuccess,
  fetchModulesSuccess,
  createModuleSuccess,
  updateModuleSuccess,
  deleteModuleSuccess,
  fetchLessonsSuccess,
  fetchLessonByIdSuccess,
  createLessonSuccess,
  updateLessonSuccess,
  deleteLessonSuccess,
  fetchInstructorEarningsSuccess,
} = instructorSlice.actions;

export const fetchMyCourses = (setLoading) => async (dispatch) => {
  setLoading?.(true);

  try {
    const response = await api.get(API_URL.Course.getCourses);

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchCoursesSuccess(response.data.data));
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch courses.");
  } finally {
    setLoading?.(false);
  }
};

export const fetchInstructorLearners = (setLoading) => async (dispatch) => {
  setLoading?.(true);

  try {
    const response = await api.get(API_URL.InstructorLearners.list);

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchInstructorLearnersSuccess(response.data.data));
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch learners.");
  } finally {
    setLoading?.(false);
  }
};

export const createCourse =
  (courseData, showSuccessToast = true) =>
  async (dispatch) => {
    try {
      const response = await api.post(API_URL.Course.createCourse, courseData);

      if (response.status === STATUS_CODES.CREATED) {
        dispatch(createCourseSuccess(response.data.data));

        if (showSuccessToast) {
          toast.success(
            response.data.message || "Course created successfully.",
          );
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create course.");
    }
  };

export const updateCourse =
  (courseId, courseData, setLoading, showSuccessToast = true) =>
  async (dispatch) => {
    try {
      const response = await api.patch(
        `${API_URL.Course.updateCourse}/${courseId}`,
        courseData,
      );

      if (response.status === STATUS_CODES.OK) {
        dispatch(updateCourseSuccess(response.data.data));

        if (showSuccessToast) {
          toast.success(
            response.data.message || "Course updated successfully.",
          );
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update course.");
    } finally {
      setLoading?.(false);
    }
  };

export const deleteCourse = (courseId) => async (dispatch) => {
  try {
    const response = await api.delete(
      `${API_URL.Course.deleteCourse}/${courseId}`,
    );

    if (response.status === STATUS_CODES.OK) {
      dispatch(deleteCourseSuccess(courseId));
      toast.success(response.data.message || "Course deleted successfully.");
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to delete course.");
  }
};

export const fetchCourseById = (courseId) => async (dispatch) => {
  try {
    const response = await api.get(
      `${API_URL.Course.getCourseById}/${courseId}`,
    );

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchCourseByIdSuccess(response.data.data));
      return response.data.data;
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch course.");
  }
};

export const publishCourse = (courseId) => async (dispatch) => {
  try {
    const response = await api.patch(
      `${API_URL.Course.publishCourse}/${courseId}`,
    );

    if (response.status === STATUS_CODES.OK) {
      dispatch(publishCourseSuccess(response.data.data));
      toast.success(response.data.message || "Course published successfully.");
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to publish course.");
  }
};

export const draftCourse = (courseId) => async (dispatch) => {
  try {
    const response = await api.patch(
      `${API_URL.Course.draftCourse}/${courseId}`,
    );

    if (response.status === STATUS_CODES.OK) {
      dispatch(draftCourseSuccess(response.data.data));
      toast.success(response.data.message || "Failed to move course to draft.");
    }
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Failed to move course to draft.",
    );
  }
};

export const fetchModules = (courseId, setLoading) => async (dispatch) => {
  setLoading?.(true);

  try {
    const response = await api.get(API_URL.Module.getAll(courseId));

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchModulesSuccess(response.data.data));
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch modules.");
  } finally {
    setLoading?.(false);
  }
};

export const createModule = (courseId, moduleData) => async (dispatch) => {
  try {
    const response = await api.post(
      API_URL.Module.create(courseId),
      moduleData,
    );

    if (response.status === STATUS_CODES.CREATED) {
      dispatch(createModuleSuccess(response.data.data));
      toast.success(response.data.message || "Module created successfully.");
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to create module.");
  }
};

export const updateModule = (moduleId, moduleData) => async (dispatch) => {
  try {
    const response = await api.patch(
      API_URL.Module.update(moduleId),
      moduleData,
    );

    if (response.status === STATUS_CODES.OK) {
      dispatch(updateModuleSuccess(response.data.data));
      toast.success(response.data.message || "Module updated successfully.");
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to update module.");
  }
};

export const deleteModule = (moduleId) => async (dispatch) => {
  try {
    const response = await api.delete(API_URL.Module.delete(moduleId));

    if (response.status === STATUS_CODES.OK) {
      dispatch(deleteModuleSuccess(moduleId));
      toast.success(response.data.message || "Module deleted successfully.");
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to delete module.");
  }
};

export const fetchLessonsByModule = (moduleId) => async (dispatch) => {
  try {
    const response = await api.get(API_URL.Lesson.getAll(moduleId));

    if (response.status === STATUS_CODES.OK) {
      dispatch(
        fetchLessonsSuccess({
          moduleId,
          lessons: response.data.data,
        }),
      );
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch lessons.");
  }
};

export const fetchLessonById = (lessonId) => async (dispatch) => {
  try {
    const response = await api.get(API_URL.Lesson.getById(lessonId));

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchLessonByIdSuccess(response.data.data));
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch lesson.");
  }
};

export const deleteLessonResource =
  (lessonId, resourceId, moduleId) => async (dispatch) => {
    try {
      const response = await api.delete(
        API_URL.Lesson.deleteResource(lessonId, resourceId),
      );
      const updatedLesson = response.data?.data;

      if (response.status !== STATUS_CODES.OK || !updatedLesson) {
        toast.error(
          response.data?.message || "Failed to delete lesson resource.",
        );
        return null;
      }

      dispatch(
        updateLessonSuccess({
          moduleId: moduleId || updatedLesson.moduleId,
          lesson: updatedLesson,
        }),
      );
      toast.success(response.data.message || "Lesson resource deleted.");
      return updatedLesson;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete lesson resource.",
      );
      return null;
    }
  };

const toLessonFormData = (lessonFiles = {}) => {
  const formData = new FormData();

  Object.entries(lessonFiles).forEach(([key, file]) => {
    if (file) {
      formData.append(key, file);
    }
  });

  return formData;
};

const hasLessonFiles = (lessonFiles = {}) =>
  Object.values(lessonFiles).some(Boolean);

const uploadLessonFilesRequest = async (lessonId, lessonFiles) => {
  let response;

  for (const [fieldName, selectedFiles] of Object.entries(lessonFiles || {})) {
    const files = Array.isArray(selectedFiles)
      ? selectedFiles
      : [selectedFiles];

    const uploadUrl =
      fieldName === "slides"
        ? API_URL.Lesson.uploadSlides(lessonId)
        : fieldName === "resource"
          ? API_URL.Lesson.uploadResource(lessonId)
          : null;

    if (!uploadUrl) {
      throw new Error(`Unsupported lesson file field: ${fieldName}`);
    }

    for (const file of files) {
      if (!file) continue;

      response = await api.post(
        uploadUrl,
        toLessonFormData({ [fieldName]: file }),
      );

      if (response.data?.success === false) {
        throw new Error(
          response.data?.error?.message ||
            response.data?.message ||
            "File upload failed.",
        );
      }
    }
  }

  return response;
};

export const createLesson =
  (moduleId, lessonData, lessonFiles) => async (dispatch) => {
    try {
      const response = await api.post(
        API_URL.Lesson.create(moduleId),
        lessonData,
      );

      if (response.status === STATUS_CODES.CREATED) {
        let lesson = response.data.data;

        dispatch(createLessonSuccess({ moduleId, lesson }));

        if (hasLessonFiles(lessonFiles)) {
          try {
            const uploadResponse = await uploadLessonFilesRequest(
              lesson._id,
              lessonFiles,
            );

            lesson = uploadResponse.data.data;

            dispatch(
              updateLessonSuccess({
                moduleId,
                lesson,
              }),
            );
          } catch (error) {
            toast.error(
              error.response?.data?.error?.message ||
                error.response?.data?.message ||
                error.message ||
                "Lesson created, but the file upload failed.",
            );

            return lesson._id;
          }
        }

        toast.success(response.data.message || "Lesson created successfully.");
        return lesson._id;
      }

      return false;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create lesson.");
      return false;
    }
  };

export const updateLesson =
  (lessonId, lessonData, moduleId, lessonFiles) => async (dispatch) => {
    try {
      const response = await api.patch(
        API_URL.Lesson.update(lessonId),
        lessonData,
      );

      if (response.status === STATUS_CODES.OK) {
        let updatedLesson = response.data.data;

        dispatch(
          updateLessonSuccess({
            moduleId: moduleId || updatedLesson.moduleId,
            lesson: updatedLesson,
          }),
        );

        if (hasLessonFiles(lessonFiles)) {
          try {
            const uploadResponse = await uploadLessonFilesRequest(
              lessonId,
              lessonFiles,
            );

            updatedLesson = uploadResponse.data.data;

            dispatch(
              updateLessonSuccess({
                moduleId: moduleId || updatedLesson.moduleId,
                lesson: updatedLesson,
              }),
            );
          } catch (error) {
            toast.error(
              error.response?.data?.error?.message ||
                error.response?.data?.message ||
                error.message ||
                "Lesson updated, but the file upload failed.",
            );

            return false;
          }
        }

        toast.success(response.data.message || "Lesson updated successfully.");
        return true;
      }

      return false;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update lesson.");
      return false;
    }
  };

export const deleteLesson = (lessonId, moduleId) => async (dispatch) => {
  try {
    const response = await api.delete(API_URL.Lesson.delete(lessonId));

    if (response.status === STATUS_CODES.OK) {
      dispatch(
        deleteLessonSuccess({
          lessonId,
          moduleId,
        }),
      );

      toast.success(response.data?.message || "Lesson deleted successfully.");
      return true;
    }

    return false;
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to delete lesson.");
    return false;
  }
};

export const fetchInstructorEarnings = (setLoading) => async (dispatch) => {
  setLoading?.(true);

  try {
    const response = await api.get(API_URL.InstructorEarnings.getEarnings);

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchInstructorEarningsSuccess(response.data.data));
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch earnings.");
  } finally {
    setLoading?.(false);
  }
};

export default instructorSlice.reducer;
