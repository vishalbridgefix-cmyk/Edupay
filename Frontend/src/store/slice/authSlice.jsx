import { createSlice } from "@reduxjs/toolkit";
import api from "../../service/api";
import secureLocalStorage from "react-secure-storage";
import { toast } from "react-toastify";
import { STATUS_CODES } from "../../enums/statusCode";
import { API_URL } from "../../service/apiConstant";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    token: null,
  },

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

export const registerUser = (registerData) => async () => {
  const response = await api.post(API_URL.Auth.register, registerData);

  if (response?.status === STATUS_CODES.CREATED) {
    toast.success(response?.data?.message);
  }
};

export const uploadProfileImage = (image) => async () => {
  const formData = new FormData();
  formData.append("image", image);
  const response = await api.post(API_URL.Auth.uploadImg, formData);
  if (response?.status === STATUS_CODES.OK) {
    toast.success(response?.data?.message);
    return response?.data?.data?.imageUrl;
  }
};

export const loginUser = (data, navigate) => async (dispatch) => {
  const response = await api.post(API_URL.Auth.login, data);

  if (response?.status === STATUS_CODES.OK) {
    const { token, user } = response.data;

    secureLocalStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    dispatch(authSuccess({ user, token }));
    toast.success(response?.data?.message);
    navigate("/");
  }
};

export const logoutUser = () => async (dispatch) => {
  const response = await api.post(API_URL.Auth.logout);

  secureLocalStorage.removeItem("token");
  localStorage.removeItem("user");

  dispatch(clearAuth());

  toast.success(response?.data?.message);
};

export default authSlice.reducer;
