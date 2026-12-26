import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { TREATMENTS_API } from "../api/services";
import { queryClient } from "../api/queryClient";

export const fetchTreatments = createAsyncThunk(
  "treatment/fetchTreatments",
  async (_, { rejectWithValue }) => {
    try {
      const data = await queryClient.fetchQuery({
        queryKey: ["treatments"],
        queryFn: async () => {
          const response = await axios.get(TREATMENTS_API);
          return response.data;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes cache
      });
      return { data };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch treatments"
      );
    }
  }
);

const treatmentSlice = createSlice({
  name: "treatment",
  initialState: {
    treatments: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTreatments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTreatments.fulfilled, (state, action) => {
        state.loading = false;
        state.treatments = action.payload;
      })
      .addCase(fetchTreatments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default treatmentSlice.reducer;
