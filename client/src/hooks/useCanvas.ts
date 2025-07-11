import { useState, useCallback } from "react";

export interface CanvasState {
  zoom: number;
  panX: number;
  panY: number;
  selectedItems: number[];
  draggedItem: { id: number; type: 'folder' | 'snippet' } | null;
}

export function useCanvas() {
  const [state, setState] = useState<CanvasState>({
    zoom: 100,
    panX: 0,
    panY: 0,
    selectedItems: [],
    draggedItem: null,
  });

  const setZoom = useCallback((zoom: number) => {
    setState(prev => ({ ...prev, zoom: Math.max(10, Math.min(250, zoom)) }));
  }, []);

  const setPan = useCallback((panX: number, panY: number) => {
    setState(prev => ({ ...prev, panX, panY }));
  }, []);

  const setSelectedItems = useCallback((items: number[]) => {
    setState(prev => ({ ...prev, selectedItems: items }));
  }, []);

  const setDraggedItem = useCallback((item: { id: number; type: 'folder' | 'snippet' } | null) => {
    setState(prev => ({ ...prev, draggedItem: item }));
  }, []);

  const zoomIn = useCallback(() => {
    setZoom(state.zoom + 25);
  }, [state.zoom, setZoom]);

  const zoomOut = useCallback(() => {
    setZoom(state.zoom - 25);
  }, [state.zoom, setZoom]);

  return {
    ...state,
    setZoom,
    setPan,
    setSelectedItems,
    setDraggedItem,
    zoomIn,
    zoomOut,
  };
}
