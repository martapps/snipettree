import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertProjectSchema, updateProjectSchema,
  insertFolderSchema, updateFolderSchema,
  insertSnippetSchema, updateSnippetSchema
} from "@shared/schema";
import multer from "multer";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Projects routes
  app.get("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ message: "Failed to get project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const data = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(data);
      res.status(201).json(project);
    } catch (error) {
      res.status(400).json({ message: "Invalid project data" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = updateProjectSchema.parse(req.body);
      const project = await storage.updateProject(id, data);
      res.json(project);
    } catch (error) {
      res.status(400).json({ message: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteProject(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Folders routes
  app.get("/api/projects/:projectId/folders", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const parentId = req.query.parentId ? parseInt(req.query.parentId as string) : undefined;
      
      const folders = parentId !== undefined 
        ? await storage.getFoldersByParent(projectId, parentId)
        : await storage.getFoldersByProject(projectId);
        
      res.json(folders);
    } catch (error) {
      res.status(500).json({ message: "Failed to get folders" });
    }
  });

  app.post("/api/folders", async (req, res) => {
    try {
      const data = insertFolderSchema.parse(req.body);
      const folder = await storage.createFolder(data);
      res.status(201).json(folder);
    } catch (error) {
      res.status(400).json({ message: "Invalid folder data" });
    }
  });

  app.patch("/api/folders/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = updateFolderSchema.parse(req.body);
      const folder = await storage.updateFolder(id, data);
      res.json(folder);
    } catch (error) {
      res.status(400).json({ message: "Failed to update folder" });
    }
  });

  app.delete("/api/folders/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteFolder(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete folder" });
    }
  });

  // Snippets routes
  app.get("/api/projects/:projectId/snippets", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const folderId = req.query.folderId ? parseInt(req.query.folderId as string) : undefined;
      
      const snippets = folderId !== undefined
        ? await storage.getSnippetsByFolder(folderId)
        : await storage.getSnippetsByProject(projectId);
        
      res.json(snippets);
    } catch (error) {
      res.status(500).json({ message: "Failed to get snippets" });
    }
  });

  app.get("/api/snippets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const snippet = await storage.getSnippet(id);
      if (!snippet) {
        return res.status(404).json({ message: "Snippet not found" });
      }
      res.json(snippet);
    } catch (error) {
      res.status(500).json({ message: "Failed to get snippet" });
    }
  });

  app.post("/api/snippets", async (req, res) => {
    try {
      const data = insertSnippetSchema.parse(req.body);
      const snippet = await storage.createSnippet(data);
      res.status(201).json(snippet);
    } catch (error) {
      res.status(400).json({ message: "Invalid snippet data" });
    }
  });

  app.patch("/api/snippets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = updateSnippetSchema.parse(req.body);
      const snippet = await storage.updateSnippet(id, data);
      res.json(snippet);
    } catch (error) {
      res.status(400).json({ message: "Failed to update snippet" });
    }
  });

  app.delete("/api/snippets/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSnippet(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete snippet" });
    }
  });

  // File import/export routes
  app.post("/api/projects/:projectId/import", upload.single('file'), async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const folderId = req.body.folderId ? parseInt(req.body.folderId) : undefined;
      const separator = req.body.separator || '[SO]';
      
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Process file content
      const content = req.file.buffer.toString('utf-8');
      const chunks = content.split(separator).filter(chunk => chunk.trim().length > 0);
      
      const snippets = [];
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i].trim();
        const title = chunk.split('\n')[0].substring(0, 50) || `Snippet ${i + 1}`;
        
        const snippet = await storage.createSnippet({
          projectId,
          folderId,
          title,
          content: chunk,
          position: i,
        });
        snippets.push(snippet);
      }
      
      res.json({ message: `Imported ${snippets.length} snippets`, snippets });
    } catch (error) {
      res.status(500).json({ message: "Failed to import file" });
    }
  });

  app.post("/api/projects/:projectId/export", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const format = req.body.format || 'txt';
      
      const snippets = await storage.getSnippetsByProject(projectId);
      snippets.sort((a, b) => (a.pageNumber || 0) - (b.pageNumber || 0));
      
      const content = snippets.map(snippet => snippet.content).join('\n\n');
      
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename="export.${format}"`);
      res.send(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to export project" });
    }
  });

  app.get("/api/projects/:projectId/folders/:folderId/export", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const folderId = parseInt(req.params.folderId);
      
      // Get all folders and snippets
      const allFolders = await storage.getFoldersByProject(projectId);
      const allSnippets = await storage.getSnippetsByProject(projectId);
      
      // Find the target folder
      const targetFolder = allFolders.find(f => f.id === folderId);
      if (!targetFolder) {
        return res.status(404).json({ message: "Folder not found" });
      }
      
      // Recursive function to export folder and its contents
      const exportFolder = (folder: any, depth: number = 0): string => {
        const indent = '  '.repeat(depth);
        let content = '';
        
        // Add folder heading (except for root folder being exported)
        if (depth > 0) {
          content += `\n${indent}=== ${folder.name} ===\n\n`;
        } else {
          content += `=== ${folder.name} ===\n\n`;
        }
        
        // Mirror the sidebar's ordering logic EXACTLY: folders first (sorted by position), then snippets (sorted by position)
        // This matches the UI: childFolders.sort((a, b) => a.position - b.position)
        // Handle null/undefined: use ?? to maintain natural sort behavior while fixing TypeScript errors
        const subfolders = allFolders
          .filter(f => f.parentId === folder.id)
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          .map(f => ({ type: 'folder' as const, data: f }));
        
        const folderSnippets = allSnippets
          .filter(s => s.folderId === folder.id)
          .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          .map(s => ({ type: 'snippet' as const, data: s }));
        
        // Combine in the same order as the sidebar: folders first, then snippets
        const children = [...subfolders, ...folderSnippets];
        
        // Process children in order
        for (const child of children) {
          if (child.type === 'snippet') {
            // Indent each line of snippet content
            const lines = child.data.content.split('\n');
            const indentedContent = lines.map((line: string) => `${indent}${line}`).join('\n');
            content += `${indentedContent}\n\n`;
          } else {
            // Recursively export subfolder
            content += exportFolder(child.data, depth + 1);
          }
        }
        
        return content;
      };
      
      const content = exportFolder(targetFolder);
      
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename="${targetFolder.name}.txt"`);
      res.send(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to export folder" });
    }
  });

  // Utility routes
  app.post("/api/projects/:projectId/repaginate", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      await storage.repaginate(projectId);
      res.json({ message: "Repagination completed" });
    } catch (error) {
      res.status(500).json({ message: "Failed to repaginate" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
