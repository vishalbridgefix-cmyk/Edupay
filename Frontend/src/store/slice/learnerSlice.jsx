import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  CHECKOUT_MESSAGES,
  LEARNER_MESSAGES,
  LESSON_MESSAGES,
} from "../../enums/lessonEnums";
import { API_URL } from "../../service/apiConstant";
import api from "../../service/api";

const initialState = {
  overview: null,
  continueLearning: [],
  courseModules: [],
  courseModulesCourseId: null,
  courseModulesRequestId: null,
  upcomingSchedule: [],
  recommendedCourses: [],

  // Explore Courses
  publishedCourses: [],
  unenrolledCourseIds: [],

  // Certificates
  certificates: [],
  certificatesLoading: true,
  certificatesError: "",

  // Lesson Player
  lessons: [],
  lessonsModuleId: null,
  lessonsRequestId: null,
  lessonsLoading: false,
  lessonsError: "",
  completedLessonIds: [],
  progressCourseId: null,
  completingLessonId: "",

  // Saved Cards
  savedCards: [],
  isLoadingSavedCards: true,
  savedCardError: "",
  deletingCardId: "",
  saveCardSummaryError: "",

  // Enrollment
  isEnrolling: false,
  isEnrolled: false,

  // Learner Profile / Settings
  learnerProfile: null,
  profileLoading: false,
  profileSaving: false,
  profileError: "",
  profileUpdateError: "",

  // Loading States
  overviewLoading: false,
  continueLearningLoading: false,
  courseModulesLoading: false,
  upcomingScheduleLoading: false,
  recommendedLoading: false,
  publishedCoursesLoading: false,
  unenrolledCourseIdsLoading: false,

  // Error States
  overviewError: null,
  continueLearningError: null,
  courseModulesError: null,
  upcomingScheduleError: null,
  recommendedError: null,
  publishedCoursesError: null,
  unenrolledCourseIdsError: null,
};

const getMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const getEnrollmentErrorMessage = (error) =>
  error.response?.data?.message ||
  (error.response?.status === 404
    ? CHECKOUT_MESSAGES.ENROLLMENT_API_NOT_FOUND
    : !error.response
      ? CHECKOUT_MESSAGES.ENROLLMENT_API_UNAVAILABLE
      : CHECKOUT_MESSAGES.ENROLLMENT_FAILED);

// LEARNER PROFILE
export const fetchLearnerProfile = createAsyncThunk(
  "learner/fetchLearnerProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(API_URL.User.getProfile);
      return response.data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || LEARNER_MESSAGES.PROFILE_LOAD_FAILED,
      );
    }
  },
);

export const updateLearnerProfile = createAsyncThunk(
  "learner/updateLearnerProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await api.patch(API_URL.User.updateProfile, profileData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || LEARNER_MESSAGES.PROFILE_UPDATE_FAILED,
      );
    }
  },
);

// CERTIFICATES
export const fetchCertificates = createAsyncThunk(
  "learner/fetchCertificates",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(API_URL.Certificate.list);
      return response.data?.data?.certificates || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          LEARNER_MESSAGES.CERTIFICATES_LOAD_FAILED,
      );
    }
  },
);

// LESSON PLAYER
export const fetchModuleLessons = createAsyncThunk(
  "learner/fetchModuleLessons",
  async (moduleId, { rejectWithValue }) => {
    try {
      const response = await api.get(API_URL.Lesson.getAll(moduleId));
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(getMessage(error, LESSON_MESSAGES.LOAD_ERROR));
    }
  },
);

export const fetchLessonProgress = createAsyncThunk(
  "learner/fetchLessonProgress",
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await api.get(API_URL.LearnerProgress.get(courseId));
      return response.data?.data?.completedLessonIds || [];
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error(getMessage(error, LEARNER_MESSAGES.PROGRESS_LOAD_FAILED));
      }
      return rejectWithValue(null);
    }
  },
);

