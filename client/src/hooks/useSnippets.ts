import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { 
  Folder, 
  Snippet, 
  InsertFolder, 
  InsertSnippet,
  UpdateFolder,
  UpdateSnippet 
} from "@shared/schema";

export function useSnippets(projectId: number) {
  const queryClient = useQueryClient();

  // Queries
  const { data: folders } = useQuery<Folder[]>({
    queryKey: ['/api/projects', projectId, 'folders'],
  });

  const { data: snippets } = useQuery<Snippet[]>({
    queryKey: ['/api/projects', projectId, 'snippets'],
  });

  // Mutations
  const createFolder = useMutation({
    mutationFn: async (data: InsertFolder) => {
      const response = await apiRequest('POST', '/api/folders', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'folders'] });
    },
  });

  const updateFolder = useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateFolder) => {
      const response = await apiRequest('PATCH', `/api/folders/${id}`, data);
      return response.json();
    },
    onMutate: async ({ id, ...data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['/api/projects', projectId, 'folders'] });

      // Snapshot the previous value
      const previousFolders = queryClient.getQueryData(['/api/projects', projectId, 'folders']);

      // Optimistically update to the new value
      queryClient.setQueryData(['/api/projects', projectId, 'folders'], (old: any[]) =>
        old?.map(folder => folder.id === id ? { ...folder, ...data } : folder) || []
      );

      return { previousFolders };
    },
    onError: (err, variables, context) => {
      if (context?.previousFolders) {
        queryClient.setQueryData(['/api/projects', projectId, 'folders'], context.previousFolders);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'folders'] });
    },
  });

  const deleteFolder = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/folders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'folders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'snippets'] });
    },
  });

  const createSnippet = useMutation({
    mutationFn: async (data: InsertSnippet) => {
      const response = await apiRequest('POST', '/api/snippets', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'snippets'] });
    },
  });

  const updateSnippet = useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateSnippet) => {
      const response = await apiRequest('PATCH', `/api/snippets/${id}`, data);
      return response.json();
    },
    onMutate: async ({ id, ...data }) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: ['/api/projects', projectId, 'snippets'] });

      // Snapshot the previous value
      const previousSnippets = queryClient.getQueryData(['/api/projects', projectId, 'snippets']);

      // Optimistically update to the new value
      queryClient.setQueryData(['/api/projects', projectId, 'snippets'], (old: any[]) =>
        old?.map(snippet => snippet.id === id ? { ...snippet, ...data } : snippet) || []
      );

      // Return a context with the previous and new snippet
      return { previousSnippets };
    },
    onError: (err, variables, context) => {
      // If the mutation fails, use the context we returned above
      if (context?.previousSnippets) {
        queryClient.setQueryData(['/api/projects', projectId, 'snippets'], context.previousSnippets);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'snippets'] });
    },
  });

  const deleteSnippet = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest('DELETE', `/api/snippets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'snippets'] });
    },
  });

  const repaginate = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', `/api/projects/${projectId}/repaginate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'snippets'] });
    },
  });

  return {
    folders,
    snippets,
    createFolder,
    updateFolder,
    deleteFolder,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    repaginate,
  };
}
