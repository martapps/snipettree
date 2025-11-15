# **Snippetree – Technical Design Specification**

## **Step 1: Project Overview and Name Suggestion**

**Name Suggestion:** *Snippetree* (working title). This application is a next-generation personal information manager that enables users (e.g., writers and content planners) to organize, reorder, and store content snippets in a visual, flexible way. 

The core idea is to combine a file import feature, a file-splitting feature (files get split wherever a special code is identified in the content), with hierarchical note management (tree of folders/pages), a feature-rich content editor (for each snippet), and a freeform **drag-and-drop canvas** (reminiscent of a corkboard) for rearranging snippets of content like rearranging “post-it” notes around. 

This tool addresses the problem of linear writing by letting users jot down ideas or sections out of order into snippet cards, and then visually shuffle and structure them using drag-and-drop and snap-to-grid until the flow is right. Ultimately, it improves writing workflows by enabling easy reorganization of chapters, notes, or project components without manual copy-paste in a single document.

All content is stored in the application’s database.

## **Step 2: Top Bar and Navigation**

The modern interface layout is inspired by a corkboard-style organizer. The top bar contains global controls, the left sidebar shows a tree of rearrangeable, nestable folders/documents, and the main area displays snippet cards on a canvas when folders or cards are clicked in the sidebar. The breadcrumb in the top bar indicates the current folder (for example, “Draft”), and snippet cards (such as “Page 1” and “Page 2”) are arranged in a grid on the canvas.

 The **Top Bar** spans the top of the application and provides global navigation and actions. It includes:

* **App Title/Logo:** Displays the application name (e.g., *Snippetree*) for branding and quick identification.

* **File Controls:** Buttons for *Upload/Import* (to bring content into the app from files) and *Download/Export* (to save the organized content back to a file format). For example, users can import a text file and later export the reorganized version of the document as a text file with the content restructured in a different order (i.e., the order in which each snippet card in the digital canvas was rearranged and saved).

* **Zoom Controls:** Buttons (or slider) to zoom the canvas in or out, ranging from e.g., 10% to 250% magnification. This lets users see an overview of all cards or zoom in to read/edit content on a specific card. As the canvas is zoomed out, more cards display on the grid. Users can also select custom grid settings for each snippet card (e.g., display a grid of cards with 8 rows and six columns, or 12 rows and 4 columns).

* **Breadcrumb Navigation:** A dynamic breadcrumb trail that shows the path of the current open folder/subfolder. For instance, “Project \> Chapter 2 \> Notes” indicates that the user is currently viewing the “Notes” subfolder within “Chapter 2”. Each segment of the breadcrumb is clickable, allowing quick navigation to any parent folder level.

* **View/Canvas Settings:** Optionally, shortcuts or icons to toggle certain view modes or open the Settings panel. This could include a grid toggle (row vs column arrangement), snap-to-grid, or other layout-specific tools for convenience.

## **Step 3: Sidebar – Nested Folders & Snippet Tree**

The **Sidebar** is a collapsible pane on the left side that displays a hierarchical tree of **folders, subfolders, and snippet cards** (much like chapters, sections, and pages in a document outline). Users can create an unlimited number of nested folders to organize content (for example, chapters containing scenes, or project phases containing tasks). Key behaviors and features of the sidebar include:

* **Folder Management:** Users can add new folders or subfolders, rename them by clicking their names (inline editing), and arrange them in the desired order via drag-and-drop. Folders are represented by folder icons and can contain either subfolders or individual snippet cards. Dragging a folder in the list shows a horizontal insertion line indicating where it will be placed if dropped (this line’s color can be customized in settings; default: blue). When a folder’s position is moved in the hierarchy, all its child items move with it.

* **Snippet Cards in Tree:** Each text snippet (card) is also listed as an item under its containing folder in the sidebar (with an icon indicating it’s a card or page). These can be dragged up or down to reorder within the folder or even dragged into a different folder. When dragging a snippet in the tree, a blue horizontal insertion line indicates the target position relative to other items, making placement clear. Dropping the item moves it to that new spot.

