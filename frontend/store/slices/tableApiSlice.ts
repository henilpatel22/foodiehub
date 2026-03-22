import { apiSlice } from '../apiSlice';

export const tableApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTables: builder.query({
      query: () => '/api/tables',
      providesTags: ['Table'],
    }),
    createTable: builder.mutation({
      query: (data) => ({
        url: '/api/tables',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Table'],
    }),
    updateTable: builder.mutation({
      query: (data) => ({
        url: `/api/tables/${data.id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Table'],
    }),
    deleteTable: builder.mutation({
      query: (id) => ({
        url: `/api/tables/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Table'],
    }),
  }),
});

export const {
  useGetTablesQuery,
  useCreateTableMutation,
  useUpdateTableMutation,
  useDeleteTableMutation,
} = tableApiSlice;
