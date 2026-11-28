import { useEffect } from 'react';

export const useContentProtection = () => {
  useEffect(() => {
    // Bypass protection for local development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return;
    }
    // Helper to check if the element is editable
    const isEditable = (target) => {
      if (!target) return false;
      const tagName = target.tagName ? target.tagName.toLowerCase() : '';
      const isInputOrTextarea = tagName === 'input' || tagName === 'textarea';
      const isContentEditable = target.isContentEditable || target.getAttribute('contenteditable') === 'true';
      return isInputOrTextarea || isContentEditable;
    };

    // Block Copy and Cut
    const handleCopyCut = (e) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    };

    // Block SelectStart
    const handleSelectStart = (e) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    };

    // Block Text Dragging
    const handleDragStart = (e) => {
      const selection = window.getSelection();
      // Block dragstart only if there is selected text and target is not editable
      if (selection && selection.toString().length > 0 && !isEditable(e.target)) {
        e.preventDefault();
      }
    };

    // Block common shortcuts: Ctrl+C, Ctrl+X, Ctrl+A
    const handleKeyDown = (e) => {
      // Check for Ctrl or Meta (Command on Mac)
      if (!e.ctrlKey && !e.metaKey) return;
      
      const key = e.key.toLowerCase();
      if (key === 'c' || key === 'x' || key === 'a') {
        if (!isEditable(e.target)) {
          e.preventDefault();
        }
      }
    };

    document.addEventListener('copy', handleCopyCut);
    document.addEventListener('cut', handleCopyCut);
    document.addEventListener('selectstart', handleSelectStart);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('copy', handleCopyCut);
      document.removeEventListener('cut', handleCopyCut);
      document.removeEventListener('selectstart', handleSelectStart);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
};
