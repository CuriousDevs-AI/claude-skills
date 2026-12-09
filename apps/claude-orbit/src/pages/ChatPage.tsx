import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Terminal, Square, RotateCw } from 'lucide-react';
import { useAppStore } from '../stores/app-store';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export function ChatPage() {
  const { claudeDetected } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'system',
      content: 'Claude Orbit initialized. Terminal ready.',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [terminalMode, setTerminalMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    if (!claudeDetected) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_${Date.now()}`,
            role: 'system',
            content: 'Claude Code CLI not detected. Use the terminal to launch claude directly.',
            timestamp: Date.now(),
          },
        ]);
      }, 500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (terminalMode) {
    return <TerminalView onExit={() => setTerminalMode(false)} />;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-2" style={{ borderColor: 'var(--co-border)' }}>
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Conversation</span>
        <div className="flex-1" />
        <button
          className="orbit-btn text-xs"
          onClick={() => setTerminalMode(true)}
        >
          <Terminal size={13} />
          Open Terminal
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className="flex gap-3">
            <div
              className="w-6 h-6 flex items-center justify-center shrink-0 text-[10px] font-bold"
              style={{
                background: msg.role === 'user' ? 'var(--co-accent)' : msg.role === 'assistant' ? 'var(--co-info)' : 'var(--co-surface-2)',
                color: msg.role === 'system' ? 'var(--co-text-muted)' : '#0B0E10',
                borderRadius: 'var(--co-radius)',
              }}
            >
              {msg.role === 'user' ? 'U' : msg.role === 'assistant' ? 'C' : 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] mb-0.5" style={{ color: 'var(--co-text-muted)' }}>
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
              <div
                className="text-sm leading-relaxed whitespace-pre-wrap break-words"
                style={{ color: msg.role === 'system' ? 'var(--co-text-muted)' : 'var(--co-text)' }}
              >
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t px-4 py-3" style={{ borderColor: 'var(--co-border)' }}>
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={claudeDetected ? 'Send a message to Claude...' : 'Claude Code not detected — use terminal mode'}
            rows={1}
            className="orbit-input flex-1 resize-none py-2 text-sm"
            style={{ minHeight: 36, maxHeight: 120 }}
          />
          <button className="orbit-btn-primary orbit-btn" onClick={handleSend}>
            <Send size={14} />
          </button>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <span className="text-[10px]" style={{ color: 'var(--co-text-muted)' }}>
            Enter to send · Shift+Enter for newline
          </span>
        </div>
      </div>
    </div>
  );
}

function TerminalView({ onExit }: { onExit: () => void }) {
  const termRef = useRef<HTMLDivElement>(null);
  const [output, setOutput] = useState<string[]>([
    '\x1b[32m❯\x1b[0m Claude Orbit Terminal',
    '\x1b[90mType "claude" to start Claude Code, or use any shell command.\x1b[0m',
    '',
  ]);
  const [cmd, setCmd] = useState('');
  const inputFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputFieldRef.current?.focus();
  }, []);

  const handleCommand = () => {
    if (!cmd.trim()) return;
    setOutput((prev) => [...prev, `$ ${cmd}`]);
    if (cmd.trim() === 'exit') {
      onExit();
      return;
    }
    setOutput((prev) => [
      ...prev,
      `[Orbit] Commands execute through the embedded terminal in Electron mode.`,
      `[Orbit] In web preview mode, use the native terminal instead.`,
      '',
    ]);
    setCmd('');
  };

  useEffect(() => {
    if (termRef.current) {
      termRef.current.scrollTop = termRef.current.scrollHeight;
    }
  }, [output]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-2 border-b gap-2" style={{ borderColor: 'var(--co-border)' }}>
        <Terminal size={14} style={{ color: 'var(--co-accent)' }} />
        <span className="text-xs font-medium" style={{ color: 'var(--co-text)' }}>Terminal</span>
        <div className="flex-1" />
        <button className="orbit-btn text-xs" onClick={onExit}>
          <Square size={12} />
          Close
        </button>
        <button className="orbit-btn text-xs" onClick={() => setOutput([])}>
          <RotateCw size={12} />
          Clear
        </button>
      </div>
      <div
        ref={termRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-5"
        style={{ background: 'var(--co-terminal-bg)', color: 'var(--co-text)' }}
        onClick={() => inputFieldRef.current?.focus()}
      >
        {output.map((line, i) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: ansiToHtml(line) }} />
        ))}
        <div className="flex items-center gap-1">
          <span style={{ color: 'var(--co-accent)' }}>❯</span>
          <input
            ref={inputFieldRef}
            type="text"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCommand();
            }}
            className="bg-transparent border-none outline-none flex-1 font-mono text-xs"
            style={{ color: 'var(--co-text)' }}
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}

function ansiToHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\x1b\[32m/g, '<span style="color:var(--co-accent)">')
    .replace(/\x1b\[90m/g, '<span style="color:var(--co-text-muted)">')
    .replace(/\x1b\[0m/g, '</span>');
}