export const completeLesson = createAsyncThunk(
  "learner/completeLesson",
  async ({ courseId, lessonId }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        API_URL.LearnerProgress.complete(courseId, lessonId),
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        getMessage(error, LEARNER_MESSAGES.COMPLETE_FAILED),
      );
    }
  },
);

export const recordLearningActivity = createAsyncThunk(
  "learner/recordLearningActivity",
  async (durationMinutes, { rejectWithValue }) => {
    try {
      await api.post(API_URL.LearnerProgress.activity, {
        durationMinutes,
        activityDate: new Date().toISOString(),
      });
    } catch (error) {
      console.error(getMessage(error, LEARNER_MESSAGES.ACTIVITY_FAILED));
      return rejectWithValue(null);
    }
  },
);

// SAVED CARDS AND ENROLLMENT
export const fetchSavedCards = createAsyncThunk(
  "learner/fetchSavedCards",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(API_URL.SavedCard.list);
      return response.data.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          CHECKOUT_MESSAGES.SAVED_CARDS_LOAD_FAILED,
      );
    }
  },
);

export const enrollInCourse = createAsyncThunk(
  "learner/enrollInCourse",
  async (enrollment, { rejectWithValue }) => {
    try {
      await api.post(API_URL.Enrollment.create, enrollment);
    } catch (error) {
      return rejectWithValue(getEnrollmentErrorMessage(error));
    }
  },
);

export const saveCardSummary = createAsyncThunk(
  "learner/saveCardSummary",
  async (cardSummary, { rejectWithValue }) => {
    try {
      const response = await api.post(API_URL.SavedCard.list, cardSummary);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          CHECKOUT_MESSAGES.SAVE_CARD_SUMMARY_FAILED,
      );
    }
  },
);

export const deleteSavedCard = createAsyncThunk(
  "learner/deleteSavedCard",
  async (cardId, { rejectWithValue }) => {
    try {
      await api.delete(`${API_URL.SavedCard.list}/${cardId}`);
      return cardId;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          CHECKOUT_MESSAGES.SAVED_CARD_DELETE_FAILED,
      );
    }
  },
);