* **Selection Sync:** Selecting a snippet card on the canvas will automatically highlight the corresponding item in this sidebar tree (and vice versa). This helps users identify which snippet they are working on in the context of the whole project structure. For example, clicking the “Introduction” card on the canvas will scroll to and highlight “Introduction” in the sidebar tree, ensuring the user knows where that card lives in the outline hierarchy. Similarly, selecting a folder in the sidebar tree displays all its Snippet Cards in the Canvas section.

* **Context Menu:** Right-clicking any item in the sidebar (folder or card) opens a context menu with options such as Move (send the item to a different folder), Edit/Rename, Add New (create a subfolder or add/import a new snippet under that folder), and **Delete**. This provides quick access to common actions without leaving the sidebar. Folders also include **Import/Export** options, allowing files to be uploaded and converted into Snippet Cards within those folders.

## **Step 4: Snippet Canvas View**

The **Canvas** occupies the central area of the app and is a freeform space where **snippet cards** (and folder thumbnails) are laid out visually. When the top-level project is open (root level), the canvas shows all top-level folders and any loose snippet cards. Each folder appears as a draggable **folder card** (which may display a preview of its contents or an icon), and each snippet appears as an index-card-like **thumbnail** showing a preview of its text. Double-clicking a folder on the canvas navigates to that folder (making it the current view context) and updates the breadcrumb; the canvas then shows that folder’s subfolders and snippet cards. Users can navigate back to parent folders via the breadcrumb or the back button. Key points about the canvas:

* **Draggable Snippet Cards:** Each snippet is represented as a card that can be freely dragged around the canvas. Users can rearrange content by dragging cards to new positions. When a card is dragged, a **placeholder outline** (a dotted rectangle) and a location bar (default blue) may appear at potential drop locations on the grid to indicate where it will land, helping users visualize reordering in real time. When the card is dropped, other cards snap into their new order automatically.  
* **Card Size & Color**: Snippet cards conform to the default size and color specified in the settings. Changing the size in the settings changes all card sizes. Snippet card colors, however, can be individually selected from a menu with custom colors and editable color names to override the default color, making this feature useful for visually labelling or highlighting selected cards.  
* **Card Preview Content:** The snippet cards show a preview – typically the title (which could be the first line or a user-defined title) and maybe the first few lines of the content – so that users can identify them at a glance. The card’s thumbnail can also reflect the text formatting (headings, bold, bullet points, etc.) as much as possible, preserving the content's look. This way, if a snippet starts with a heading or contains a list, those elements are visible on the card, maintaining context.  
* **Card Pagination:** Every snippet card displays a page number to reflect its position in the document and location in the sidebar tree hierarchy. The pagination order flows from the topmost item (card or folder) in the sidebar tree’s root level, down through all folders and their subfolders. When a snippet card is rearranged, it preserves its page number until the user hits the Repaginate button in the Top Bar, at which point, the pagination order reflows through the existing hierarchy. This operation can be undone by clicking on the Undo/Redo button in the Top Bar until the document is manually resaved.  
* **Editing Snippets:** Users can edit a snippet by double-clicking its card (or selecting an “Edit” option). This opens a larger editable view of the card’s content (either an inline expansion on the canvas or a pop-up editor panel). The editing view allows full rich-text editing – users can modify text, apply formatting (bold, italic, colors, bullets, etc.), and then **Save** or **Cancel**. Hitting Save commits the changes to that card (updating the card preview and storing the new content in the project data), whereas Cancel will discard changes. The ability to preserve original formatting is crucial – for instance, if the imported text had headings or colored text, those remain intact through editing and exporting.  
* **Zoom & Navigation on Canvas:** Users can zoom in for detailed editing or zoom out for an overview. Panning is supported via scrollbars or by clicking and dragging the blank space to move around an infinite canvas. The canvas is of unlimited size (scrolling infinitely in all directions), so users are not constrained and can lay out many cards. This infinite space is managed via a **snap-to-grid** system (detailed in a later step) to keep things organized in rows or columns. If users have more cards than fit on a single screen at a given zoom level, they can scroll vertically and horizontally to see all content.

## **Step 5: Settings Panel and Preferences**

The **Settings** section is accessible via a gear icon or menu, typically opening a sidebar or a modal dialog where users can configure various app preferences. This includes:

