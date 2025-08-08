import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const getOpenAIClient = () => {
  // API key is injected from .env file during build
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('Please set OPENAI_API_KEY in your .env file');
  }
  
  return createOpenAI({
    apiKey: apiKey.trim(),
  });
};

export async function makeLLMCall(userText: string): Promise<string> {
  try {
    const openai = getOpenAIClient();
    
    const { text } = await generateText({
      model: openai('gpt-5-mini'),
      prompt: `You are a helpful assistant. Respond to: ${userText}`,
    });
    
    return text;
  } catch (error) {
    console.error('LLM call failed:', error);
    return `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
}
