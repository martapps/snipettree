export interface Position {
  x: number;
  y: number;
}

export interface DragItem {
  id: number;
  type: 'snippet' | 'folder';
}

export interface CanvasItem {
  id: number;
  type: 'snippet' | 'folder';
  position: Position;
  data: any; // The actual folder or snippet data
}

export interface TreeNode {
  id: number;
  type: 'snippet' | 'folder';
  name: string;
  children?: TreeNode[];
  parent?: number;
  data: any;
}

export interface AppSettings {
  gridLayout: 'rows' | 'columns' | 'freeform';
  cardSize: number;
  gridSpacing: number;
  theme: 'light' | 'dark' | 'corkboard';
  insertionLineColor: string;
  exportFormat: 'docx' | 'pdf' | 'txt' | 'md';
  includePageNumbers: boolean;
  preserveFormatting: boolean;
  autoSaveInterval: number;
  showTutorialTips: boolean;
  confirmBeforeDelete: boolean;
}

export interface BreadcrumbItem {
  label: string;
  id?: number;
  type?: 'project' | 'folder';
}

export interface ImportOptions {
  separator: string;
  targetFolder?: number;
  preserveFormatting: boolean;
}

export interface ExportOptions {
  format: 'docx' | 'pdf' | 'txt' | 'md';
  includePageNumbers: boolean;
  includeFolderNames: boolean;
  preserveFormatting: boolean;
}
