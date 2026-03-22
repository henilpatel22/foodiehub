import { apiSlice } from '../apiSlice';

export const adminApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAnalytics: builder.query({
      query: () => '/api/analytics/dashboard',
      providesTags: ['Order', 'Reservation', 'User'],
    }),
    getInventory: builder.query({
      query: () => '/api/inventory',
      providesTags: ['Menu'],
    }),
    updateInventory: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/inventory/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Menu'],
    }),
    getRecommendations: builder.mutation({
      query: () => ({
        url: '/api/ai/recommendations',
        method: 'POST',
      }),
    }),
    getDashboardStats: builder.query({
      query: () => '/api/admin/stats',
      providesTags: ['Order', 'Reservation', 'User'],
    }),
    getRecentOrders: builder.query({
      query: () => '/api/admin/recent-orders',
      providesTags: ['Order'],
    }),
    getReports: builder.query({
      query: () => '/api/admin/reports',
      providesTags: ['Order', 'Reservation'],
    }),
    getDemandPrediction: builder.query({
      query: () => '/api/ai/prediction',
      providesTags: ['Order'],
    }),
    getBookingRecommendations: builder.mutation({
      query: (data) => ({
        url: '/api/ai/booking-recommendations',
        method: 'POST',
        body: data,
      }),
    }),
    parseMagicBooking: builder.mutation({
      query: (data) => ({
        url: '/api/ai/magic-booking',
        method: 'POST',
        body: data,
      }),
    }),
    getTableStatus: builder.query({
      query: ({ date, time }) => `/api/ai/table-status?date=${date}&time=${time}`,
      providesTags: ['Reservation'],
    }),
  }),
});

export const {
  useGetAnalyticsQuery,
  useGetInventoryQuery,
  useUpdateInventoryMutation,
  useGetRecommendationsMutation,
  useGetDashboardStatsQuery,
  useGetRecentOrdersQuery,
  useGetReportsQuery,
  useGetDemandPredictionQuery,
  useGetBookingRecommendationsMutation,
  useParseMagicBookingMutation,
  useGetTableStatusQuery,
} = adminApiSlice;
