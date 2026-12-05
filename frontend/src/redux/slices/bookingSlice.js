import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  selectedShow: null,
  selectedSeats: [],
  seatCategory: 'Premium',
  appliedCoupon: null,
  discountAmount: 0,
  activeBooking: null,
  myBookings: [],
  loading: false,
  error: null,
};

export const createBookingAsync = createAsyncThunk('booking/createBooking', async (bookingData, thunkAPI) => {
  try {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const fetchMyBookings = createAsyncThunk('booking/fetchMyBookings', async (_, thunkAPI) => {
  try {
    const response = await api.get('/bookings/my-bookings');
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    setSelectedShow: (state, action) => {
      state.selectedShow = action.payload;
      state.selectedSeats = [];
      state.appliedCoupon = null;
      state.discountAmount = 0;
    },
    toggleSeatSelection: (state, action) => {
      const seat = action.payload;
      if (state.selectedSeats.includes(seat)) {
        state.selectedSeats = state.selectedSeats.filter((s) => s !== seat);
      } else {
        if (state.selectedSeats.length < 10) {
          state.selectedSeats.push(seat);
        }
      }
    },
    setSeatCategory: (state, action) => {
      state.seatCategory = action.payload;
    },
    applyCouponSuccess: (state, action) => {
      state.appliedCoupon = action.payload.couponCode;
      state.discountAmount = action.payload.discountAmount;
    },
    removeCoupon: (state) => {
      state.appliedCoupon = null;
      state.discountAmount = 0;
    },
    resetBookingState: (state) => {
      state.selectedSeats = [];
      state.appliedCoupon = null;
      state.discountAmount = 0;
      state.activeBooking = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBookingAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBookingAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.activeBooking = action.payload.booking;
      })
      .addCase(createBookingAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyBookings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.myBookings = action.payload.bookings;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setSelectedShow,
  toggleSeatSelection,
  setSeatCategory,
  applyCouponSuccess,
  removeCoupon,
  resetBookingState,
} = bookingSlice.actions;

export default bookingSlice.reducer;
