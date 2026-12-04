import { useState, useEffect, useRef, useCallback } from 'react';
import { Bot, X, Mic, MicOff, Send, Minimize2, Maximize2, RefreshCw, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { taskService } from '../../services/taskService';
import { activityService } from '../../services/activityService';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;
const STATUS_OPTIONS = ['Pending', 'In Progress', 'In Review', 'Completed'];

const STATUS_MAP = {
  pending: 'Pending', 'in progress': 'In Progress', 'in-progress': 'In Progress',
  progress: 'In Progress', review: 'In Review', 'in review': 'In Review',
  completed: 'Completed', complete: 'Completed', done: 'Completed',
  finish: 'Completed', finished: 'Completed',
};

function extractStatus(text) {
  const t = text.toLowerCase();
  for (const [k, v] of Object.entries(STATUS_MAP)) if (t.includes(k)) return v;
  return null;
}

function extractTask(text, tasks) {
  const t = text.toLowerCase();
  return tasks?.find(task => t.includes(task.task_title?.toLowerCase())) ?? null;
}

function isStatusUpdateIntent(text) {
  const t = text.toLowerCase();
  return /\b(update|change|set|mark)\b/.test(t) && /\b(status|task|to)\b/.test(t);
}

// Build system prompt with live data
function buildSystemPrompt(user, tasks, projects, reminders) {
  const now = new Date();
  const tasksSummary = tasks.map(t =>
    `- "${t.task_title}" | Status: ${t.status} | Priority: ${t.priority} | Due: ${t.due_date || 'N/A'} | Project: ${t.project || 'N/A'}`
  ).join('\n') || 'No tasks assigned.';

  const projectsSummary = projects.map(p =>
    `- "${p.project_name}" | Status: ${p.status} | Progress: ${p.progress}% | Deadline: ${p.deadline || 'N/A'}${p.description ? ` | Desc: ${p.description}` : ''}`
  ).join('\n') || 'No projects found.';

  const remindersSummary = reminders.map(r => {
    const d = new Date(r.remind_at);
    return `- "${r.title}" | Due: ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}${r.note ? ` | Note: ${r.note}` : ''}`;
  }).join('\n') || 'No pending reminders.';

  const overdue = tasks.filter(t => t.due_date && t.status !== 'Completed' && new Date(t.due_date) < now);
  const upcoming = tasks
    .filter(t => t.due_date && t.status !== 'Completed' && new Date(t.due_date) >= now)
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 5);

  return `You are an intelligent AI assistant for ${user?.full_name ?? 'a developer'} at Visual Tech, a software company. You help with project management, task tracking, reminders, and workflow optimization.

Current date & time: ${now.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}

=== ASSIGNED TASKS (${tasks.length} total) ===
${tasksSummary}

=== OVERDUE TASKS (${overdue.length}) ===
${overdue.map(t => `- "${t.task_title}" was due ${t.due_date}`).join('\n') || 'None'}

=== UPCOMING DEADLINES ===
${upcoming.map(t => {
  const days = Math.ceil((new Date(t.due_date) - now) / 86400000);
  return `- "${t.task_title}" due in ${days} day(s) on ${t.due_date}`;
}).join('\n') || 'None in the near future'}

=== PROJECTS (${projects.length} total) ===
${projectsSummary}

=== PENDING REMINDERS (${reminders.length}) ===
${remindersSummary}

=== YOUR ROLE ===
- Answer questions about tasks, projects, deadlines, and reminders using the data above
- Give personalized workflow and time management advice based on the actual workload
- When asked to update a task status, respond with: UPDATE_TASK:[task title]:[new status] — this triggers the update action
- Be concise, friendly, and professional
- Use emojis sparingly for clarity
- If asked about something not in the data, say so honestly`;
}

