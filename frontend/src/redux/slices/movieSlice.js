import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  movies: [],
  selectedMovie: null,
  trendingMovies: [],
  nowShowingMovies: [],
  upcomingMovies: [],
  filters: {
    search: '',
    genre: '',
    language: '',
    format: '',
    rating: '',
  },
  loading: false,
  error: null,
};

export const fetchMovies = createAsyncThunk('movies/fetchMovies', async (params, thunkAPI) => {
  try {
    const response = await api.get('/movies', { params });
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

export const fetchMovieById = createAsyncThunk('movies/fetchMovieById', async (id, thunkAPI) => {
  try {
    const response = await api.get(`/movies/${id}`);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message);
  }
});

const movieSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    setFilter: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = {
        search: '',
        genre: '',
        language: '',
        format: '',
        rating: '',
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.movies = action.payload.movies;
        state.trendingMovies = action.payload.movies.filter((m) => m.isTrending);
        state.nowShowingMovies = action.payload.movies.filter((m) => m.isNowShowing);
        state.upcomingMovies = action.payload.movies.filter((m) => m.isUpcoming);
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMovieById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMovieById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedMovie = action.payload.movie;
      })
      .addCase(fetchMovieById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setFilter, resetFilters } = movieSlice.actions;
export default movieSlice.reducer;
