import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const savedCity = localStorage.getItem('selectedCity')
  ? JSON.parse(localStorage.getItem('selectedCity'))
  : { _id: '1', name: 'Mumbai', state: 'Maharashtra' };

const initialState = {
  cities: [],
  selectedCity: savedCity,
  isCityModalOpen: false,
  loading: false,
};

export const fetchCities = createAsyncThunk('city/fetchCities', async (_, thunkAPI) => {
  try {
    const response = await api.get('/cities');
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

const citySlice = createSlice({
  name: 'city',
  initialState,
  reducers: {
    setSelectedCity: (state, action) => {
      state.selectedCity = action.payload;
      localStorage.setItem('selectedCity', JSON.stringify(action.payload));
      state.isCityModalOpen = false;
    },
    openCityModal: (state) => {
      state.isCityModalOpen = true;
    },
    closeCityModal: (state) => {
      state.isCityModalOpen = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCities.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCities.fulfilled, (state, action) => {
        state.loading = false;
        state.cities = action.payload.cities;
      })
      .addCase(fetchCities.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { setSelectedCity, openCityModal, closeCityModal } = citySlice.actions;
export default citySlice.reducer;
