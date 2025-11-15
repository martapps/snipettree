import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Projects table - root container for all content
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  settings: jsonb("settings").default({}),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Folders table - hierarchical organization
export const folders: any = pgTable("folders", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  parentId: integer("parent_id").references((): any => folders.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").default("#8B4513"),
  position: integer("position").default(0),
  pageNumber: integer("page_number").default(1),
  canvasX: real("canvas_x").default(0),
  canvasY: real("canvas_y").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Snippets table - individual content pieces
export const snippets = pgTable("snippets", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  folderId: integer("folder_id").references(() => folders.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull().default(""),
  preview: text("preview").notNull().default(""),
  color: text("color").default("#3B82F6"),
  position: integer("position").default(0),
  pageNumber: integer("page_number").default(1),
  canvasX: real("canvas_x").default(0),
  canvasY: real("canvas_y").default(0),
  wordCount: integer("word_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const projectsRelations = relations(projects, ({ many }) => ({
  folders: many(folders),
  snippets: many(snippets),
}));

export const foldersRelations = relations(folders, ({ one, many }) => ({
  project: one(projects, {
    fields: [folders.projectId],
    references: [projects.id],
  }),
  parent: one(folders, {
    fields: [folders.parentId],
    references: [folders.id],
    relationName: "folderParent",
  }),
  children: many(folders, {
    relationName: "folderParent",
  }),
  snippets: many(snippets),
}));

export const snippetsRelations = relations(snippets, ({ one }) => ({
  project: one(projects, {
    fields: [snippets.projectId],
    references: [projects.id],
  }),
  folder: one(folders, {
    fields: [snippets.folderId],
    references: [folders.id],
  }),
}));

// Insert schemas
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFolderSchema = createInsertSchema(folders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSnippetSchema = createInsertSchema(snippets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Update schemas
export const updateProjectSchema = insertProjectSchema.partial();
export const updateFolderSchema = insertFolderSchema.partial();
export const updateSnippetSchema = insertSnippetSchema.partial();

// Types
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type UpdateProject = z.infer<typeof updateProjectSchema>;

export type Folder = typeof folders.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;
export type UpdateFolder = z.infer<typeof updateFolderSchema>;

export type Snippet = typeof snippets.$inferSelect;
export type InsertSnippet = z.infer<typeof insertSnippetSchema>;
export type UpdateSnippet = z.infer<typeof updateSnippetSchema>;
