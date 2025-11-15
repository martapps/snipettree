import { useState, useCallback, useRef } from "react";
import { useDrop } from "react-dnd";
import SnippetCard from "./SnippetCard";
import FolderCard from "./FolderCard";
import type { Folder, Snippet } from "@shared/schema";
import type { CardSizeKey } from "@shared/constants";
import { CARD_SIZES, FOLDER_SIZE_RATIO } from "@shared/constants";

interface CanvasProps {
  folders?: Folder[];
  snippets?: Snippet[];
  selectedFolder: Folder | null;
  selectedSnippet: Snippet | null;
  selectedItemIds: Set<string>;
  zoom: number;
  gridMode?: boolean;
  gridSize?: number;
  snapToGrid?: boolean;
  cardSize?: CardSizeKey;
  lassoStart?: { x: number; y: number } | null;
  lassoEnd?: { x: number; y: number } | null;
  isLassoing?: boolean;
  onFolderOpen: (folder: Folder) => void;
  onSnippetEdit: (snippet: Snippet) => void;
  onContextMenu: (e: React.MouseEvent, item: Folder | Snippet, type: 'folder' | 'snippet') => void;
  onCardClick: (e: React.MouseEvent, id: number, type: 'folder' | 'snippet') => void;
  onCanvasClick: () => void;
  onCanvasMouseDown?: (e: React.MouseEvent) => void;
  onCanvasMouseMove?: (e: React.MouseEvent) => void;
  onCanvasMouseUp?: (e: React.MouseEvent) => void;
  onUpdateFolder: (id: number, updates: Partial<Folder>) => void;
  onUpdateSnippet: (id: number, updates: Partial<Snippet>) => void;
}

