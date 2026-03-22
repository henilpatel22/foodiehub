import { apiSlice } from '../apiSlice';

export const reservationApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createReservation: builder.mutation({
      query: (data) => ({
        url: '/api/reservations',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Reservation'],
    }),
    getReservations: builder.query({
      query: () => '/api/reservations',
      providesTags: ['Reservation'],
    }),
    updateReservationStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/api/reservations/${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Reservation'],
    }),
    deleteReservation: builder.mutation({
      query: (id) => ({
        url: `/api/reservations/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reservation'],
    }),
    getMyReservations: builder.query({
      query: () => '/api/reservations/myreservations',
      providesTags: ['Reservation'],
    }),
    updateReservation: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/reservations/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Reservation'],
    }),
  }),
});

export const {
  useCreateReservationMutation,
  useGetReservationsQuery,
  useUpdateReservationStatusMutation,
  useDeleteReservationMutation,
  useGetMyReservationsQuery,
  useUpdateReservationMutation,
} = reservationApiSlice;

