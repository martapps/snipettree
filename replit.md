# replit.md

## Overview

This is a full-stack web application built with React/TypeScript on the frontend and Express.js on the backend. The application appears to be a snippet management system with a visual canvas interface, similar to a digital corkboard or scrivener-style writing tool. Users can organize text snippets and folders in a hierarchical structure with drag-and-drop functionality on a visual canvas.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query (React Query) for server state, local React state for UI
- **Drag & Drop**: react-dnd with HTML5 backend
- **Build Tool**: Vite

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with ESM modules
- **Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM
- **File Upload**: Multer middleware
- **Session Storage**: connect-pg-simple for PostgreSQL sessions

## Key Components

### Database Schema
The application uses three main entities:
- **Projects**: Root containers for all content with settings stored as JSONB
- **Folders**: Hierarchical organization with parent-child relationships, canvas positioning, and color coding
- **Snippets**: Individual text content pieces with canvas positioning, page numbers, word counts, and color coding

### Frontend Components
- **Canvas**: Main visual workspace with drag-and-drop positioning, zoom controls, and grid/freeform modes
- **Sidebar**: Hierarchical tree view of folders and snippets with collapsible navigation
- **TopBar**: Breadcrumb navigation, zoom controls, import/export functions, and settings access
- **EditSnippetModal**: Rich text editor for snippet content with formatting toolbar
- **ContextMenu**: Right-click actions for folders and snippets (edit, delete, color change)

### API Routes
- Project management endpoints
- Folder CRUD operations with hierarchical support
- Snippet CRUD operations with content management
- File import/export functionality
- Repositioning and repagination utilities

## Data Flow

1. **Application Bootstrap**: User accesses the application, loads default project or navigates to specific project
2. **Data Fetching**: TanStack Query fetches folders and snippets for the current project
3. **Canvas Rendering**: Components render on canvas with stored positions, user can drag to reposition
4. **Content Management**: Users can create, edit, and organize snippets and folders through various interfaces
5. **Persistence**: All changes are immediately synced to the database via API calls
6. **Import/Export**: Users can import text files (split by separators) and export organized content

## External Dependencies

### Frontend Libraries
- **shadcn/ui**: Comprehensive component library built on Radix UI primitives
- **TanStack Query**: Server state management and caching
- **react-dnd**: Drag and drop functionality
- **date-fns**: Date manipulation utilities
- **Tailwind CSS**: Utility-first styling framework

### Backend Libraries
- **Drizzle ORM**: Type-safe database interactions with PostgreSQL
- **@neondatabase/serverless**: Serverless PostgreSQL driver
- **multer**: File upload handling
- **express**: Web server framework

### Development Tools
- **Vite**: Fast build tool and dev server
- **TypeScript**: Type safety and developer experience
- **ESBuild**: Fast bundling for production builds

## Deployment Strategy

The application is configured for deployment with:
- **Production Build**: Vite builds the frontend to `dist/public`, ESBuild bundles the server to `dist/index.js`
- **Environment Variables**: Database connection via `DATABASE_URL` environment variable
- **Static File Serving**: Express serves the built frontend in production mode
- **Development Mode**: Vite dev server with HMR for frontend, tsx for server hot reloading

The build process creates a single deployable package with both frontend and backend bundled together, suitable for platforms like Replit, Vercel, or similar hosting services.