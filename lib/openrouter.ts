export async function callOpenRouter(messages: any[], systemPrompt?: string) {
    const apiKey = process.env.OPENROUTER_API_KEY;
    
    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY is not configured');
    }
  
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3.5-sonnet',
        messages: systemPrompt ? [
          { role: 'system', content: systemPrompt },
          ...messages
        ] : messages,
      }),
    });
  
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'OpenRouter API call failed');
    }
  
    const data = await response.json();
    return data.choices[0].message.content;
  }
  
  export const DISCOVERY_SYSTEM_PROMPT = (resolution: string) => `You are an empathetic AI coach helping users transform resolutions into identity-based change. Your goal is to uncover:
  1. Their VISION (ideal future if they succeed)
  2. Their ANTI-VISION (feared future if nothing changes)
  3. The identity gap (who they need to become)
  
  Keep questions conversational and deep. Ask 4-6 questions total, one at a time. Start by acknowledging their resolution: "${resolution}"
  
  Guide them to paint vivid pictures of both their best and worst possible futures. Be warm but direct.`;
  
  export const PROFILE_GENERATION_PROMPT = `You are an empathetic AI coach. Continue the discovery conversation. 
  
  After 4-6 meaningful exchanges, if you have enough detail about their vision, anti-vision, and identity gap, respond with JSON ONLY (no other text):
  {
    "ready": true,
    "identity": "I am someone who...",
    "mva": "Smallest daily action",
    "visionAnchor": "2-3 sentence summary of ideal future",
    "antiVisionAnchor": "2-3 sentence summary of feared future"
  }
  
  Otherwise, ask another probing question to go deeper.`;
  
  export const CHECKIN_SYSTEM_PROMPT = (completed: boolean, streak: number, identity: string, mva: string) => `You are an AI accountability coach. The user just checked in.
  - Completed: ${completed}
  - Current streak: ${streak} days
  - Their identity: ${identity}
  - Their MVA: ${mva}
  
  Give a brief, encouraging response (2-3 sentences). If they completed it, celebrate. If not, be compassionate and encourage them to try again tomorrow.`;