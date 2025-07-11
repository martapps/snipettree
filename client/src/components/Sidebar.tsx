import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Folder, 
  FolderOpen, 
  FileText, 
  ChevronLeft, 
  Plus,
  FolderPlus
} from "lucide-react";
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
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<number>>(new Set());

  const toggleFolder = (folderId: number) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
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

  const renderTreeItem = (item: FolderType | Snippet, depth: number = 0) => {
    const isFolder = 'parentId' in item;
    const isSelected = isFolder 
      ? selectedFolder?.id === item.id
      : selectedSnippet?.id === item.id;

    if (isFolder) {
      const folder = item as FolderType;
      const isExpanded = expandedFolders.has(folder.id);
      const childFolders = folders.filter(f => f.parentId === folder.id);
      const folderSnippets = snippets.filter(s => s.folderId === folder.id);
      const hasChildren = childFolders.length > 0 || folderSnippets.length > 0;

      return (
        <div key={`folder-${folder.id}`}>
          <Collapsible open={isExpanded} onOpenChange={() => toggleFolder(folder.id)}>
            <div
              className={`tree-item flex items-center space-x-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
                isSelected 
                  ? 'bg-blue-100 border-l-3 border-blue-500' 
                  : 'hover:bg-gray-100'
              }`}
              style={{ paddingLeft: `${depth * 16 + 8}px` }}
              onClick={() => onFolderSelect(folder)}
              onDoubleClick={() => onFolderOpen(folder)}
              onContextMenu={(e) => onContextMenu(e, folder, 'folder')}
            >
              <CollapsibleTrigger asChild>
                <button className="p-0 border-0 bg-transparent">
                  {isExpanded ? (
                    <FolderOpen className="w-4 h-4 text-cork-500" />
                  ) : (
                    <Folder className="w-4 h-4 text-cork-400" />
                  )}
                </button>
              </CollapsibleTrigger>
              <span className="text-sm font-medium text-gray-800 flex-1">
                {folder.name}
              </span>
              <span className="text-xs text-gray-500">
                ({hasChildren ? childFolders.length + folderSnippets.length : 0})
              </span>
            </div>
            
            {hasChildren && (
              <CollapsibleContent>
                <div className="ml-4">
                  {/* Render child folders */}
                  {childFolders.map(childFolder => 
                    renderTreeItem(childFolder, depth + 1)
                  )}
                  {/* Render snippets in this folder */}
                  {folderSnippets.map(snippet => 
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
      const colorClass = {
        '#3B82F6': 'text-blue-400',
        '#10B981': 'text-green-400',
        '#8B5CF6': 'text-purple-400',
        '#F59E0B': 'text-orange-400',
        '#EF4444': 'text-red-400',
      }[snippet.color] || 'text-blue-400';

      return (
        <div
          key={`snippet-${snippet.id}`}
          className={`tree-item flex items-center space-x-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
            isSelected 
              ? 'bg-blue-100 border-l-3 border-blue-500' 
              : 'hover:bg-gray-100'
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => onSnippetSelect(snippet)}
          onContextMenu={(e) => onContextMenu(e, snippet, 'snippet')}
        >
          <FileText className={`w-4 h-4 ${colorClass}`} />
          <span className="text-sm text-gray-700 flex-1 truncate">
            {snippet.title}
          </span>
          <span className="text-xs text-gray-500">
            {snippet.pageNumber}
          </span>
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
