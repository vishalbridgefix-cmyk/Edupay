import { createSlice } from "@reduxjs/toolkit";
import api from "../../service/api";
import { STATUS_CODES } from "../../enums/statusCode";
import moment from "moment";

const slice = createSlice({
  name: "instructor",
  initialState: {
    instructors: [],
    courses: [],
    courseDetails: null,
  },
  reducers: {
    fetchCoursesSuccess: (state, action) => {
      state.courses = action.payload;
    },

    createCourseSuccess: (state, action) => {
      state.courses.push(action.payload);
    },

    updateCourseSuccess: (state, action) => {
      state.courseDetails = action.payload;

      const index = state.courses.findIndex(
        (course) => course._id === action.payload._id,
      );

      if (index !== -1) {
        state.courses[index] = {
          ...state.courses[index],
          ...action.payload,
        };
      }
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

      const index = state.courses.findIndex(
        (course) => course._id === action.payload._id,
      );

      if (index !== -1) {
        state.courses[index] = {
          ...state.courses[index],
          ...action.payload,
        };
      }
    },

    draftCourseSuccess: (state, action) => {
      state.courseDetails = action.payload;

      const index = state.courses.findIndex(
        (course) => course._id === action.payload._id,
      );

      if (index !== -1) {
        state.courses[index] = {
          ...state.courses[index],
          ...action.payload,
        };
      }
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
} = slice.actions;

// Fetch instructor courses
export const fetchMyCourses = (setLoading) => async (dispatch) => {
  setLoading?.(true);

  try {
    const response = await api.get("/instructor/courses/getCourses", {
      params: { _t: moment().valueOf() },
    });

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchCoursesSuccess(response.data.data));
    }

    return response.data.data;
  } finally {
    setLoading?.(false);
  }
};

// Create course
export const createCourse = (courseData) => async (dispatch) => {
  const response = await api.post("/instructor/courses", courseData);

  dispatch(createCourseSuccess(response.data.data));

  return response.data.data;
};

// Update course
export const updateCourse = (courseId, courseData) => async (dispatch) => {
  const response = await api.patch(
    `/instructor/courses/${courseId}`,
    courseData,
  );

  dispatch(updateCourseSuccess(response.data.data));

  return response.data.data;
};

// Delete course
export const deleteCourse = (courseId) => async (dispatch) => {
  await api.delete(`/instructor/courses/${courseId}`);

  dispatch(deleteCourseSuccess(courseId));

  return courseId;
};

// Fetch course by ID
export const fetchCourseById = (courseId) => async (dispatch) => {
  const response = await api.get(`/instructor/courses/${courseId}`, {
    params: { _t: moment().valueOf() },
  });

  dispatch(fetchCourseByIdSuccess(response.data.data));

  return response.data.data;
};

// Publish course
export const publishCourse = (courseId) => async (dispatch) => {
  const response = await api.patch(`/instructor/courses/publish/${courseId}`);

  dispatch(publishCourseSuccess(response.data.data));

  return response.data.data;
};

// Move course to draft
export const draftCourse = (courseId) => async (dispatch) => {
  const response = await api.patch(`/instructor/courses/draft/${courseId}`);

  dispatch(draftCourseSuccess(response.data.data));

  return response.data.data;
};

export default slice.reducer;
