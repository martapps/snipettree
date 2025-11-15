import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { X } from "lucide-react";
import { CARD_SIZES, type CardSizeKey } from "@shared/constants";
import type { ProjectSettings } from "@/hooks/useProject";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  projectSettings: ProjectSettings;
  onSaveSettings: (settings: Partial<ProjectSettings>) => Promise<void>;
}

export default function SettingsPanel({ isOpen, onClose, projectSettings, onSaveSettings }: SettingsPanelProps) {
  const [settings, setSettings] = useState({
    gridLayout: 'rows',
    cardSize: (projectSettings?.cardSize || 'normal') as CardSizeKey,
    gridSpacing: [projectSettings?.gridSize || 20],
    theme: 'light',
    insertionLineColor: '#3B82F6',
    exportFormat: 'docx',
    includePageNumbers: true,
    preserveFormatting: true,
    autoSaveInterval: '60',
    showTutorialTips: true,
    confirmBeforeDelete: true,
  });
  
  // Sync local state with projectSettings when it changes or panel opens
  useEffect(() => {
    if (projectSettings) {
      setSettings(prev => ({
        ...prev,
        cardSize: (projectSettings.cardSize || 'normal') as CardSizeKey,
        gridSpacing: [projectSettings.gridSize || 20],
      }));
    }
  }, [projectSettings, isOpen]);

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    await onSaveSettings({
      cardSize: settings.cardSize as CardSizeKey,
      gridSize: settings.gridSpacing[0],
    });
    onClose();
  };

  const handleReset = () => {
    setSettings({
      gridLayout: 'rows',
      cardSize: 'normal' as CardSizeKey,
      gridSpacing: [20],
      theme: 'light',
      insertionLineColor: '#3B82F6',
      exportFormat: 'docx',
      includePageNumbers: true,
      preserveFormatting: true,
      autoSaveInterval: '60',
      showTutorialTips: true,
      confirmBeforeDelete: true,
    });
  };

  return (
    <div 
      className={`fixed inset-y-0 right-0 w-96 bg-white shadow-2xl border-l border-gray-200 z-40 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="h-full flex flex-col">
        {/* Settings Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Settings</h2>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Settings Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Canvas Settings */}
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-medium text-gray-800 mb-3">Canvas Display</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-gray-600 mb-2">Grid Layout</Label>
                <Select value={settings.gridLayout} onValueChange={(value) => handleSettingChange('gridLayout', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rows">Row-based</SelectItem>
                    <SelectItem value="columns">Column-based</SelectItem>
                    <SelectItem value="freeform">Freeform</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm text-gray-600 mb-2">Card Size</Label>
                <Select value={settings.cardSize} onValueChange={(value) => handleSettingChange('cardSize', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CARD_SIZES).map(([key, { name, width, height }]) => (
                      <SelectItem key={key} value={key}>
                        {name} ({width}x{height}px)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm text-gray-600 mb-2">Grid Spacing</Label>
                <Slider
                  value={settings.gridSpacing}
                  onValueChange={(value) => handleSettingChange('gridSpacing', value)}
                  min={10}
                  max={50}
                  step={5}
                />
                <div className="text-xs text-gray-500 mt-1">{settings.gridSpacing[0]}px</div>
              </div>
            </div>
          </div>
          
          {/* Appearance Settings */}
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-medium text-gray-800 mb-3">Appearance</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-gray-600 mb-2">Theme</Label>
                <Select value={settings.theme} onValueChange={(value) => handleSettingChange('theme', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="corkboard">Corkboard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm text-gray-600 mb-2">Insertion Line Color</Label>
                <div className="flex space-x-2">
                  {['#3B82F6', '#EF4444', '#10B981', '#8B5CF6'].map((color) => (
                    <button
                      key={color}
                      className={`w-6 h-6 rounded border-2 ${
                        settings.insertionLineColor === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => handleSettingChange('insertionLineColor', color)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Import/Export Settings */}
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-medium text-gray-800 mb-3">Import/Export</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-gray-600 mb-2">Default Export Format</Label>
                <Select value={settings.exportFormat} onValueChange={(value) => handleSettingChange('exportFormat', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="docx">Word Document</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="txt">Plain Text</SelectItem>
                    <SelectItem value="md">Markdown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="pageNumbers"
                  checked={settings.includePageNumbers}
                  onCheckedChange={(checked) => handleSettingChange('includePageNumbers', checked)}
                />
                <Label htmlFor="pageNumbers" className="text-sm text-gray-600">
                  Include page numbers in export
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="formatting"
                  checked={settings.preserveFormatting}
                  onCheckedChange={(checked) => handleSettingChange('preserveFormatting', checked)}
                />
                <Label htmlFor="formatting" className="text-sm text-gray-600">
                  Preserve formatting
                </Label>
              </div>
            </div>
          </div>
          
          {/* General Settings */}
          <div className="p-4">
            <h3 className="font-medium text-gray-800 mb-3">General</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm text-gray-600 mb-2">Auto-save Interval</Label>
                <Select value={settings.autoSaveInterval} onValueChange={(value) => handleSettingChange('autoSaveInterval', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 seconds</SelectItem>
                    <SelectItem value="60">1 minute</SelectItem>
                    <SelectItem value="300">5 minutes</SelectItem>
                    <SelectItem value="0">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="tutorials"
                  checked={settings.showTutorialTips}
                  onCheckedChange={(checked) => handleSettingChange('showTutorialTips', checked)}
                />
                <Label htmlFor="tutorials" className="text-sm text-gray-600">
                  Show tutorial tips
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="confirmDelete"
                  checked={settings.confirmBeforeDelete}
                  onCheckedChange={(checked) => handleSettingChange('confirmBeforeDelete', checked)}
                />
                <Label htmlFor="confirmDelete" className="text-sm text-gray-600">
                  Confirm before delete
                </Label>
              </div>
            </div>
          </div>
        </div>
        
        {/* Settings Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex space-x-2">
            <Button className="flex-1" onClick={handleSave}>
              Save Changes
            </Button>
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
