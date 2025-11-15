import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Project, UpdateProject } from "@shared/schema";
import type { CardSizeKey, ColorPalette } from "@shared/constants";

// Project settings type
export interface ProjectSettings {
  cardSize?: CardSizeKey;
  colorPalette?: ColorPalette;
  gridSize?: number;
  gridMode?: boolean;
  insertionLineColor?: string;
}

export function useProject(projectId: number) {
  const queryClient = useQueryClient();

  // Query for project data
  const { data: project, isLoading } = useQuery<Project>({
    queryKey: ['/api/projects', projectId],
  });

  // Get typed settings with defaults
  const settings: ProjectSettings = {
    cardSize: 'normal',
    colorPalette: [],
    gridSize: 20,
    gridMode: false,
    insertionLineColor: '#3B82F6',
    ...(project?.settings as ProjectSettings || {}),
  };

  // Mutation to update project
  const updateProject = useMutation({
    mutationFn: async (data: UpdateProject) => {
      const response = await apiRequest('PATCH', `/api/projects/${projectId}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId] });
    },
  });

  // Helper to update settings
  const updateSettings = async (newSettings: Partial<ProjectSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    await updateProject.mutateAsync({ settings: updatedSettings });
  };

  return {
    project,
    settings,
    isLoading,
    updateProject,
    updateSettings,
  };
}
