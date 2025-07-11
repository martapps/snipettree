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
    onSuccess: () => {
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
    onSuccess: () => {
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
