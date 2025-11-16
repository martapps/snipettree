# replit.md

## Overview

This is a full-stack web application built with React/TypeScript on the frontend and Express.js on the backend. The application is "Snippetree" - a next-generation personal information manager inspired by TreePad organizer, designed for writers and content developers. Users can organize text snippets and folders in a hierarchical structure with drag-and-drop functionality on a visual canvas, combining hierarchical note management with a freeform drag-and-drop canvas interface.

## User Preferences

Preferred communication style: Simple, everyday language.
Must strictly follow Technical Design Specification document for all sidebar tree features.
Sidebar should work exactly like browser bookmarks with full drag-and-drop, rename, move, and customization features.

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

## Recent Changes

### TopBar Restructure (January 2025)
- ✓ Implemented two-tier TopBar structure with main controls on top tier and canvas/breadcrumb controls on second tier
- ✓ Added context-sensitive function buttons that appear when snippet cards are selected (Edit, Duplicate, Delete)
- ✓ Moved Canvas settings (Grid controls, Zoom, etc.) to second level of TopBar to align with Sidebar Tree section
- ✓ Added "Canvas View" label with Snap and Insert buttons for better UX
- ✓ Implemented faint gridlines with customizable grid sizes (Compact, Normal, Large, X-Large)
- ✓ Grid lines appear/disappear based on Grid mode toggle with snap-to-grid functionality

### Grid System Implementation
- ✓ Grid mode toggle with visual feedback (faint background gridlines)
- ✓ Customizable grid sizes: 10px (Compact), 20px (Normal), 30px (Large), 40px (X-Large)
- ✓ Snap-to-grid functionality that uses selected grid size for positioning
- ✓ Dynamic grid visualization using CSS background-image gradients

### Phase 3A: Visual Drag Feedback on Canvas (November 2025)
- ✓ Dotted rectangle placeholder appears during drag operations (sized per item type: 224x160px snippets, 200x120px folders)
- ✓ Blue location indicator badge shows drop coordinates: "Drop at (x, y)"
- ✓ Smooth visual feedback following mouse movement across canvas
- ✓ Grid-snapping integration: hover handler pre-calculates grid-aligned positions
- ✓ Drop handler uses `monitor.isOver({ shallow: true })` validation for canvas drops only
- ✓ Coordinate clamping prevents negative or extreme positions (clamped to [0, 10000] range)
- ✓ Grid formula: `Math.round(x / gridSize) * gridSize` applied during hover and drop
- ✓ Fallback calculation ensures grid-snapping works even on quick drops without hover
- ✓ Test-verified: Persisted coordinates are grid-aligned multiples when Snap is ON

### Phase 3B: Card Size Presets and Color Customization (November 2025)
- ✓ Created shared/constants.ts with CARD_SIZES presets (Small: 160x120, Normal: 224x160, Large: 280x200, X-Large: 336x240)
- ✓ Implemented useProject hook for managing project settings (cardSize, colorPalette, gridSize, gridMode)
- ✓ Settings Panel: Replaced slider with Select dropdown showing all card size presets with pixel dimensions
- ✓ Card components: SnippetCard and FolderCard accept cardSize prop and dynamically resize (folders scale at 70% of snippet size)
- ✓ Drag placeholders: Updated to use calculated sizes based on current cardSize setting
- ✓ Color customization: Enhanced ColorPicker to use DEFAULT_COLOR_PALETTE (8 colors: Blue, Green, Purple, Orange, Red, Pink, Teal, Amber)
- ✓ Color palette: Stored in project settings, customizable per project
- ✓ Per-card colors: Context menu "Change Color" opens ColorPicker, selections persist via updateFolder/updateSnippet mutations
- ✓ Settings persistence: SettingsPanel syncs with projectSettings via useEffect to prevent stale data overwrites
- ✓ Settings flow: home.tsx → useProject() → { settings, updateSettings } → API PATCH /api/projects/:id → cache invalidation

### Phase 4: Repaginate Button Implementation (November 2025)
- ✓ Database schema: Added `pageNumber` column to folders table (matching existing snippets column)
- ✓ Backend logic: Updated `repaginate()` method to assign sequential page numbers to BOTH folders and snippets via depth-first traversal
- ✓ SQL ordering: All folder/snippet queries use `ORDER BY ... NULLS LAST` for consistent ordering matching client-side logic
- ✓ UI component: Added Repaginate button to TopBar (next to Export button) with RotateCcw icon
- ✓ Frontend cache: Updated handleRepaginate to invalidate both folders and snippets queries for UI refresh
- ✓ End-to-end tested: Button triggers API call, database updates page numbers for all items, UI displays updated values
- ✓ Ordering logic: Depth-first traversal assigns page 1 to first root item, recurses into children before processing siblings

### Canvas Multi-Select Foundation (November 2025)
- ✓ **State Management**: Set-based `selectedItemIds` tracks selected items as "type-id" keys
- ✓ **Single-Click Selection**: Selects clicked item, replaces previous selection, sets anchor for Shift+Click
- ✓ **Ctrl+Click Toggle**: Adds/removes items from selection (Cmd+Click on macOS)
- ✓ **Shift+Click Range**: Selects all items within bounding box from anchor to clicked item
- ✓ **Lasso Selection**: Drag on canvas creates selection rectangle, selects all intersecting cards
- ✓ **Bounding Box Intersection**: Proper rectangle overlap detection (not just origin point)
- ✓ **Visual Feedback**: Blue ring (ring-2 ring-blue-500) and 95% scale on selected cards
- ✓ **Lasso Visual**: Semi-transparent blue rectangle appears during drag with crosshair cursor
- ✓ **Status Bar**: Shows "X selected" count at bottom of canvas
- ✓ **Canvas Clear**: Clicking canvas background clears selection (mouseUp handler)
- ✓ **Event Handling**: All card clicks use `e.stopPropagation()` to prevent immediate deselection
- ✓ **Cross-Component**: Works on both FolderCard and SnippetCard components
- ✓ **Anchor Lifecycle**: Regular/canvas clicks set/clear anchor, Ctrl maintains it, Shift requires it
- ✓ **Ctrl+Lasso**: Holding Ctrl during lasso adds to existing selection
- ✓ **Smart Detection**: Lasso only triggers when mouse moves >5px (prevents accidental lasso on clicks)
- ✓ **Card Dimensions**: Uses CARD_SIZES and FOLDER_SIZE_RATIO for accurate hit testing
- ℹ️ **Known Limitation**: Canvas background clicks may occasionally be blocked by react-dnd draggable overlays in complex scenarios, but works in majority of cases

### Text Editor RTL Bug Fix (November 2025)
- ✓ **Root Cause**: Combination of `dangerouslySetInnerHTML` with `dir="ltr"` caused browser to reverse text character-by-character
- ✓ **Solution**: Removed `dangerouslySetInnerHTML`, implemented ref-based content initialization via `useRef` and `useEffect`
- ✓ **Implementation**: Editor content set with `editorRef.current.innerHTML = snippet.content` on mount and snippet changes
- ✓ **State Sync**: Added `setContent(snippet.content)` in initialization effect to keep save payload synchronized
- ✓ **Text Direction**: Retained `dir="ltr"` attribute to force left-to-right text display
- ✓ **Testing**: End-to-end verified text saves correctly (not reversed) and editor loads existing content on reopen
- ✓ **Files Modified**: client/src/components/EditSnippetModal.tsx