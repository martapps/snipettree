import { useState, useEffect } from "react";
import { useParams } from "wouter";
import TopBar from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import Canvas from "@/components/Canvas";
import SettingsPanel from "@/components/SettingsPanel";
import EditSnippetModal from "@/components/EditSnippetModal";
import ContextMenu from "@/components/ContextMenu";
import { useToast } from "@/hooks/use-toast";
import { useSnippets } from "@/hooks/useSnippets";
import type { Folder, Snippet } from "@shared/schema";

export default function Home() {
  const { id } = useParams<{ id?: string }>();
  const projectId = id ? parseInt(id) : 1; // Default project for demo
  const { toast } = useToast();

  // State management
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<string[]>(["Project"]);
  const [zoom, setZoom] = useState(100);
  const [showSettings, setShowSettings] = useState(false);
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    item: Folder | Snippet | null;
    type: 'folder' | 'snippet' | null;
  } | null>(null);

  // Custom hooks
  const {
    folders,
    snippets,
    createFolder,
    createSnippet,
    updateFolder,
    updateSnippet,
    deleteFolder,
    deleteSnippet,
    repaginate,
  } = useSnippets(projectId);

  // Handle context menu
  const handleContextMenu = (e: React.MouseEvent, item: Folder | Snippet, type: 'folder' | 'snippet') => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      item,
      type,
    });
  };

  // Handle folder navigation
  const handleFolderOpen = (folder: Folder) => {
    setSelectedFolder(folder);
    setBreadcrumb([...breadcrumb, folder.name]);
  };

  const handleBreadcrumbClick = (index: number) => {
    if (index === 0) {
      setSelectedFolder(null);
      setBreadcrumb(["Project"]);
    } else {
      // Find parent folder
      const newBreadcrumb = breadcrumb.slice(0, index + 1);
      setBreadcrumb(newBreadcrumb);
      // Set appropriate folder based on breadcrumb
    }
  };

  // Handle zoom
  const handleZoomIn = () => setZoom(Math.min(250, zoom + 25));
  const handleZoomOut = () => setZoom(Math.max(10, zoom - 25));

  // Handle moving items in the sidebar
  const handleMoveItem = (item: Folder | Snippet, targetFolderId: number | null, position: number) => {
    if ('parentId' in item) {
      // Moving a folder
      updateFolder.mutate({
        id: item.id,
        parentId: targetFolderId,
        position: position,
      });
    } else {
      // Moving a snippet
      updateSnippet.mutate({
        id: item.id,
        folderId: targetFolderId,
        position: position,
      });
    }
  };

  // Handle deleting items
  const handleDeleteFolder = (id: number) => {
    deleteFolder.mutate(id);
    setContextMenu(null);
  };

  const handleDeleteSnippet = (id: number) => {
    deleteSnippet.mutate(id);
    setContextMenu(null);
  };

  // Handle snippet editing
  const handleEditSnippet = (snippet: Snippet) => {
    setEditingSnippet(snippet);
  };

  const handleSaveSnippet = async (content: string) => {
    if (!editingSnippet) return;
    
    try {
      await updateSnippet.mutateAsync({
        id: editingSnippet.id,
        content,
      });
      setEditingSnippet(null);
      toast({
        title: "Snippet saved",
        description: "Your changes have been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save snippet changes.",
        variant: "destructive",
      });
    }
  };

  // Handle file import
  const handleImport = async (file: File, separator: string = '[SO]') => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('separator', separator);
      if (selectedFolder?.id) {
        formData.append('folderId', selectedFolder.id.toString());
      }

      const response = await fetch(`/api/projects/${projectId}/import`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Import failed');

      const result = await response.json();
      toast({
        title: "Import successful",
        description: `Imported ${result.snippets.length} snippets.`,
      });
    } catch (error) {
      toast({
        title: "Import failed",
        description: "Failed to import the file.",
        variant: "destructive",
      });
    }
  };

  // Handle export
  const handleExport = async (format: string = 'txt') => {
    try {
      const response = await fetch(`/api/projects/${projectId}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format }),
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `project-export.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export successful",
        description: "Your project has been exported.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export the project.",
        variant: "destructive",
      });
    }
  };

  // Handle repagination
  const handleRepaginate = async () => {
    try {
      await fetch(`/api/projects/${projectId}/repaginate`, {
        method: 'POST',
      });
      toast({
        title: "Repagination complete",
        description: "Page numbers have been updated.",
      });
    } catch (error) {
      toast({
        title: "Repagination failed",
        description: "Failed to update page numbers.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 font-inter overflow-hidden">
      <TopBar
        breadcrumb={breadcrumb}
        zoom={zoom}
        onBreadcrumbClick={handleBreadcrumbClick}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onImport={handleImport}
        onExport={handleExport}
        onRepaginate={handleRepaginate}
        onToggleSettings={() => setShowSettings(!showSettings)}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          folders={folders}
          snippets={snippets}
          selectedFolder={selectedFolder}
          selectedSnippet={selectedSnippet}
          onFolderSelect={setSelectedFolder}
          onSnippetSelect={setSelectedSnippet}
          onFolderOpen={handleFolderOpen}
          onContextMenu={handleContextMenu}
          onCreateFolder={(parentId) => createFolder.mutate({
            projectId,
            parentId,
            name: "New Folder",
            position: 0,
          })}
          onCreateSnippet={() => createSnippet.mutate({
            projectId,
            folderId: selectedFolder?.id,
            title: "New Snippet",
            content: "",
            position: snippets?.length || 0,
          })}
          onUpdateFolder={(id, updates) => updateFolder.mutate({ id, ...updates })}
          onUpdateSnippet={(id, updates) => updateSnippet.mutate({ id, ...updates })}
          onDeleteFolder={handleDeleteFolder}
          onDeleteSnippet={handleDeleteSnippet}
          onMoveItem={handleMoveItem}
        />
        
        <Canvas
          folders={folders}
          snippets={snippets}
          selectedFolder={selectedFolder}
          zoom={zoom}
          onFolderOpen={handleFolderOpen}
          onSnippetEdit={handleEditSnippet}
          onContextMenu={handleContextMenu}
          onUpdateFolder={(id, updates) => updateFolder.mutate({ id, ...updates })}
          onUpdateSnippet={(id, updates) => updateSnippet.mutate({ id, ...updates })}
        />
      </div>

      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {editingSnippet && (
        <EditSnippetModal
          snippet={editingSnippet}
          onSave={handleSaveSnippet}
          onClose={() => setEditingSnippet(null)}
        />
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          item={contextMenu.item}
          type={contextMenu.type}
          onClose={() => setContextMenu(null)}
          onEdit={() => {
            if (contextMenu.type === 'snippet' && contextMenu.item) {
              handleEditSnippet(contextMenu.item as Snippet);
            }
            setContextMenu(null);
          }}
          onDelete={() => {
            if (contextMenu.item) {
              if (contextMenu.type === 'folder') {
                deleteFolder.mutate(contextMenu.item.id);
              } else {
                deleteSnippet.mutate(contextMenu.item.id);
              }
            }
            setContextMenu(null);
          }}
        />
      )}
    </div>
  );
}