* **Canvas Display Settings:** Options to configure the canvas grid (e.g., number of rows or columns in the layout), toggle between row-based or column-based flow (detailed in *Canvas Layout* step), and set the spacing (padding), size, and default color of snippet cards. Users can also set grid snap on/off or adjust grid spacing to get more freeform placement rather than strict alignment. Additionally, the zoom magnification range (e.g., minimum 10%, maximum 250%) can be adjusted here if needed.

* **Appearance/Theme:** Users can select styles and colors for the interface, including light/dark mode, the canvas background color (or a textured background like a corkboard), and color themes for cards or folders. This also includes choosing the highlight color (for the selection highlight in the sidebar) and the **insertion line color** for drag-and-drop feedback. For instance, a user might prefer the insertion guideline to be red instead of blue – they can set that here (the default is blue if not changed).

* **Import/Export Settings:** Preferences for how files are imported and exported. For import, users can define the default **snippet separator token** (see next steps on content splitting) and any rules for recognizing headings (if the app should automatically treat certain lines as titles). For export, users can set defaults such as whether to include folder names as section headings in the output, which page size or format to use for Word/Google Doc/PDF/Text output, etc. (The actual export operation will also allow choices each time, but defaults can be set here).

* **User Preferences & Misc:** Other preferences include auto-save intervals, whether to prompt for repagination on reordering (see the Pagination step), enabling/disabling certain confirmations or tutorial tips, and managing account or cloud sync settings (if any). The settings panel is organized into tabs or sections for ease of use (e.g., General, Appearance, Import/Export, Advanced).

## **Step 6: File Importing and Basic Exporting**

One of the key features is **flexible file uploading** to bring in content, as well as the ability to export the finished work. Users can import content from several formats:

* **Plain Text or Markdown files:** .txt or .md files can be read directly.

* **Word Processor documents:** .docx (Word) and potentially Google Docs (via an API or by exporting from Google Docs) are supported, so users can import their existing drafts.

* **PDF files:** The app can ingest PDFs by extracting text (formatting may be limited depending on PDF content), allowing users to reorganize text from PDFs as snippets.

When a file is uploaded, the application reads its contents and splits them into snippet cards according to user-defined rules (see the next step for the splitting logic). The original text formatting (headings, bold, lists, etc.) is preserved in the snippet content as much as possible during import. This means if the source document has **Chapter titles** styled as headings or bullet lists, those styles carry over into the snippet cards’ content, so the user doesn’t lose document structure information.

After organizing and editing snippets on the canvas, the user can **export** or download the compiled content. Supported export formats mirror the import options: for example, the user can export the project as a .docx Word file, a Google Doc (if integrated), a PDF, or a plain text file. The exported document will reflect the **new snippet order and hierarchy** as arranged in the app (e.g., chapters and sections reordering will be reflected in the output). By default, the export will concatenate all snippet texts in hierarchical order (folders and subfolders determining the sequence) into a single continuous document, applying page breaks or section breaks as needed (especially for PDF/Word outputs). In a later step, we’ll discuss options for including or excluding the folder titles as headings in the export. This lets users seamlessly move from freeform arrangement back to a polished linear document when they’re done organizing.

Essentially, the application imports a source file, splits it into multiple fragments that can be reorganized and rearranged according to defined “split markers,” then puts then outputs the entire reorganized document as one file.

**Note: For the MVP version, text-only files are fine. We can add additional formats later if required (e.g., docx, PDF, Google Doc, etc.)** 

## **Step 7: Splitting Content into Snippets**

To convert a large body of text into manageable **snippet cards**, the app uses a user-defined **separator token** to know where to cut the text. By default, let’s say the token is `[CARD]`. A user can insert this token at points in their document (or configure the app to treat certain patterns, like a specific heading style or delimiter, as a split). When the file is imported, the application will scan for the separator and chop the content accordingly.

For example, consider a text file input like:

\[CARD\]    
In the realm of creativity, ideas flow like a river... (paragraph continues)  

\[CARD\]    
The journey of exploration often leads us to uncharted territories... (paragraph continues)  

\[CARD\]    
Ultimately, the pursuit of knowledge and creativity is a lifelong adventure... (paragraph continues)  

In this case, the text contains three `[CARD]` markers (one at the very start, then two more separating paragraphs). The app would create **three snippet cards** from this input. Each card’s content will include the paragraph(s) following a `[CARD]` up until the next `[CARD]` or the end of the document. The markers themselves are removed from the content during this process. The result is that each idea or section becomes a separate card that can be individually moved on the canvas.

