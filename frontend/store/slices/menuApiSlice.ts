import { apiSlice } from '../apiSlice';

export const menuApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMenuItems: builder.query({
      query: (params) => ({
        url: '/api/menu',
        params,
      }),
      providesTags: ['Menu'],
    }),
    getMenuItemById: builder.query({
      query: (id) => `/api/menu/${id}`,
      providesTags: (result, error, id) => [{ type: 'Menu', id }],
    }),
    createMenuItem: builder.mutation({
      query: (data) => ({
        url: '/api/menu',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Menu'],
    }),
    updateMenuItem: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/menu/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Menu', id }, 'Menu'],
    }),
    deleteMenuItem: builder.mutation({
      query: (id) => ({
        url: `/api/menu/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Menu'],
    }),
    getCategories: builder.query({
      query: () => '/api/categories',
      providesTags: ['Category'],
    }),
    createCategory: builder.mutation({
      query: (data) => ({
        url: '/api/categories',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Category'],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({
        url: `/api/categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Category'],
    }),
    getAIRecommendations: builder.query({
      query: () => ({
        url: '/api/ai/recommendations',
        method: 'POST',
      }),
      providesTags: ['Menu'],
    }),
    performAISearch: builder.query({
      query: (keyword) => ({
        url: '/api/ai/search',
        params: { q: keyword },
      }),
    }),
    getTrendingItems: builder.query({
      query: () => '/api/ai/trending',
      providesTags: ['Menu'],
    }),
    getComboRecommendations: builder.query({
      query: (id) => `/api/ai/combo/${id}`,
    }),
    trackInteraction: builder.mutation({
      query: (data) => ({
        url: '/api/interactions/track',
        method: 'POST',
        body: data,
      }),
    }),
    getChatResponse: builder.mutation({
      query: (data) => ({
        url: '/api/ai/chat',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const { 
  useGetMenuItemsQuery, 
  useGetMenuItemByIdQuery, 
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetAIRecommendationsQuery,
  usePerformAISearchQuery,
  useGetTrendingItemsQuery,
  useGetComboRecommendationsQuery,
  useTrackInteractionMutation,
  useGetChatResponseMutation
} = menuApiSlice;