// ── Message bubble ────────────────────────────────────────────
function Bubble({ msg }) {
  const isBot = msg.role === 'bot';
  return (
    <div className={`flex gap-2 ${isBot ? 'items-start' : 'items-end flex-row-reverse'}`}>
      {isBot && (
        <span className="w-7 h-7 rounded-full bg-[#073B3B] flex items-center justify-center shrink-0 mt-0.5">
          <Bot size={14} className="text-white" />
        </span>
      )}
      <div className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl font-instrument text-sm leading-relaxed whitespace-pre-wrap
        ${isBot ? 'bg-white border border-[#D4E6E5] text-[#183B3B] rounded-tl-sm' : 'bg-[#073B3B] text-white rounded-tr-sm'}`}>
        {msg.text}
        {msg.actions && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {msg.actions.map((a, i) => (
              <button key={i} onClick={a.onClick}
                className="px-2.5 py-1 rounded-full bg-[#D8F0E8] text-[#073B3B] text-xs font-semibold hover:bg-[#073B3B] hover:text-white transition-colors border border-[#A8D8CC]">
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2 items-center">
      <span className="w-7 h-7 rounded-full bg-[#073B3B] flex items-center justify-center shrink-0">
        <Bot size={14} className="text-white" />
      </span>
      <div className="bg-white border border-[#D4E6E5] rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">
        {[0, 1, 2].map(i => (
          <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#073B3B]/50 animate-bounce"
            style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </div>
    </div>
  );
}

// ── Main ChatBot ──────────────────────────────────────────────
export default function DevChatBot() {
  const { user } = useAuth();
  const [open, setOpen]         = useState(false);
  const [minimized, setMin]     = useState(false);
  const [messages, setMsgs]     = useState([]);
  const [input, setInput]       = useState('');
  const [listening, setListen]  = useState(false);
  const [typing, setTyping]     = useState(false);
  const [tasks, setTasks]       = useState([]);
  const [projects, setProjects] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  // history for GPT multi-turn
  const historyRef   = useRef([]);
  const bottomRef    = useRef(null);
  const recognitionRef = useRef(null);
  const inputRef     = useRef(null);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setDataLoading(true);
    try {
      const [taskData, projData, remData] = await Promise.all([
        taskService.getByAssignee(user.id),
        supabase.from('projects').select('id,project_name,status,deadline,progress,description').then(r => r.data ?? []),
        supabase.from('reminders').select('*').eq('user_id', user.id).eq('done', false).order('remind_at').then(r => r.data ?? []),
      ]);
      setTasks(taskData ?? []);
      setProjects(projData ?? []);
      setReminders(remData ?? []);
    } finally {
      setDataLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { if (open) loadData(); }, [open, loadData]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, typing]);

  // Greeting on open
  useEffect(() => {
    if (open && messages.length === 0) {
      const hour = new Date().getHours();
      const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
      push('bot', `${greet}, ${user?.full_name?.split(' ')[0] ?? 'there'}! 👋\n\nI'm your AI-powered assistant. Ask me anything about your:\n• Tasks & deadlines\n• Projects & progress\n• Reminders\n• Workflow & time management\n• Update task status (text or voice)\n\nWhat can I help you with?`);
    }
  }, [open]); // eslint-disable-line

  function push(role, text, actions) {
    setMsgs(prev => [...prev, { id: Date.now() + Math.random(), role, text, actions }]);
  }

  // ── Gemini call ───────────────────────────────────────────────
  async function askGemini(userMessage) {
    const systemPrompt = buildSystemPrompt(user, tasks, projects, reminders);
    historyRef.current = [...historyRef.current, { role: 'user', parts: [{ text: userMessage }] }];

    const body = {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: historyRef.current.slice(-12),
      generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
    };

    const res = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message ?? `Gemini error ${res.status}`);
    }

    const data = await res.json();
    const reply = data.candidates[0].content.parts[0].text.trim();
    historyRef.current = [...historyRef.current, { role: 'model', parts: [{ text: reply }] }];
    return reply;
  }

  // ── Handle status update command from GPT ────────────────────
  async function handleGPTReply(reply) {
    // Check if GPT returned an update command
    const updateMatch = reply.match(/UPDATE_TASK:(.+?):(.+?)(?:\n|$)/i);
    if (updateMatch) {
      const taskName  = updateMatch[1].trim().replace(/^["']|["']$/g, '');
      const newStatus = updateMatch[2].trim().replace(/^["']|["']$/g, '');
      const matched   = tasks.find(t => t.task_title.toLowerCase() === taskName.toLowerCase())
                     ?? tasks.find(t => t.task_title.toLowerCase().includes(taskName.toLowerCase()));

      if (matched && STATUS_OPTIONS.includes(newStatus)) {
        // Show clean reply without the command token
        const cleanReply = reply.replace(/UPDATE_TASK:.+/i, '').trim();
        if (cleanReply) push('bot', cleanReply);
        await doStatusUpdate(matched, newStatus);
        return;
      }
    }

    // Check if user is asking to update but GPT didn't detect a specific task
    if (isStatusUpdateIntent(reply) || (isStatusUpdateIntent(historyRef.current.at(-2)?.content ?? ''))) {
      const detectedStatus = extractStatus(historyRef.current.at(-2)?.content ?? '');
      const detectedTask   = extractTask(historyRef.current.at(-2)?.content ?? '', tasks);

      if (detectedTask && detectedStatus) {
        push('bot', reply);
        await doStatusUpdate(detectedTask, detectedStatus);
        return;
      }

      if (!detectedTask) {
        const activeTasks = tasks.filter(t => t.status !== 'Completed').slice(0, 8);
        push('bot', reply, activeTasks.map(t => ({
          label: `${t.task_title} [${t.status}]`,
          onClick: () => {
            push('user', t.task_title);
            push('bot', `Choose new status for "${t.task_title}":`, STATUS_OPTIONS.map(s => ({
              label: s,
              onClick: () => doStatusUpdate(t, s),
            })));
          },
        })));
        return;
      }
    }

    push('bot', reply);
  }

  async function doStatusUpdate(task, newStatus) {
    try {
      await taskService.updateStatus(task.id, newStatus);
      await activityService.log(user.id, `Task status → ${newStatus}`, 'task', task.id);
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
      push('bot', `✅ "${task.task_title}" has been updated to "${newStatus}".`);
    } catch {
      push('bot', '❌ Failed to update task. Please try again.');
    }
  }

  async function handleSend(text) {
    const msg = (text ?? input).trim();
    if (!msg || typing) return;
    setInput('');
    push('user', msg);
    setTyping(true);
    try {
      const reply = await askGemini(msg);
      await handleGPTReply(reply);
    } catch (err) {
      push('bot', `❌ ${err.message ?? 'Something went wrong. Please try again.'}`);
    } finally {
      setTyping(false);
    }
  }

  // ── Voice ─────────────────────────────────────────────────────
  function toggleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { push('bot', '❌ Voice not supported. Use Chrome or Edge.'); return; }
    if (listening) { recognitionRef.current?.stop(); setListen(false); return; }
    const rec = new SR();
    rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
    recognitionRef.current = rec;
    rec.onstart  = () => setListen(true);
    rec.onend    = () => setListen(false);
    rec.onerror  = () => { setListen(false); push('bot', '❌ Voice error. Try again.'); };
    rec.onresult = e => { const t = e.results[0][0].transcript; setInput(t); handleSend(t); };
    rec.start();
  }

  const CHIPS = ['My tasks', 'Deadlines', 'Reminders', 'Projects', 'Workflow tips', 'Update task status'];

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#073B3B] text-white shadow-xl flex items-center justify-center hover:bg-[#0a4f4f] transition-all hover:scale-105 active:scale-95 group"
          title="Open AI Assistant">
          <Bot size={24} />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white animate-pulse" />
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div className={`fixed bottom-6 right-6 z-50 flex flex-col bg-[#F7FDFB] rounded-2xl shadow-2xl border border-[#D4E6E5] overflow-hidden transition-all duration-200
          ${minimized ? 'h-14 w-72' : 'w-[360px] h-[580px] sm:w-[400px] sm:h-[600px]'}`}>

          {/* Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-[#073B3B] shrink-0">
            <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles size={15} className="text-emerald-300" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-instrument font-semibold text-white text-sm leading-tight">AI Assistant</p>
              <p className="font-instrument text-[11px] text-white/50 leading-tight">Powered by Gemini 2.0 Flash</p>
            </div>
            <button onClick={loadData} title="Refresh data"
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors">
              <RefreshCw size={13} className={dataLoading ? 'animate-spin' : ''} />
            </button>
            <button onClick={() => setMin(m => !m)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors">
              {minimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
            </button>
            <button onClick={() => { setOpen(false); setMsgs([]); historyRef.current = []; }}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors">
              <X size={14} />
            </button>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
                {messages.map(msg => <Bubble key={msg.id} msg={msg} />)}
                {typing && <TypingIndicator />}
                <div ref={bottomRef} />
              </div>

              {/* Quick chips */}
              <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto shrink-0" style={{ scrollbarWidth: 'none' }}>
                {CHIPS.map(chip => (
                  <button key={chip} onClick={() => handleSend(chip)} disabled={typing}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-[#D4E6E5] font-instrument text-xs text-[#183B3B] hover:bg-[#D8F0E8] hover:border-[#A8D8CC] transition-colors whitespace-nowrap disabled:opacity-40">
                    {chip}
                  </button>
                ))}
              </div>

              {/* Input bar */}
              <div className="px-4 pb-4 pt-2 flex gap-2 shrink-0 border-t border-[#D4E6E5] bg-white">
                <input ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder={listening ? '🎤 Listening…' : 'Ask anything…'}
                  disabled={typing}
                  className="flex-1 px-3.5 py-2 rounded-full border border-[#D4E6E5] font-instrument text-sm text-[#183B3B] placeholder:text-[#516261] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20 focus:border-[#073B3B] disabled:opacity-50 bg-[#F7FDFB]"
                />
                <button onClick={toggleVoice} disabled={typing}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 disabled:opacity-40
                    ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-[#EAF5F2] text-[#073B3B] hover:bg-[#D8F0E8]'}`}
                  title={listening ? 'Stop' : 'Voice input'}>
                  {listening ? <MicOff size={15} /> : <Mic size={15} />}
                </button>
                <button onClick={() => handleSend()} disabled={!input.trim() || typing}
                  className="w-9 h-9 rounded-full bg-[#073B3B] text-white flex items-center justify-center hover:bg-[#0a4f4f] transition-colors disabled:opacity-40 shrink-0">
                  <Send size={14} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
