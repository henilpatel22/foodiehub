import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Create a base query instance
const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:5000',
  prepareHeaders: (headers, { getState }) => {
    let token = null;

    // 1. Try Redux State First
    try {
      const rootState = getState() as any;
      if (rootState?.auth?.userInfo?.token) {
        token = rootState.auth.userInfo.token;
      }
    } catch { /* ignore state errors */ }

    // 2. Fallback to LocalStorage aggressively
    if (!token && typeof window !== 'undefined') {
      try {
        const userInfoStr = window.localStorage.getItem('userInfo');
        if (userInfoStr) {
          const parsed = JSON.parse(userInfoStr);
          if (parsed && typeof parsed === 'object' && parsed.token) {
            token = parsed.token;
          }
        }
      } catch { /* ignore parse errors */ }
    }

    // 3. Attach if found
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  },
});

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['User', 'Menu', 'Order', 'Reservation', 'Table', 'Category'],
  endpoints: (builder) => ({}), // We'll inject endpoints later
});

export default apiSlice;
