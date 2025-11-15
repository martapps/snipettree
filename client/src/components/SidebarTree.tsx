import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { 
  Folder, 
  FolderOpen, 
  FileText, 
  ChevronRight,
  ChevronDown,
  ChevronLeft, 
  Plus,
  FolderPlus,
  MoreVertical
} from "lucide-react";
import { useDrag, useDrop } from 'react-dnd';
import type { Folder as FolderType, Snippet } from "@shared/schema";

interface SidebarTreeProps {
  folders?: FolderType[];
  snippets?: Snippet[];
  selectedFolder: FolderType | null;
  selectedSnippet: Snippet | null;
  onFolderSelect: (folder: FolderType) => void;
  onSnippetSelect: (snippet: Snippet) => void;
  onFolderOpen: (folder: FolderType) => void;
  onContextMenu: (e: React.MouseEvent, item: FolderType | Snippet, type: 'folder' | 'snippet') => void;
  onCreateFolder: (parentId?: number) => void;
  onCreateSnippet: (folderId?: number) => void;
  onUpdateFolder: (id: number, updates: Partial<FolderType>) => void;
  onUpdateSnippet: (id: number, updates: Partial<Snippet>) => void;
  onDeleteFolder: (id: number) => void;
  onDeleteSnippet: (id: number) => void;
  onMoveItem: (item: FolderType | Snippet, targetFolderId: number | null, position: number) => void;
  insertionLineColor?: string;
}

// Drag item type
interface DragItem {
  item: FolderType | Snippet;
  type: 'folder' | 'snippet';
}

// Drop target info
interface DropTarget {
  parentId: number | null;
  position: number;
  type: 'before' | 'after' | 'into';
}

