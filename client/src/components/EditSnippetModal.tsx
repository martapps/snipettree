import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Bold, Italic, Underline, Heading, List, ListOrdered, Link } from "lucide-react";
import type { Snippet } from "@shared/schema";

interface EditSnippetModalProps {
  snippet: Snippet;
  onSave: (content: string) => Promise<void>;
  onClose: () => void;
}

export default function EditSnippetModal({ snippet, onSave, onClose }: EditSnippetModalProps) {
  const [content, setContent] = useState(snippet.content);
  const [saving, setSaving] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const editorRef = useRef<HTMLDivElement>(null);

  // Initialize editor content
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = snippet.content;
      setContent(snippet.content); // Keep state in sync
    }
  }, [snippet.content, snippet.id]);

  useEffect(() => {
    // Calculate word count
    const words = content.trim().split(/\s+/).filter(word => word.length > 0);
    setWordCount(words.length);
  }, [content]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(content);
    } finally {
      setSaving(false);
    }
  };

  const formatText = (command: string, value?: string) => {
    document.execCommand(command, false, value);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <DialogTitle>Edit Snippet: {snippet.title}</DialogTitle>
              <Badge variant="secondary">
                Page {snippet.pageNumber}
              </Badge>
            </div>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>
        
        {/* Rich Text Editor */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full border border-gray-300 rounded-lg overflow-hidden">
            {/* Editor Toolbar */}
            <div className="bg-gray-50 border-b border-gray-300 p-2 flex items-center space-x-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => formatText('bold')}
              >
                <Bold className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => formatText('italic')}
              >
                <Italic className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => formatText('underline')}
              >
                <Underline className="w-4 h-4" />
              </Button>
              
              <div className="w-px h-6 bg-gray-300 mx-1" />
              
              <Button
                size="sm"
                variant="ghost"
                onClick={() => formatText('formatBlock', 'h3')}
              >
                <Heading className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => formatText('insertUnorderedList')}
              >
                <List className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => formatText('insertOrderedList')}
              >
                <ListOrdered className="w-4 h-4" />
              </Button>
              
              <div className="w-px h-6 bg-gray-300 mx-1" />
              
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  const url = prompt('Enter URL:');
                  if (url) formatText('createLink', url);
                }}
              >
                <Link className="w-4 h-4" />
              </Button>
            </div>
            
            {/* Editor Content Area */}
            <div
              ref={editorRef}
              className="p-4 h-96 bg-white overflow-y-auto focus:outline-none"
              contentEditable
              dir="ltr"
              onInput={(e) => setContent(e.currentTarget.innerHTML)}
              suppressContentEditableWarning
            />
          </div>
        </div>
        
        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>{wordCount} words</span>
            <span>Auto-saved 2 minutes ago</span>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
