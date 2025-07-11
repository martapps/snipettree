import { useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Edit, Copy, ArrowRight, Palette, Trash } from "lucide-react";
import type { Folder, Snippet } from "@shared/schema";

interface ContextMenuProps {
  x: number;
  y: number;
  item: Folder | Snippet | null;
  type: 'folder' | 'snippet' | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function ContextMenu({
  x,
  y,
  item,
  type,
  onClose,
  onEdit,
  onDelete,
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

  const menuItems = [
    {
      icon: Edit,
      label: 'Edit',
      onClick: onEdit,
    },
    {
      icon: Copy,
      label: 'Duplicate',
      onClick: () => {
        // TODO: Implement duplicate functionality
        onClose();
      },
    },
    {
      icon: ArrowRight,
      label: 'Move to...',
      onClick: () => {
        // TODO: Implement move functionality
        onClose();
      },
    },
    {
      icon: Palette,
      label: 'Change Color',
      onClick: () => {
        // TODO: Implement color change functionality
        onClose();
      },
    },
    {
      icon: Trash,
      label: 'Delete',
      onClick: onDelete,
      className: 'text-red-600 hover:bg-red-50',
    },
  ];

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
