import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Upload, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  Settings, 
  Undo, 
  Redo,
  RotateCcw,
  Grid,
  ChevronRight,
  Edit,
  Copy,
  Trash2,
  Plus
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
  gridMode?: boolean;
  onGridModeChange?: (enabled: boolean) => void;
  gridSize?: number;
  onGridSizeChange?: (size: number) => void;
  selectedSnippet?: any;
  onSnippetEdit?: () => void;
  onSnippetDelete?: () => void;
  onSnippetDuplicate?: () => void;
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
  gridMode = false,
  onGridModeChange,
  gridSize = 20,
  onGridSizeChange,
  selectedSnippet,
  onSnippetEdit,
  onSnippetDelete,
  onSnippetDuplicate,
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
    <header className="bg-white border-b border-gray-200 shadow-sm z-30">
      {/* First Tier: Main Controls */}
      <div className="px-4 py-3 flex items-center justify-between">
        {/* Left Section: Logo and File Controls */}
        <div className="flex items-center space-x-6">
          {/* App Logo/Title */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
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
              variant="outline"
              onClick={() => onExport()}
            >
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
          </div>
        </div>
        
        {/* Right Section: Settings */}
        <div className="flex items-center space-x-2">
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
      
      {/* Second Tier: Canvas Controls and Context-Sensitive Actions */}
      <div className="px-4 py-2 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between">
          {/* Left: Canvas View Controls */}
          <div className="flex items-center space-x-4">
            {/* Breadcrumb Navigation */}
            <div className="flex items-center space-x-1 text-sm">
              {breadcrumb.map((crumb, index) => (
                <div key={index} className="flex items-center">
                  {index > 0 && (
                    <ChevronRight className="w-3 h-3 text-gray-400 mx-1" />
                  )}
                  <button
                    onClick={() => onBreadcrumbClick(index)}
                    className={`px-2 py-1 rounded hover:bg-gray-200 transition-colors ${
                      index === breadcrumb.length - 1
                        ? 'text-gray-700 font-medium bg-gray-200'
                        : 'text-blue-600 font-medium hover:text-blue-800'
                    }`}
                  >
                    {crumb}
                  </button>
                </div>
              ))}
            </div>

            <div className="h-4 w-px bg-gray-300"></div>

            {/* Canvas View Mode */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Canvas View</span>
              <Button size="sm" variant="default" className="bg-blue-500 hover:bg-blue-600">
                <Grid className="w-3 h-3 mr-1" />
                Snap
              </Button>
              <Button size="sm" variant="outline">
                <Plus className="w-3 h-3 mr-1" />
                Insert
              </Button>
            </div>
          </div>

          {/* Right: Context-Sensitive Actions & Canvas Settings */}
          <div className="flex items-center space-x-4">
            {/* Context-Sensitive Snippet Actions */}
            {selectedSnippet && (
              <>
                <div className="flex items-center space-x-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onSnippetEdit}
                    title="Edit Snippet"
                  >
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onSnippetDuplicate}
                    title="Duplicate Snippet"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={onSnippetDelete}
                    title="Delete Snippet"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
                <div className="h-4 w-px bg-gray-300"></div>
              </>
            )}

            {/* Grid Controls */}
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant={gridMode ? "default" : "outline"}
                onClick={() => onGridModeChange?.(!gridMode)}
                className="bg-blue-500 hover:bg-blue-600 text-white"
              >
                <Grid className="w-3 h-3 mr-1" />
                Grid
              </Button>
              {gridMode && (
                <Select value={gridSize?.toString()} onValueChange={(value) => onGridSizeChange?.(parseInt(value))}>
                  <SelectTrigger className="w-20 h-7">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">Compact</SelectItem>
                    <SelectItem value="20">Normal</SelectItem>
                    <SelectItem value="30">Large</SelectItem>
                    <SelectItem value="40">X-Large</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center space-x-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={onZoomOut}
                disabled={zoom <= 10}
              >
                <ZoomOut className="w-3 h-3" />
              </Button>
              <span className="text-xs font-medium text-gray-700 min-w-10 text-center">
                {zoom}%
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={onZoomIn}
                disabled={zoom >= 250}
              >
                <ZoomIn className="w-3 h-3" />
              </Button>
            </div>

            {/* Additional Controls */}
            <div className="flex items-center space-x-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={onRepaginate}
                title="Repaginate"
              >
                <RotateCcw className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                title="Undo"
              >
                <Undo className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                title="Redo"
              >
                <Redo className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}