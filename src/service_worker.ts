chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener(async (command: string) => {
  if (command === 'toggle-element-selector') {
    // Get the active tab and send message to toggle selector
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
      try {
        await chrome.tabs.sendMessage(tab.id, { type: 'toggle-selector' });
      } catch (error) {
        console.log('Could not toggle selector - content script may not be loaded');
      }
    }
  }
  
  if (command === 'summarize-content') {
    // Send message to side panel to trigger summarize
    try {
      await chrome.runtime.sendMessage({ type: 'trigger-summarize' });
    } catch (error) {
      console.log('Could not trigger summarize - side panel may not be open');
    }
  }
});
