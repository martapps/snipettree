import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Folder, 
  FolderOpen, 
  FileText, 
  ChevronLeft, 
  Plus,
  FolderPlus,
  Edit,
  Trash2,
  Move,
  Download,
  Upload
} from "lucide-react";
import { useDrag, useDrop } from 'react-dnd';
import type { Folder as FolderType, Snippet } from "@shared/schema";

interface SidebarProps {
  folders?: FolderType[];
  snippets?: Snippet[];
  selectedFolder: FolderType | null;
  selectedSnippet: Snippet | null;
  onFolderSelect: (folder: FolderType) => void;
  onSnippetSelect: (snippet: Snippet) => void;
  onFolderOpen: (folder: FolderType) => void;
  onContextMenu: (e: React.MouseEvent, item: FolderType | Snippet, type: 'folder' | 'snippet') => void;
  onCreateFolder: (parentId?: number) => void;
  onCreateSnippet: () => void;
  onUpdateFolder: (id: number, updates: Partial<FolderType>) => void;
  onUpdateSnippet: (id: number, updates: Partial<Snippet>) => void;
  onDeleteFolder: (id: number) => void;
  onDeleteSnippet: (id: number) => void;
  onMoveItem: (item: FolderType | Snippet, targetFolderId: number | null, position: number) => void;
}

