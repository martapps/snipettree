import { useDrag } from "react-dnd";
import { Card } from "@/components/ui/card";
import { Folder } from "lucide-react";
import type { Folder as FolderType } from "@shared/schema";

interface FolderCardProps {
  folder: FolderType;
  onOpen: (folder: FolderType) => void;
  onContextMenu: (e: React.MouseEvent, folder: FolderType, type: 'folder') => void;
  onDrag: (id: number, type: 'folder') => void;
  isDragging: boolean;
}

export default function FolderCard({
  folder,
  onOpen,
  onContextMenu,
  onDrag,
  isDragging,
}: FolderCardProps) {
  const [{ opacity }, drag] = useDrag({
    type: 'folder',
    item: () => {
      onDrag(folder.id, 'folder');
      return { id: folder.id, type: 'folder' };
    },
    collect: (monitor) => ({
      opacity: monitor.isDragging() ? 0.7 : 1,
    }),
  });

  return (
    <div
      ref={drag}
      className="absolute"
      style={{
        left: folder.canvasX || 0,
        top: folder.canvasY || 0,
        opacity,
        transform: isDragging ? 'rotate(5deg)' : 'none',
      }}
    >
      <Card 
        className="w-48 h-32 snippet-card cursor-pointer hover:shadow-lg transition-all"
        onDoubleClick={() => onOpen(folder)}
        onContextMenu={(e) => onContextMenu(e, folder, 'folder')}
      >
        <div className="p-4 h-full flex flex-col">
          <div className="flex items-center space-x-2 mb-2">
            <Folder className="w-5 h-5 text-cork-500" />
            <span className="font-semibold text-gray-800 text-sm truncate">
              {folder.name}
            </span>
          </div>
          
          <div className="text-xs text-gray-500 mb-2">
            0 items {/* TODO: Calculate actual item count */}
          </div>
          
          <div className="flex-1 bg-gray-50 rounded-md p-2">
            <div className="grid grid-cols-3 gap-1">
              <div className="w-full h-3 bg-blue-200 rounded-sm"></div>
              <div className="w-full h-3 bg-green-200 rounded-sm"></div>
              <div className="w-full h-3 bg-purple-200 rounded-sm"></div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
