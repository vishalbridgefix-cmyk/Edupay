import { createSlice } from "@reduxjs/toolkit";
import api from "../../service/api";

const initialState = {
  instructors: [],
  courses: [],
  courseDetails: null,
  loading: false,
  error: null,
};

const slice = createSlice({
  name: "instructor",
  initialState,
  reducers: {
    fetchCoursesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCoursesSuccess: (state, action) => {
      state.loading = false;
      state.courses = action.payload;
    },
    fetchCoursesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    createCourseStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    createCourseSuccess: (state, action) => {
      state.loading = false;
      state.courses.unshift(action.payload);
    },
    createCourseFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    updateCourseStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateCourseSuccess: (state, action) => {
      state.loading = false;
      state.courseDetails = action.payload;

      state.courses = state.courses.map((course) =>
        course._id === action.payload._id
          ? { ...course, ...action.payload }
          : course,
      );
    },
    updateCourseFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    deleteCourseStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    deleteCourseSuccess: (state, action) => {
      state.loading = false;
      state.courses = state.courses.filter(
        (course) => course._id !== action.payload,
      );
    },
    deleteCourseFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    fetchCourseByIdStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCourseByIdSuccess: (state, action) => {
      state.loading = false;
      state.courseDetails = action.payload;
    },
    fetchCourseByIdFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    publishCourseStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    publishCourseSuccess: (state, action) => {
      state.loading = false;
      state.courseDetails = action.payload;

      state.courses = state.courses.map((course) =>
        course._id === action.payload._id
          ? { ...course, ...action.payload }
          : course,
      );
    },
    publishCourseFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    draftCourseStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    draftCourseSuccess: (state, action) => {
      state.loading = false;
      state.courseDetails = action.payload;

      state.courses = state.courses.map((course) =>
        course._id === action.payload._id
          ? { ...course, ...action.payload }
          : course,
      );
    },
    draftCourseFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchCoursesStart,
  fetchCoursesSuccess,
  fetchCoursesFailure,
  createCourseStart,
  createCourseSuccess,
  createCourseFailure,
  updateCourseStart,
  updateCourseSuccess,
  updateCourseFailure,
  deleteCourseStart,
  deleteCourseSuccess,
  deleteCourseFailure,
  fetchCourseByIdStart,
  fetchCourseByIdSuccess,
  fetchCourseByIdFailure,
  publishCourseStart,
  publishCourseSuccess,
  publishCourseFailure,
  draftCourseStart,
  draftCourseSuccess,
  draftCourseFailure,
} = slice.actions;

// Fetch instructor courses
export const fetchMyCourses = () => async (dispatch) => {
  try {
    dispatch(fetchCoursesStart());

    const response = await api.get("/instructor/courses/getCourses", {
      params: { _t: Date.now() },
    });

    dispatch(fetchCoursesSuccess(response.data.data));
  } catch (error) {
    dispatch(
      fetchCoursesFailure(error.response?.data?.message || error.message),
    );
  }
};

// Create course
export const createCourse = (courseData) => async (dispatch) => {
  try {
    dispatch(createCourseStart());

    const response = await api.post("/instructor/courses", courseData);

    dispatch(createCourseSuccess(response.data.data));

    return response.data.data;
  } catch (error) {
    dispatch(
      createCourseFailure(error.response?.data?.message || error.message),
    );

    throw error;
  }
};

// Update course
export const updateCourse = (courseId, courseData) => async (dispatch) => {
  try {
    dispatch(updateCourseStart());

    const response = await api.patch(
      `/instructor/courses/${courseId}`,
      courseData,
    );

    dispatch(updateCourseSuccess(response.data.data));

    return response.data.data;
  } catch (error) {
    dispatch(
      updateCourseFailure(error.response?.data?.message || error.message),
    );

    throw error;
  }
};

// Delete course
export const deleteCourse = (courseId) => async (dispatch) => {
  try {
    dispatch(deleteCourseStart());

    await api.delete(`/instructor/courses/${courseId}`);

    dispatch(deleteCourseSuccess(courseId));

    return courseId;
  } catch (error) {
    dispatch(
      deleteCourseFailure(error.response?.data?.message || error.message),
    );

    throw error;
  }
};

// Fetch course by ID
export const fetchCourseById = (courseId) => async (dispatch) => {
  try {
    dispatch(fetchCourseByIdStart());

    const response = await api.get(`/instructor/courses/${courseId}`, {
      params: { _t: Date.now() },
    });

    dispatch(fetchCourseByIdSuccess(response.data.data));

    return response.data.data;
  } catch (error) {
    dispatch(
      fetchCourseByIdFailure(error.response?.data?.message || error.message),
    );

    throw error;
  }
};

// Publish course
export const publishCourse = (courseId) => async (dispatch) => {
  try {
    dispatch(publishCourseStart());

    const response = await api.patch(`/instructor/courses/publish/${courseId}`);

    dispatch(publishCourseSuccess(response.data.data));

    return response.data.data;
  } catch (error) {
    dispatch(
      publishCourseFailure(error.response?.data?.message || error.message),
    );

    throw error;
  }
};

// Move course to draft
export const draftCourse = (courseId) => async (dispatch) => {
  try {
    dispatch(draftCourseStart());

    const response = await api.patch(`/instructor/courses/draft/${courseId}`);

    dispatch(draftCourseSuccess(response.data.data));

    return response.data.data;
  } catch (error) {
    dispatch(
      draftCourseFailure(error.response?.data?.message || error.message),
    );

    throw error;
  }
};

export default slice.reducer;