export default function SidebarTree({
  folders = [],
  snippets = [],
  selectedFolder,
  selectedSnippet,
  onFolderSelect,
  onSnippetSelect,
  onFolderOpen,
  onContextMenu,
  onCreateFolder,
  onCreateSnippet,
  onUpdateFolder,
  onUpdateSnippet,
  onDeleteFolder,
  onDeleteSnippet,
  onMoveItem,
  insertionLineColor = '#3B82F6',
}: SidebarTreeProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());
  const [editingItem, setEditingItem] = useState<{ id: number; type: 'folder' | 'snippet'; value: string } | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  // Toggle folder expansion
  const toggleFolder = (folderId: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  // Start editing an item
  const startEditing = (item: FolderType | Snippet, type: 'folder' | 'snippet') => {
    const name = type === 'folder' ? (item as FolderType).name : (item as Snippet).title;
    setEditingItem({ id: item.id, type, value: name });
    setTimeout(() => editInputRef.current?.focus(), 0);
  };

  // Save edit
  const saveEdit = () => {
    if (!editingItem || !editingItem.value.trim()) {
      cancelEdit();
      return;
    }
    
    if (editingItem.type === 'folder') {
      onUpdateFolder(editingItem.id, { name: editingItem.value });
    } else {
      onUpdateSnippet(editingItem.id, { title: editingItem.value });
    }
    setEditingItem(null);
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingItem(null);
  };

  // Handle key down in edit input
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  // Get color class for snippet
  const getColorClass = (color: string) => {
    const colorMap = {
      '#3B82F6': 'text-blue-500',
      '#10B981': 'text-green-500',
      '#8B5CF6': 'text-purple-500',
      '#F59E0B': 'text-orange-500',
      '#EF4444': 'text-red-500',
      '#8B4513': 'text-amber-700',
    };
    return colorMap[color as keyof typeof colorMap] || 'text-blue-500';
  };

  // Tree item component
  const TreeItem = ({ 
    item, 
    type, 
    depth = 0,
    parentId = null,
    position
  }: { 
    item: FolderType | Snippet; 
    type: 'folder' | 'snippet'; 
    depth?: number;
    parentId?: number | null;
    position: number;
  }) => {
    const [{ isDragging }, drag] = useDrag({
      type: 'tree-item',
      item: (): DragItem => ({ item, type }),
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    });

    // Drop zone for before this item
    const [{ isOverBefore }, dropBefore] = useDrop({
      accept: 'tree-item',
      hover: () => {
        setDropTarget({ parentId, position, type: 'before' });
      },
      drop: (draggedItem: DragItem) => {
        if (draggedItem.item.id === item.id) return;
        
        // Calculate new position - before current item
        const targetFolderId = parentId;
        const targetPosition = position;
        
        onMoveItem(draggedItem.item, targetFolderId, targetPosition);
        setDropTarget(null);
      },
      collect: (monitor) => ({
        isOverBefore: monitor.isOver(),
      }),
    });

    // Drop zone for after this item
    const [{ isOverAfter }, dropAfter] = useDrop({
      accept: 'tree-item',
      hover: () => {
        setDropTarget({ parentId, position: position + 1, type: 'after' });
      },
      drop: (draggedItem: DragItem) => {
        if (draggedItem.item.id === item.id) return;
        
        // Calculate new position - after current item
        const targetFolderId = parentId;
        const targetPosition = position + 1;
        
        onMoveItem(draggedItem.item, targetFolderId, targetPosition);
        setDropTarget(null);
      },
      collect: (monitor) => ({
        isOverAfter: monitor.isOver(),
      }),
    });

    // Drop zone for into folder (folders only)
    const [{ isOverInto, canDropInto }, dropInto] = useDrop({
      accept: 'tree-item',
      canDrop: (draggedItem: DragItem) => {
        // Can't drop on itself or if not a folder
        if (type !== 'folder') return false;
        if (draggedItem.item.id === item.id) return false;
        
        // Can't drop a folder into its own child
        if ('parentId' in draggedItem.item) {
          const checkCircular = (folderId: number): boolean => {
            const children = folders.filter(f => f.parentId === folderId);
            for (const child of children) {
              if (child.id === item.id) return true;
              if (checkCircular(child.id)) return true;
            }
            return false;
          };
          return !checkCircular(draggedItem.item.id);
        }
        
        return true;
      },
      drop: (draggedItem: DragItem) => {
        if (type !== 'folder') return;
        
        // Move item into this folder
        const isFolder = 'parentId' in draggedItem.item;
        
        if (isFolder) {
          const existingFolders = folders.filter(f => f.parentId === item.id);
          onMoveItem(draggedItem.item, item.id, existingFolders.length);
        } else {
          const existingSnippets = snippets.filter(s => s.folderId === item.id);
          const folderCount = folders.filter(f => f.parentId === item.id).length;
          onMoveItem(draggedItem.item, item.id, folderCount + existingSnippets.length);
        }
        
        // Expand the folder to show the moved item
        const newExpanded = new Set(expandedFolders);
        newExpanded.add(item.id);
        setExpandedFolders(newExpanded);
      },
      collect: (monitor) => ({
        isOverInto: monitor.isOver() && monitor.canDrop(),
        canDropInto: monitor.canDrop(),
      }),
    });

    const isSelected = type === 'folder' 
      ? selectedFolder?.id === item.id
      : selectedSnippet?.id === item.id;

    const isEditing = editingItem?.id === item.id && editingItem?.type === type;

    // For folders
    if (type === 'folder') {
      const folder = item as FolderType;
      const isExpanded = expandedFolders.has(folder.id);
      const childFolders = folders.filter(f => f.parentId === folder.id).sort((a, b) => a.position - b.position);
      const folderSnippets = snippets.filter(s => s.folderId === folder.id).sort((a, b) => a.position - b.position);
      const hasChildren = childFolders.length > 0 || folderSnippets.length > 0;

      return (
        <div key={`folder-${folder.id}`}>
          {/* Drop zone before */}
          <div 
            ref={dropBefore} 
            className="h-1 relative"
            onDragLeave={() => setDropTarget(null)}
          >
            {dropTarget?.parentId === parentId && dropTarget?.position === position && dropTarget?.type === 'before' && (
              <div 
                className="absolute inset-x-0 h-1 rounded-full shadow-md transition-all duration-150 animate-pulse" 
                style={{ 
                  backgroundColor: insertionLineColor,
                  marginLeft: `${depth * 16 + 8}px`,
                  marginRight: '8px',
                  boxShadow: `0 0 8px ${insertionLineColor}80`
                }} 
              />
            )}
          </div>

          {/* Folder item container */}
          <div className="relative">
            <div
              ref={(node) => {
                if (node) {
                  drag(node);
                  dropInto(node);
                }
              }}
              className={`group flex items-center py-1 px-2 rounded cursor-pointer transition-all duration-200 ${
                isSelected ? 'bg-blue-100' : 'hover:bg-gray-100'
              } ${isDragging ? 'opacity-50' : ''} ${
                isOverInto ? 'bg-blue-200 ring-2 ring-blue-500 shadow-lg transform scale-[1.02]' : ''
              }`}
              style={{ paddingLeft: `${depth * 16 + 8}px` }}
              onClick={(e) => {
                e.stopPropagation();
                onFolderSelect(folder);
              }}
              onDoubleClick={() => onFolderOpen(folder)}
              onContextMenu={(e) => onContextMenu(e, folder, 'folder')}
            >
            <div
              className="p-0.5 hover:bg-gray-200 rounded mr-1 cursor-pointer"
              onClick={(e) => toggleFolder(folder.id, e)}
            >
              {hasChildren ? (
                isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
              ) : (
                <div className="w-3 h-3" />
              )}
            </div>
            
            {isExpanded ? (
              <FolderOpen className="w-4 h-4 text-amber-600 mr-2 flex-shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-amber-600 mr-2 flex-shrink-0" />
            )}
            
            {isEditing ? (
              <Input
                ref={editInputRef}
                value={editingItem.value}
                onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                onKeyDown={handleKeyDown}
                onBlur={(e) => {
                  // Don't save if clicking within the same input
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    saveEdit();
                  }
                }}
                className="flex-1 h-6 text-sm px-1"
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
            ) : (
              <span 
                className="text-sm font-medium text-gray-700 flex-1 truncate select-none hover:underline"
                onClick={(e) => {
                  e.stopPropagation();
                  startEditing(folder, 'folder');
                }}
              >
                {folder.name}
              </span>
            )}
            
            <div
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-opacity cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onContextMenu(e as any, folder, 'folder');
              }}
            >
              <MoreVertical className="w-3 h-3" />
            </div>
            </div>
            
            {/* Visual drop indicator overlay */}
            {isOverInto && (
              <div className="absolute inset-0 bg-blue-500 bg-opacity-10 rounded pointer-events-none" 
                   style={{ marginLeft: `${depth * 16 + 4}px`, marginRight: '4px' }}>
                <div className="h-full flex items-center justify-center">
                  <span className="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                    Drop to move into folder
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Children */}
          {isExpanded && hasChildren && (
            <div>
              {childFolders.map((childFolder, index) => (
                <TreeItem 
                  key={`folder-${childFolder.id}`}
                  item={childFolder} 
                  type="folder" 
                  depth={depth + 1} 
                  parentId={folder.id}
                  position={index}
                />
              ))}
              {folderSnippets.map((snippet, index) => (
                <TreeItem 
                  key={`snippet-${snippet.id}`}
                  item={snippet} 
                  type="snippet" 
                  depth={depth + 1} 
                  parentId={folder.id}
                  position={childFolders.length + index}
                />
              ))}
            </div>
          )}

          {/* Drop zone after */}
          <div 
            ref={dropAfter} 
            className="h-1 relative"
            onDragLeave={() => setDropTarget(null)}
          >
            {dropTarget?.parentId === parentId && dropTarget?.position === position + 1 && dropTarget?.type === 'after' && (
              <div 
                className="absolute inset-x-0 h-1 rounded-full shadow-md transition-all duration-150 animate-pulse" 
                style={{ 
                  backgroundColor: insertionLineColor,
                  marginLeft: `${depth * 16 + 8}px`,
                  marginRight: '8px',
                  boxShadow: `0 0 8px ${insertionLineColor}80`
                }} 
              />
            )}
          </div>
        </div>
      );
    } 
    
    // For snippets
    else {
      const snippet = item as Snippet;
      
      return (
        <div key={`snippet-${snippet.id}`}>
          {/* Drop zone before */}
          <div 
            ref={dropBefore} 
            className="h-1 relative"
            onDragLeave={() => setDropTarget(null)}
          >
            {dropTarget?.parentId === parentId && dropTarget?.position === position && dropTarget?.type === 'before' && (
              <div 
                className="absolute inset-x-0 h-1 rounded-full shadow-md transition-all duration-150 animate-pulse" 
                style={{ 
                  backgroundColor: insertionLineColor,
                  marginLeft: `${depth * 16 + 8 + 20}px`,
                  marginRight: '8px',
                  boxShadow: `0 0 8px ${insertionLineColor}80`
                }} 
              />
            )}
          </div>

          {/* Snippet item */}
          <div
            ref={drag}
            className={`group flex items-center py-1 px-2 rounded cursor-pointer transition-colors ${
              isSelected ? 'bg-blue-100' : 'hover:bg-gray-100'
            } ${isDragging ? 'opacity-50' : ''}`}
            style={{ paddingLeft: `${depth * 16 + 8 + 20}px` }}
            onClick={() => onSnippetSelect(snippet)}
            onContextMenu={(e) => onContextMenu(e, snippet, 'snippet')}
          >
            <FileText className={`w-4 h-4 ${getColorClass(snippet.color)} mr-2 flex-shrink-0`} />
            
            {isEditing ? (
              <Input
                ref={editInputRef}
                value={editingItem.value}
                onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                onKeyDown={handleKeyDown}
                onBlur={(e) => {
                  // Don't save if clicking within the same input
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    saveEdit();
                  }
                }}
                className="flex-1 h-6 text-sm px-1"
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
            ) : (
              <span 
                className="text-sm text-gray-700 flex-1 truncate select-none hover:underline"
                onClick={(e) => {
                  e.stopPropagation();
                  startEditing(snippet, 'snippet');
                }}
              >
                {snippet.title}
              </span>
            )}
            
            <div
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition-opacity cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onContextMenu(e as any, snippet, 'snippet');
              }}
            >
              <MoreVertical className="w-3 h-3" />
            </div>
          </div>

          {/* Drop zone after */}
          <div 
            ref={dropAfter} 
            className="h-1 relative"
            onDragLeave={() => setDropTarget(null)}
          >
            {dropTarget?.parentId === parentId && dropTarget?.position === position + 1 && dropTarget?.type === 'after' && (
              <div 
                className="absolute inset-x-0 h-1 rounded-full shadow-md transition-all duration-150 animate-pulse" 
                style={{ 
                  backgroundColor: insertionLineColor,
                  marginLeft: `${depth * 16 + 8 + 20}px`,
                  marginRight: '8px',
                  boxShadow: `0 0 8px ${insertionLineColor}80`
                }} 
              />
            )}
          </div>
        </div>
      );
    }
  };

  // Build root items
  const rootFolders = folders.filter(f => f.parentId === null).sort((a, b) => a.position - b.position);
  const rootSnippets = snippets.filter(s => !s.folderId).sort((a, b) => a.position - b.position);

  if (collapsed) {
    return (
      <aside className="w-12 bg-white border-r border-gray-200 flex flex-col items-center pt-4">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setCollapsed(false)}
        >
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Button>
      </aside>
    );
  }

  return (
    <aside className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-sm">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Project Structure</h2>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setCollapsed(true)}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      {/* Tree Navigation */}
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-0">
          {/* Root items */}
          {rootFolders.map((folder, index) => (
            <TreeItem 
              key={`folder-${folder.id}`}
              item={folder} 
              type="folder" 
              position={index}
            />
          ))}
          {rootSnippets.map((snippet, index) => (
            <TreeItem 
              key={`snippet-${snippet.id}`}
              item={snippet} 
              type="snippet" 
              position={rootFolders.length + index}
            />
          ))}
        </div>
      </ScrollArea>
      
      {/* Sidebar Actions */}
      <div className="border-t border-gray-100 p-3">
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
            onClick={() => onCreateFolder(selectedFolder?.id)}
          >
            <FolderPlus className="w-4 h-4 mr-1" />
            Add Folder
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
            onClick={() => onCreateSnippet(selectedFolder?.id)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Snippet
          </Button>
        </div>
      </div>
    </aside>
  );
}