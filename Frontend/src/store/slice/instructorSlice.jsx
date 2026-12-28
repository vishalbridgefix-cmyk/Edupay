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
  assignments: [],
  assignmentDetails: {},
  dashboard: {
    stats: [],
    learnerEngagement: {
      months: [],
      enrollment: [],
      completion: [],
      completionTrackingAvailable: false,
    },
    recentActivities: [],
    topCourses: [],
  },
  dashboardLoading: false,
  dashboardError: "",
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

    fetchAssignmentsSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.assignments = action.payload.assignments;
      }
    },
    fetchAssignmentByIdSuccess: (state, action) => {
      state.assignmentDetails = action.payload;
    },
    createAssignmentSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.assignments = [
          ...(module.assignments || []),
          action.payload.assignment,
        ];
      }
    },
    updateAssignmentSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.assignments = module.assignments?.map((assignment) =>
          assignment._id === action.payload.assignment._id
            ? action.payload.assignment
            : assignment,
        );
      }

      state.assignmentDetails = action.payload.assignment;
    },
    deleteAssignmentSuccess: (state, action) => {
      const module = state.modules.find(
        (item) => item._id === action.payload.moduleId,
      );

      if (module) {
        module.assignments = module.assignments?.filter(
          (assignment) => assignment._id !== action.payload.assignmentId,
        );
      }

      if (state.assignmentDetails?._id === action.payload.assignmentId) {
        state.assignmentDetails = {};
      }
    },
    fetchInstructorDashboardSuccess: (state, action) => {
      state.dashboard = action.payload;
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
  fetchAssignmentsSuccess,
  fetchAssignmentByIdSuccess,
  createAssignmentSuccess,
  updateAssignmentSuccess,
  deleteAssignmentSuccess,
  fetchInstructorDashboardSuccess,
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
      toast.success(
        response.data.message || "Course moved to draft successfully.",
      );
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
      return response.data.data;
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch lesson.");
  }
};

const toLessonFormData = (fieldName, file) => {
  const formData = new FormData();
  formData.append(fieldName, file);
  return formData;
};

const hasLessonFiles = (lessonFiles = {}) =>
  Object.values(lessonFiles).some((file) =>
    Array.isArray(file) ? file.length > 0 : Boolean(file),
  );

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
      toast.error(`Unsupported lesson file field: ${fieldName}`);
      return null;
    }

    for (const file of files) {
      if (!file) continue;

      response = await api.post(uploadUrl, toLessonFormData(fieldName, file));

      if (response.data?.success === false) {
        toast.error(
          response.data?.error?.message ||
            response.data?.message ||
            "File upload failed.",
        );
        return null;
      }
    }
  }

  return response;
};

