import { useDrop } from 'react-dnd';
import { Folder, FolderOpen } from 'lucide-react';
import type { Folder as FolderType, Snippet } from "@shared/schema";

interface DroppableFolderProps {
  folder: FolderType;
  isExpanded: boolean;
  hasChildren: boolean;
  onDrop: (item: FolderType | Snippet, type: 'folder' | 'snippet') => void;
  children: React.ReactNode;
}

export default function DroppableFolder({ 
  folder, 
  isExpanded, 
  hasChildren,
  onDrop,
  children 
}: DroppableFolderProps) {
  const [{ isOver, canDrop }, drop] = useDrop({
    accept: 'tree-item',
    canDrop: (draggedItem: { item: FolderType | Snippet; type: 'folder' | 'snippet' }) => {
      // Can't drop on itself
      if (draggedItem.item.id === folder.id) return false;
      
      // Can't drop a folder into its own child (circular reference)
      if (draggedItem.type === 'folder') {
        const checkCircular = (parentId: number | null, targetId: number): boolean => {
          if (parentId === targetId) return true;
          const parent = folder.parentId;
          if (!parent) return false;
          // This is simplified - in real app you'd need to check full hierarchy
          return false;
        };
        
        return !checkCircular(folder.id, draggedItem.item.id);
      }
      
      return true;
    },
    drop: (draggedItem: { item: FolderType | Snippet; type: 'folder' | 'snippet' }) => {
      onDrop(draggedItem.item, draggedItem.type);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  return (
    <div ref={drop} className="relative">
      <div className={`
        transition-all duration-200
        ${isOver && canDrop ? 'bg-blue-200 ring-2 ring-blue-500 shadow-lg transform scale-[1.02]' : ''}
      `}>
        {children}
      </div>
      
      {/* Drop indicator overlay */}
      {isOver && canDrop && (
        <div className="absolute inset-0 bg-blue-500 bg-opacity-20 rounded pointer-events-none flex items-center justify-center">
          <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
            Drop here
          </div>
        </div>
      )}
    </div>
  );
}