export default function Canvas({
  folders = [],
  snippets = [],
  selectedFolder,
  selectedSnippet,
  selectedItemIds,
  zoom,
  gridMode = false,
  gridSize = 20,
  snapToGrid = true,
  cardSize = 'normal',
  lassoStart = null,
  lassoEnd = null,
  isLassoing = false,
  onFolderOpen,
  onSnippetEdit,
  onContextMenu,
  onCardClick,
  onCanvasClick,
  onCanvasMouseDown,
  onCanvasMouseMove,
  onCanvasMouseUp,
  onUpdateFolder,
  onUpdateSnippet,
}: CanvasProps) {
  const snippetSize = CARD_SIZES[cardSize];
  const folderWidth = Math.round(snippetSize.width * FOLDER_SIZE_RATIO);
  const folderHeight = Math.round(snippetSize.height * FOLDER_SIZE_RATIO);
  const [draggedItem, setDraggedItem] = useState<{ id: number; type: 'folder' | 'snippet' } | null>(null);
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);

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
  const [{ isOver }, drop] = useDrop({
    accept: ['snippet', 'folder'],
    hover: (item: { id: number; type: 'folder' | 'snippet' }, monitor) => {
      const offset = monitor.getSourceClientOffset();
      if (offset && canvasRef.current) {
        const canvasRect = canvasRef.current.getBoundingClientRect();
        const x = (offset.x - canvasRect.left) / (zoom / 100);
        const y = (offset.y - canvasRect.top) / (zoom / 100);
        
        // Snap to grid if enabled
        const finalX = snapToGrid ? Math.round(x / gridSize) * gridSize : x;
        const finalY = snapToGrid ? Math.round(y / gridSize) * gridSize : y;
        
        setDragPosition({ x: finalX, y: finalY });
      }
    },
    drop: (item: { id: number; type: 'folder' | 'snippet' }, monitor) => {
      // Only handle drops that are directly over the canvas drop zone
      if (!monitor.isOver({ shallow: true })) {
        setDraggedItem(null);
        setDragPosition(null);
        return;
      }
      
      let finalX: number;
      let finalY: number;
      
      if (dragPosition) {
        // Use the pre-calculated drag position which is already grid-aligned
        finalX = dragPosition.x;
        finalY = dragPosition.y;
      } else {
        // Fallback: calculate position on drop (for quick drops without hover)
        const offset = monitor.getSourceClientOffset();
        if (offset && canvasRef.current) {
          const canvasRect = canvasRef.current.getBoundingClientRect();
          const x = (offset.x - canvasRect.left) / (zoom / 100);
          const y = (offset.y - canvasRect.top) / (zoom / 100);
          
          // Snap to grid if enabled
          finalX = snapToGrid ? Math.round(x / gridSize) * gridSize : x;
          finalY = snapToGrid ? Math.round(y / gridSize) * gridSize : y;
        } else {
          setDraggedItem(null);
          setDragPosition(null);
          return; // Cannot calculate position, abort
        }
      }
      
      // Clamp to canvas bounds to prevent negative or extremely large positions
      finalX = Math.max(0, Math.min(finalX, 10000));
      finalY = Math.max(0, Math.min(finalY, 10000));
      
      if (item.type === 'folder') {
        onUpdateFolder(item.id, { canvasX: finalX, canvasY: finalY });
      } else {
        onUpdateSnippet(item.id, { canvasX: finalX, canvasY: finalY });
      }
      
      setDraggedItem(null);
      setDragPosition(null);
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
      {/* Infinite Canvas */}
      <div 
        ref={useCallback((node: HTMLDivElement | null) => {
          canvasRef.current = node;
          drop(node);
        }, [drop])}
        onClick={onCanvasClick}
        onMouseDown={onCanvasMouseDown}
        onMouseMove={onCanvasMouseMove}
        onMouseUp={onCanvasMouseUp}
        className={`flex-1 overflow-auto corkboard-texture relative ${
          gridMode ? 'canvas-grid' : ''
        }`}
        style={{
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top left',
          cursor: isLassoing ? 'crosshair' : 'default',
          ...(gridMode && {
            backgroundImage: `
              linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: `${gridSize}px ${gridSize}px`,
          }),
        }}
        data-testid="canvas-background"
      >
        <div className="min-w-full min-h-full p-8" style={{ width: '200%', height: '200%' }}>
          {/* Render Folders */}
          {visibleFolders.map((folder) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              onOpen={onFolderOpen}
              onContextMenu={onContextMenu}
              onClick={onCardClick}
              onDrag={handleItemDrag}
              isDragging={draggedItem?.id === folder.id && draggedItem?.type === 'folder'}
              isSelected={selectedItemIds.has(`folder-${folder.id}`)}
              cardSize={cardSize}
            />
          ))}
          
          {/* Render Snippets */}
          {visibleSnippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              onEdit={onSnippetEdit}
              onContextMenu={onContextMenu}
              onClick={onCardClick}
              onDrag={handleItemDrag}
              isDragging={draggedItem?.id === snippet.id && draggedItem?.type === 'snippet'}
              isSelected={selectedItemIds.has(`snippet-${snippet.id}`) || selectedSnippet?.id === snippet.id}
              cardSize={cardSize}
            />
          ))}
          
          {/* Drag Placeholder - shows where item will be dropped */}
          {draggedItem && dragPosition && isOver && (
            <>
              {/* Dotted rectangle placeholder */}
              <div
                className="absolute border-2 border-dashed border-blue-400 bg-blue-50 bg-opacity-20 pointer-events-none rounded transition-all duration-75"
                style={{
                  left: `${dragPosition.x}px`,
                  top: `${dragPosition.y}px`,
                  width: draggedItem.type === 'folder' ? `${folderWidth}px` : `${snippetSize.width}px`,
                  height: draggedItem.type === 'folder' ? `${folderHeight}px` : `${snippetSize.height}px`,
                }}
                data-testid="drag-placeholder"
              />
              
              {/* Location indicator bar */}
              <div
                className="absolute bg-blue-600 text-white text-xs px-2 py-1 rounded shadow-lg pointer-events-none z-50"
                style={{
                  left: `${dragPosition.x}px`,
                  top: `${dragPosition.y - 28}px`,
                }}
                data-testid="drag-location-indicator"
              >
                Drop at ({Math.round(dragPosition.x)}, {Math.round(dragPosition.y)})
              </div>
            </>
          )}
          
          {/* Lasso Selection Rectangle - coordinates are in canvas space */}
          {isLassoing && lassoStart && lassoEnd && (
            <div
              className="absolute border-2 border-blue-500 bg-blue-100 bg-opacity-20 pointer-events-none z-50"
              style={{
                left: `${Math.min(lassoStart.x, lassoEnd.x)}px`,
                top: `${Math.min(lassoStart.y, lassoEnd.y)}px`,
                width: `${Math.abs(lassoEnd.x - lassoStart.x)}px`,
                height: `${Math.abs(lassoEnd.y - lassoStart.y)}px`,
              }}
              data-testid="lasso-rectangle"
            />
          )}
        </div>
      </div>
      
      {/* Canvas Status Bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-4">
          <span>{itemCount} items on canvas</span>
          <span data-testid="selected-count">{selectedItemIds.size} selected</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Zoom: {zoom}%</span>
          <span>Snap: {snapToGrid ? 'On' : 'Off'}</span>
        </div>
      </div>
    </main>
  );
}
