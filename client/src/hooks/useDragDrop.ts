import { useDrop, useDrag } from "react-dnd";
import { useCallback } from "react";

export interface DragItem {
  id: number;
  type: 'snippet' | 'folder';
}

export function useDragDrop(
  id: number,
  type: 'snippet' | 'folder',
  onDrop?: (item: DragItem, targetId: number) => void
) {
  const [{ isDragging }, drag] = useDrag({
    type,
    item: () => ({ id, type }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver, canDrop }, drop] = useDrop({
    accept: ['snippet', 'folder'],
    drop: (item: DragItem) => {
      if (onDrop && item.id !== id) {
        onDrop(item, id);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  return {
    drag,
    drop,
    isDragging,
    isOver,
    canDrop,
  };
}
