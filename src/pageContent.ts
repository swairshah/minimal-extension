export async function getPageContent(): Promise<string> {
  try {
    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.id) {
      throw new Error('No active tab found');
    }

    console.log('Tab found:', tab.url);

    // Execute script to extract page content
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        // Extract text content from the page
        const title = document.title;
        const url = window.location.href;
        
        // Get main content, excluding scripts, styles, etc.
        const content = document.body.innerText || document.body.textContent || '';
        
        // Limit content to avoid huge payloads (first 3000 chars)
        const limitedContent = content.substring(0, 3000);
        
        return {
          title,
          url,
          content: limitedContent
        };
      }
    });

    if (results && results[0] && results[0].result) {
      const { title, url, content } = results[0].result;
      console.log('Content extracted:', { title, url, contentLength: content.length });
      return `Page: ${title}\nURL: ${url}\n\nContent:\n${content}`;
    } else {
      throw new Error('Failed to extract page content - no results returned');
    }
  } catch (error) {
    console.error('Error getting page content:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('Cannot access')) {
        return `Permission Error: The extension needs permission to access this site. Please:\n1. Go to chrome://extensions\n2. Find "Minimal TS Side Panel"\n3. Click "Details"\n4. Set "Site access" to "On all sites"\n\nAlternatively, reload the extension and try again.`;
      }
    }
    
    return `Error extracting page content: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
}
