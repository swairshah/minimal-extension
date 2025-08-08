import { makeLLMCall } from './llm.js';
import { getPageContent } from './pageContent.js';

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing #${id}`);
  return node as T;
}

const out = el<HTMLTextAreaElement>('out');
const helloBtn = el<HTMLButtonElement>('hello');
const selectorBtn = el<HTMLButtonElement>('selector');
const clearBtn = el<HTMLButtonElement>('clear');

let selectorActive = false;

function appendLine(text: string) {
  const prefix = out.value ? "\n" : "";
  out.value += `${prefix}${text}`;
  out.scrollTop = out.scrollHeight;
}

async function getContentToAnalyze(): Promise<string> {
  // Check if we have a selected element first
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
      const response = await chrome.tabs.sendMessage(tab.id, { type: 'get-selected-content' });
      if (response?.hasSelection && response?.content) {
        return response.content;
      }
    }
  } catch (error) {
    console.log('No selected element, using full page content');
  }
  
  // Fall back to full page content
  return await getPageContent();
}

helloBtn.addEventListener('click', async () => {
  await triggerSummarize();
});

selectorBtn.addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab.id) {
      appendLine("Error: No active tab");
      return;
    }

    const response = await chrome.tabs.sendMessage(tab.id, { type: 'toggle-selector' });
    selectorActive = response?.active || false;
    
    selectorBtn.textContent = selectorActive ? 'Stop Selecting' : 'Select Element';
    appendLine(selectorActive ? "Click on an element to select it" : "Element selection disabled");
  } catch (error) {
    appendLine(`Error: ${error}`);
  }
});



clearBtn.addEventListener('click', async () => { 
  out.value = "";
  
  // Also clear any selected element
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab.id) {
      await chrome.tabs.sendMessage(tab.id, { type: 'clear-selection' });
    }
  } catch (error) {
    // Ignore errors if tab doesn't have content script
  }
});

// Create a function to trigger summarize (for reuse)
async function triggerSummarize() {
  appendLine("Getting content...");
  
  try {
    const content = await getContentToAnalyze();
    appendLine("Making LLM call...");
    
    const response = await makeLLMCall(`Please summarize this content:\n\n${content}`);
    appendLine(`AI Summary: ${response}`);
  } catch (error) {
    appendLine(`Error: ${error}`);
  }
}

// Listen for messages
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'element-selected') {
    appendLine(`Element selected: ${message.element.tagName}${message.element.id ? '#' + message.element.id : ''}`);
    selectorActive = false;
    selectorBtn.textContent = 'Select Element';
  }
  
  if (message.type === 'trigger-summarize') {
    triggerSummarize();
  }
});
