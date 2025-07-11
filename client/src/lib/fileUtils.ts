export function splitContent(content: string, separator: string = '[SO]'): string[] {
  return content
    .split(separator)
    .map(chunk => chunk.trim())
    .filter(chunk => chunk.length > 0);
}

export function generateSnippetTitle(content: string, maxLength: number = 50): string {
  const firstLine = content.split('\n')[0].trim();
  const cleanedLine = firstLine.replace(/<[^>]*>/g, ''); // Remove HTML tags
  
  if (cleanedLine.length === 0) {
    return 'Untitled Snippet';
  }
  
  return cleanedLine.length > maxLength 
    ? cleanedLine.substring(0, maxLength) + '...'
    : cleanedLine;
}

export function calculateWordCount(content: string): number {
  const cleanContent = content.replace(/<[^>]*>/g, ''); // Remove HTML tags
  return cleanContent.trim().split(/\s+/).filter(word => word.length > 0).length;
}

export function generatePreview(content: string, maxLength: number = 200): string {
  const cleanContent = content.replace(/<[^>]*>/g, '').trim();
  return cleanContent.length > maxLength 
    ? cleanContent.substring(0, maxLength) + '...'
    : cleanContent;
}

export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
