import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  personalInfo: {
    firstName: "",
    lastName: "",
    email: "",
  },
  shippingInfo: {
    address: "",
    city: "",
    state: "",
  },
  currentStep: 0,
  error: {},
};

const formSlice = createSlice({
  name: "form",
  initialState,
  reducers: {
    //Action to update personal Information
    updatePersonalInfo: (state, action) => {
      state.personalInfo = { ...state.personalInfo, ...action.payload };
    },
    updateShippingInfo: (state, action) => {
      state.shippingInfo = { ...state.shippingInfo, ...action.payload };
    },
    nextStep: (state) => {
      if (state.currentStep < 2) state.currentStep += 1;
    },
    previousStep: (state) => {
      if (state.currentStep > 0) state.currentStep -= 1;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = {};
    },
    loadFromLocalStorage: (state, action) => {
      return action.payload;
    },
    resetForm: () => initialState,
  },
});
export const {
  updatePersonalInfo,
  updateShippingInfo,
  nextStep,
  previousStep,
  setError,
  clearError,
  loadFromLocalStorage,
  resetForm,
} = formSlice.actions;

export default formSlice.reducer;