const learnerSlice = createSlice({
  name: "learner",
  initialState,
  reducers: {
    setOverview: (state, action) => {
      state.overview = action.payload;
    },
    setContinueLearning: (state, action) => {
      state.continueLearning = action.payload;
    },
    setCourseModulesPending: (state, action) => {
      state.courseModulesRequestId = action.payload.requestId;
      state.courseModulesCourseId = action.payload.courseId;
      state.courseModules = [];
      state.courseModulesLoading = true;
      state.courseModulesError = null;
    },
    setCourseModulesSuccess: (state, action) => {
      if (state.courseModulesRequestId !== action.payload.requestId) return;
      state.courseModules = action.payload.modules;
      state.courseModulesLoading = false;
    },
    setCourseModulesFailure: (state, action) => {
      if (state.courseModulesRequestId !== action.payload.requestId) return;
      state.courseModulesError = action.payload.error;
      state.courseModulesLoading = false;
    },
    setUpcomingSchedule: (state, action) => {
      state.upcomingSchedule = action.payload;
    },
    setRecommendedCourses: (state, action) => {
      state.recommendedCourses = action.payload;
    },
    setPublishedCourses: (state, action) => {
      state.publishedCourses = action.payload;
    },
    setUnenrolledCourseIds: (state, action) => {
      state.unenrolledCourseIds = action.payload;
    },
    setOverviewLoading: (state, action) => {
      state.overviewLoading = action.payload;
    },
    setContinueLearningLoading: (state, action) => {
      state.continueLearningLoading = action.payload;
    },
    setUpcomingScheduleLoading: (state, action) => {
      state.upcomingScheduleLoading = action.payload;
    },
    setRecommendedLoading: (state, action) => {
      state.recommendedLoading = action.payload;
    },
    setPublishedCoursesLoading: (state, action) => {
      state.publishedCoursesLoading = action.payload;
    },
    setUnenrolledCourseIdsLoading: (state, action) => {
      state.unenrolledCourseIdsLoading = action.payload;
    },
    setOverviewError: (state, action) => {
      state.overviewError = action.payload;
    },
    setContinueLearningError: (state, action) => {
      state.continueLearningError = action.payload;
    },
    setUpcomingScheduleError: (state, action) => {
      state.upcomingScheduleError = action.payload;
    },
    setRecommendedError: (state, action) => {
      state.recommendedError = action.payload;
    },
    setPublishedCoursesError: (state, action) => {
      state.publishedCoursesError = action.payload;
    },
    setUnenrolledCourseIdsError: (state, action) => {
      state.unenrolledCourseIdsError = action.payload;
    },
    resetEnrollment: (state) => {
      state.isEnrolled = false;
      state.isEnrolling = false;
    },
    clearSaveCardSummaryError: (state) => {
      state.saveCardSummaryError = "";
    },
    clearProfileError: (state) => {
      state.profileError = "";
      state.profileUpdateError = "";
    },
  },
  extraReducers: (builder) => {
    builder
      // Certificates
      .addCase(fetchCertificates.pending, (state) => {
        state.certificatesLoading = true;
        state.certificatesError = "";
      })
      .addCase(fetchCertificates.fulfilled, (state, action) => {
        state.certificatesLoading = false;
        state.certificates = action.payload;
      })
      .addCase(fetchCertificates.rejected, (state, action) => {
        state.certificatesLoading = false;
        state.certificatesError = action.payload;
      })

      // Lesson Player
      .addCase(fetchModuleLessons.pending, (state, action) => {
        state.lessons = [];
        state.lessonsModuleId = action.meta.arg;
        state.lessonsRequestId = action.meta.requestId;
        state.lessonsLoading = true;
        state.lessonsError = "";
      })
      .addCase(fetchModuleLessons.fulfilled, (state, action) => {
        if (state.lessonsRequestId !== action.meta.requestId) return;
        state.lessons = action.payload;
        state.lessonsLoading = false;
      })
      .addCase(fetchModuleLessons.rejected, (state, action) => {
        if (state.lessonsRequestId !== action.meta.requestId) return;
        state.lessonsError = action.payload;
        state.lessonsLoading = false;
      })
      .addCase(fetchLessonProgress.pending, (state, action) => {
        state.progressCourseId = action.meta.arg;
        state.completedLessonIds = [];
      })
      .addCase(fetchLessonProgress.fulfilled, (state, action) => {
        if (state.progressCourseId !== action.meta.arg) return;
        state.completedLessonIds = action.payload;
      })
      .addCase(completeLesson.pending, (state, action) => {
        state.completingLessonId = action.meta.arg.lessonId;
      })
      .addCase(completeLesson.fulfilled, (state, action) => {
        state.completingLessonId = "";
        if (state.progressCourseId !== action.meta.arg.courseId) return;
        state.completedLessonIds =
          action.payload?.data?.completedLessonIds || [];
      })
      .addCase(completeLesson.rejected, (state) => {
        state.completingLessonId = "";
      })

      // Learner Profile
      .addCase(fetchLearnerProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = "";
      })
      .addCase(fetchLearnerProfile.fulfilled, (state, action) => {
        state.learnerProfile = action.payload;
        state.profileLoading = false;
        state.profileError = "";
      })
      .addCase(fetchLearnerProfile.rejected, (state, action) => {
        state.profileLoading = false;
        state.profileError =
          action.payload || LEARNER_MESSAGES.PROFILE_LOAD_FAILED;
      })
      .addCase(updateLearnerProfile.pending, (state) => {
        state.profileSaving = true;
        state.profileUpdateError = "";
      })
      .addCase(updateLearnerProfile.fulfilled, (state, action) => {
        state.profileSaving = false;
        if (action.payload?.user) {
          state.learnerProfile = action.payload.user;
        }
        state.profileUpdateError = "";
      })
      .addCase(updateLearnerProfile.rejected, (state, action) => {
        state.profileSaving = false;
        state.profileUpdateError =
          action.payload || LEARNER_MESSAGES.PROFILE_UPDATE_FAILED;
      })

      // Saved Cards
      .addCase(fetchSavedCards.pending, (state) => {
        state.isLoadingSavedCards = true;
        state.savedCardError = "";
      })
      .addCase(fetchSavedCards.fulfilled, (state, action) => {
        state.savedCards = action.payload;
        state.isLoadingSavedCards = false;
      })
      .addCase(fetchSavedCards.rejected, (state, action) => {
        state.isLoadingSavedCards = false;
        state.savedCardError =
          action.payload || CHECKOUT_MESSAGES.SAVED_CARDS_LOAD_FAILED;
      })
      .addCase(saveCardSummary.pending, (state) => {
        state.saveCardSummaryError = "";
      })
      .addCase(saveCardSummary.fulfilled, (state, action) => {
        state.savedCards.unshift(action.payload);
      })
      .addCase(saveCardSummary.rejected, (state, action) => {
        state.saveCardSummaryError =
          action.payload || CHECKOUT_MESSAGES.SAVE_CARD_SUMMARY_FAILED;
      })
      .addCase(deleteSavedCard.pending, (state, action) => {
        state.deletingCardId = action.meta.arg;
        state.savedCardError = "";
      })
      .addCase(deleteSavedCard.fulfilled, (state, action) => {
        state.savedCards = state.savedCards.filter(
          (card) => card._id !== action.payload,
        );
        state.deletingCardId = "";
      })
      .addCase(deleteSavedCard.rejected, (state, action) => {
        state.deletingCardId = "";
        state.savedCardError =
          action.payload || CHECKOUT_MESSAGES.SAVED_CARD_DELETE_FAILED;
      })

      // Enrollment
      .addCase(enrollInCourse.pending, (state) => {
        state.isEnrolling = true;
      })
      .addCase(enrollInCourse.fulfilled, (state) => {
        state.isEnrolling = false;
        state.isEnrolled = true;
      })
      .addCase(enrollInCourse.rejected, (state) => {
        state.isEnrolling = false;
      });
  },
});