**Note:** The snippet splitting respects formatting. If a section of text started with a title (e.g., “Chapter 1: Introduction”) in bold or a certain style, that snippet card retains that as a heading. Lists, indentation, font colors, and other rich text are preserved within each snippet card. This is crucial to ensure users do not lose the structure when splitting. Users can change the separator token in settings if “\[CARD\]” conflicts with their content, or choose to split by other criteria (e.g., every H1 heading starts a new card). If no separators are present and the user chooses, the app could also automatically split by paragraphs, page breaks, section breaks, or other heuristics, but explicit markers give the most control.

## **Step 8: Snippet Card Properties and Editing**

Each snippet, once turned into a draggable card on the canvas, has several properties and interactive features:

* **Content Preview & Meta:** The card displays a preview of its text content. By default, this might be the first few lines or a special title line. The user may be allowed to set a custom title for the card (separate from the content text) – for instance, a snippet card might have an internal title “Scene 5: The Reveal” even if the text starts with dialogue. This title could show on the card for easy identification. The card might also display an icon or label if it has certain attributes (like a comment or an image attachment) in future expansions.

* **Editable Content:** As described earlier, double-clicking a card or pressing its “Edit” button opens the snippet in an editor. In edit mode, the card might expand in place or open a side panel where the full text can be edited with a rich text editor. Users can format text, add or remove content, etc. Once editing is done, clicking **Save** will update the card’s content (and the preview on the thumbnail). If the user clicks **Cancel** or closes the editor, changes are discarded, and the card remains as it was.

* **Undo/Redo and Versioning:** The application supports undo/redo for recent actions. For example, if a user drags cards into a new order but then wants to revert, an Undo will move them back. Similarly, text edits on a card can be undone before saving. Additionally, users can **manually save versions of the entire layout**. This versioning allows them to revert the whole project to an earlier saved state if needed. For instance, a writer might experiment with a different chapter order, save that as a version, and later compare or go back to a previous ordering if it doesn’t work out.  
* **Card Creation and Importing:** A property of folders in the sidebar tree and insertion markers in the Canvas section is the option to insert content. This can be done either by creating and inserting a number of blank snippet cards at the selected location or by uploading a new file, which the application will then split into snippet cards using the selected separator.

* **Card Deletion and Removal:** If a snippet card is no longer needed, the user can delete it (via the right-click menu or a delete button). Deleting a card removes it from the canvas and sidebar (with a confirmation prompt to avoid accidental loss). The content would then not appear in the exported document. (Alternatively, a “Trash” folder could collect deleted items for recovery – depending on design scope.)

* **Reordering and Saving:** When the user has dragged cards into a new order and is satisfied, they should save the project (either via an explicit Save action or via auto-save). Upon saving, the application locks in the new sequence of snippets. If the user then exports the document, the snippets will be output in this saved order. The **pagination numbers** on cards (discussed later) might update upon save if the user chooses to repaginate. Essentially, saving confirms the current layout as the latest project state for output.

Once edited and organized, snippet cards collectively represent the fully rearranged content ready to be exported or further edited. This system makes it easy to see the “big picture” of a document at a glance, manipulate its parts, and drill down to edit details as needed.

## **Step 9: Organizing Snippets into Folder Hierarchy**

Beyond just a flat collection of cards, users can organize cards into **folders and subfolders** to add a hierarchical structure to their project. This is analogous to chapters containing scenes or sections containing subtopics. The app fully supports nested folders (folders within folders, to any depth) to mirror complex document structures. Key points include:

* **Individual Snippet Cards display at the top of the list, followed by Folders.** A snippet card could include pages of content that don’t need reordering, while Folders contain snippet cards representing sections of the uploaded document or file whose content needs to be reorganized for that section only. For example, let’s say a 10-chapter manuscript is uploaded to the application, and everything from the book’s first pages and introduction to the end of the third chapter is fine as it is, but the content in Chapters 4, 5, and 6 needs reorganizing, and everything from then on is also fine as it is. A snippet card could contain everything from the beginning of the manuscript to the end of the third chapter, followed by three folders for chapters 4 to 6 containing multiple snippet cards, followed by a snippet card that includes all of the content from chapters 7 to 10m through to the last page.   
* **Unlimited Nested Folders:** Users can create as many folders and nesting levels as needed. For example, a top-level folder could be a Part of a book, inside it folders for each Chapter, and inside those, snippet cards for each Scene. Folders are visually represented in the sidebar (tree view) and also on the canvas (as folder icons or containers).

