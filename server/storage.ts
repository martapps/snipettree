import { 
  projects, folders, snippets,
  type Project, type InsertProject, type UpdateProject,
  type Folder, type InsertFolder, type UpdateFolder,
  type Snippet, type InsertSnippet, type UpdateSnippet
} from "@shared/schema";
import { db } from "./db";
import { eq, and, isNull, desc, asc } from "drizzle-orm";

export interface IStorage {
  // Projects
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: UpdateProject): Promise<Project>;
  deleteProject(id: number): Promise<void>;
  
  // Folders
  getFolder(id: number): Promise<Folder | undefined>;
  getFoldersByProject(projectId: number): Promise<Folder[]>;
  getFoldersByParent(projectId: number, parentId?: number): Promise<Folder[]>;
  createFolder(folder: InsertFolder): Promise<Folder>;
  updateFolder(id: number, folder: UpdateFolder): Promise<Folder>;
  deleteFolder(id: number): Promise<void>;
  
  // Snippets
  getSnippet(id: number): Promise<Snippet | undefined>;
  getSnippetsByProject(projectId: number): Promise<Snippet[]>;
  getSnippetsByFolder(folderId?: number): Promise<Snippet[]>;
  createSnippet(snippet: InsertSnippet): Promise<Snippet>;
  updateSnippet(id: number, snippet: UpdateSnippet): Promise<Snippet>;
  deleteSnippet(id: number): Promise<void>;
  
  // Unified ordering (mirrors sidebar logic)
  getOrderedChildren(projectId: number, parentId: number | null): Promise<Array<{ type: 'folder' | 'snippet', data: Folder | Snippet }>>;
  
  // Utility
  repaginate(projectId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Projects
  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db
      .insert(projects)
      .values({
        ...insertProject,
        updatedAt: new Date(),
      })
      .returning();
    return project;
  }

  async updateProject(id: number, updateProject: UpdateProject): Promise<Project> {
    const [project] = await db
      .update(projects)
      .set({
        ...updateProject,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Folders
  async getFolder(id: number): Promise<Folder | undefined> {
    const [folder] = await db.select().from(folders).where(eq(folders.id, id));
    return folder as Folder || undefined;
  }

  async getFoldersByProject(projectId: number): Promise<Folder[]> {
    return await db
      .select()
      .from(folders)
      .where(eq(folders.projectId, projectId))
      .orderBy(asc(folders.position)) as Folder[];
  }

  async getFoldersByParent(projectId: number, parentId?: number): Promise<Folder[]> {
    const condition = parentId 
      ? and(eq(folders.projectId, projectId), eq(folders.parentId, parentId))
      : and(eq(folders.projectId, projectId), isNull(folders.parentId));
      
    return await db
      .select()
      .from(folders)
      .where(condition)
      .orderBy(asc(folders.position)) as Folder[];
  }

  async createFolder(insertFolder: InsertFolder): Promise<Folder> {
    const result = await db
      .insert(folders)
      .values({
        ...insertFolder,
        updatedAt: new Date(),
      })
      .returning();
    const folderArray = Array.isArray(result) ? result : [result];
    return folderArray[0] as Folder;
  }

  async updateFolder(id: number, updateFolder: UpdateFolder): Promise<Folder> {
    const [folder] = await db
      .update(folders)
      .set({
        ...updateFolder,
        updatedAt: new Date(),
      })
      .where(eq(folders.id, id))
      .returning();
    return folder as Folder;
  }

  async deleteFolder(id: number): Promise<void> {
    await db.delete(folders).where(eq(folders.id, id));
  }

  // Snippets
  async getSnippet(id: number): Promise<Snippet | undefined> {
    const [snippet] = await db.select().from(snippets).where(eq(snippets.id, id));
    return snippet || undefined;
  }

  async getSnippetsByProject(projectId: number): Promise<Snippet[]> {
    return await db
      .select()
      .from(snippets)
      .where(eq(snippets.projectId, projectId))
      .orderBy(asc(snippets.position));
  }

  async getSnippetsByFolder(folderId?: number): Promise<Snippet[]> {
    const condition = folderId 
      ? eq(snippets.folderId, folderId)
      : isNull(snippets.folderId);
      
    return await db
      .select()
      .from(snippets)
      .where(condition)
      .orderBy(asc(snippets.position));
  }

  async createSnippet(insertSnippet: InsertSnippet): Promise<Snippet> {
    const wordCount = this.calculateWordCount(insertSnippet.content || '');
    const preview = this.generatePreview(insertSnippet.content || '');
    
    const [snippet] = await db
      .insert(snippets)
      .values({
        ...insertSnippet,
        preview,
        wordCount,
        updatedAt: new Date(),
      })
      .returning();
    return snippet;
  }

  async updateSnippet(id: number, updateSnippet: UpdateSnippet): Promise<Snippet> {
    const updateData: any = { ...updateSnippet, updatedAt: new Date() };
    
    if (updateSnippet.content !== undefined) {
      updateData.wordCount = this.calculateWordCount(updateSnippet.content);
      updateData.preview = this.generatePreview(updateSnippet.content);
    }
    
    const [snippet] = await db
      .update(snippets)
      .set(updateData)
      .where(eq(snippets.id, id))
      .returning();
    return snippet;
  }

  async deleteSnippet(id: number): Promise<void> {
    await db.delete(snippets).where(eq(snippets.id, id));
  }

  // Unified ordering (mirrors sidebar logic exactly)
  async getOrderedChildren(projectId: number, parentId: number | null): Promise<Array<{ type: 'folder' | 'snippet', data: Folder | Snippet }>> {
    // Get folders and snippets using the same logic as the sidebar
    const childFolders = await this.getFoldersByParent(projectId, parentId ?? undefined);
    
    // Get ALL project snippets first, then filter by folder to ensure project isolation
    const allProjectSnippets = await this.getSnippetsByProject(projectId);
    const folderSnippets = parentId !== null
      ? allProjectSnippets.filter(s => s.folderId === parentId)
      : allProjectSnippets.filter(s => s.folderId === null);
    
    // Sort snippets by position (since we filtered manually)
    folderSnippets.sort((a, b) => (a.position || 0) - (b.position || 0));
    
    // Combine in sidebar order: folders first (sorted by position), then snippets (sorted by position)
    // Storage methods already sort folders by position using .orderBy(asc(position))
    const children: Array<{ type: 'folder' | 'snippet', data: Folder | Snippet }> = [
      ...childFolders.map(f => ({ type: 'folder' as const, data: f as Folder | Snippet })),
      ...folderSnippets.map(s => ({ type: 'snippet' as const, data: s as Folder | Snippet }))
    ];
    
    return children;
  }

  // Utility methods
  async repaginate(projectId: number): Promise<void> {
    // Get all folders and snippets for the project
    const projectFolders = await this.getFoldersByProject(projectId);
    const projectSnippets = await this.getSnippetsByProject(projectId);
    
    let pageNumber = 1;
    
    // Update page numbers based on hierarchy and position
    const updatePages = async (items: (Folder | Snippet)[], isSnippet: boolean) => {
      for (const item of items) {
        if (isSnippet) {
          await db
            .update(snippets)
            .set({ pageNumber })
            .where(eq(snippets.id, item.id));
          pageNumber++;
        }
      }
    };
    
    // Process root level snippets first
    const rootSnippets = projectSnippets.filter(s => !s.folderId);
    await updatePages(rootSnippets, true);
    
    // Then process folders and their contents
    const processFolderHierarchy = async (parentId?: number) => {
      const childFolders = projectFolders.filter(f => f.parentId === parentId);
      
      for (const folder of childFolders) {
        const folderSnippets = projectSnippets.filter(s => s.folderId === folder.id);
        await updatePages(folderSnippets, true);
        
        // Recursively process subfolders
        await processFolderHierarchy(folder.id);
      }
    };
    
    await processFolderHierarchy();
  }

  private calculateWordCount(content: string): number {
    return content.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  private generatePreview(content: string, maxLength: number = 200): string {
    const cleanContent = content.replace(/<[^>]*>/g, '').trim();
    return cleanContent.length > maxLength 
      ? cleanContent.substring(0, maxLength) + '...'
      : cleanContent;
  }
}

export const storage = new DatabaseStorage();