export default function Sidebar({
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
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());
  const [editingItem, setEditingItem] = useState<{ id: number; type: 'folder' | 'snippet'; value: string } | null>(null);
  const [dragOverItem, setDragOverItem] = useState<{ id: number; type: 'folder' | 'snippet'; position: 'before' | 'after' } | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  const toggleFolder = (folderId: number) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const startEditing = (item: FolderType | Snippet, type: 'folder' | 'snippet') => {
    const name = type === 'folder' ? (item as FolderType).name : (item as Snippet).title;
    setEditingItem({ id: item.id, type, value: name });
    // Focus the input after state update
    setTimeout(() => editInputRef.current?.focus(), 0);
  };

  const saveEdit = () => {
    if (!editingItem) return;
    
    if (editingItem.type === 'folder') {
      onUpdateFolder(editingItem.id, { name: editingItem.value });
    } else {
      onUpdateSnippet(editingItem.id, { title: editingItem.value });
    }
    setEditingItem(null);
  };

  const cancelEdit = () => {
    setEditingItem(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  const buildFolderTree = (parentId?: number): (FolderType | Snippet)[] => {
    const items: (FolderType | Snippet)[] = [];
    
    // Add folders at this level
    const childFolders = folders.filter(f => f.parentId === parentId);
    items.push(...childFolders);
    
    // Add snippets at this level (only root level if no parentId)
    if (!parentId) {
      const rootSnippets = snippets.filter(s => !s.folderId);
      items.push(...rootSnippets);
    }
    
    return items.sort((a, b) => a.position - b.position);
  };

  // Draggable tree item component
  const DraggableTreeItem = ({ item, depth, type }: { item: FolderType | Snippet; depth: number; type: 'folder' | 'snippet' }) => {
    const [{ isDragging }, drag] = useDrag({
      type: 'tree-item',
      item: () => ({ item, type }),
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    });

    const [{ isOver, canDrop }, drop] = useDrop({
      accept: 'tree-item',
      drop: (draggedItem: { item: FolderType | Snippet; type: 'folder' | 'snippet' }) => {
        // Handle the drop logic here
        if (draggedItem.item.id === item.id) return;
        
        // Calculate the position and target folder
        const targetFolderId = type === 'folder' ? item.id : null;
        const position = item.position;
        
        onMoveItem(draggedItem.item, targetFolderId, position);
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      }),
    });

    const isSelected = type === 'folder' 
      ? selectedFolder?.id === item.id
      : selectedSnippet?.id === item.id;

    const isEditing = editingItem?.id === item.id && editingItem?.type === type;

    return (
      <div 
        ref={(node) => drag(drop(node))} 
        className={`tree-item flex items-center space-x-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
          isSelected 
            ? 'bg-blue-100 border-l-3 border-blue-500' 
            : 'hover:bg-gray-100'
        } ${isDragging ? 'opacity-50' : ''} ${isOver && canDrop ? 'bg-blue-50' : ''}`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => type === 'folder' ? onFolderSelect(item as FolderType) : onSnippetSelect(item as Snippet)}
        onDoubleClick={() => type === 'folder' ? onFolderOpen(item as FolderType) : startEditing(item, type)}
        onContextMenu={(e) => onContextMenu(e, item, type)}
      >
        {type === 'folder' ? (
          <Folder className="w-4 h-4 text-cork-400" />
        ) : (
          <FileText className={`w-4 h-4 ${getColorClass((item as Snippet).color)}`} />
        )}
        
        {isEditing ? (
          <Input
            ref={editInputRef}
            value={editingItem.value}
            onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
            onKeyDown={handleKeyDown}
            onBlur={saveEdit}
            className="flex-1 h-6 text-sm"
            autoFocus
          />
        ) : (
          <span className="text-sm text-gray-700 flex-1 truncate">
            {type === 'folder' ? (item as FolderType).name : (item as Snippet).title}
          </span>
        )}
        
        <span className="text-xs text-gray-500">
          {type === 'folder' ? 
            `(${folders.filter(f => f.parentId === item.id).length + snippets.filter(s => s.folderId === item.id).length})` :
            (item as Snippet).pageNumber
          }
        </span>
      </div>
    );
  };

  const getColorClass = (color: string) => {
    const colorMap = {
      '#3B82F6': 'text-blue-400',
      '#10B981': 'text-green-400',
      '#8B5CF6': 'text-purple-400',
      '#F59E0B': 'text-orange-400',
      '#EF4444': 'text-red-400',
    };
    return colorMap[color as keyof typeof colorMap] || 'text-blue-400';
  };

  const renderTreeItem = (item: FolderType | Snippet, depth: number = 0) => {
    const isFolder = 'parentId' in item;
    
    if (isFolder) {
      const folder = item as FolderType;
      const isExpanded = expandedFolders.has(folder.id);
      const childFolders = folders.filter(f => f.parentId === folder.id);
      const folderSnippets = snippets.filter(s => s.folderId === folder.id);
      const hasChildren = childFolders.length > 0 || folderSnippets.length > 0;

      return (
        <div key={`folder-${folder.id}`}>
          <Collapsible open={isExpanded} onOpenChange={() => toggleFolder(folder.id)}>
            <div className="flex items-center">
              <CollapsibleTrigger asChild>
                <button className="p-1 hover:bg-gray-100 rounded mr-1">
                  {isExpanded ? (
                    <FolderOpen className="w-4 h-4 text-cork-500" />
                  ) : (
                    <Folder className="w-4 h-4 text-cork-400" />
                  )}
                </button>
              </CollapsibleTrigger>
              <div className="flex-1">
                <DraggableTreeItem item={folder} depth={depth} type="folder" />
              </div>
            </div>
            
            {hasChildren && (
              <CollapsibleContent>
                <div className="ml-4">
                  {/* Render child folders */}
                  {childFolders.sort((a, b) => a.position - b.position).map(childFolder => 
                    renderTreeItem(childFolder, depth + 1)
                  )}
                  {/* Render snippets in this folder */}
                  {folderSnippets.sort((a, b) => a.position - b.position).map(snippet => 
                    renderTreeItem(snippet, depth + 1)
                  )}
                </div>
              </CollapsibleContent>
            )}
          </Collapsible>
        </div>
      );
    } else {
      const snippet = item as Snippet;
      return (
        <div key={`snippet-${snippet.id}`}>
          <DraggableTreeItem item={snippet} depth={depth} type="snippet" />
        </div>
      );
    }
  };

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
        <div className="space-y-1">
          {buildFolderTree().map(item => renderTreeItem(item))}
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
            onClick={onCreateSnippet}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Snippet
          </Button>
        </div>
      </div>
    </aside>
  );
}