export const {
  setOverview,
  setContinueLearning,
  setCourseModulesPending,
  setCourseModulesSuccess,
  setCourseModulesFailure,
  setUpcomingSchedule,
  setRecommendedCourses,
  setPublishedCourses,
  setUnenrolledCourseIds,
  setOverviewLoading,
  setContinueLearningLoading,
  setUpcomingScheduleLoading,
  setRecommendedLoading,
  setPublishedCoursesLoading,
  setUnenrolledCourseIdsLoading,
  setOverviewError,
  setContinueLearningError,
  setUpcomingScheduleError,
  setRecommendedError,
  setPublishedCoursesError,
  setUnenrolledCourseIdsError,
  resetEnrollment,
  clearSaveCardSummaryError,
  clearProfileError,
} = learnerSlice.actions;

let courseModulesRequestId = 0;

export const fetchDashboardOverview = () => async (dispatch) => {
  try {
    dispatch(setOverviewLoading(true));
    dispatch(setOverviewError(null));

    const response = await api.get(API_URL.Learner.overview);
    dispatch(setOverview(response.data.data));
  } catch (error) {
    dispatch(setOverviewError(error.response?.data?.message || error.message));
  } finally {
    dispatch(setOverviewLoading(false));
  }
};

export const fetchContinueLearning =
  ({ limit = 6, allPages = false } = {}) =>
  async (dispatch) => {
    try {
      dispatch(setContinueLearningLoading(true));
      dispatch(setContinueLearningError(null));

      const endpoint = API_URL.Learner.continueLearning;
      const firstResponse = await api.get(endpoint, {
        params: { page: 1, limit },
      });

      const courses = [...(firstResponse.data.data || [])];
      const totalPages = allPages
        ? firstResponse.data.pagination?.totalPages || 1
        : 1;

      for (let page = 2; page <= totalPages; page += 1) {
        const response = await api.get(endpoint, { params: { page, limit } });
        courses.push(...(response.data.data || []));
      }

      dispatch(setContinueLearning(courses));
    } catch (error) {
      dispatch(
        setContinueLearningError(
          error.response?.data?.message || error.message,
        ),
      );
    } finally {
      dispatch(setContinueLearningLoading(false));
    }
  };

