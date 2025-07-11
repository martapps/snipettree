import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Palette } from "lucide-react";

interface ColorPickerProps {
  x: number;
  y: number;
  currentColor: string;
  onSelectColor: (color: string) => void;
  onClose: () => void;
}

const COLORS = [
  { color: '#3B82F6', name: 'Blue' },
  { color: '#10B981', name: 'Green' },
  { color: '#8B5CF6', name: 'Purple' },
  { color: '#F59E0B', name: 'Orange' },
  { color: '#EF4444', name: 'Red' },
  { color: '#8B4513', name: 'Brown' },
  { color: '#EC4899', name: 'Pink' },
  { color: '#6B7280', name: 'Gray' },
];

export default function ColorPicker({ x, y, currentColor, onSelectColor, onClose }: ColorPickerProps) {
  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose}
      />
      
      {/* Color picker menu */}
      <Card
        className="fixed z-50 p-2 shadow-lg border"
        style={{ 
          left: Math.min(x, window.innerWidth - 200),
          top: Math.min(y, window.innerHeight - 150)
        }}
      >
        <div className="text-sm font-medium text-gray-700 mb-2 px-2">Select Color</div>
        <div className="grid grid-cols-4 gap-1">
          {COLORS.map(({ color, name }) => (
            <button
              key={color}
              className={`group relative p-2 rounded hover:bg-gray-100 transition-colors ${
                currentColor === color ? 'bg-gray-100' : ''
              }`}
              onClick={() => {
                onSelectColor(color);
                onClose();
              }}
              title={name}
            >
              <div 
                className="w-6 h-6 rounded shadow-sm border border-gray-300"
                style={{ backgroundColor: color }}
              />
              {currentColor === color && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full shadow-md" />
                </div>
              )}
            </button>
          ))}
        </div>
      </Card>
    </>
  );
}