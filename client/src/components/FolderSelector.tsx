import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Folder, ChevronRight, ChevronDown } from "lucide-react";
import type { Folder as FolderType } from "@shared/schema";

interface FolderSelectorProps {
  x: number;
  y: number;
  folders: FolderType[];
  currentFolderId?: number | null;
  onSelectFolder: (folderId: number | null) => void;
  onClose: () => void;
}

export default function FolderSelector({ 
  x, 
  y, 
  folders, 
  currentFolderId,
  onSelectFolder, 
  onClose 
}: FolderSelectorProps) {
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

  const renderFolderTree = (parentId: number | null = null, depth: number = 0) => {
    const childFolders = folders.filter(f => f.parentId === parentId);
    
    return childFolders.map(folder => {
      const hasChildren = folders.some(f => f.parentId === folder.id);
      const isExpanded = expandedFolders.has(folder.id);
      const isDisabled = folder.id === currentFolderId;
      
      return (
        <div key={folder.id}>
          <button
            className={`w-full flex items-center px-2 py-1.5 text-left text-sm hover:bg-gray-100 rounded transition-colors ${
              isDisabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            style={{ paddingLeft: `${depth * 16 + 8}px` }}
            onClick={() => !isDisabled && onSelectFolder(folder.id)}
            disabled={isDisabled}
          >
            {hasChildren && (
              <button
                className="p-0.5 hover:bg-gray-200 rounded mr-1"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFolder(folder.id);
                }}
              >
                {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </button>
            )}
            {!hasChildren && <div className="w-4 mr-1" />}
            <Folder className="w-4 h-4 text-amber-600 mr-2" />
            <span className="flex-1">{folder.name}</span>
          </button>
          
          {isExpanded && hasChildren && (
            <div>{renderFolderTree(folder.id, depth + 1)}</div>
          )}
        </div>
      );
    });
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose}
      />
      
      {/* Folder selector menu */}
      <Card
        className="fixed z-50 w-80 shadow-lg border"
        style={{ 
          left: Math.min(x, window.innerWidth - 320),
          top: Math.min(y, window.innerHeight - 400),
          maxHeight: '400px'
        }}
      >
        <div className="p-3 border-b">
          <h3 className="text-sm font-medium text-gray-700">Move to Folder</h3>
        </div>
        
        <ScrollArea className="h-64 p-2">
          {/* Root level option */}
          <button
            className="w-full flex items-center px-2 py-1.5 text-left text-sm hover:bg-gray-100 rounded transition-colors mb-1"
            onClick={() => onSelectFolder(null)}
          >
            <Folder className="w-4 h-4 text-amber-600 mr-2" />
            <span>Root (Project Level)</span>
          </button>
          
          {/* Folder tree */}
          {renderFolderTree()}
        </ScrollArea>
        
        <div className="p-3 border-t flex justify-end space-x-2">
          <Button size="sm" variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </Card>
    </>
  );
}