export const createLesson =
  (moduleId, lessonData, lessonFiles) => async (dispatch) => {
    let lesson;

    try {
      const response = await api.post(
        API_URL.Lesson.create(moduleId),
        lessonData,
      );

      if (response.status === STATUS_CODES.CREATED) {
        lesson = response.data.data;

        dispatch(createLessonSuccess({ moduleId, lesson }));

        toast.success(response.data.message || "Lesson created successfully.");

        if (hasLessonFiles(lessonFiles)) {
          const uploadResponse = await uploadLessonFilesRequest(
            lesson._id,
            lessonFiles,
          );

          if (uploadResponse?.status === STATUS_CODES.OK) {
            lesson = uploadResponse.data.data;

            dispatch(updateLessonSuccess({ moduleId, lesson }));
          }
        }

        return lesson._id;
      }

      return false;
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create lesson or upload files.",
      );

      return lesson?._id || false;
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
          const uploadResponse = await uploadLessonFilesRequest(
            lessonId,
            lessonFiles,
          );

          if (uploadResponse?.status === STATUS_CODES.OK) {
            updatedLesson = uploadResponse.data.data;

            dispatch(
              updateLessonSuccess({
                moduleId: moduleId || updatedLesson.moduleId,
                lesson: updatedLesson,
              }),
            );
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

      toast.success(response.data.message || "Lesson deleted successfully.");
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

export const deleteLessonResource =
  (lessonId, resourceId, moduleId) => async (dispatch) => {
    try {
      const response = await api.delete(
        API_URL.Lesson.deleteResource(lessonId, resourceId),
      );

      if (response.status === STATUS_CODES.OK) {
        const updatedLesson = response.data.data;

        dispatch(
          updateLessonSuccess({
            moduleId: moduleId || updatedLesson.moduleId,
            lesson: updatedLesson,
          }),
        );

        toast.success(
          response.data.message || "Lesson resource deleted successfully.",
        );

        return updatedLesson;
      }

      return false;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete lesson resource.",
      );
      return false;
    }
  };

export const fetchAssignmentsByModule =
  (moduleId, setLoading) => async (dispatch) => {
    setLoading?.(true);

    try {
      const response = await api.get(API_URL.Assignment.getAll(moduleId));

      if (response.status === STATUS_CODES.OK) {
        dispatch(
          fetchAssignmentsSuccess({
            moduleId,
            assignments: response.data.data,
          }),
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch assignments.",
      );
    } finally {
      setLoading?.(false);
    }
  };

export const fetchAssignmentById = (assignmentId) => async (dispatch) => {
  try {
    const response = await api.get(API_URL.Assignment.getById(assignmentId));

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchAssignmentByIdSuccess(response.data.data));
      return response.data.data;
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to fetch assignment.");
  }
};

export const createAssignment =
  (moduleId, assignmentData) => async (dispatch) => {
    try {
      const response = await api.post(
        API_URL.Assignment.create(moduleId),
        assignmentData,
      );

      if (response.status === STATUS_CODES.CREATED) {
        dispatch(
          createAssignmentSuccess({
            moduleId,
            assignment: response.data.data,
          }),
        );

        toast.success(
          response.data.message || "Assignment created successfully.",
        );

        return response.data.data;
      }

      return false;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create assignment.",
      );
      return false;
    }
  };

export const updateAssignment =
  (assignmentId, assignmentData, moduleId) => async (dispatch) => {
    try {
      const response = await api.put(
        API_URL.Assignment.update(assignmentId),
        assignmentData,
      );

      if (response.status === STATUS_CODES.OK) {
        dispatch(
          updateAssignmentSuccess({
            moduleId: moduleId || response.data.data.moduleId,
            assignment: response.data.data,
          }),
        );

        toast.success(
          response.data.message || "Assignment updated successfully.",
        );

        return response.data.data;
      }

      return false;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update assignment.",
      );
      return false;
    }
  };

export const deleteAssignment =
  (assignmentId, moduleId) => async (dispatch) => {
    try {
      const response = await api.delete(
        API_URL.Assignment.delete(assignmentId),
      );

      if (response.status === STATUS_CODES.OK) {
        dispatch(
          deleteAssignmentSuccess({
            assignmentId,
            moduleId,
          }),
        );

        toast.success(
          response.data.message || "Assignment deleted successfully.",
        );

        return true;
      }

      return false;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete assignment.",
      );
      return false;
    }
  };
export const uploadAssignmentFile =
  (assignmentId, file, moduleId) => async (dispatch) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post(
        API_URL.Assignment.upload(assignmentId),
        formData,
      );

      if (response.status === STATUS_CODES.OK) {
        const assignment = response.data.data;

        dispatch(
          updateAssignmentSuccess({
            moduleId: moduleId || assignment.moduleId,
            assignment,
          }),
        );

        toast.success(
          response.data.message || "Assignment file uploaded successfully.",
        );

        return assignment;
      }

      return false;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to upload assignment file.",
      );
      return false;
    }
  };
export const fetchInstructorDashboard = (setLoading) => async (dispatch) => {
  setLoading?.(true);

  try {
    const response = await api.get(API_URL.InstructorDashboard.getDashboard);

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchInstructorDashboardSuccess(response.data.data));
    }
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Failed to fetch instructor dashboard.",
    );
  } finally {
    setLoading?.(false);
  }
};
export default instructorSlice.reducer;
