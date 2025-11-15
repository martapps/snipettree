import { useState, useEffect } from "react";
import { useParams } from "wouter";
import TopBar from "@/components/TopBar";
import SidebarTree from "@/components/SidebarTree";
import Canvas from "@/components/Canvas";
import SettingsPanel from "@/components/SettingsPanel";
import EditSnippetModal from "@/components/EditSnippetModal";
import ContextMenu from "@/components/ContextMenu";
import ColorPicker from "@/components/ColorPicker";
import FolderSelector from "@/components/FolderSelector";
import { useToast } from "@/hooks/use-toast";
import { useSnippets } from "@/hooks/useSnippets";
import { useProject } from "@/hooks/useProject";
import { queryClient } from "@/lib/queryClient";
import type { Folder, Snippet } from "@shared/schema";
import { CARD_SIZES, FOLDER_SIZE_RATIO } from "@shared/constants";

export default function Home() {
  const { id } = useParams<{ id?: string }>();
  const projectId = id ? parseInt(id) : 1; // Default project for demo
  const { toast } = useToast();

  // Project and data hooks
  const { settings, updateSettings } = useProject(projectId);
  const cardSize = settings.cardSize || 'normal';

  // State management
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());
  const [lastClickedItem, setLastClickedItem] = useState<{ id: number; type: 'folder' | 'snippet' } | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<string[]>(["Project"]);
  const [zoom, setZoom] = useState(100);
  const [showSettings, setShowSettings] = useState(false);
  const [gridMode, setGridMode] = useState(false);
  const [gridSize, setGridSize] = useState(20);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    item: Folder | Snippet | null;
    type: 'folder' | 'snippet' | null;
  } | null>(null);
  const [colorPicker, setColorPicker] = useState<{
    x: number;
    y: number;
    item: Folder | Snippet;
    type: 'folder' | 'snippet';
  } | null>(null);
  const [folderSelector, setFolderSelector] = useState<{
    x: number;
    y: number;
    item: Folder | Snippet;
    type: 'folder' | 'snippet';
  } | null>(null);
  
  // Lasso selection state
  const [lassoStart, setLassoStart] = useState<{ x: number; y: number } | null>(null);
  const [lassoEnd, setLassoEnd] = useState<{ x: number; y: number } | null>(null);
  const [isLassoing, setIsLassoing] = useState(false);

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

  // Handle multi-select on canvas
  const handleCardClick = (e: React.MouseEvent, id: number, type: 'folder' | 'snippet') => {
    const itemKey = `${type}-${id}`;
    
    if (e.shiftKey && lastClickedItem) {
      // Shift+Click: Select range
      e.stopPropagation();
      
      // Get the clicked item and anchor item positions
      const clickedItem = type === 'folder' 
        ? folders?.find(f => f.id === id)
        : snippets?.find(s => s.id === id);
      
      const anchorItem = lastClickedItem.type === 'folder'
        ? folders?.find(f => f.id === lastClickedItem.id)
        : snippets?.find(s => s.id === lastClickedItem.id);
      
      if (clickedItem && anchorItem) {
        // Get positions
        const clickedX = type === 'folder' ? clickedItem.canvasX || 0 : clickedItem.canvasX || 0;
        const clickedY = type === 'folder' ? clickedItem.canvasY || 0 : clickedItem.canvasY || 0;
        const anchorX = lastClickedItem.type === 'folder' 
          ? (anchorItem as Folder).canvasX || 0 
          : (anchorItem as Snippet).canvasX || 0;
        const anchorY = lastClickedItem.type === 'folder'
          ? (anchorItem as Folder).canvasY || 0
          : (anchorItem as Snippet).canvasY || 0;
        
        // Calculate bounding box
        const minX = Math.min(clickedX, anchorX);
        const maxX = Math.max(clickedX, anchorX);
        const minY = Math.min(clickedY, anchorY);
        const maxY = Math.max(clickedY, anchorY);
        
        // Find all items in range
        const newSelection = new Set<string>();
        
        // Check all visible folders
        const visibleFolders = selectedFolder 
          ? folders?.filter(f => f.parentId === selectedFolder.id) || []
          : folders?.filter(f => !f.parentId) || [];
        
        visibleFolders.forEach(folder => {
          const x = folder.canvasX || 0;
          const y = folder.canvasY || 0;
          if (x >= minX && x <= maxX && y >= minY && y <= maxY) {
            newSelection.add(`folder-${folder.id}`);
          }
        });
        
        // Check all visible snippets
        const visibleSnippets = selectedFolder
          ? snippets?.filter(s => s.folderId === selectedFolder.id) || []
          : snippets?.filter(s => !s.folderId) || [];
        
        visibleSnippets.forEach(snippet => {
          const x = snippet.canvasX || 0;
          const y = snippet.canvasY || 0;
          if (x >= minX && x <= maxX && y >= minY && y <= maxY) {
            newSelection.add(`snippet-${snippet.id}`);
          }
        });
        
        setSelectedItemIds(newSelection);
      }
    } else if (e.ctrlKey || e.metaKey) {
      // Ctrl+Click: Toggle selection
      e.stopPropagation();
      setSelectedItemIds((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(itemKey)) {
          newSet.delete(itemKey);
        } else {
          newSet.add(itemKey);
        }
        return newSet;
      });
      setLastClickedItem({ id, type });
    } else {
      // Regular click: Select only this item
      e.stopPropagation();
      setSelectedItemIds(new Set([itemKey]));
      setLastClickedItem({ id, type });
    }
  };
  
  const handleCanvasClick = () => {
    // Click on canvas background clears selection and anchor
    setSelectedItemIds(new Set());
    setLastClickedItem(null);
  };

  // Handle lasso selection
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Allow lasso to start anywhere on canvas (cards handle their own drag via react-dnd)
    // Get the scroll container (currentTarget)
    const scrollContainer = e.currentTarget as HTMLElement;
    const scrollRect = scrollContainer.getBoundingClientRect();
    
    // Calculate canvas coordinates accounting for:
    // 1. Scroll position (scrollLeft, scrollTop)
    // 2. Zoom factor (divide by zoom to get actual canvas coords)
    // 3. Padding (32px = 2rem = p-8)
    const zoomFactor = zoom / 100;
    const padding = 32;
    
    const canvasX = ((e.clientX - scrollRect.left) + scrollContainer.scrollLeft) / zoomFactor - padding;
    const canvasY = ((e.clientY - scrollRect.top) + scrollContainer.scrollTop) / zoomFactor - padding;
    
    setLassoStart({ x: canvasX, y: canvasY });
    setLassoEnd({ x: canvasX, y: canvasY });
    // Don't set isLassoing here - wait for movement in handleCanvasMouseMove
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (lassoStart) {
      // Get the scroll container
      const scrollContainer = e.currentTarget as HTMLElement;
      const scrollRect = scrollContainer.getBoundingClientRect();
      
      // Calculate canvas coordinates with scroll, zoom, and padding
      const zoomFactor = zoom / 100;
      const padding = 32;
      
      const canvasX = ((e.clientX - scrollRect.left) + scrollContainer.scrollLeft) / zoomFactor - padding;
      const canvasY = ((e.clientY - scrollRect.top) + scrollContainer.scrollTop) / zoomFactor - padding;
      
      // Always update lassoEnd to track cursor position
      setLassoEnd({ x: canvasX, y: canvasY });
      
      if (!isLassoing) {
        // Check if mouse has moved enough to start lasso (more than 5px in canvas coordinates)
        const distance = Math.sqrt(
          Math.pow(canvasX - lassoStart.x, 2) + 
          Math.pow(canvasY - lassoStart.y, 2)
        );
        if (distance > 5) {
          setIsLassoing(true);
        }
      }
    }
  };

  const handleCanvasMouseUp = (e: React.MouseEvent) => {
    // Check if we have a lasso drag (start and end exist and are far enough apart)
    if (lassoStart && lassoEnd) {
      const distance = Math.sqrt(
        Math.pow(lassoEnd.x - lassoStart.x, 2) + 
        Math.pow(lassoEnd.y - lassoStart.y, 2)
      );
      
      // Only process as lasso if moved more than 5px (otherwise it's a click)
      if (distance > 5) {
        // Lasso coordinates are already in canvas space (accounting for scroll, zoom, and padding)
        const lassoMinX = Math.min(lassoStart.x, lassoEnd.x);
        const lassoMaxX = Math.max(lassoStart.x, lassoEnd.x);
        const lassoMinY = Math.min(lassoStart.y, lassoEnd.y);
        const lassoMaxY = Math.max(lassoStart.y, lassoEnd.y);

        // Get card dimensions based on current card size setting
        const snippetSize = CARD_SIZES[cardSize];
        const folderWidth = Math.round(snippetSize.width * FOLDER_SIZE_RATIO);
        const folderHeight = Math.round(snippetSize.height * FOLDER_SIZE_RATIO);

        // Helper function to check if two rectangles intersect
        const rectanglesIntersect = (
          x1: number, y1: number, w1: number, h1: number,
          x2: number, y2: number, w2: number, h2: number
        ) => {
          return !(x1 + w1 < x2 || x2 + w2 < x1 || y1 + h1 < y2 || y2 + h2 < y1);
        };

        // Find all items that intersect with the lasso
        const newSelection = new Set<string>();

        // Check all visible folders
        const visibleFolders = selectedFolder 
          ? folders?.filter(f => f.parentId === selectedFolder.id) || []
          : folders?.filter(f => !f.parentId) || [];
        
        visibleFolders.forEach(folder => {
          const cardX = folder.canvasX || 0;
          const cardY = folder.canvasY || 0;
          const lassoWidth = lassoMaxX - lassoMinX;
          const lassoHeight = lassoMaxY - lassoMinY;
          
          if (rectanglesIntersect(
            cardX, cardY, folderWidth, folderHeight,
            lassoMinX, lassoMinY, lassoWidth, lassoHeight
          )) {
            newSelection.add(`folder-${folder.id}`);
          }
        });

        // Check all visible snippets
        const visibleSnippets = selectedFolder
          ? snippets?.filter(s => s.folderId === selectedFolder.id) || []
          : snippets?.filter(s => !s.folderId) || [];

        visibleSnippets.forEach(snippet => {
          const cardX = snippet.canvasX || 0;
          const cardY = snippet.canvasY || 0;
          const lassoWidth = lassoMaxX - lassoMinX;
          const lassoHeight = lassoMaxY - lassoMinY;
          
          if (rectanglesIntersect(
            cardX, cardY, snippetSize.width, snippetSize.height,
            lassoMinX, lassoMinY, lassoWidth, lassoHeight
          )) {
            newSelection.add(`snippet-${snippet.id}`);
          }
        });

        // If Ctrl/Cmd is held, add to existing selection, otherwise replace
        if (e.ctrlKey || e.metaKey) {
          setSelectedItemIds(prev => {
            const combined = new Set(prev);
            newSelection.forEach(item => combined.add(item));
            return combined;
          });
        } else {
          setSelectedItemIds(newSelection);
        }
      } else if (distance <= 5 && !e.ctrlKey && !e.metaKey) {
        // Click without drag (no lasso) and no modifier key - clear selection
        handleCanvasClick();
      }
    }
    
    // Always clear lasso state on mouse up
    setIsLassoing(false);
    setLassoStart(null);
    setLassoEnd(null);
  };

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
    
    // Build breadcrumb path from folder ancestry
    const buildBreadcrumb = (targetFolder: Folder): string[] => {
      const path: string[] = [];
      let current: Folder | undefined = targetFolder;
      
      // Traverse up to root, building path
      while (current) {
        path.unshift(current.name);
        current = folders?.find(f => f.id === current?.parentId);
      }
      
      // Prepend "Project" root
      return ["Project", ...path];
    };
    
    setBreadcrumb(buildBreadcrumb(folder));
  };

  const handleBreadcrumbClick = (index: number) => {
    if (index === 0) {
      setSelectedFolder(null);
      setBreadcrumb(["Project"]);
    } else {
      // Navigate to folder by reconstructing the path from breadcrumb
      const newBreadcrumb = breadcrumb.slice(0, index + 1);
      setBreadcrumb(newBreadcrumb);
      
      // Find the target folder by traversing the breadcrumb path
      // Skip index 0 (Project) and traverse from root following folder names
      let currentFolder: Folder | null = null;
      for (let i = 1; i <= index; i++) {
        const folderName = newBreadcrumb[i];
        const parentId = currentFolder?.id || null;
        const found = folders?.find(f => f.name === folderName && f.parentId === parentId);
        if (found) {
          currentFolder = found;
        } else {
          // If we can't find the folder, go back to root
          setSelectedFolder(null);
          setBreadcrumb(["Project"]);
          return;
        }
      }
      
      setSelectedFolder(currentFolder);
    }
  };

  // Handle zoom
  const handleZoomIn = () => setZoom(Math.min(250, zoom + 25));
  const handleZoomOut = () => setZoom(Math.max(10, zoom - 25));

  // Handle moving items in the sidebar
  const handleMoveItem = (item: Folder | Snippet, targetFolderId: number | null, position: number) => {
    const isFolder = 'parentId' in item;
    
    if (isFolder) {
      const folder = item as Folder;
      // Get all folders at the target level
      const siblingsAtTarget = folders?.filter(f => f.parentId === targetFolderId && f.id !== folder.id) || [];
      
      // Reorder positions - insert at the specified position
      siblingsAtTarget.splice(position, 0, folder);
      
      // Update the moved folder first
      updateFolder.mutate({ 
        id: folder.id, 
        parentId: targetFolderId,
        position: position 
      });
      
      // Update positions of siblings that come after
      siblingsAtTarget.forEach((f, index) => {
        if (f.id !== folder.id && f.position !== index) {
          updateFolder.mutate({ 
            id: f.id, 
            position: index < position ? index : index + 1
          });
        }
      });
    } else {
      const snippet = item as Snippet;
      // Get all items at the target level (folders and snippets)
      const foldersAtTarget = folders?.filter(f => f.parentId === targetFolderId) || [];
      const snippetsAtTarget = snippets?.filter(s => s.folderId === targetFolderId && s.id !== snippet.id) || [];
      
      // Calculate the actual position considering folders come first
      const adjustedPosition = position - foldersAtTarget.length;
      
      // Update the moved snippet
      updateSnippet.mutate({ 
        id: snippet.id, 
        folderId: targetFolderId,
        position: Math.max(0, adjustedPosition)
      });
      
      // Update positions of other snippets
      snippetsAtTarget.forEach((s, index) => {
        const newPos = index < adjustedPosition ? index : index + 1;
        if (s.position !== newPos) {
          updateSnippet.mutate({ 
            id: s.id, 
            position: newPos
          });
        }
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

  const handleSnippetDuplicate = () => {
    if (selectedSnippet) {
      createSnippet.mutate({
        ...selectedSnippet,
        title: `${selectedSnippet.title} (Copy)`,
        id: undefined,
      });
    }
  };

  const handleSnippetDelete = () => {
    if (selectedSnippet) {
      deleteSnippet.mutate(selectedSnippet.id);
      setSelectedSnippet(null);
    }
  };

  const handleSnippetEditFromTopBar = () => {
    if (selectedSnippet) {
      handleEditSnippet(selectedSnippet);
    }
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
  const handleImport = async (file: File, separator: string = '[SO]', folderId?: number | null) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('separator', separator);
      
      // Use provided folderId, or fall back to selectedFolder
      const targetFolderId = folderId !== undefined ? folderId : selectedFolder?.id;
      if (targetFolderId) {
        formData.append('folderId', targetFolderId.toString());
      }

      const response = await fetch(`/api/projects/${projectId}/import`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Import failed');

      const result = await response.json();
      toast({
        title: "Import successful",
        description: `Imported ${result.snippets.length} snippets${targetFolderId ? ' into folder' : ''}.`,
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
      const response = await fetch(`/api/projects/${projectId}/repaginate`, {
        method: 'POST',
      });
      
      if (!response.ok) {
        throw new Error('Repagination failed');
      }
      
      // Invalidate queries to refresh both folder and snippet data with new page numbers
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'folders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'snippets'] });
      
      toast({
        title: "Repagination complete",
        description: "Page numbers have been updated based on the current tree order.",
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
        gridMode={gridMode}
        onGridModeChange={setGridMode}
        gridSize={gridSize}
        onGridSizeChange={setGridSize}
        snapToGrid={snapToGrid}
        onSnapChange={setSnapToGrid}
        onInsert={() => {
          // Create new snippet at root or in selected folder
          const targetFolderId = selectedFolder?.id || null;
          const count = (snippets ?? []).filter(s => s.folderId === targetFolderId).length;
          createSnippet.mutate({
            projectId,
            folderId: targetFolderId,
            title: "New Snippet",
            content: "",
            position: count,
          });
        }}
        selectedSnippet={selectedSnippet}
        onSnippetEdit={handleSnippetEditFromTopBar}
        onSnippetDelete={handleSnippetDelete}
        onSnippetDuplicate={handleSnippetDuplicate}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <SidebarTree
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
            position: folders?.filter(f => f.parentId === parentId).length || 0,
          })}
          onCreateSnippet={(folderId) => createSnippet.mutate({
            projectId,
            folderId: folderId || selectedFolder?.id,
            title: "New Snippet",
            content: "",
            position: snippets?.filter(s => s.folderId === (folderId || selectedFolder?.id)).length || 0,
          })}
          onUpdateFolder={(id, updates) => updateFolder.mutate({ id, ...updates })}
          onUpdateSnippet={(id, updates) => updateSnippet.mutate({ id, ...updates })}
          onDeleteFolder={handleDeleteFolder}
          onDeleteSnippet={handleDeleteSnippet}
          onMoveItem={handleMoveItem}
          insertionLineColor={settings.insertionLineColor}
        />
        
        <Canvas
          folders={folders}
          snippets={snippets}
          selectedFolder={selectedFolder}
          selectedSnippet={selectedSnippet}
          selectedItemIds={selectedItemIds}
          zoom={zoom}
          gridMode={gridMode}
          gridSize={gridSize}
          snapToGrid={snapToGrid}
          cardSize={cardSize}
          lassoStart={lassoStart}
          lassoEnd={lassoEnd}
          isLassoing={isLassoing}
          onFolderOpen={handleFolderOpen}
          onSnippetEdit={handleEditSnippet}
          onContextMenu={handleContextMenu}
          onCardClick={handleCardClick}
          onCanvasClick={handleCanvasClick}
          onCanvasMouseDown={handleCanvasMouseDown}
          onCanvasMouseMove={handleCanvasMouseMove}
          onCanvasMouseUp={handleCanvasMouseUp}
          onUpdateFolder={(id, updates) => updateFolder.mutate({ id, ...updates })}
          onUpdateSnippet={(id, updates) => updateSnippet.mutate({ id, ...updates })}
        />
      </div>

      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        projectSettings={settings}
        onSaveSettings={async (newSettings) => {
          await updateSettings(newSettings);
          toast({
            title: "Settings Saved",
            description: "Your settings have been updated successfully.",
          });
        }}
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
          onRename={() => {
            // Start editing the item in the sidebar
            if (contextMenu.item && contextMenu.type === 'folder') {
              const folder = contextMenu.item as Folder;
              const newName = prompt('Rename folder:', folder.name);
              if (newName && newName !== folder.name) {
                updateFolder.mutate({ id: folder.id, name: newName });
              }
            }
            setContextMenu(null);
          }}
          onAddFolder={() => {
            if (contextMenu.type === 'folder' && contextMenu.item) {
              createFolder.mutate({
                projectId,
                parentId: contextMenu.item.id,
                name: "New Folder",
                position: folders?.filter(f => f.parentId === contextMenu.item.id).length || 0,
              });
            }
            setContextMenu(null);
          }}
          onAddSnippet={() => {
            if (contextMenu.type === 'folder' && contextMenu.item) {
              createSnippet.mutate({
                projectId,
                folderId: contextMenu.item.id,
                title: "New Snippet",
                content: "",
                position: snippets?.filter(s => s.folderId === contextMenu.item.id).length || 0,
              });
            }
            setContextMenu(null);
          }}
          onImport={() => {
            if (contextMenu.type === 'folder' && contextMenu.item) {
              const folderId = contextMenu.item.id;
              // Create file input for import
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = '.txt,.md';
              input.onchange = async (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                  await handleImport(file, '[SO]', folderId);
                }
              };
              input.click();
            }
            setContextMenu(null);
          }}
          onExport={async () => {
            if (contextMenu.type === 'folder' && contextMenu.item) {
              const folderId = contextMenu.item.id;
              const folderName = (contextMenu.item as Folder).name;
              
              try {
                const response = await fetch(`/api/projects/${projectId}/folders/${folderId}/export`);
                
                if (!response.ok) throw new Error('Export failed');
                
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${folderName}.txt`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                toast({
                  title: "Export successful",
                  description: `Exported folder "${folderName}" contents.`,
                });
              } catch (error) {
                toast({
                  title: "Export failed",
                  description: "Failed to export folder contents.",
                  variant: "destructive",
                });
              }
            }
            setContextMenu(null);
          }}
          onMove={() => {
            if (contextMenu.item && contextMenu.type) {
              setFolderSelector({
                x: contextMenu.x,
                y: contextMenu.y,
                item: contextMenu.item,
                type: contextMenu.type,
              });
            }
            setContextMenu(null);
          }}
          onChangeColor={() => {
            if (contextMenu.item && contextMenu.type) {
              setColorPicker({
                x: contextMenu.x,
                y: contextMenu.y,
                item: contextMenu.item,
                type: contextMenu.type,
              });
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

      {colorPicker && (
        <ColorPicker
          x={colorPicker.x}
          y={colorPicker.y}
          currentColor={colorPicker.type === 'snippet' 
            ? (colorPicker.item as Snippet).color 
            : (colorPicker.item as Folder).color || '#3B82F6'
          }
          colorPalette={settings.colorPalette}
          onSelectColor={(color) => {
            if (colorPicker.type === 'folder') {
              updateFolder.mutate({ id: colorPicker.item.id, color });
            } else {
              updateSnippet.mutate({ id: colorPicker.item.id, color });
            }
            toast({
              title: "Color Changed",
              description: "Item color has been updated.",
            });
          }}
          onClose={() => setColorPicker(null)}
        />
      )}

      {folderSelector && folders && (
        <FolderSelector
          x={folderSelector.x}
          y={folderSelector.y}
          folders={folders}
          currentFolderId={folderSelector.type === 'folder' 
            ? (folderSelector.item as Folder).id 
            : (folderSelector.item as Snippet).folderId
          }
          onSelectFolder={(targetFolderId) => {
            handleMoveItem(folderSelector.item, targetFolderId, 0);
            setFolderSelector(null);
          }}
          onClose={() => setFolderSelector(null)}
        />
      )}
    </div>
  );
}
