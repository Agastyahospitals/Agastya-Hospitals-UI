import { configureStore } from "@reduxjs/toolkit";
import doctorReducer from "./slices/doctorsSlice";
import blogReducer from "./slices/blogSlice";
import healthPackagesReducer from "./slices/healthPackages";
import specialtyReducer from "./slices/specialtySlice";
import treatmentReducer from "./slices/treatmentSlice";
import breadcrumbReducer from "./slices/breadcrumbSlice";

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      doctors: doctorReducer,
      blogs: blogReducer,
      healthPackages: healthPackagesReducer,
      specialties: specialtyReducer,
      treatments: treatmentReducer,
      breadcrumb: breadcrumbReducer,
    },
    preloadedState,
  });
}

const preloadedState =
  typeof window !== "undefined" ? window.__PRELOADED_STATE__ : undefined;

const store = createAppStore(preloadedState);

export default store;