* **Moving Cards into Folders:** There are multiple intuitive ways to place snippet cards into folders:

  * *Drag and Drop:* Simply drag a card over a folder in the sidebar; the folder will highlight (and possibly expand after a short hover). Dropping the card onto the folder will move it into that folder. (On the canvas, dragging a card over a folder thumbnail could similarly move it.)

  * *Right-Click “Move To”:* A context menu on a card (either on the canvas or the sidebar) allows the user to select “Move to…” and choose the target folder from a list of existing folders (perhaps presented as a submenu or a dialog with the folder tree). This is useful if the target folder is off-screen or deeply nested.

  * *Multi-Select and Drag:* Users can hold Ctrl (or Cmd) to select multiple cards, hold Shift to select a range (in sidebar list view), or click-drag a lasso around multiple cards on the canvas. Once multiple cards are selected as a group, a single drag operation moves all of them. Dropping them into a folder will move all selected snippets into that folder.

  * *Insert via Canvas Tool:* The canvas could provide an “Import into this folder” tool: for example, when viewing a folder’s canvas, clicking an empty grid slot or a special “+” between cards could open an import dialog to bring in new snippets directly into that folder (as opposed to importing at root and then moving). This allows adding new content to specific sections without leaving that context.

* **Folder Reordering:** Folders themselves can be reordered at any given level. In the sidebar, users can drag entire folders up or down to rearrange the chapter/section order. On the canvas, if folder thumbnails are displayed, they can be dragged around like cards to change the order. The drop indicators (blue lines or placeholder spaces) will appear to show where the folder will land when reordering. Subfolders can similarly be reordered within their parent folder. This hierarchical reordering capability ensures that the final sequence of content in the document can be visually managed at macro (chapter) and micro (scene) levels.

* **Navigating Folders:** To open a folder and see its contents, users double-click it (or single-click in the sidebar). This loads that folder’s items onto the canvas (replacing the previous view) and updates the breadcrumb trail to show the folder’s name. Inside a folder’s canvas, the user can continue organizing its cards or even create further subfolders. There’s always a quick way to go “up” a level (e.g., clicking the parent in the breadcrumb). This design keeps the interface focused by showing one folder’s content at a time on the canvas (similar to how opening a folder in an explorer shows its contents).

* **Hierarchy in Export:** The folders and subfolders ultimately define the structure of the output document. The sequence in the sidebar, from top to bottom, traversing folders depth-first, is the default reading order. For instance, all snippets in folder1 (in their order) will come before those in folder2, etc. This hierarchy can be optionally translated into headings or chapters in the exported document (see Export Options). If the user chooses to include them, folder names could serve as headings (e.g., folder names as chapter titles in bold). If not, the export will just flow all snippet texts sequentially.

## **Step 10: Canvas Layout Configuration & Insertion Tools**

The app’s canvas offers configurable layout behavior to arrange snippet cards in a clear, grid-like manner. Users can tailor how cards are distributed across the canvas:

* **Rows vs Columns Layout:** In Settings (or via a toggle), the user can choose the primary flow of cards:   
  \- **Grid: Rows** means cards will fill left-to-right in a row until the row count is reached, then wrap to the next line (much like text in a paragraph, or how Scrivener’s corkboard arranges cards left-to-right then top-to-bottom).   
  \- **Grid: Columns** means cards stack top-to-bottom in a column until a set number of columns is filled, then start a new column to the right. This gives flexibility in viewing order – some might prefer scrolling vertically versus horizontally. In either mode, the visual order corresponds to reading order: e.g., Row mode yields a grid that reads left-to-right, top-to-bottom; Column mode would read top-to-bottom, left-to-right, ensuring what you see is the sequence that will be in the document.

