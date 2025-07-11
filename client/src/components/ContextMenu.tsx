import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Edit, Copy, ArrowRight, Palette, Trash, FolderPlus, Plus, Upload, Download } from "lucide-react";
import type { Folder, Snippet } from "@shared/schema";

interface ContextMenuProps {
  x: number;
  y: number;
  item: Folder | Snippet | null;
  type: 'folder' | 'snippet' | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onRename?: () => void;
  onAddFolder?: () => void;
  onAddSnippet?: () => void;
  onImport?: () => void;
  onExport?: () => void;
  onMove?: () => void;
  onChangeColor?: () => void;
}

export default function ContextMenu({
  x,
  y,
  item,
  type,
  onClose,
  onEdit,
  onDelete,
  onRename,
  onAddFolder,
  onAddSnippet,
  onImport,
  onExport,
  onMove,
  onChangeColor,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  if (!item || !type) return null;

  const menuItems = [];

  // Common actions for both folders and snippets
  menuItems.push({
    icon: Edit,
    label: type === 'folder' ? 'Rename' : 'Edit',
    onClick: onRename || onEdit,
  });

  if (type === 'folder') {
    // Folder-specific actions
    menuItems.push(
      {
        icon: FolderPlus,
        label: 'Add Subfolder',
        onClick: onAddFolder || (() => onClose()),
      },
      {
        icon: Plus,
        label: 'Add Snippet',
        onClick: onAddSnippet || (() => onClose()),
      },
      {
        icon: Upload,
        label: 'Import File',
        onClick: onImport || (() => onClose()),
      },
      {
        icon: Download,
        label: 'Export Folder',
        onClick: onExport || (() => onClose()),
      }
    );
  }

  // Common actions continued
  menuItems.push(
    {
      icon: ArrowRight,
      label: 'Move to...',
      onClick: onMove || (() => onClose()),
    },
    {
      icon: Palette,
      label: 'Change Color',
      onClick: onChangeColor || (() => onClose()),
    },
    {
      icon: Trash,
      label: 'Delete',
      onClick: onDelete,
      className: 'text-red-600 hover:bg-red-50',
    }
  );

  return (
    <Card
      ref={menuRef}
      className="fixed z-50 w-48 p-1 shadow-lg border"
      style={{ left: x, top: y }}
    >
      {menuItems.map((item, index) => (
        <div key={index}>
          <button
            className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-100 rounded flex items-center space-x-2 transition-colors ${
              item.className || 'text-gray-700'
            }`}
            onClick={item.onClick}
          >
            <item.icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
          {index === 2 && <hr className="my-1 border-gray-200" />}
          {index === 3 && <hr className="my-1 border-gray-200" />}
        </div>
      ))}
    </Card>
  );
}
