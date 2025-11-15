import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Palette } from "lucide-react";
import { DEFAULT_COLOR_PALETTE, type ColorPalette } from "@shared/constants";

interface ColorPickerProps {
  x: number;
  y: number;
  currentColor: string;
  onSelectColor: (color: string) => void;
  onClose: () => void;
  colorPalette?: ColorPalette;
}

export default function ColorPicker({ 
  x, 
  y, 
  currentColor, 
  onSelectColor, 
  onClose,
  colorPalette = DEFAULT_COLOR_PALETTE as unknown as ColorPalette
}: ColorPickerProps) {
  const colors = colorPalette.length > 0 ? colorPalette : DEFAULT_COLOR_PALETTE as unknown as ColorPalette;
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
          {colors.map(({ hex, name }) => (
            <button
              key={hex}
              className={`group relative p-2 rounded hover:bg-gray-100 transition-colors ${
                currentColor === hex ? 'bg-gray-100' : ''
              }`}
              onClick={() => {
                onSelectColor(hex);
                onClose();
              }}
              title={name}
              data-testid={`color-${name.toLowerCase()}`}
            >
              <div 
                className="w-6 h-6 rounded shadow-sm border border-gray-300"
                style={{ backgroundColor: hex }}
              />
              {currentColor === hex && (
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