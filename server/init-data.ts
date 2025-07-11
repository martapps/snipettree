import { storage } from "./storage";

export async function initializeDefaultData() {
  try {
    // Create a default project
    const project = await storage.createProject({
      name: "My First Project",
      description: "A sample project to get started with Snippetree",
      settings: {
        theme: "light",
        gridLayout: "rows",
        cardSize: 100,
        insertionLineColor: "#3B82F6"
      }
    });

    // Create some sample folders
    const chapter1 = await storage.createFolder({
      projectId: project.id,
      name: "Chapter 1",
      position: 0,
      canvasX: 50,
      canvasY: 50,
      color: "#8B4513"
    });

    const chapter2 = await storage.createFolder({
      projectId: project.id,
      name: "Chapter 2", 
      position: 1,
      canvasX: 300,
      canvasY: 50,
      color: "#8B4513"
    });

    // Create some sample snippets
    await storage.createSnippet({
      projectId: project.id,
      folderId: chapter1.id,
      title: "Introduction",
      content: "Welcome to Snippetree! This is a powerful tool for organizing your writing and ideas visually.",
      position: 0,
      pageNumber: 1,
      canvasX: 50,
      canvasY: 200,
      color: "#3B82F6"
    });

    await storage.createSnippet({
      projectId: project.id,
      folderId: chapter1.id,
      title: "Getting Started",
      content: "To get started with Snippetree, you can create folders to organize your content and snippets to store your text. Drag and drop items on the canvas to reorganize them visually.",
      position: 1,
      pageNumber: 2,
      canvasX: 300,
      canvasY: 200,
      color: "#10B981"
    });

    await storage.createSnippet({
      projectId: project.id,
      folderId: chapter2.id,
      title: "Advanced Features",
      content: "Snippetree offers advanced features like import/export, rich text editing, and hierarchical organization. You can import text files and split them into snippets automatically.",
      position: 0,
      pageNumber: 3,
      canvasX: 550,
      canvasY: 200,
      color: "#8B5CF6"
    });

    // Create a root-level snippet
    await storage.createSnippet({
      projectId: project.id,
      title: "Project Notes",
      content: "These are general project notes that don't belong to any specific chapter. You can organize content at multiple levels.",
      position: 0,
      pageNumber: 4,
      canvasX: 50,
      canvasY: 400,
      color: "#F59E0B"
    });

    console.log("Default data initialized successfully!");
    return project.id;
  } catch (error) {
    console.error("Error initializing default data:", error);
    return null;
  }
}