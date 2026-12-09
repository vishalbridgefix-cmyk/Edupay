
import { createSlice } from "@reduxjs/toolkit";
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

  overviewLoading: false,
  continueLearningLoading: false,
  courseModulesLoading: false,
  upcomingScheduleLoading: false,
  recommendedLoading: false,

  // Explore Courses
  publishedCoursesLoading: false,

  overviewError: null,
  continueLearningError: null,
  courseModulesError: null,
  upcomingScheduleError: null,
  recommendedError: null,

  // Explore Courses
  publishedCoursesError: null,
};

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
      if (state.courseModulesRequestId !== action.payload.requestId) {
        return;
      }

      state.courseModules = action.payload.modules;
      state.courseModulesLoading = false;
    },
    setCourseModulesFailure: (state, action) => {
      if (state.courseModulesRequestId !== action.payload.requestId) {
        return;
      }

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

  setOverviewLoading,
  setContinueLearningLoading,
  setUpcomingScheduleLoading,
  setRecommendedLoading,
  setPublishedCoursesLoading,

  setOverviewError,
  setContinueLearningError,
  setUpcomingScheduleError,
  setRecommendedError,
  setPublishedCoursesError,
} = learnerSlice.actions;

let courseModulesRequestId = 0;

// Fetch Dashboard Overview
export const fetchDashboardOverview = () => async (dispatch) => {
  try {
    dispatch(setOverviewLoading(true));
    dispatch(setOverviewError(null));

    const response = await api.get("/learner/dashboard/overview");

    dispatch(setOverview(response.data.data));
  } catch (error) {
    dispatch(setOverviewError(error.response?.data?.message || error.message));
  } finally {
    dispatch(setOverviewLoading(false));
  }
};

// Fetch Continue Learning
export const fetchContinueLearning = () => async (dispatch) => {
  try {
    dispatch(setContinueLearningLoading(true));
    dispatch(setContinueLearningError(null));

    const response = await api.get("/learner/dashboard/continue-learning");

    dispatch(setContinueLearning(response.data.data || []));
  } catch (error) {
    dispatch(
      setContinueLearningError(error.response?.data?.message || error.message),
    );
  } finally {
    dispatch(setContinueLearningLoading(false));
  }
};

// Fetch Course Modules
export const fetchCourseModules =
  (courseId) => async (dispatch) => {
    const requestId = ++courseModulesRequestId;
    dispatch(setCourseModulesPending({ courseId, requestId }));

    try {
      const response = await api.get(
        `/instructor/modules/get-modules/${courseId}`,
      );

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
          error:
            error?.response?.data?.message ||
            error?.message ||
            "Unable to load course modules.",
        }),
      );
    }
  };

// Fetch Upcoming Schedule
export const fetchUpcomingSchedule = () => async (dispatch) => {
  try {
    dispatch(setUpcomingScheduleLoading(true));
    dispatch(setUpcomingScheduleError(null));

    const response = await api.get("/learner/dashboard/upcoming-schedule");

    dispatch(setUpcomingSchedule(response.data.data || []));
  } catch (error) {
    dispatch(
      setUpcomingScheduleError(error.response?.data?.message || error.message),
    );
  } finally {
    dispatch(setUpcomingScheduleLoading(false));
  }
};

// Fetch Recommended Courses
export const fetchRecommendedCourses = () => async (dispatch) => {
  try {
    dispatch(setRecommendedLoading(true));
    dispatch(setRecommendedError(null));

    const response = await api.get("/learner/dashboard/recommended-courses");

    dispatch(setRecommendedCourses(response.data.data || []));
  } catch (error) {
    dispatch(
      setRecommendedError(error.response?.data?.message || error.message),
    );
  } finally {
    dispatch(setRecommendedLoading(false));
  }
};

// Fetch All Published Courses
export const fetchPublishedCourses = () => async (dispatch) => {
  try {
    dispatch(setPublishedCoursesLoading(true));
    dispatch(setPublishedCoursesError(null));

    const response = await api.get("/instructor/courses");

    dispatch(setPublishedCourses(response.data.data || []));
  } catch (error) {
    dispatch(
      setPublishedCoursesError(
        error.response?.data?.message || error.message,
      ),
    );
  } finally {
    dispatch(setPublishedCoursesLoading(false));
  }
};

export default learnerSlice.reducer;
