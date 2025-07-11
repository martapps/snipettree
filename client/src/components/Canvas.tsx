import { useState, useRef, useCallback } from "react";
import { useDrop } from "react-dnd";
import { Button } from "@/components/ui/button";
import { Grid, List, Plus } from "lucide-react";
import SnippetCard from "./SnippetCard";
import FolderCard from "./FolderCard";
import type { Folder, Snippet } from "@shared/schema";

interface CanvasProps {
  folders?: Folder[];
  snippets?: Snippet[];
  selectedFolder: Folder | null;
  selectedSnippet: Snippet | null;
  zoom: number;
  gridMode?: boolean;
  gridSize?: number;
  onFolderOpen: (folder: Folder) => void;
  onSnippetEdit: (snippet: Snippet) => void;
  onContextMenu: (e: React.MouseEvent, item: Folder | Snippet, type: 'folder' | 'snippet') => void;
  onUpdateFolder: (id: number, updates: Partial<Folder>) => void;
  onUpdateSnippet: (id: number, updates: Partial<Snippet>) => void;
}

export default function Canvas({
  folders = [],
  snippets = [],
  selectedFolder,
  selectedSnippet,
  zoom,
  gridMode = false,
  gridSize = 20,
  onFolderOpen,
  onSnippetEdit,
  onContextMenu,
  onUpdateFolder,
  onUpdateSnippet,
}: CanvasProps) {
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [draggedItem, setDraggedItem] = useState<{ id: number; type: 'folder' | 'snippet' } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Filter items based on selected folder OR selected snippet
  const visibleFolders = selectedFolder 
    ? folders.filter(f => f.parentId === selectedFolder.id)
    : folders.filter(f => !f.parentId);
  
  // If a snippet is selected, include it in visible snippets regardless of folder
  const visibleSnippets = (() => {
    let baseSnippets = selectedFolder
      ? snippets.filter(s => s.folderId === selectedFolder.id)
      : snippets.filter(s => !s.folderId);
    
    // Always include the selected snippet if it exists and isn't already visible
    if (selectedSnippet && !baseSnippets.find(s => s.id === selectedSnippet.id)) {
      baseSnippets = [...baseSnippets, selectedSnippet];
    }
    
    return baseSnippets;
  })();

  // Setup drop zone for the canvas
  const [, drop] = useDrop({
    accept: ['snippet', 'folder'],
    drop: (item: { id: number; type: 'folder' | 'snippet' }, monitor) => {
      if (!monitor.didDrop()) {
        const offset = monitor.getSourceClientOffset();
        if (offset && canvasRef.current) {
          const canvasRect = canvasRef.current.getBoundingClientRect();
          const x = (offset.x - canvasRect.left) / (zoom / 100);
          const y = (offset.y - canvasRect.top) / (zoom / 100);
          
          // Snap to grid if enabled
          const finalX = snapToGrid ? Math.round(x / gridSize) * gridSize : x;
          const finalY = snapToGrid ? Math.round(y / gridSize) * gridSize : y;
          
          if (item.type === 'folder') {
            onUpdateFolder(item.id, { canvasX: finalX, canvasY: finalY });
          } else {
            onUpdateSnippet(item.id, { canvasX: finalX, canvasY: finalY });
          }
        }
      }
      setDraggedItem(null);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  const handleItemDrag = useCallback((id: number, type: 'folder' | 'snippet') => {
    setDraggedItem({ id, type });
  }, []);

  const itemCount = visibleFolders.length + visibleSnippets.length;

  return (
    <main className="flex-1 flex flex-col overflow-hidden">
      {/* Canvas Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Canvas View</span>
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant={snapToGrid ? "default" : "outline"}
              onClick={() => setSnapToGrid(!snapToGrid)}
            >
              <Grid className="w-4 h-4 mr-1" />
              Snap
            </Button>
            <Button
              size="sm"
              variant="outline"
            >
              <Plus className="w-4 h-4 mr-1" />
              Insert
            </Button>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <span className="text-xs text-gray-500">{itemCount} items</span>
          {gridMode && (
            <span className="text-xs text-gray-500">Grid: {gridSize}px</span>
          )}
          <span className="text-xs text-gray-500">
            Snap: {snapToGrid ? 'On' : 'Off'}
          </span>
        </div>
      </div>
      
      {/* Infinite Canvas */}
      <div 
        ref={(node) => {
          canvasRef.current = node;
          drop(node);
        }}
        className={`flex-1 overflow-auto corkboard-texture relative ${
          gridMode ? 'canvas-grid' : ''
        }`}
        style={{
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top left',
          ...(gridMode && {
            backgroundImage: `
              linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: `${gridSize}px ${gridSize}px`,
          }),
        }}
      >
        <div className="min-w-full min-h-full p-8" style={{ width: '200%', height: '200%' }}>
          {/* Render Folders */}
          {visibleFolders.map((folder) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              onOpen={onFolderOpen}
              onContextMenu={onContextMenu}
              onDrag={handleItemDrag}
              isDragging={draggedItem?.id === folder.id && draggedItem?.type === 'folder'}
            />
          ))}
          
          {/* Render Snippets */}
          {visibleSnippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              onEdit={onSnippetEdit}
              onContextMenu={onContextMenu}
              onDrag={handleItemDrag}
              isDragging={draggedItem?.id === snippet.id && draggedItem?.type === 'snippet'}
              isSelected={selectedSnippet?.id === snippet.id}
            />
          ))}
        </div>
      </div>
      
      {/* Canvas Status Bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-4">
          <span>{itemCount} items on canvas</span>
          <span>{draggedItem ? '1 selected' : '0 selected'}</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Zoom: {zoom}%</span>
          {snapToGrid && <span>Snap: On</span>}
        </div>
      </div>
    </main>
  );
}
