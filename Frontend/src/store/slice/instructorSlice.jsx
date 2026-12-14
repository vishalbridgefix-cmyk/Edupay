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
    fetchInstructorLearnersSuccess: (state, action) => {
      state.learners = action.payload.learners || [];
      state.learnerStats = action.payload.stats || [];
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
} = instructorSlice.actions;

export const fetchMyCourses = (setLoading) => async (dispatch) => {
  setLoading?.(true);
  try {
    const response = await api.get(API_URL.Course.getCourses);

    if (response.status === STATUS_CODES.OK) {
      dispatch(fetchCoursesSuccess(response.data.data));
      setLoading(false);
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

export default instructorSlice.reducer;