export const fetchCourseModules = (courseId) => async (dispatch) => {
  const requestId = ++courseModulesRequestId;
  dispatch(setCourseModulesPending({ courseId, requestId }));

  try {
    const response = await api.get(API_URL.Module.getAll(courseId));
    dispatch(
      setCourseModulesSuccess({
        requestId,
        modules: response.data.data || [],
      }),
    );
  } catch (error) {
    dispatch(
      setCourseModulesFailure({
        requestId,
        error: getMessage(error, LEARNER_MESSAGES.MODULES_LOAD_FAILED),
      }),
    );
  }
};

export const fetchUpcomingSchedule =
  ({ limit = 10, page = 1 } = {}) =>
  async (dispatch) => {
    try {
      dispatch(setUpcomingScheduleLoading(true));
      dispatch(setUpcomingScheduleError(null));

      const response = await api.get(API_URL.Learner.upcomingSchedule, {
        params: { page, limit },
      });
      dispatch(setUpcomingSchedule(response.data.data || []));
    } catch (error) {
      dispatch(
        setUpcomingScheduleError(
          error.response?.data?.message || error.message,
        ),
      );
    } finally {
      dispatch(setUpcomingScheduleLoading(false));
    }
  };

export const fetchRecommendedCourses = () => async (dispatch) => {
  try {
    dispatch(setRecommendedLoading(true));
    dispatch(setRecommendedError(null));

    const response = await api.get(API_URL.Learner.recommendedCourses);
    dispatch(setRecommendedCourses(response.data.data || []));
  } catch (error) {
    dispatch(
      setRecommendedError(error.response?.data?.message || error.message),
    );
  } finally {
    dispatch(setRecommendedLoading(false));
  }
};

export const fetchPublishedCourses = () => async (dispatch) => {
  try {
    dispatch(setPublishedCoursesLoading(true));
    dispatch(setPublishedCoursesError(null));

    const response = await api.get(API_URL.Course.list);
    dispatch(setPublishedCourses(response.data.data || []));
  } catch (error) {
    dispatch(
      setPublishedCoursesError(error.response?.data?.message || error.message),
    );
  } finally {
    dispatch(setPublishedCoursesLoading(false));
  }
};

export const fetchUnenrolledCourseIds = () => async (dispatch) => {
  const endpoint = API_URL.Learner.recommendedCourses;
  const limit = 50;

  try {
    dispatch(setUnenrolledCourseIdsLoading(true));
    dispatch(setUnenrolledCourseIdsError(null));

    const firstResponse = await api.get(endpoint, {
      params: { page: 1, limit },
    });

    const courses = [...(firstResponse.data.data || [])];
    const totalPages = firstResponse.data.pagination?.totalPages || 1;

    for (let page = 2; page <= totalPages; page += 1) {
      const response = await api.get(endpoint, { params: { page, limit } });
      courses.push(...(response.data.data || []));
    }

    dispatch(
      setUnenrolledCourseIds(
        courses.map((course) => String(course?.courseId)),
      ),
    );
  } catch (error) {
    dispatch(
      setUnenrolledCourseIdsError(
        error.response?.data?.message || error.message,
      ),
    );
  } finally {
    dispatch(setUnenrolledCourseIdsLoading(false));
  }
};

export default learnerSlice.reducer;