* **Grid Size (Dimensions):** The user sets a number (N) that represents the fixed count of rows or columns (depending on the chosen mode). For example, if 15 snippet cards are in a folder and the grid size is set to 3 in **Rows mode**, the canvas will display 3 rows and automatically create 5 columns (since 15/3 \= 5\) to accommodate all cards. If instead in **Columns mode** with a grid size of 3, it would display 3 columns and 5 rows. Adjusting this setting changes the thumbnail sizes: more columns (or rows) means each card is smaller to fit on screen, fewer means each card is larger. Users can experiment to find an optimal view (e.g., 3 columns might make cards large and easy to read, whereas 6 columns would show more cards at once but with smaller text).

* **Auto-Arrangement and Spacing:** Whenever a card or folder is moved on the canvas, the others automatically shift to maintain the grid. There’s no manual gap placement needed – dropping a card into a new spot will push others forward or back in sequence. A faint **insertion outline** may appear between cards as you drag (like an empty slot) to show where the card can be inserted. Upon drop, cards “snap” into the new grid order around it. This ensures the canvas always reflects a coherent ordering (no overlapping cards unless in a freeform mode). The snapping behavior feels natural – similar interfaces have cards that magnetically align into place when moved. For users who prefer a completely freeform layout, an option could turn off the enforced grid, but by default, the snap-grid is on to maintain unambiguous ordering.

* **Infinite Canvas & Scrolling:** The canvas supports infinite scrolling, meaning if there are more cards than fit in the visible area, users can scroll to reveal more (the grid will just continue). There are no “pages” on the canvas – it’s a continuous space. This is important because, as a project grows (say 100+ snippets), the user can still arrange everything without running out of room. Performance-wise, the app might virtualize off-screen cards to keep things smooth. Please note, however, that snippet cards must be wholly visible within the Canvas view. No part of the snippet card can display where the user cannot scroll to view or access it. Also, cards cannot overlap one another (e.g., display stacked upon one another.) Every folder and snippet card must occupy a unique space and position on the Canvas grid. 

* **Insertion Tool for Imports:** As mentioned, when viewing a particular folder’s canvas, users might want to import or add new snippets directly there. The canvas can facilitate this by showing an **Insert Here** control between cards or between grid rows. For example, a small “+” button or a highlighted gap could appear if you hover the cursor between two cards. Clicking it could prompt to import a file or create a new blank snippet, and then place that new snippet card at that location. This saves time by letting users directly populate sections without having to drag things around after import.

Overall, these layout settings let users customize how they see their project’s mosaic of snippets. Whether they prefer a wide overview or a narrow, focused column, the app can accommodate and update the arrangement dynamically as cards are moved or added.

## **Step 11: Drag-and-Drop Visual Feedback and Highlights**

To make the drag-and-drop experience intuitive, the application provides clear visual cues during the operation:

* **Blue Insertion Line:** When dragging an item (either a snippet card or a folder), a bright **insertion line** is shown at the potential drop location. On the canvas, this might be a vertical or horizontal line between cards (depending on the row/column layout) to indicate where the card will slot. In the sidebar tree, it is a horizontal line between items. For example, as a user drags a card upward in the list, a blue line appears between two cards to show the new position if dropped, giving precise placement feedback. This visual indicator is a standard in modern UI for reordering lists and is crucial for usability. In Settings, the user can choose a different color for this line (some might want it more noticeable if they are color-blind or working on a certain background; e.g., they might switch it to red or green). The line's thickness is just enough to be visible but not obtrusive.

* **Placeholder Card Outlines:** As mentioned earlier, while dragging a card over the canvas, the target grid position can display a placeholder – essentially a dotted outline of a card “frame” appearing in the grid where the dragged card would drop. This is like creating a temporary empty slot that other cards shuffle around. It helps users see the future layout in real time. If dragging over a folder (on the canvas or the sidebar), the folder might likewise highlight, or an outline will show the card nested within that folder. If multiple items are dragged, multiple outlines might appear to show how a block of cards will fit in. Once the mouse button is released and a drop occurs, the outlines disappear and the actual card(s) settle into place.

* **Highlight on Selection:** When a snippet card is selected on the canvas (clicked or currently being edited), that card is visually highlighted (e.g., with a glowing border or a shadow). At the same time, the corresponding entry in the left sidebar tree is also highlighted (synchronized selection). This dual highlight ensures the user always knows which item is active and where it lives in the hierarchy. For instance, if the “Scene A” card is selected on canvas, “Scene A” in the sidebar might get a blue highlight background. If a user selects a folder in the sidebar, the canvas view switches to that folder, so the highlight context changes accordingly.

