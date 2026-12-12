// Where each AI lives and whether a logged-out probe showed ?q= prefill working.
const q = (base) => (p) => base + encodeURIComponent(p);
const plain = (url) => () => url;

export const CHAT = [
  { id: 'chatgpt', name: 'ChatGPT', logo: 'openai', fill: true, url: q('https://chatgpt.com/?q=') },
  { id: 'claude', name: 'Claude', logo: 'claude', fill: true, url: q('https://claude.ai/new?q=') },
  { id: 'gemini', name: 'Gemini', logo: 'gemini', fill: false, url: plain('https://gemini.google.com/app') },
  { id: 'grok', name: 'Grok', logo: 'grok', fill: true, url: q('https://grok.com/?q=') },
  { id: 'perplexity', name: 'Perplexity', logo: 'perplexity', fill: true, url: q('https://www.perplexity.ai/search?q=') },
  { id: 'copilot', name: 'Copilot', logo: 'copilot', fill: false, url: plain('https://copilot.microsoft.com/') },
  { id: 'meta', name: 'Meta AI', logo: 'metaai', fill: false, url: plain('https://www.meta.ai/') },
  { id: 'deepseek', name: 'DeepSeek', logo: 'deepseek', fill: false, url: plain('https://chat.deepseek.com/') },
  { id: 'lechat', name: 'Le Chat', logo: 'mistral', fill: true, url: q('https://chat.mistral.ai/chat?q=') },
  { id: 'qwen', name: 'Qwen', logo: 'qwen', fill: false, url: plain('https://chat.qwen.ai/') },
  { id: 'kimi', name: 'Kimi', logo: 'kimi', fill: false, url: plain('https://www.kimi.com/') },
  { id: 'poe', name: 'Poe', logo: 'poe', fill: false, url: plain('https://poe.com/') },
];

export const AGENTS = [
  { id: 'claudecode', name: 'Claude Code', logo: 'claudecode' },
  { id: 'codex', name: 'Codex', logo: 'codex' },
  { id: 'cursor', name: 'Cursor', logo: 'cursor' },
  { id: 'geminicli', name: 'Gemini CLI', logo: 'geminicli' },
  { id: 'opencode', name: 'OpenCode', logo: 'opencode' },
  { id: 'windsurf', name: 'Windsurf', logo: 'windsurf' },
];
