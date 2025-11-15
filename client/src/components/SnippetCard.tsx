import { useDrag } from "react-dnd";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Edit } from "lucide-react";
import type { Snippet } from "@shared/schema";
import type { CardSizeKey } from "@shared/constants";
import { CARD_SIZES } from "@shared/constants";

interface SnippetCardProps {
  snippet: Snippet;
  onEdit: (snippet: Snippet) => void;
  onContextMenu: (e: React.MouseEvent, snippet: Snippet, type: 'snippet') => void;
  onClick: (e: React.MouseEvent, id: number, type: 'folder' | 'snippet') => void;
  onDrag: (id: number, type: 'snippet') => void;
  isDragging: boolean;
  isSelected?: boolean;
  cardSize?: CardSizeKey;
}

export default function SnippetCard({
  snippet,
  onEdit,
  onContextMenu,
  onClick,
  onDrag,
  isDragging,
  isSelected = false,
  cardSize = 'normal',
}: SnippetCardProps) {
  const { width, height } = CARD_SIZES[cardSize];
  const [{ opacity }, drag] = useDrag({
    type: 'snippet',
    item: () => {
      onDrag(snippet.id, 'snippet');
      return { id: snippet.id, type: 'snippet' };
    },
    collect: (monitor) => ({
      opacity: monitor.isDragging() ? 0.7 : 1,
    }),
  });

  const borderColorClass = {
    '#3B82F6': 'border-blue-400',
    '#10B981': 'border-green-400',
    '#8B5CF6': 'border-purple-400',
    '#F59E0B': 'border-orange-400',
    '#EF4444': 'border-red-400',
  }[snippet.color || '#3B82F6'] || 'border-blue-400';

  const badgeColorClass = {
    '#3B82F6': 'bg-blue-100 text-blue-700',
    '#10B981': 'bg-green-100 text-green-700',
    '#8B5CF6': 'bg-purple-100 text-purple-700',
    '#F59E0B': 'bg-orange-100 text-orange-700',
    '#EF4444': 'bg-red-100 text-red-700',
  }[snippet.color || '#3B82F6'] || 'bg-blue-100 text-blue-700';

  return (
    <div
      ref={drag}
      className="absolute"
      style={{
        left: snippet.canvasX || 0,
        top: snippet.canvasY || 0,
        opacity,
        transform: isDragging ? 'rotate(5deg)' : 'none',
      }}
    >
      <Card 
        className={`snippet-card cursor-pointer border-l-4 ${borderColorClass} hover:shadow-lg transition-all ${
          isSelected ? 'ring-2 ring-blue-500 shadow-xl scale-105' : ''
        }`}
        style={{ width: `${width}px`, height: `${height}px` }}
        onClick={(e) => onClick(e, snippet.id, 'snippet')}
        onDoubleClick={() => onEdit(snippet)}
        onContextMenu={(e) => onContextMenu(e, snippet, 'snippet')}
        data-testid={`snippet-card-${snippet.id}`}
      >
        <div className="p-4 h-full flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-800 text-sm truncate">
              {snippet.title}
            </span>
            <Badge className={`text-xs ${badgeColorClass}`}>
              {snippet.pageNumber}
            </Badge>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <div className="text-xs text-gray-600 leading-relaxed line-clamp-6">
              {snippet.preview}
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
            <span className="text-xs text-gray-400">
              {snippet.wordCount} words
            </span>
            <div className="flex items-center space-x-1">
              <Edit className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-400">
                {snippet.updatedAt ? new Date(snippet.updatedAt).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                }) : '--:--'}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
