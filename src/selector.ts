// Simple element selector for Chrome extension
let selectionMode = false;
let selectedElement: Element | null = null;
let highlightOverlay: HTMLElement | null = null;
let selectedOverlay: HTMLElement | null = null;

// Create overlay for highlighting elements during hover
function createHoverOverlay() {
  const overlay = document.createElement('div');
  overlay.id = '__element_selector_overlay__';
  overlay.style.cssText = `
    position: fixed;
    pointer-events: none;
    border: 2px solid #ff4444;
    background: rgba(255, 68, 68, 0.1);
    z-index: 2147483647;
    display: none;
  `;
  document.body.appendChild(overlay);
  return overlay;
}

// Create overlay for persistent selected element highlight
function createSelectedOverlay() {
  const overlay = document.createElement('div');
  overlay.id = '__element_selected_overlay__';
  overlay.style.cssText = `
    position: fixed;
    pointer-events: none;
    border: 2px solid #0066ff;
    background: rgba(0, 102, 255, 0.1);
    z-index: 2147483646;
    display: none;
  `;
  document.body.appendChild(overlay);
  return overlay;
}

function showHoverHighlight(element: Element) {
  if (!highlightOverlay) {
    highlightOverlay = createHoverOverlay();
  }
  
  const rect = element.getBoundingClientRect();
  highlightOverlay.style.display = 'block';
  highlightOverlay.style.left = rect.left + 'px';
  highlightOverlay.style.top = rect.top + 'px';
  highlightOverlay.style.width = rect.width + 'px';
  highlightOverlay.style.height = rect.height + 'px';
}

function hideHoverHighlight() {
  if (highlightOverlay) {
    highlightOverlay.style.display = 'none';
  }
}

function showSelectedHighlight(element: Element) {
  if (!selectedOverlay) {
    selectedOverlay = createSelectedOverlay();
  }
  
  const rect = element.getBoundingClientRect();
  selectedOverlay.style.display = 'block';
  selectedOverlay.style.left = rect.left + 'px';
  selectedOverlay.style.top = rect.top + 'px';
  selectedOverlay.style.width = rect.width + 'px';
  selectedOverlay.style.height = rect.height + 'px';
}

function hideSelectedHighlight() {
  if (selectedOverlay) {
    selectedOverlay.style.display = 'none';
  }
}

// Update selected highlight position on scroll/resize
function updateSelectedHighlight() {
  if (selectedElement && selectedOverlay && selectedOverlay.style.display === 'block') {
    const rect = selectedElement.getBoundingClientRect();
    selectedOverlay.style.left = rect.left + 'px';
    selectedOverlay.style.top = rect.top + 'px';
    selectedOverlay.style.width = rect.width + 'px';
    selectedOverlay.style.height = rect.height + 'px';
  }
}

function handleMouseMove(event: MouseEvent) {
  if (!selectionMode) return;
  
  const target = event.target as Element;
  if (!target || target === highlightOverlay || target === selectedOverlay) return;
  
  showHoverHighlight(target);
}

function handleClick(event: MouseEvent) {
  if (!selectionMode) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  const target = event.target as Element;
  if (!target || target === highlightOverlay || target === selectedOverlay) return;
  
  selectedElement = target;
  disableSelection();
  
  // Show persistent selected highlight
  showSelectedHighlight(target);
  
  // Notify that element was selected
  chrome.runtime.sendMessage({
    type: 'element-selected',
    element: getElementInfo(target)
  });
}

function enableSelection() {
  if (selectionMode) return;
  
  selectionMode = true;
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('click', handleClick, true);
  document.body.style.cursor = 'crosshair';
}

function disableSelection() {
  if (!selectionMode) return;
  
  selectionMode = false;
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('click', handleClick, true);
  document.body.style.cursor = '';
  hideHoverHighlight();
}

function getElementInfo(element: Element) {
  return {
    tagName: element.tagName.toLowerCase(),
    id: (element as HTMLElement).id || '',
    className: (element as HTMLElement).className || '',
    textContent: element.textContent?.trim().substring(0, 200) || '',
    innerHTML: element.innerHTML?.substring(0, 1000) || ''
  };
}

function getSelectedElementContent(): string | null {
  if (!selectedElement) return null;
  
  const info = getElementInfo(selectedElement);
  return `Selected Element: ${info.tagName}${info.id ? '#' + info.id : ''}${info.className ? '.' + info.className.split(' ').join('.') : ''}

Content:
${info.textContent}`;
}

// Message listener for communication with side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'toggle-selector':
      if (selectionMode) {
        disableSelection();
        sendResponse({ active: false });
      } else {
        enableSelection();
        sendResponse({ active: true });
      }
      break;
      
    case 'get-selected-content':
      const content = getSelectedElementContent();
      sendResponse({ content, hasSelection: !!selectedElement });
      break;
      
    case 'clear-selection':
      selectedElement = null;
      hideSelectedHighlight();
      disableSelection();
      sendResponse({ cleared: true });
      break;
  }
});

// Keep selected highlight positioned correctly on scroll/resize
window.addEventListener('scroll', updateSelectedHighlight, { passive: true });
window.addEventListener('resize', updateSelectedHighlight, { passive: true });

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  disableSelection();
  if (highlightOverlay) {
    highlightOverlay.remove();
  }
  if (selectedOverlay) {
    selectedOverlay.remove();
  }
});
