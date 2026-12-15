import { combineReducers, configureStore } from "@reduxjs/toolkit";

import instructor from "./slice/instructorSlice";
import auth from "./slice/authSlice";
import learner from './slice/learnerSlice'

const rootReducer = combineReducers({ instructor, auth, learner });
const store = configureStore({
  reducer: rootReducer,
});

export default store;
