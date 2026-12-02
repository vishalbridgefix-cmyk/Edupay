import { createSlice } from "@reduxjs/toolkit";
import api from "../../service/api.js";
import { setToken, removeToken } from "../../helper/storage";
import { STATUS_CODES } from "../../enums/statusCode";

const initialState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    authSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },

    restoreAuth: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },

    clearAuth: (state) => {
      state.user = null;
      state.token = null;
    },
  },
});

export const { authSuccess, restoreAuth, clearAuth } = authSlice.actions;

// Register
export const registerUser = (registerData) => async () => {
  const response = await api.post("/auth/register", registerData);
  if (response?.status === STATUS_CODES.CREATED) {
    return response.data;
  }
};

// Upload Profile Image
export const uploadProfileImage = (image) => async () => {
  const formData = new FormData();
  formData.append("image", image);

  const response = await api.post("/upload/image", formData);

  if (response?.status === STATUS_CODES.OK) {
    return response.data.data.imageUrl;
  }
};

// Login
export const loginUser = (data, navigate) => async (dispatch) => {
  const response = await api.post("/auth/login", data);
  if (response?.status === STATUS_CODES.OK) {
    const { token, user } = response.data;
    setToken(token);
    localStorage.setItem("user", JSON.stringify(user));
    dispatch(authSuccess({ user, token }));
    navigate("/");
  }
};

// Logout
export const logoutUser = () => async (dispatch) => {
  await api.post("/auth/logout");
  removeToken();
  localStorage.removeItem("user");
  dispatch(clearAuth());
};

export default authSlice.reducer;