* **Drag Hover Effects:** When dragging an item over a scrollable list (sidebar) or the canvas edge, auto-scrolling may occur (e.g., if you hold it near the top, the list scrolls up, etc.) to allow moving items farther. Also, hovering over a collapsible folder node in the sidebar while dragging could temporarily expand it so you can drop inside. Visual cues, such as a slight expansion or color change of a folder icon when something is dragged over it, indicate that it can accept the drop. All these feedback elements make the drag-and-drop interactions discoverable and reduce mistakes.

These visual aids provide clarity during reordering operations, which can otherwise be error-prone. The combination of insertion lines and placeholder outlines is a common best practice for clearly showing “where the dragged item will go” to the user, preventing confusion and helping them organize confidently.

## **Step 12: Pagination and Reordering Management**

Because this tool is aimed at producing ordered documents (like chapters of a book or sections of a report), it provides a way to track and update **pagination or numbering** of snippets:

* **Snippet Sequence Numbers:** Every snippet card can display a small **page number or sequence number** in one corner (for example, at the top-right of the card, a number like 5, 6, 7... indicating its position in the overall document). This gives the user immediate feedback on the order. These numbers are generated based on the current saved order of cards in the hierarchy. For instance, the first card in the first folder might show “1”, the next “2”, and so on through all top-level and nested items. If folders are treated as chapters, numbering might restart in each folder (an optional setting) or continue globally. However, the simplest approach is a global sequence of all snippets in reading order.

* **Repagination Prompt:** Whenever the user significantly reorders the structure (e.g., moves a card or a folder to a new position), the app can prompt: “The order of snippets has changed. Do you want to **update pagination** to reflect the new order?” with options **Yes** or **No**. If the user clicks Yes, the sequence numbers on all cards will recalibrate to the new arrangement (1 through N in the new order). If No, the numbers will remain as originally (which could mean they’re now out of order relative to the actual arrangement). The purpose of allowing No is to allow a user to temporarily experiment without changing the official numbering, or, if the numbers represent fixed chapter numbers, without disturbing them. In most cases, users will accept repagination so that numbering always corresponds to the actual order in the project.

* **Hierarchy-aware Numbering:** When repaginating, the logic follows the sidebar hierarchy. For example, if there are 3 top-level folders (chapters) each containing 5 snippet cards (scenes), the global numbering 1–15 could be used. Alternatively, numbering could be shown in a hierarchical style (e.g., “2.3” meaning Chapter 2, scene 3). The app might not support multi-level numbering by default, but it can be configured (especially for academic or technical documents that need multi-level numbered headings). By default, a simple linear count is shown.

* **Visual Update and Confirmation:** After repagination, the new numbers appear on the cards. Users can quickly glance to ensure, for example, that what they intend to be the first snippet indeed shows “1” and so on. This feature helps catch any misplaced snippets. It essentially functions as a sanity check for the document order before exporting.

* **Pagination Locking:** In some scenarios, a user might want to lock a specific numbering (e.g., a fixed chapter numbering that shouldn’t change). The app could allow locking a folder or card’s number, in which case reordering will not override that unless unlocked. This is an advanced feature, and by default, all of them are unlocked.

By managing pagination within the app, writers can confidently rearrange sections without losing track of chapter/section numbering, knowing that once they finalize the order and repaginate, the export will come out correctly ordered and numbered.

## **Step 13: Context Menu Actions (Move, Edit, Add, Delete, Import)**

To complement drag-and-drop, the application provides rich **context menus** on right-click (or long-press, for touch interfaces) for folders and snippet cards, both in the sidebar and on the canvas. This ensures all operations are accessible via keyboard/mouse menus as well:

* **Move to Folder:** As described, the “Move to…” option opens a sub-menu listing recent or all folders. The user can then select a destination, and the item will be relocated there. If the list is large, it might open a dialog with a tree view to easily pick the destination folder. This is helpful for precise moves, especially when the target is off-screen or far away.

* **Edit/Rename:** If the clicked item is a folder, “Rename” lets you change the folder name inline. If it’s a snippet card, “Edit” would trigger the same action as double-click (open the content editor for that snippet). The context menu provides a clear way to do these actions for users who might not know about double-click or inline editing.

