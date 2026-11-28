import { useEffect } from 'react';

export const useDisableContextMenu = () => {
  useEffect(() => {
    // Bypass protection for local development
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return;
    }
    // 1. Disable Right-Click
    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    // 2. Prevent Image Dragging
    const handleDragStart = (e) => {
      if (e.target && e.target.tagName && e.target.tagName.toLowerCase() === 'img') {
        e.preventDefault();
      }
    };

    // 3. Block common shortcuts used for casual saving (Ctrl+S, Ctrl+Shift+S)
    const handleKeyDown = (e) => {
      if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
};
