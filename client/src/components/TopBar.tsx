import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Upload, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  Settings, 
  Undo, 
  Redo,
  RotateCcw
} from "lucide-react";

interface TopBarProps {
  breadcrumb: string[];
  zoom: number;
  onBreadcrumbClick: (index: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onImport: (file: File, separator?: string) => Promise<void>;
  onExport: (format?: string) => Promise<void>;
  onRepaginate: () => Promise<void>;
  onToggleSettings: () => void;
}

export default function TopBar({
  breadcrumb,
  zoom,
  onBreadcrumbClick,
  onZoomIn,
  onZoomOut,
  onImport,
  onExport,
  onRepaginate,
  onToggleSettings,
}: TopBarProps) {
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [separator, setSeparator] = useState('[SO]');

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file, separator);
      setImportDialogOpen(false);
      e.target.value = '';
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm z-30">
      {/* Left Section: Logo and File Controls */}
      <div className="flex items-center space-x-6">
        {/* App Logo/Title */}
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-cork-500 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2L3 7v11a1 1 0 001 1h3v-8h6v8h3a1 1 0 001-1V7l-7-5z"/>
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-800">Snippetree</h1>
        </div>
        
        {/* File Controls */}
        <div className="flex items-center space-x-2">
          <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-blue-500 hover:bg-blue-600">
                <Upload className="w-4 h-4 mr-1" />
                Import
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import File</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Separator Token
                  </label>
                  <Input
                    value={separator}
                    onChange={(e) => setSeparator(e.target.value)}
                    placeholder="[SO]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Select File
                  </label>
                  <Input
                    type="file"
                    accept=".txt,.md,.docx"
                    onChange={handleFileImport}
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <Button 
            size="sm" 
            className="bg-green-500 hover:bg-green-600"
            onClick={() => onExport()}
          >
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </div>
      
      {/* Center Section: Breadcrumb Navigation */}
      <div className="flex items-center space-x-1 text-sm">
        {breadcrumb.map((crumb, index) => (
          <div key={index} className="flex items-center">
            {index > 0 && (
              <span className="text-gray-400 mx-2">{'>'}</span>
            )}
            <button
              onClick={() => onBreadcrumbClick(index)}
              className={`hover:text-blue-800 ${
                index === breadcrumb.length - 1
                  ? 'text-gray-700 font-medium'
                  : 'text-blue-600 font-medium'
              }`}
            >
              {crumb}
            </button>
          </div>
        ))}
      </div>
      
      {/* Right Section: Zoom and Settings */}
      <div className="flex items-center space-x-4">
        {/* Zoom Controls */}
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={onZoomOut}
            disabled={zoom <= 10}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium text-gray-700 min-w-12 text-center">
            {zoom}%
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={onZoomIn}
            disabled={zoom >= 250}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Additional Controls */}
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={onRepaginate}
            title="Repaginate"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            title="Undo"
          >
            <Undo className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            title="Redo"
          >
            <Redo className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onToggleSettings}
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