* **Add/Import New Item:** On a folder, this may appear as “Add \> New Subfolder” and “Add \> New Snippet” (or “Import Snippet”). Choosing “New Subfolder” will create a new child folder under the clicked folder (prompting for a name). “New Snippet” could create a blank snippet card within that folder (perhaps opening the editor immediately to add content) or allow the user to import a file directly into that folder. On the top-level background (if right-clicking the empty canvas or in an empty area of the sidebar), an option could be “New Folder” or “New Snippet” at the root level. This ensures users can add content wherever they click.

* **Delete/Remove:** Allows deletion of the selected folder or snippet. If it’s a folder, it will typically warn that all sub-items will also be deleted. If it’s a snippet, it can be removed. A confirmation (“Are you sure?”) helps prevent accidental loss. Depending on the design, deletions might move items to a Trash rather than permanently delete them, so this menu might read “Move to Trash,” which is safer. In any case, the context menu gives a direct way to remove items.

All these menu actions mirror things you can do via other means (buttons, dragging, etc.), but they provide an essential alternative pathway that can be quicker for some tasks. They are particularly useful for accessibility (for users who can’t drag easily or prefer keyboard navigation). The consistent presence of options on right-click also helps discoverability – users often right-click to find what actions are possible on an item, and here they’ll see they can move, edit, add, or delete, which guides them in using the app effectively.

## **Step 14: Advanced Export Options (Chapters and Section Titles)**

When the content is fully organized and the user is ready to export to a document, the application offers options to include the structural hierarchy (folder names) in the output or not, depending on the user’s needs:

* **Include Folder Names as Headings:** If enabled, the export process treats each folder and subfolder as a chapter or section heading in the document. For example, suppose you have a folder called “Chapter 3: The Reveal” containing several snippet cards that make up that chapter. When exporting to Word or PDF with folder-names-as-headings turned on, the output document will have a heading (perhaps styled as Heading 1 in Word) saying “Chapter 3: The Reveal”, and underneath it the text of each snippet in that folder (each snippet’s content flows one after the other, possibly separated by a paragraph or page break as appropriate). Subfolders could become sub-headings (Heading 2, etc.), creating a nested structure in the document that mirrors the project structure. This is very useful for authors who have organized their work by chapters in the app – they don’t have to manually insert chapter titles later; the app does it automatically.

* **Exclude Folder Names (Content Only):** If the user chooses not to include folder names, the export will produce a flat compilation of snippet contents. The folder hierarchy is used purely for ordering; none of the folder titles appear in the text. The output would read as if all the snippets were one continuous document. This might be desired in cases where the folder structure was just for the user’s organization and doesn’t literally correspond to headings in the final text (for example, someone might use folders as a way to group research notes by topic, but when exporting, they just want a single combined report without topic headers).

* **Configurable Level of Detail:** The export dialog can allow fine-tuning: include top-level folder names as headings, but not deeper subfolder names, etc. However, at minimum, a simple toggle for “Include section titles (from folder names) in output” covers the common use case.

* **Formatting of Headings:** If included, folder names could be output with specific formatting. The app might let the user choose a style template or just default to bold lines or Word headings for those titles. e.g., top-level folder \= Heading 1, second-level \= Heading 2 in a Word doc. This ensures the exported document has a clear structure and can be easily navigated or styled further in Word/Docs.

* **Preserving vs. Ignoring Pagination:** If the app maintained page numbers on cards, the export will naturally flow the content in order, and if it’s a Word document, Word will handle actual pagination (page breaks) based on content length. The “pagination numbers” in the app are more for reference in-app; the actual exported document will have continuous pages. However, if users want to start each top-level folder on a new page (common for chapters), the export can insert a page break before each top-level folder’s content. This effectively respects the chapter-level pagination.

In summary, the export options ensure that the writer’s organizational work in the app is properly translated into the final document. They can either get a structured document with the same headings as their folder titles, or a clean document with just the raw content in the new order. This flexibility makes the tool useful for a variety of projects – from novelists (who want chapter headings) to note-takers or students (who might just want a compiled essay or report without any extra headings). The end result is a properly ordered file that the user can then share or publish, confident that the sequence reflects the visual arrangement they created in *Snippetree*.