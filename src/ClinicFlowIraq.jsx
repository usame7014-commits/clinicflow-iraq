import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Calendar,
  Users,
  Clock,
  Bell,
  Settings,
  Shield,
  CreditCard,
  LogOut,
  Menu,
  X,
  Plus,
  Search,
  Check,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  Globe,
  RefreshCw,
  UserPlus,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Activity,
  Database,
  Cloud,
  CloudOff,
  FileText,
  Sparkles,
  Bot,
  Send,
  ExternalLink,
  ArrowRightLeft,
  Download,
  Upload,
  RotateCcw,
  Archive,
  Printer,
} from 'lucide-react';

// =====================================================================
// SUPABASE CLOUD SYNC CONFIGURATION (LIVE MULTI-DEVICE SYNC)
// =====================================================================
const SUPABASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  'https://ftwwdetxzfufsxaitfbk.supabase.co';

const SUPABASE_PUBLIC_KEY =
  (typeof import.meta !== 'undefined' &&
    (import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env?.VITE_SUPABASE_ANON_KEY)) ||
  'sb_publishable_uRRqwtubD-A41Iew5NUtTQ_K8lkQ4kt';

const IS_CLOUD_CONFIGURED =
  Boolean(SUPABASE_URL && SUPABASE_PUBLIC_KEY) &&
  SUPABASE_URL.startsWith('https://');

const supabase = IS_CLOUD_CONFIGURED
  ? createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

const DEMO_STORAGE_KEY = 'clinicflow_iraq_demo_v2';

// =====================================================================
// MULTI-AI ENGINE: GROQ FREE AI + GEMINI (AQ. x-goog-api-key) + OPENROUTER + OPENAI
// =====================================================================
const ENV_GEMINI_API_KEY =
  (typeof import.meta !== 'undefined' &&
    (import.meta.env?.VITE_GROQ_API_KEY ||
      import.meta.env?.VITE_OPENROUTER_API_KEY ||
      import.meta.env?.VITE_OPENAI_API_KEY ||
      import.meta.env?.VITE_AI_API_KEY ||
      import.meta.env?.VITE_GEMINI_API_KEY)) ||
  '';
const ENV_AI_PROXY_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_AI_PROXY_URL) || '';

const LOCAL_GEMINI_KEY_STORAGE = 'clinicflow_iraq_gemini_api_key_v1';
const LOCAL_GEMINI_MODEL_STORAGE = 'clinicflow_iraq_gemini_model_v1';
const LOCAL_AI_PROXY_STORAGE = 'clinicflow_iraq_ai_proxy_url_v1';

const GEMINI_MODEL_OPTIONS = [
  {
    id: 'openai/gpt-oss-120b',
    provider: 'groq',
    ar: 'Groq Free: GPT-OSS 120B (مجاني وسريع جداً في العراق — موصى به لـ gsk_)',
    en: 'Groq Free: GPT-OSS 120B (Free & Ultra-Fast in Iraq — Recommended for gsk_)',
  },
  {
    id: 'openai/gpt-oss-20b',
    provider: 'groq',
    ar: 'Groq Free: GPT-OSS 20B (مجاني فائق السرعة)',
    en: 'Groq Free: GPT-OSS 20B (Free Ultra-Fast)',
  },
  {
    id: 'qwen/qwen3.8-27b',
    provider: 'groq',
    ar: 'Groq Free: Qwen 3.8 27B (ممتاز للعربية والإنجليزية)',
    en: 'Groq Free: Qwen 3.8 27B (Strong Arabic & English)',
  },
  {
    id: 'meta-llama/llama-4-scout-17b-16e-instruct',
    provider: 'groq',
    ar: 'Groq Free: Llama 4 Scout 17B (حصة مجانية عالية)',
    en: 'Groq Free: Llama 4 Scout 17B (High Free Quota)',
  },
  {
    id: 'gemini-2.5-flash',
    provider: 'gemini',
    ar: 'Google: Gemini 2.5 Flash (لمفاتيح AQ / AIza)',
    en: 'Google: Gemini 2.5 Flash (For AQ / AIza Keys)',
  },
  {
    id: 'gemini-2.5-flash-lite',
    provider: 'gemini',
    ar: 'Google: Gemini 2.5 Flash-Lite (سريع وحصة أعلى)',
    en: 'Google: Gemini 2.5 Flash-Lite (Fast & High Quota)',
  },
  {
    id: 'openrouter/free',
    provider: 'openrouter',
    ar: 'OpenRouter: الراوتر المجاني التلقائي (لمفاتيح sk-or-)',
    en: 'OpenRouter: Auto-Free Router (For sk-or- Keys)',
  },
  {
    id: 'gpt-4o-mini',
    provider: 'openai',
    ar: 'OpenAI: GPT-4o Mini (لمفاتيح sk-)',
    en: 'OpenAI: GPT-4o Mini (For sk- Keys)',
  },
];

function detectAiProviderFromKey(rawKey = '', modelHint = '') {
  const k = String(rawKey || '').trim();
  if (/^gsk_/i.test(k)) return 'groq';
  if (/^sk-or-/i.test(k)) return 'openrouter';
  if (/^sk-/i.test(k)) return 'openai';
  if (/^(?:AQ\.|AIza)/i.test(k)) return 'gemini';
  const opt = GEMINI_MODEL_OPTIONS.find((m) => m.id === modelHint);
  return opt?.provider || 'gemini';
}

function getProviderDisplayLabel(provider) {
  if (provider === 'groq') return 'Groq AI';
  if (provider === 'openrouter') return 'OpenRouter AI';
  if (provider === 'openai') return 'OpenAI';
  return 'Gemini AI';
}

function resolveModelForProvider(provider, chosenModel = '') {
  const match = GEMINI_MODEL_OPTIONS.find((m) => m.id === chosenModel);
  if (match && match.provider === provider) return match.id;
  if (provider === 'groq') return 'openai/gpt-oss-120b';
  if (provider === 'openrouter') return 'openrouter/free';
  if (provider === 'openai') return 'gpt-4o-mini';
  return 'gemini-2.5-flash';
}

function getStoredAiConfig() {
  let savedKey = '';
  let savedModel = 'openai/gpt-oss-120b';
  let savedProxy = '';
  if (typeof window !== 'undefined') {
    try {
      savedKey = localStorage.getItem(LOCAL_GEMINI_KEY_STORAGE) || '';
      savedModel = localStorage.getItem(LOCAL_GEMINI_MODEL_STORAGE) || '';
      savedProxy = localStorage.getItem(LOCAL_AI_PROXY_STORAGE) || '';
    } catch (e) {
      // ignore storage access issues
    }
  }
  const effectiveKey = (savedKey || ENV_GEMINI_API_KEY || '').trim();
  const effectiveProxy = (savedProxy || ENV_AI_PROXY_URL || '').trim();
  const provider = detectAiProviderFromKey(effectiveKey, savedModel);
  const validModel = resolveModelForProvider(provider, savedModel);
  return {
    apiKey: effectiveKey,
    savedKeyRaw: savedKey,
    hasEnvKey: Boolean(ENV_GEMINI_API_KEY),
    proxyUrl: effectiveProxy,
    savedProxyRaw: savedProxy,
    hasEnvProxy: Boolean(ENV_AI_PROXY_URL),
    provider,
    providerLabel: getProviderDisplayLabel(provider),
    model: validModel,
    isLiveConfigured: Boolean(effectiveKey || effectiveProxy),
  };
}

// Tool / Function Declarations for the Internal Doctor & Owner Action Co-Pilot
const INTERNAL_CLINIC_AI_TOOLS = [
  {
    functionDeclarations: [
      {
        name: 'book_appointment',
        description:
          'Book and save a new appointment on the clinic calendar for an existing patient (or a new patient if phone is provided) on a specific YYYY-MM-DD date and HH:MM 24h time.',
        parameters: {
          type: 'OBJECT',
          properties: {
            patientName: {
              type: 'STRING',
              description: 'Full or partial name of the patient to schedule',
            },
            patientPhone: {
              type: 'STRING',
              description: 'Optional phone number if creating a brand-new patient while booking',
            },
            date: {
              type: 'STRING',
              description: 'Target appointment date in YYYY-MM-DD format (compute relative dates like "two days later" from today)',
            },
            time: {
              type: 'STRING',
              description: '24-hour time in HH:MM format (e.g. 16:00 for 4 PM, 17:30 for 5:30 PM). Omit if user did not specify a time.',
            },
            treatmentType: {
              type: 'STRING',
              description: 'Procedure or visit reason (e.g. جلسة تقويم أسنان, جلسة ليزر, حشوة عصب, جلسة فيلر, كشف واستشارة)',
            },
            durationMinutes: {
              type: 'NUMBER',
              description: 'Appointment duration in minutes (default 30)',
            },
            notes: {
              type: 'STRING',
              description: 'Optional clinical or scheduling notes',
            },
          },
          required: ['patientName', 'date'],
        },
      },
      {
        name: 'reschedule_appointment',
        description:
          'Move or reschedule an existing patient appointment to a new YYYY-MM-DD date and/or HH:MM 24h time.',
        parameters: {
          type: 'OBJECT',
          properties: {
            patientName: {
              type: 'STRING',
              description: 'Full or partial name of the patient whose appointment should be moved',
            },
            newDate: {
              type: 'STRING',
              description: 'New target date in YYYY-MM-DD format',
            },
            newTime: {
              type: 'STRING',
              description: 'Optional new 24-hour time in HH:MM format (keeps existing time if omitted)',
            },
            newTreatmentType: {
              type: 'STRING',
              description: 'Optional updated reason/procedure',
            },
          },
          required: ['patientName', 'newDate'],
        },
      },
      {
        name: 'add_patient',
        description:
          'Create and save a new patient record in the clinic database with optional IQD total/paid amounts, department, treating doctor, and optional first appointment.',
        parameters: {
          type: 'OBJECT',
          properties: {
            fullName: { type: 'STRING', description: 'Patient full name' },
            phone: { type: 'STRING', description: 'Patient phone number (e.g. 0770...)' },
            department: {
              type: 'STRING',
              description: 'Either "dental" or "beauty"',
            },
            doctorName: {
              type: 'STRING',
              description: 'Optional name of the treating doctor in the clinic',
            },
            totalAmountIQD: {
              type: 'NUMBER',
              description: 'Optional total treatment cost in Iraqi Dinars (e.g. 250000)',
            },
            paidAmountIQD: {
              type: 'NUMBER',
              description: 'Optional initial paid amount in Iraqi Dinars (e.g. 100000)',
            },
            notes: { type: 'STRING', description: 'Optional clinical notes' },
            appointmentDate: {
              type: 'STRING',
              description: 'Optional YYYY-MM-DD date if user also asked to schedule them',
            },
            appointmentTime: {
              type: 'STRING',
              description: 'Optional HH:MM 24h time if user also asked to schedule them',
            },
            appointmentReason: {
              type: 'STRING',
              description: 'Optional procedure/reason for the appointment',
            },
          },
          required: ['fullName'],
        },
      },
      {
        name: 'record_payment',
        description:
          'Record a new Iraqi Dinar (IQD) installment payment received from an existing patient and add it to their paid balance and doctor revenue log.',
        parameters: {
          type: 'OBJECT',
          properties: {
            patientName: { type: 'STRING', description: 'Full or partial name of the patient who paid' },
            amountIQD: {
              type: 'NUMBER',
              description: 'Payment amount in Iraqi Dinars (e.g. 50000 for 50k / 50 الف)',
            },
            note: { type: 'STRING', description: 'Optional payment note' },
          },
          required: ['patientName', 'amountIQD'],
        },
      },
      {
        name: 'get_schedule_for_date',
        description:
          'List all clinic appointments scheduled on a specific single YYYY-MM-DD date (such as today, tomorrow, 2 days later, or any requested calendar date).',
        parameters: {
          type: 'OBJECT',
          properties: {
            date: { type: 'STRING', description: 'Target date in YYYY-MM-DD format' },
          },
          required: ['date'],
        },
      },
      {
        name: 'get_period_schedule_stats',
        description:
          'Count and list unique patients and appointments across a multi-day period such as this_week, next_7_days, next_week, last_7_days, this_month, or custom startDate..endDate. Call this whenever asked "how many patients do we have this week / month?" or for weekly/monthly appointment summaries.',
        parameters: {
          type: 'OBJECT',
          properties: {
            period: {
              type: 'STRING',
              description: 'One of: "this_week", "next_7_days", "next_week", "last_7_days", "this_month", or "custom"',
            },
            startDate: { type: 'STRING', description: 'Optional YYYY-MM-DD start date when period is custom' },
            endDate: { type: 'STRING', description: 'Optional YYYY-MM-DD end date when period is custom' },
          },
          required: ['period'],
        },
      },
      {
        name: 'find_patient',
        description:
          'Find one or more patients by Arabic or English name or phone number and return their full financial balance, treating doctor, working clinical cases, and appointments.',
        parameters: {
          type: 'OBJECT',
          properties: {
            query: { type: 'STRING', description: 'Patient name or phone number to search for' },
          },
          required: ['query'],
        },
      },
      {
        name: 'list_unpaid_patients',
        description:
          'List all patients who have not paid fully (have a remaining unpaid IQD balance > 0), optionally filtered by treating doctor.',
        parameters: {
          type: 'OBJECT',
          properties: {
            doctorName: { type: 'STRING', description: 'Optional doctor name filter' },
          },
        },
      },
    ],
  },
];

function convertGeminiToolsToOpenAiTools(geminiTools) {
  if (!Array.isArray(geminiTools) || geminiTools.length === 0) return undefined;
  const decls = geminiTools.flatMap((t) => t?.functionDeclarations || []);
  if (decls.length === 0) return undefined;
  const lowerSchema = (schema) => {
    if (!schema || typeof schema !== 'object') return schema;
    const out = { ...schema };
    if (typeof out.type === 'string') out.type = out.type.toLowerCase();
    if (out.properties && typeof out.properties === 'object') {
      const nextProps = {};
      Object.keys(out.properties).forEach((k) => {
        nextProps[k] = lowerSchema(out.properties[k]);
      });
      out.properties = nextProps;
    }
    return out;
  };
  return decls.map((fn) => ({
    type: 'function',
    function: {
      name: fn.name,
      description: fn.description || '',
      parameters: lowerSchema(fn.parameters || { type: 'object', properties: {} }),
    },
  }));
}

function stripReasoningTags(txt) {
  return String(txt || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

async function callLiveGeminiChat({
  systemInstruction,
  historyMessages = [],
  userText,
  apiKey = '',
  modelId = '',
  proxyUrl = '',
  tools = null,
}) {
  const cfg = getStoredAiConfig();
  const activeKey = (apiKey || cfg.apiKey || '').trim();
  const activeProxy = (proxyUrl || cfg.proxyUrl || '').trim();
  const provider = detectAiProviderFromKey(activeKey, modelId || cfg.model);
  const primaryModel = resolveModelForProvider(provider, (modelId || cfg.model || '').trim());

  if (!activeKey && !activeProxy) {
    return { ok: false, reason: 'NO_KEY' };
  }

  const trimmedHistory = (historyMessages || [])
    .filter((m) => m && m.id !== 'welcome' && String(m.text || '').trim())
    .slice(-10);

  // -------------------------------------------------------------------
  // PATH A: OPENAI-COMPATIBLE PROVIDERS (GROQ FREE AI / OPENROUTER / OPENAI)
  // -------------------------------------------------------------------
  if (!activeProxy && (provider === 'groq' || provider === 'openrouter' || provider === 'openai')) {
    const endpoint =
      provider === 'groq'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : provider === 'openrouter'
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';

    const oaMessages = [{ role: 'system', content: systemInstruction }];
    trimmedHistory.forEach((m) => {
      const role = m.sender === 'user' ? 'user' : 'assistant';
      const content = String(m.text || '').trim();
      if (content) oaMessages.push({ role, content });
    });
    oaMessages.push({ role: 'user', content: String(userText || '').trim() });

    const oaTools = convertGeminiToolsToOpenAiTools(tools);
    const modelsToTry =
      provider === 'groq'
        ? Array.from(
            new Set([
              primaryModel,
              'openai/gpt-oss-120b',
              'openai/gpt-oss-20b',
              'meta-llama/llama-4-scout-17b-16e-instruct',
              'qwen/qwen3.8-27b',
            ])
          )
        : [primaryModel];

    let lastErrMsg = '';
    for (const mName of modelsToTry) {
      for (const allowTools of oaTools ? [true, false] : [false]) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 12000);
          const headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${activeKey}`,
            ...(provider === 'openrouter' ? { 'X-Title': 'ClinicFlow Iraq' } : {}),
          };
          const bodyPayload = {
            model: mName,
            messages: oaMessages,
            temperature: 0.25,
            max_tokens: 900,
            ...(allowTools && oaTools ? { tools: oaTools, tool_choice: 'auto' } : {}),
          };

          const res = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify(bodyPayload),
            signal: controller.signal,
          });
          clearTimeout(timer);

          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            lastErrMsg = data?.error?.message || `HTTP ${res.status}`;
            if (res.status === 401) {
              return { ok: false, reason: 'INVALID_KEY', error: lastErrMsg, provider };
            }
            if (allowTools && res.status === 400 && /tool_use_failed|tool call/i.test(lastErrMsg)) {
              continue;
            }
            break;
          }

          const msg = data?.choices?.[0]?.message || {};
          const rawToolCalls = Array.isArray(msg.tool_calls) ? msg.tool_calls : [];
          const functionCalls = rawToolCalls
            .filter((tc) => tc?.function?.name)
            .map((tc) => {
              let parsedArgs = {};
              try {
                parsedArgs =
                  typeof tc.function.arguments === 'string'
                    ? JSON.parse(tc.function.arguments || '{}')
                    : tc.function.arguments || {};
              } catch (e) {
                parsedArgs = {};
              }
              return { name: tc.function.name, args: parsedArgs };
            });

          const replyText = stripReasoningTags(msg.content || '');
          if (functionCalls.length > 0 || replyText) {
            return {
              ok: true,
              text: replyText,
              functionCalls,
              source: provider,
              provider,
              modelUsed: mName,
            };
          }
          break;
        } catch (err) {
          lastErrMsg =
            err?.name === 'AbortError'
              ? 'Connection timed out (12s)'
              : String(err?.message || err || 'Network error');
          break;
        }
      }
    }
    return { ok: false, reason: 'API_ERROR', error: lastErrMsg, provider };
  }

  // -------------------------------------------------------------------
  // PATH B: GOOGLE GEMINI NATIVE REST (WITH x-goog-api-key FOR AQ. & AIza KEYS) + PROXY
  // -------------------------------------------------------------------
  const contents = [];
  trimmedHistory.forEach((m) => {
    const role = m.sender === 'user' ? 'user' : 'model';
    const text = String(m.text || '').trim();
    if (!text) return;
    if (contents.length === 0 && role === 'model') return;
    if (contents.length > 0 && contents[contents.length - 1].role === role) {
      contents[contents.length - 1].parts[0].text += '\n' + text;
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  });

  const cleanPrompt = String(userText || '').trim();
  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents[contents.length - 1].parts[0].text += '\n' + cleanPrompt;
  } else {
    contents.push({ role, parts: [{ text: cleanPrompt }] });
  }

  const requestBody = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    ...(Array.isArray(tools) && tools.length > 0 ? { tools } : {}),
    generationConfig: {
      temperature: 0.25,
      maxOutputTokens: 850,
    },
  };

  const extractPartsFromCandidate = (data) => {
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const functionCalls = parts
      .filter((p) => p && p.functionCall && p.functionCall.name)
      .map((p) => ({
        name: p.functionCall.name,
        args: p.functionCall.args || {},
      }));
    const replyText = stripReasoningTags(parts.map((p) => p?.text || '').join(''));
    return { replyText, functionCalls };
  };

  // 1. Optional Secure Server Proxy (Cloudflare Worker / Supabase Edge Function)
  if (activeProxy) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(activeProxy, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: primaryModel, ...requestBody }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const { replyText, functionCalls } = extractPartsFromCandidate(data);
        const proxyReply = data?.reply || data?.text || replyText || '';
        if (functionCalls.length > 0 || proxyReply.trim()) {
          return {
            ok: true,
            text: proxyReply.trim(),
            functionCalls,
            source: 'proxy',
            provider: 'proxy',
            modelUsed: primaryModel,
          };
        }
      }
    } catch (e) {
      // Fall through to direct API key if available
    }
  }

  if (!activeKey) {
    return { ok: false, reason: 'PROXY_FAILED', provider };
  }

  // 2. Direct Gemini REST API using x-goog-api-key header (supports both AQ. and AIza keys)
  const geminiModelsToTry =
    primaryModel === 'gemini-2.5-flash-lite'
      ? ['gemini-2.5-flash-lite', 'gemini-2.5-flash']
      : ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];

  let lastErrMsg = '';
  for (const mName of geminiModelsToTry) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 11000);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        mName
      )}:generateContent`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': activeKey,
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });
      clearTimeout(timer);

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        lastErrMsg = data?.error?.message || `HTTP ${res.status}`;
        if (/ACCESS_TOKEN_TYPE_UNSUPPORTED/i.test(lastErrMsg) || res.status === 401) {
          return { ok: false, reason: 'AQ_AUTH_BUG', error: lastErrMsg, provider: 'gemini' };
        }
        if (res.status === 400 && /api key not valid|API_KEY_INVALID/i.test(lastErrMsg)) {
          return { ok: false, reason: 'INVALID_KEY', error: lastErrMsg, provider: 'gemini' };
        }
        if (res.status === 403) {
          return { ok: false, reason: 'FORBIDDEN_403', error: lastErrMsg, provider: 'gemini' };
        }
        continue;
      }

      const { replyText, functionCalls } = extractPartsFromCandidate(data);
      if (functionCalls.length > 0 || replyText) {
        return {
          ok: true,
          text: replyText,
          functionCalls,
          source: 'gemini',
          provider: 'gemini',
          modelUsed: mName,
        };
      }
    } catch (err) {
      lastErrMsg =
        err?.name === 'AbortError'
          ? 'Google Gemini timed out (11s — likely blocked on current network)'
          : String(err?.message || err || 'Network error');
      return { ok: false, reason: 'NETWORK_BLOCKED', error: lastErrMsg, provider: 'gemini' };
    }
  }

  return { ok: false, reason: 'API_ERROR', error: lastErrMsg, provider: 'gemini' };
}



// =====================================================================
// NATURAL BILINGUAL (ARABIC / IRAQI & ENGLISH) COMMAND PARSERS FOR AI CO-PILOT
// =====================================================================
function parseNaturalDateFromText(rawText, todayStr) {
  const norm = normalizeDigits(String(rawText || '')).trim();
  const lower = norm.toLowerCase();

  // 1. Explicit YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = lower.match(/\b(202\d)[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
  if (isoMatch) {
    const y = isoMatch[1];
    const m = String(Number(isoMatch[2])).padStart(2, '0');
    const d = String(Number(isoMatch[3])).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // 2. Explicit DD/MM/YYYY or DD-MM-YYYY or DD/MM (Iraqi day/month order)
  const dmMatch = lower.match(/(?:بتاريخ|يوم|في|on|date)?\s*\b(0?[1-9]|[12]\d|3[01])[/-](0?[1-9]|1[0-2])(?:[/-](202\d))?\b/);
  if (dmMatch) {
    const curYear = Number(String(todayStr).slice(0, 4)) || 2026;
    const dNum = Number(dmMatch[1]);
    const mNum = Number(dmMatch[2]);
    let yNum = dmMatch[3] ? Number(dmMatch[3]) : curYear;
    let candidate = `${yNum}-${String(mNum).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
    if (!dmMatch[3] && candidate < addDaysStr(todayStr, -2)) {
      candidate = `${yNum + 1}-${String(mNum).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
    }
    return candidate;
  }

  // 3. Numeric relative days: "بعد 3 أيام", "in 4 days", "5 days later", "after 2 days"
  const relNumAr = lower.match(/بعد\s+(\d+)\s*(?:يوم|أيام|ايام)/);
  if (relNumAr) return addDaysStr(todayStr, Math.min(365, Math.max(0, Number(relNumAr[1]))));

  const relNumEn =
    lower.match(/(?:in|after)\s+(\d+)\s+days?\b/) ||
    lower.match(/\b(\d+)\s+days?\s+(?:later|from\s+now|ahead)\b/);
  if (relNumEn) return addDaysStr(todayStr, Math.min(365, Math.max(0, Number(relNumEn[1]))));

  // 4. Word-based relative days (2 days, 3 days, week, 2 weeks, month, tomorrow, today)
  if (/(بعد\s*يومين|يومين\s*بعد|بعد\s*غد|عقب\s*باجر|two\s+days?\s+later|in\s+two\s+days?|after\s+two\s+days?|day\s+after\s+tomorrow)/.test(lower)) {
    return addDaysStr(todayStr, 2);
  }
  if (/(بعد\s*ثلاث(?:ة)?\s*(?:أيام|ايام)|three\s+days?\s+later|in\s+three\s+days?)/.test(lower)) {
    return addDaysStr(todayStr, 3);
  }
  if (/(بعد\s*(?:أربع|اربع)(?:ة)?\s*(?:أيام|ايام)|four\s+days?\s+later|in\s+four\s+days?)/.test(lower)) {
    return addDaysStr(todayStr, 4);
  }
  if (/(بعد\s*خمس(?:ة)?\s*(?:أيام|ايام)|five\s+days?\s+later|in\s+five\s+days?)/.test(lower)) {
    return addDaysStr(todayStr, 5);
  }
  if (/(بعد\s*(?:أسبوعين|اسبوعين)|two\s+weeks?\s+later|in\s+(?:2|two)\s+weeks?)/.test(lower)) {
    return addDaysStr(todayStr, 14);
  }
  if (/(بعد\s*(?:أسبوع|اسبوع)|الأسبوع\s*القادم|الاسبوع\s*القادم|الاسبوع\s*الجاي|الأسبوع\s*الجاي|next\s+week|in\s+a\s+week|one\s+week\s+later|1\s+week\s+later)/.test(lower)) {
    return addDaysStr(todayStr, 7);
  }
  if (/(بعد\s*شهر|الشهر\s*القادم|الشهر\s*الجاي|next\s+month|in\s+a\s+month|one\s+month\s+later|1\s+month\s+later)/.test(lower)) {
    return addDaysStr(todayStr, 30);
  }
  if (/(غداً|غدا|باجر|بكرة|بكره|tomorrow|next\s+day|one\s+day\s+later|1\s+day\s+later)/.test(lower)) {
    return addDaysStr(todayStr, 1);
  }
  if (/(اليوم|هاليوم|\btoday\b)/.test(lower)) {
    return todayStr;
  }

  // 5. Named Weekdays (next upcoming occurrence 1..7 days from today)
  const weekdayPatterns = [
    { dow: 0, rx: /(الأحد|الاحد|\bsunday\b)/ },
    { dow: 1, rx: /(الإثنين|الاثنين|\bmonday\b)/ },
    { dow: 2, rx: /(الثلاثاء|\btuesday\b)/ },
    { dow: 3, rx: /(الأربعاء|الاربعاء|\bwednesday\b)/ },
    { dow: 4, rx: /(الخميس|\bthursday\b)/ },
    { dow: 5, rx: /(الجمعة|الجمعه|\bfriday\b)/ },
    { dow: 6, rx: /(السبت|\bsaturday\b)/ },
  ];
  for (const wp of weekdayPatterns) {
    if (wp.rx.test(lower)) {
      const [ty, tm, td] = todayStr.split('-').map(Number);
      const curDow = new Date(Date.UTC(ty, tm - 1, td)).getUTCDay();
      let delta = (wp.dow - curDow + 7) % 7;
      if (delta === 0) delta = 7;
      return addDaysStr(todayStr, delta);
    }
  }

  return null;
}

function parseNaturalTimeFromText(rawText) {
  const norm = normalizeDigits(String(rawText || '')).trim();
  const lower = norm.toLowerCase();

  // Strip ISO dates and Iraqi phone numbers first so numbers inside dates/phones aren't mistaken for hours
  const scrubbed = lower
    .replace(/\b202\d[-/]\d{1,2}[-/]\d{1,2}\b/g, ' ')
    .replace(/\b\d{1,2}[/-]\d{1,2}(?:[/-]202\d)?\b/g, ' ')
    .replace(/\b(?:00964|964|07)\d{8,10}\b/g, ' ');

  const isExplicitAM = /(صباحاً|صباحا|الصبح|صباح|\bam\b|a\.m\.|\d\s*ص\b)/.test(scrubbed);
  const isExplicitPM = /(مساءً|مساءا|المساء|مساء|العصر|عصراً|عصرا|الظهر|ظهراً|بالليل|ليلاً|ليل|\bpm\b|p\.m\.|\d\s*م\b)/.test(scrubbed);

  const normalizeHour24 = (hRaw) => {
    let h = Number(hRaw);
    if (!Number.isFinite(h) || h < 0 || h > 23) return null;
    if (h >= 13) return h; // already 24h
    if (isExplicitPM && h < 12) return h + 12;
    if (isExplicitAM && h === 12) return 0;
    if (isExplicitAM) return h;
    // Smart Iraqi clinic hours default: 1..8 -> PM (13:00..20:00), 9..12 -> AM/noon (09:00..12:00)
    if (h >= 1 && h <= 8) return h + 12;
    return h;
  };

  // Pattern A: HH:MM (with optional AM/PM or Arabic ص/م)
  const colonMatch = scrubbed.match(/(?:الساعة|ساعة|ساعه|at|@)?\s*\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (colonMatch) {
    const h24 = normalizeHour24(colonMatch[1]);
    if (h24 !== null) {
      return `${String(h24).padStart(2, '0')}:${colonMatch[2]}`;
    }
  }

  // Pattern B: "الساعة 4 ونص" / "4 ونصف" / "half past 4"
  const halfAr = scrubbed.match(/(?:الساعة|ساعة|ساعه|at)?\s*\b(1[0-2]|[1-9])\s*(?:ونص|ونصف|و\s*30)\b/);
  if (halfAr) {
    const h24 = normalizeHour24(halfAr[1]);
    if (h24 !== null) return `${String(h24).padStart(2, '0')}:30`;
  }

  // Pattern C: "الساعة 5" / "at 5 pm" / "5 العصر" / "10 الصبح"
  const hourMatch =
    scrubbed.match(/(?:الساعة|ساعة|ساعه|\bat\b)\s*(1[0-2]|0?[1-9]|1[3-9]|2[0-3])(?:\s*(?:الا|إلا))?\b/) ||
    scrubbed.match(/\b(1[0-2]|0?[1-9])\s*(?:ص|م|صباحاً|صباحا|الصبح|العصر|عصراً|مساءً|مساء|الظهر|بالليل|am|pm|a\.m\.|p\.m\.)\b/);
  if (hourMatch) {
    const h24 = normalizeHour24(hourMatch[1]);
    if (h24 !== null) return `${String(h24).padStart(2, '0')}:00`;
  }

  return null;
}

function parseNaturalIQDFromText(rawText) {
  const norm = normalizeDigits(String(rawText || '')).toLowerCase();
  if (/ربع\s*مليون/.test(norm)) return 250000;
  if (/(?:نص|نصف)\s*مليون/.test(norm)) return 500000;
  if (/ثلاث(?:ة)?\s*(?:أرباع|ارباع)\s*مليون/.test(norm)) return 750000;
  const milMatch = norm.match(/(\d+(?:\.\d+)?)\s*مليون/);
  if (milMatch) return Math.round(Number(milMatch[1]) * 1000000);
  if (/\bمليون\b/.test(norm)) return 1000000;

  // e.g. "75 الف", "75 ألف", "75k", "75 thousand"
  const kMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:الف|ألف|آلاف|الاف|k\b|thousand)/i);
  if (kMatch) return Math.round(Number(kMatch[1]) * 1000);

  // Explicit comma or 4-8 digit IQD number (exclude 077... phone numbers and 2026 dates)
  const scrubbed = norm
    .replace(/\b(?:00964|964|07)\d{8,10}\b/g, ' ')
    .replace(/\b202\d[-/]\d{1,2}[-/]\d{1,2}\b/g, ' ');
  const bigNum = scrubbed.match(/\b(\d{1,3}(?:,\d{3})+|\d{4,8})\b/);
  if (bigNum) {
    return parseIQDNumber(bigNum[1]);
  }

  // Short thousands after payment keywords: "دفعة 50" -> 50,000 IQD
  const shortPay = scrubbed.match(/(?:دفعة|دفعه|واصل|الواصل|استلمت|دفع|payment|paid|amount)\s*(?:مبلغ)?\s*(\d{1,3})\b/);
  if (shortPay) {
    const v = Number(shortPay[1]);
    if (v > 0 && v < 1000) return v * 1000;
  }
  return 0;
}

function extractProcedureFromCommand(rawText, lang = 'ar') {
  const q = String(rawText || '').toLowerCase();
  const catalog = [
    { rx: /(تقويم|سلك|ortho|brace|wire|aligner)/i, ar: 'جلسة تقويم أسنان', en: 'Orthodontic Adjustment' },
    { rx: /(ليزر|laser)/i, ar: 'جلسة ليزر', en: 'Laser Session' },
    { rx: /(فيلر|فلر|filler)/i, ar: 'جلسة فيلر', en: 'Dermal Filler Session' },
    { rx: /(بوتوكس|بوتكس|botox)/i, ar: 'جلسة بوتوكس', en: 'Botox Session' },
    { rx: /(هيدرافيشل|هايدرافيشل|hydra)/i, ar: 'جلسة هيدرافيشل وعناية بالبشرة', en: 'HydraFacial Session' },
    { rx: /(نضارة|بلازما|ميزو|prp|booster|meso)/i, ar: 'جلسة نضارة / بلازما', en: 'Skin Booster / PRP' },
    { rx: /(عصب|جذر|حشوة جذر|سحب عصب|endo|root\s*canal)/i, ar: 'علاج عصب (حشوة جذر)', en: 'Root Canal (Endo)' },
    { rx: /(زركون|تاج|جسر|تغليف|فينير|تركيب|crown|bridge|zircon|veneer|emax)/i, ar: 'تحضير تاج / جسر زركون', en: 'Crown / Bridge Prep' },
    { rx: /(حشوة|حشو|fill|composite)/i, ar: 'حشوة تجميلية ضوئية', en: 'Composite Filling' },
    { rx: /(تنظيف|تلميع|تكلس|لثة|clean|scal|polish)/i, ar: 'تنظيف وتلميع الأسنان', en: 'Scaling & Polishing' },
    { rx: /(قلع|خلع|جراحة|extract|surgery|wisdom)/i, ar: 'قلع سن / جراحة', en: 'Tooth Extraction' },
    { rx: /(زراعة|زرع|implant)/i, ar: 'زراعة أسنان', en: 'Dental Implant' },
    { rx: /(تبييض|whiten|bleach)/i, ar: 'تبييض الأسنان', en: 'Teeth Whitening' },
    { rx: /(كشف|فحص|استشار|معاين|check|consult|exam)/i, ar: 'كشف واستشارة', en: 'Checkup & Consultation' },
  ];
  for (const item of catalog) {
    if (item.rx.test(q)) return lang === 'ar' ? item.ar : item.en;
  }
  return '';
}

// Platform Owner Super-Admin Email(s) & SuperQi Payment Details
const OWNER_ADMIN_EMAILS = ['placeyorgan@gmail.com'];

const SUPER_QI_PAYMENT = {
  superQiPhone: '07730477014',
  qiCardAccount: '1913436042',
  whatsappDisplay: '07730477014',
  whatsappIntl: '9647730477014',
};

const BILLING_CYCLES = [
  { id: '1m', months: 1, days: 30, ar: 'شهر واحد (30 يوم)', en: '1 Month (30 Days)' },
  { id: '3m', months: 3, days: 90, ar: '3 أشهر (90 يوم)', en: '3 Months (90 Days)' },
  { id: '6m', months: 6, days: 180, ar: '6 أشهر (180 يوم)', en: '6 Months (180 Days)' },
  { id: '12m', months: 12, days: 365, ar: 'سنة كاملة (365 يوم)', en: '1 Year (365 Days)' },
];

const OWNER_ADMIN_SQL_UPGRADE = `-- ClinicFlow Iraq — Owner Admin & Subscription Protection Upgrade
drop policy if exists "Clinic isolation on clinics" on public.clinics;
create policy "Clinic isolation on clinics" on public.clinics
  for all
  using (
    owner_user_id = auth.uid()
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'placeyorgan@gmail.com'
  )
  with check (
    owner_user_id = auth.uid()
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'placeyorgan@gmail.com'
  );

create or replace function public.protect_clinic_subscription_fields()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  jwt_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  jwt_role text := coalesce(auth.role(), '');
begin
  if jwt_email = 'placeyorgan@gmail.com' or jwt_role in ('service_role', 'supabase_admin') or auth.uid() is null then
    return new;
  end if;
  new.plan := old.plan;
  new.subscription_status := old.subscription_status;
  new.subscription_start := old.subscription_start;
  new.subscription_end := old.subscription_end;
  return new;
end;
$$;

drop trigger if exists trg_protect_clinic_subscription on public.clinics;
create trigger trg_protect_clinic_subscription
  before update on public.clinics
  for each row execute procedure public.protect_clinic_subscription_fields();

do $$
begin
  alter publication supabase_realtime add table public.clinics;
exception when duplicate_object then null;
end $$;`;

const IRAQI_CITIES = [
  { value: 'Baghdad', ar: 'بغداد', en: 'Baghdad' },
  { value: 'Kirkuk', ar: 'كركوك', en: 'Kirkuk' },
  { value: 'Erbil', ar: 'أربيل', en: 'Erbil' },
  { value: 'Basra', ar: 'البصرة', en: 'Basra' },
  { value: 'Nineveh', ar: 'نينوى (الموصل)', en: 'Nineveh (Mosul)' },
  { value: 'Najaf', ar: 'النجف', en: 'Najaf' },
  { value: 'Karbala', ar: 'كربلاء', en: 'Karbala' },
  { value: 'Sulaymaniyah', ar: 'السليمانية', en: 'Sulaymaniyah' },
  { value: 'Duhok', ar: 'دهوك', en: 'Duhok' },
  { value: 'Babylon', ar: 'بابل', en: 'Babylon' },
  { value: 'Diyala', ar: 'ديالى', en: 'Diyala' },
  { value: 'Anbar', ar: 'الأنبار', en: 'Anbar' },
  { value: 'Saladin', ar: 'صلاح الدين', en: 'Saladin' },
  { value: 'Wasit', ar: 'واسط', en: 'Wasit' },
  { value: 'Dhi Qar', ar: 'ذي قار', en: 'Dhi Qar' },
  { value: 'Maysan', ar: 'ميسان', en: 'Maysan' },
  { value: 'Qadisiyah', ar: 'القادسية', en: 'Qadisiyah' },
  { value: 'Muthanna', ar: 'المثنى', en: 'Muthanna' },
];

const PLANS = {
  professional: {
    id: 'professional',
    nameAr: 'الاشتراك الشامل للعيادة (Full Clinic Access)',
    nameEn: 'Full Clinic All-In-One Subscription',
    priceIQD: 20000,
    popular: true,
    featuresAr: [
      'ملفات مرضى وحجوزات غير محدودة بدون أي قيود',
      'مزامنة سحابية فورية عبر الهاتف وحاسوب العيادة والسكرتارية',
      'إدارة الدفعات والأقساط والديون بالدينار العراقي (IQD)',
      'تذكيرات المواعيد وكشف الحساب المالي عبر واتساب بنقرة واحدة',
      'نظام متابعة المراجعين وتقويم يومي وأسبوعي متكامل',
      'قوالب رسائل مخصصة + دعم فني مباشر لعيادات العراق',
    ],
    featuresEn: [
      'Unlimited patient records & appointment bookings',
      'Real-time cloud sync across dentist phone & reception PC',
      'Patient IQD payments, installments & balance tracking',
      'One-click WhatsApp reminders & patient financial statements',
      'Post-treatment follow-up tracker & daily/weekly calendar',
      'Custom bilingual templates + direct Iraqi clinic support',
    ],
  },
};

const STATUS_META = {
  scheduled: {
    ar: 'محجوز',
    en: 'Scheduled',
    cls: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  confirmed: {
    ar: 'مؤكد',
    en: 'Confirmed',
    cls: 'bg-teal-50 text-teal-700 border-teal-200',
  },
  waiting: {
    ar: 'في الانتظار',
    en: 'Waiting',
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  completed: {
    ar: 'مكتمل',
    en: 'Completed',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  cancelled: {
    ar: 'ملغي',
    en: 'Cancelled',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  missed: {
    ar: 'لم يحضر',
    en: 'Missed',
    cls: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

const DEFAULT_TEMPLATE_AR =
  'مرحباً {patientName}،\nنود تذكيركم بموعدكم في {clinicName} بتاريخ {date} الساعة {time}.\nلتأكيد الموعد أو التعديل يرجى الرد على هذه الرسالة. نتمنى لكم دوام الصحة!';

const DEFAULT_TEMPLATE_EN =
  'Hello {patientName},\nThis is a reminder of your dental appointment at {clinicName} on {date} at {time}.\nPlease reply to confirm or reschedule. Wishing you great health!';

const DEFAULT_AI_SERVICES_AR = `• الكشف والاستشارة الأولية: 10,000 د.ع
• تنظيف وتلميع الأسنان وإزالة التكلسات: 35,000 د.ع
• حشوة ضوئية تجميلية: 40,000 - 60,000 د.ع
• حشوة جذر (سحب عصب): 100,000 - 150,000 د.ع
• تغليف زركون ألماني للسن الواحد: 125,000 د.ع
• قلع سن عادي / جراحي: 25,000 - 75,000 د.ع
• أيام الدوام: السبت إلى الخميس (الجمعة عطلة)
• الحالات الطارئة والألم الشديد: نستقبلها يومياً ضمن أوقات الدوام`;

const PATIENT_AI_PORTAL_SQL = `-- ClinicFlow Iraq — Per-Clinic Patient AI Receptionist & Online Booking Upgrade
alter table public.clinics add column if not exists ai_services_info text default '';
alter table public.clinics add column if not exists ai_welcome_msg text default '';
alter table public.clinics add column if not exists ai_enabled boolean not null default true;

create or replace function public.get_public_clinic_portal(p_clinic_id uuid)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  c record;
begin
  select
    id, name, owner_name, phone, city, address,
    preferred_language, default_duration, open_time, close_time,
    coalesce(ai_services_info, '') as ai_services_info,
    coalesce(ai_welcome_msg, '') as ai_welcome_msg,
    coalesce(ai_enabled, true) as ai_enabled,
    subscription_status, subscription_end
  into c
  from public.clinics
  where id = p_clinic_id;

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'id', c.id,
    'name', c.name,
    'ownerName', c.owner_name,
    'phone', c.phone,
    'city', c.city,
    'address', coalesce(c.address, ''),
    'language', coalesce(c.preferred_language, 'ar'),
    'defaultDuration', coalesce(c.default_duration, 30),
    'openTime', coalesce(c.open_time, '09:00'),
    'closeTime', coalesce(c.close_time, '20:00'),
    'aiServicesInfo', c.ai_services_info,
    'aiWelcomeMsg', c.ai_welcome_msg,
    'aiEnabled', c.ai_enabled,
    'isActive', (c.subscription_status <> 'suspended')
  );
end;
$$;

create or replace function public.get_public_busy_slots(p_clinic_id uuid, p_date text)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  slots jsonb;
begin
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'time', left(appointment_time, 5),
        'duration', coalesce(duration_minutes, 30)
      )
    ),
    '[]'::jsonb
  )
  into slots
  from public.appointments
  where clinic_id = p_clinic_id
    and appointment_date = p_date
    and status not in ('cancelled', 'missed');

  return slots;
end;
$$;

create or replace function public.book_public_patient_appointment(
  p_clinic_id uuid,
  p_full_name text,
  p_phone text,
  p_date text,
  p_time text,
  p_type text,
  p_notes text default ''
)
returns jsonb
language plpgsql
security definer set search_path = public
as $$
declare
  v_clinic record;
  v_patient_id uuid;
  v_apt_id uuid;
  v_clean_phone text := trim(p_phone);
  v_dur integer;
  v_conflict boolean;
begin
  select id, name, phone, default_duration, subscription_status
  into v_clinic
  from public.clinics
  where id = p_clinic_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Clinic not found');
  end if;

  if v_clinic.subscription_status = 'suspended' then
    return jsonb_build_object('ok', false, 'error', 'Clinic booking temporarily unavailable');
  end if;

  v_dur := coalesce(v_clinic.default_duration, 30);

  select exists (
    select 1
    from public.appointments
    where clinic_id = p_clinic_id
      and appointment_date = p_date
      and left(appointment_time, 5) = left(p_time, 5)
      and status not in ('cancelled', 'missed')
  ) into v_conflict;

  if v_conflict then
    return jsonb_build_object('ok', false, 'error', 'TIME_CONFLICT');
  end if;

  select id into v_patient_id
  from public.patients
  where clinic_id = p_clinic_id
    and regexp_replace(phone, '\D', '', 'g') = regexp_replace(v_clean_phone, '\D', '', 'g')
  limit 1;

  if v_patient_id is null then
    insert into public.patients (clinic_id, full_name, phone, notes)
    values (p_clinic_id, trim(p_full_name), v_clean_phone, 'حجز أونلاين عبر المساعد الذكي')
    returning id into v_patient_id;
  end if;

  insert into public.appointments (
    clinic_id, patient_id, appointment_date, appointment_time,
    duration_minutes, appointment_type, status, notes
  )
  values (
    p_clinic_id, v_patient_id, p_date, left(p_time, 5),
    v_dur, coalesce(nullif(trim(p_type), ''), 'كشف واستشارة'),
    'scheduled',
    trim(coalesce(p_notes, '') || ' (حجز إلكتروني)')
  )
  returning id into v_apt_id;

  insert into public.activities (clinic_id, text_ar, text_en)
  values (
    p_clinic_id,
    'حجز إلكتروني جديد عبر المساعد الذكي: ' || trim(p_full_name) || ' (' || p_date || ' • ' || left(p_time, 5) || ')',
    'New AI Online Booking: ' || trim(p_full_name) || ' (' || p_date || ' • ' || left(p_time, 5) || ')'
  );

  return jsonb_build_object('ok', true, 'appointmentId', v_apt_id);
end;
$$;

grant execute on function public.get_public_clinic_portal(uuid) to anon, authenticated;
grant execute on function public.get_public_busy_slots(uuid, text) to anon, authenticated;
grant execute on function public.book_public_patient_appointment(uuid, text, text, text, text, text, text) to anon, authenticated;`;

// =====================================================================
// SPECIALTY CLINICAL DENTAL RECORDS (ENDODONTICS, CROWN & BRIDGE, ORTHO)
// =====================================================================
const FDI_UPPER_RIGHT = ['18', '17', '16', '15', '14', '13', '12', '11'];
const FDI_UPPER_LEFT = ['21', '22', '23', '24', '25', '26', '27', '28'];
const FDI_LOWER_RIGHT = ['48', '47', '46', '45', '44', '43', '42', '41'];
const FDI_LOWER_LEFT = ['31', '32', '33', '34', '35', '36', '37', '38'];
const ALL_FDI_TEETH = [...FDI_UPPER_RIGHT, ...FDI_UPPER_LEFT, ...FDI_LOWER_LEFT, ...FDI_LOWER_RIGHT];

const ENDO_STEPS = [
  { id: 'access_wl', ar: 'فتح الحجرة وتحديد الطول (Access & WL)', en: 'Access & Working Length' },
  { id: 'instrumentation', ar: 'تحضير وتنظيف القنوات (Cleaning & Shaping)', en: 'Cleaning & Shaping' },
  { id: 'caoh2_dressing', ar: 'ضماد هيدروكسيد الكالسيوم (Ca(OH)2 Dressing)', en: 'Intracanal Dressing Ca(OH)2' },
  { id: 'master_cone', ar: 'تجربة القمع الرئيسي (Master Cone Fit)', en: 'Master Cone Trial' },
  { id: 'obturation', ar: 'حشوة الجذر النهائية (Obturation)', en: 'Obturation Completed' },
  { id: 'post_core_final', ar: 'دعامة وبناء التاج (Post / Core Build-up)', en: 'Post & Core / Final Restoration' },
];

const DEFAULT_ENDO_CANALS = [
  { name: 'MB', lengthMm: '', mafSize: '', refPoint: '' },
  { name: 'ML', lengthMm: '', mafSize: '', refPoint: '' },
  { name: 'D', lengthMm: '', mafSize: '', refPoint: '' },
];

const PROSTHO_CROWN_TYPES = [
  { id: 'zirconia_ml', ar: 'زركون متعدد الطبقات (Multilayer Zirconia)', en: 'Multilayer Zirconia' },
  { id: 'zirconia_mono', ar: 'زركون صلب (Monolithic Zirconia)', en: 'Monolithic Zirconia' },
  { id: 'emax', ar: 'إيماكس خزفي (IPS e.max Press/CAD)', en: 'IPS e.max Ceramic' },
  { id: 'pfm', ar: 'خزف على معدن (PFM)', en: 'Porcelain Fused to Metal (PFM)' },
  { id: 'pmma_temp', ar: 'تاج/جسر مؤقت (PMMA Provisional)', en: 'PMMA Temporary' },
  { id: 'full_metal', ar: 'تاج معدني كامل (Full Metal)', en: 'Full Metal Crown' },
];

const PROSTHO_STEPS = [
  { id: 'prep_imp', ar: 'تحضير الأسنان والطبعة (Prep & Impression)', en: 'Tooth Prep & Impression' },
  { id: 'temp_placed', ar: 'وضع المؤقت وإرسال للمختبر (Temp & Lab)', en: 'Temporary Placed / At Lab' },
  { id: 'try_in', ar: 'تجربة الهيكل / الزركون (Try-In & Shade)', en: 'Frame / Bisque Try-In' },
  { id: 'cemented', ar: 'التثبيت النهائي (Final Cementation)', en: 'Final Cementation' },
];

const ORTHO_STAGES = [
  { id: 'bonding_leveling', ar: 'المرحلة 1: الرصف والتسوية (Leveling & Aligning)', en: 'Stage 1: Leveling & Aligning' },
  { id: 'working_archwire', ar: 'المرحلة 2: تصحيح العلاقة السهمية والعمودية (Working Stage)', en: 'Stage 2: Working Archwire Stage' },
  { id: 'space_closure', ar: 'المرحلة 3: غلق المسافات (Space Closure / Mechanics)', en: 'Stage 3: Space Closure' },
  { id: 'finishing', ar: 'المرحلة 4: الإنهاء والتفاصيل (Finishing & Detailing)', en: 'Stage 4: Finishing & Detailing' },
  { id: 'debond_retention', ar: 'المرحلة 5: رفع الجهاز والتثبيت (Debonding & Retention)', en: 'Stage 5: Retention' },
];

const ORTHO_WIRES = [
  '0.012 NiTi',
  '0.014 NiTi',
  '0.016 NiTi',
  '0.018 NiTi',
  '0.016x0.022 NiTi',
  '0.017x0.025 NiTi',
  '0.019x0.025 NiTi',
  '0.016 SS',
  '0.018 SS',
  '0.016x0.022 SS',
  '0.017x0.025 SS',
  '0.019x0.025 SS',
  '0.017x0.025 TMA',
  '0.019x0.025 TMA',
  'Clear Aligner / Retainer',
];

const BEAUTY_TREATMENT_TYPES = [
  { id: 'filler', ar: 'فيلر (Dermal Filler)', en: 'Dermal Filler' },
  { id: 'botox', ar: 'بوتوكس (Botox)', en: 'Botox' },
  { id: 'hydrafacial', ar: 'هيدرافيشل وتنظيف بشرة (HydraFacial)', en: 'HydraFacial' },
  { id: 'laser', ar: 'ليزر (Laser Treatment)', en: 'Laser Treatment' },
  { id: 'prp_meso', ar: 'بلازما / ميزوثيرابي (PRP / Mesotherapy)', en: 'PRP / Mesotherapy' },
  { id: 'skin_booster', ar: 'إبر نضارة / سكن بوستر (Skin Booster)', en: 'Skin Booster / Profhilo' },
  { id: 'threads', ar: 'خيوط تجميلية (Threads)', en: 'Aesthetic Threads' },
  { id: 'peeling', ar: 'تقشير كيميائي / بارد (Chemical Peel)', en: 'Chemical / Cold Peel' },
  { id: 'other_beauty', ar: 'إجراء تجميلي آخر (Other Aesthetic)', en: 'Other Aesthetic Treatment' },
];

const BEAUTY_ZONE_PRESETS = [
  { ar: 'الشفاه (Lips)', en: 'Lips' },
  { ar: 'الجبهة والعبسة (Forehead & Glabella)', en: 'Forehead & Glabella' },
  { ar: 'حول العين (Crow’s Feet / Tear Trough)', en: 'Periorbital / Under-Eye' },
  { ar: 'الخدود والوجنات (Cheeks)', en: 'Cheeks' },
  { ar: 'تحديد الفك والذقن (Jawline & Chin)', en: 'Jawline & Chin' },
  { ar: 'خطوط الابتسامة (Nasolabial Folds)', en: 'Nasolabial Folds' },
  { ar: 'الابتسامة اللثوية (Gummy Smile Botox)', en: 'Gummy Smile' },
  { ar: 'العضلة الماضغة (Masseter Botox)', en: 'Masseter' },
  { ar: 'كامل الوجه والرقبة (Full Face & Neck)', en: 'Full Face & Neck' },
  { ar: 'كامل الجسم / ليزر (Body Laser)', en: 'Full Body / Laser Zones' },
];

const DOCTORS_STORAGE_MARKER = '||DOCTORS_JSON:';

const DOCTOR_COLOR_THEMES = {
  teal: {
    id: 'teal',
    ar: 'تركوازي',
    en: 'Teal',
    dot: 'bg-teal-500',
    badge: 'bg-teal-50 text-teal-900 border-teal-300',
    activePill: 'bg-teal-700 text-white border-teal-800',
    cardBorder: 'border-teal-300',
  },
  indigo: {
    id: 'indigo',
    ar: 'نيلي',
    en: 'Indigo',
    dot: 'bg-indigo-500',
    badge: 'bg-indigo-50 text-indigo-900 border-indigo-300',
    activePill: 'bg-indigo-700 text-white border-indigo-800',
    cardBorder: 'border-indigo-300',
  },
  purple: {
    id: 'purple',
    ar: 'بنفسجي',
    en: 'Purple',
    dot: 'bg-purple-500',
    badge: 'bg-purple-50 text-purple-900 border-purple-300',
    activePill: 'bg-purple-700 text-white border-purple-800',
    cardBorder: 'border-purple-300',
  },
  emerald: {
    id: 'emerald',
    ar: 'أخضر زمردي',
    en: 'Emerald',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-900 border-emerald-300',
    activePill: 'bg-emerald-700 text-white border-emerald-800',
    cardBorder: 'border-emerald-300',
  },
  amber: {
    id: 'amber',
    ar: 'ذهبي',
    en: 'Amber',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-900 border-amber-300',
    activePill: 'bg-amber-600 text-white border-amber-700',
    cardBorder: 'border-amber-300',
  },
  rose: {
    id: 'rose',
    ar: 'وردي',
    en: 'Rose',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-900 border-rose-300',
    activePill: 'bg-rose-700 text-white border-rose-800',
    cardBorder: 'border-rose-300',
  },
};

function getDefaultClinicDoctors(ownerName = '', ownerPhone = '') {
  return [
    {
      id: 'doc_owner',
      name: (ownerName || '').trim() || 'الطبيب المالك',
      specialty: 'طب أسنان عام وتجميل',
      sharePercent: 100,
      phone: (ownerPhone || '').trim(),
      color: 'teal',
      isOwner: true,
    },
  ];
}

function normalizeDoctorsList(rawList, ownerName = '', ownerPhone = '') {
  const fallback = getDefaultClinicDoctors(ownerName, ownerPhone);
  if (!Array.isArray(rawList) || rawList.length === 0) return fallback;
  const colorKeys = Object.keys(DOCTOR_COLOR_THEMES);
  const cleaned = rawList
    .filter((d) => d && typeof d === 'object' && String(d.name || '').trim())
    .map((d, idx) => {
      const share = Number(d.sharePercent);
      const validShare = Number.isFinite(share) ? Math.min(100, Math.max(0, share)) : 100;
      const colorKey = DOCTOR_COLOR_THEMES[d.color] ? d.color : colorKeys[idx % colorKeys.length];
      return {
        id: String(d.id || `doc_${idx + 1}`),
        name: String(d.name).trim(),
        specialty: String(d.specialty || 'طب أسنان').trim(),
        sharePercent: validShare,
        phone: String(d.phone || '').trim(),
        color: colorKey,
        isOwner: Boolean(d.isOwner || d.id === 'doc_owner' || idx === 0),
      };
    });
  return cleaned.length > 0 ? cleaned : fallback;
}

function parseClinicTimezoneAndDoctors(rawTimezone, ownerName = '', ownerPhone = '') {
  const str = String(rawTimezone || 'Asia/Baghdad');
  const idx = str.indexOf(DOCTORS_STORAGE_MARKER);
  if (idx === -1) {
    return {
      cleanTimezone: str || 'Asia/Baghdad',
      doctors: getDefaultClinicDoctors(ownerName, ownerPhone),
    };
  }
  const cleanTimezone = str.slice(0, idx).trim() || 'Asia/Baghdad';
  const jsonPart = str.slice(idx + DOCTORS_STORAGE_MARKER.length);
  try {
    const parsed = JSON.parse(jsonPart);
    return {
      cleanTimezone,
      doctors: normalizeDoctorsList(parsed, ownerName, ownerPhone),
    };
  } catch (e) {
    return {
      cleanTimezone,
      doctors: getDefaultClinicDoctors(ownerName, ownerPhone),
    };
  }
}

function encodeClinicTimezoneWithDoctors(cleanTimezone, doctorsList, ownerName = '', ownerPhone = '') {
  const baseTz = String(cleanTimezone || 'Asia/Baghdad').split(DOCTORS_STORAGE_MARKER)[0] || 'Asia/Baghdad';
  const normalized = normalizeDoctorsList(doctorsList, ownerName, ownerPhone);
  return `${baseTz}${DOCTORS_STORAGE_MARKER}${JSON.stringify(normalized)}`;
}

function getEmptyClinicalChart(dept = 'dental', doctorId = 'doc_owner', doctorName = '') {
  return {
    department: dept, // 'dental' | 'beauty'
    doctorId: doctorId || 'doc_owner',
    doctorName: doctorName || '',
    paymentLogs: [], // Array of { id, date, amount, doctorId, doctorName, note }
    deletedAt: '', // ISO timestamp when moved to Soft-Delete Trash Bin ('' = active)
    endoCases: [],
    prosthoCases: [],
    ortho: {
      active: false,
      monthNumber: 1,
      startDate: '',
      overallStage: 'bonding_leveling',
      upperStage: 'bonding_leveling',
      upperWire: '0.014 NiTi',
      lowerStage: 'bonding_leveling',
      lowerWire: '0.014 NiTi',
      elasticsChainNotes: '',
      nextVisitPlan: '',
    },
    beautyCases: [],
    beautyParagraph: '',
  };
}

function normalizeClinicalChart(raw) {
  const base = getEmptyClinicalChart();
  if (!raw || typeof raw !== 'object') return base;
  const inferredDept =
    raw.department === 'beauty' ||
    ((!Array.isArray(raw.endoCases) || raw.endoCases.length === 0) &&
      (!Array.isArray(raw.prosthoCases) || raw.prosthoCases.length === 0) &&
      !raw.ortho?.active &&
      ((Array.isArray(raw.beautyCases) && raw.beautyCases.length > 0) ||
        Boolean((raw.beautyParagraph || '').trim())))
      ? 'beauty'
      : 'dental';

  return {
    department: inferredDept,
    doctorId: typeof raw.doctorId === 'string' && raw.doctorId.trim() ? raw.doctorId.trim() : '',
    doctorName: typeof raw.doctorName === 'string' ? raw.doctorName.trim() : '',
    paymentLogs: Array.isArray(raw.paymentLogs) ? raw.paymentLogs : [],
    deletedAt: typeof raw.deletedAt === 'string' ? raw.deletedAt : '',
    endoCases: Array.isArray(raw.endoCases) ? raw.endoCases : [],
    prosthoCases: Array.isArray(raw.prosthoCases) ? raw.prosthoCases : [],
    ortho: raw.ortho && typeof raw.ortho === 'object' ? { ...base.ortho, ...raw.ortho } : base.ortho,
    beautyCases: Array.isArray(raw.beautyCases) ? raw.beautyCases : [],
    beautyParagraph: typeof raw.beautyParagraph === 'string' ? raw.beautyParagraph : '',
  };
}

function resolvePatientDoctor(patient, doctorsList = []) {
  const fallbackDoc =
    doctorsList[0] || {
      id: 'doc_owner',
      name: 'الطبيب المالك',
      specialty: 'طب أسنان',
      sharePercent: 100,
      phone: '',
      color: 'teal',
      isOwner: true,
    };
  if (!patient) return fallbackDoc;
  const cc = normalizeClinicalChart(patient.clinicalChart);
  if (cc.doctorId) {
    const byId = doctorsList.find((d) => d.id === cc.doctorId);
    if (byId) return byId;
  }
  if (cc.doctorName) {
    const byName = doctorsList.find(
      (d) => d.name.trim().toLowerCase() === cc.doctorName.trim().toLowerCase()
    );
    if (byName) return byName;
  }
  return fallbackDoc;
}

function isPatientTrashed(patient) {
  return Boolean(normalizeClinicalChart(patient?.clinicalChart).deletedAt);
}

function csvEscapeCell(val) {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function triggerBrowserFileDownload(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function summarizeClinicalChartForCsv(rawChart, lang = 'ar') {
  const cc = normalizeClinicalChart(rawChart);
  const parts = [];
  if (cc.endoCases.length > 0) {
    const teeth = cc.endoCases.map((e) => formatPalmerShort(e.tooth)).join('+');
    parts.push(lang === 'ar' ? `عصب (${teeth})` : `Endo (${teeth})`);
  }
  if (cc.prosthoCases.length > 0) {
    const teeth = cc.prosthoCases.map((p) => (p.abutmentTeeth || []).map(formatPalmerShort).join('+')).join('/');
    parts.push(lang === 'ar' ? `تركيبات (${teeth})` : `Crown/Bridge (${teeth})`);
  }
  if (cc.ortho?.active) {
    parts.push(
      lang === 'ar'
        ? `تقويم شهر ${cc.ortho.monthNumber} (${cc.ortho.upperWire} / ${cc.ortho.lowerWire})`
        : `Ortho M${cc.ortho.monthNumber} (${cc.ortho.upperWire} / ${cc.ortho.lowerWire})`
    );
  }
  if (cc.beautyCases.length > 0) {
    parts.push(lang === 'ar' ? `جلسات تجميل (${cc.beautyCases.length})` : `Beauty Sessions (${cc.beautyCases.length})`);
  }
  if ((cc.beautyParagraph || '').trim()) {
    parts.push((cc.beautyParagraph || '').trim().replace(/\s+/g, ' '));
  }
  return parts.join(' | ');
}

function formatCloudErrorMessage(errOrMsg, lang = 'ar') {
  const raw = typeof errOrMsg === 'string' ? errOrMsg : String(errOrMsg?.message || errOrMsg || '');
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(raw)) {
    return lang === 'ar'
      ? 'تعذر الاتصال بالسحابة حالياً — يرجى التأكد من اتصال الإنترنت (أو أن مشروع Supabase غير متوقف مؤقتاً Paused) ثم أعد المحاولة.'
      : 'Could not reach the cloud database — please check your internet connection (or make sure your Supabase project is not Paused) and try again.';
  }
  return raw;
}

function getToothArchFromFdi(toothStr) {
  const firstDigit = String(toothStr || '').trim()[0];
  if (firstDigit === '1' || firstDigit === '2') return 'Upper';
  if (firstDigit === '3' || firstDigit === '4') return 'Lower';
  return 'Upper';
}

// Convert internal FDI string ('16', '24', '36', '46') -> Iraqi Clinical Palmer Quadrant Display ('UR 6', 'UL 4', 'LL 6', 'LR 6')
function formatPalmerTooth(fdiStr, lang = 'ar') {
  const s = String(fdiStr || '').trim();
  if (s.length !== 2) return s;
  const q = s[0];
  const num = s[1]; // 1 to 8 from midline!
  if (q === '1') return lang === 'ar' ? `علوي يمين ${num} (UR${num})` : `UR ${num}`;
  if (q === '2') return lang === 'ar' ? `علوي يسار ${num} (UL${num})` : `UL ${num}`;
  if (q === '3') return lang === 'ar' ? `سفلي يسار ${num} (LL${num})` : `LL ${num}`;
  if (q === '4') return lang === 'ar' ? `سفلي يمين ${num} (LR${num})` : `LR ${num}`;
  return `${num}`;
}

function formatPalmerShort(fdiStr) {
  const s = String(fdiStr || '').trim();
  if (s.length !== 2) return s;
  const q = s[0];
  const num = s[1];
  if (q === '1') return `UR${num}`;
  if (q === '2') return `UL${num}`;
  if (q === '3') return `LL${num}`;
  if (q === '4') return `LR${num}`;
  return s;
}

// Anatomical U-Shaped Top-Down Occlusal Coordinates (Upper & Lower Arches, 16 Teeth Each, Numbered 1-8 per Quadrant)
const OCCLUSAL_TEETH_LAYOUT = [
  // UPPER RIGHT (UR 8 -> UR 1, dentist view left side)
  { fdi: '18', num: '8', q: 'UR', arch: 'Upper', kind: 'molar', x: 64, y: 186, rot: -84 },
  { fdi: '17', num: '7', q: 'UR', arch: 'Upper', kind: 'molar', x: 68, y: 152, rot: -77 },
  { fdi: '16', num: '6', q: 'UR', arch: 'Upper', kind: 'molar', x: 76, y: 118, rot: -67 },
  { fdi: '15', num: '5', q: 'UR', arch: 'Upper', kind: 'premolar', x: 89, y: 89, rot: -54 },
  { fdi: '14', num: '4', q: 'UR', arch: 'Upper', kind: 'premolar', x: 106, y: 65, rot: -41 },
  { fdi: '13', num: '3', q: 'UR', arch: 'Upper', kind: 'canine', x: 127, y: 46, rot: -28 },
  { fdi: '12', num: '2', q: 'UR', arch: 'Upper', kind: 'incisor', x: 151, y: 34, rot: -15 },
  { fdi: '11', num: '1', q: 'UR', arch: 'Upper', kind: 'central', x: 177, y: 28, rot: -5 },

  // UPPER LEFT (UL 1 -> UL 8, dentist view right side)
  { fdi: '21', num: '1', q: 'UL', arch: 'Upper', kind: 'central', x: 203, y: 28, rot: 5 },
  { fdi: '22', num: '2', q: 'UL', arch: 'Upper', kind: 'incisor', x: 229, y: 34, rot: 15 },
  { fdi: '23', num: '3', q: 'UL', arch: 'Upper', kind: 'canine', x: 253, y: 46, rot: 28 },
  { fdi: '24', num: '4', q: 'UL', arch: 'Upper', kind: 'premolar', x: 274, y: 65, rot: 41 },
  { fdi: '25', num: '5', q: 'UL', arch: 'Upper', kind: 'premolar', x: 291, y: 89, rot: 54 },
  { fdi: '26', num: '6', q: 'UL', arch: 'Upper', kind: 'molar', x: 304, y: 118, rot: 67 },
  { fdi: '27', num: '7', q: 'UL', arch: 'Upper', kind: 'molar', x: 312, y: 152, rot: 77 },
  { fdi: '28', num: '8', q: 'UL', arch: 'Upper', kind: 'molar', x: 316, y: 186, rot: 84 },

  // LOWER RIGHT (LR 8 -> LR 1, dentist view bottom-left)
  { fdi: '48', num: '8', q: 'LR', arch: 'Lower', kind: 'molar', x: 68, y: 248, rot: 84 },
  { fdi: '47', num: '7', q: 'LR', arch: 'Lower', kind: 'molar', x: 73, y: 282, rot: 76 },
  { fdi: '46', num: '6', q: 'LR', arch: 'Lower', kind: 'molar', x: 82, y: 315, rot: 65 },
  { fdi: '45', num: '5', q: 'LR', arch: 'Lower', kind: 'premolar', x: 96, y: 344, rot: 52 },
  { fdi: '44', num: '4', q: 'LR', arch: 'Lower', kind: 'premolar', x: 114, y: 368, rot: 39 },
  { fdi: '43', num: '3', q: 'LR', arch: 'Lower', kind: 'canine', x: 135, y: 386, rot: 26 },
  { fdi: '42', num: '2', q: 'LR', arch: 'Lower', kind: 'incisor', x: 157, y: 397, rot: 14 },
  { fdi: '41', num: '1', q: 'LR', arch: 'Lower', kind: 'incisor', x: 179, y: 402, rot: 4 },

  // LOWER LEFT (LL 1 -> LL 8, dentist view bottom-right)
  { fdi: '31', num: '1', q: 'LL', arch: 'Lower', kind: 'incisor', x: 201, y: 402, rot: -4 },
  { fdi: '32', num: '2', q: 'LL', arch: 'Lower', kind: 'incisor', x: 223, y: 397, rot: -14 },
  { fdi: '33', num: '3', q: 'LL', arch: 'Lower', kind: 'canine', x: 245, y: 386, rot: -26 },
  { fdi: '34', num: '4', q: 'LL', arch: 'Lower', kind: 'premolar', x: 266, y: 368, rot: -39 },
  { fdi: '35', num: '5', q: 'LL', arch: 'Lower', kind: 'premolar', x: 284, y: 344, rot: -52 },
  { fdi: '36', num: '6', q: 'LL', arch: 'Lower', kind: 'molar', x: 298, y: 315, rot: -65 },
  { fdi: '37', num: '7', q: 'LL', arch: 'Lower', kind: 'molar', x: 307, y: 282, rot: -76 },
  { fdi: '38', num: '8', q: 'LL', arch: 'Lower', kind: 'molar', x: 312, y: 248, rot: -84 },
];

// Interactive Top-Down Occlusal Arch Picker + Palmer Quadrant 1-8 Cross Grid
function OcclusalQuadrantToothPicker({
  selectedTeeth = [],
  ponticTeeth = [],
  onSelectTooth,
  accent = 'rose', // 'rose' for Endodontics | 'indigo' for Crown & Bridge
  multiSelect = false,
  lang = 'ar',
}) {
  const isAr = lang === 'ar';
  const activeFill = accent === 'rose' ? '#e11d48' : '#4f46e5';
  const activeStroke = accent === 'rose' ? '#9f1239' : '#312e81';
  const activeSoftBg = accent === 'rose' ? 'bg-rose-600 text-white border-rose-700' : 'bg-indigo-600 text-white border-indigo-700';
  const hoverBorder = accent === 'rose' ? 'hover:border-rose-400' : 'hover:border-indigo-400';

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold text-[#0f2942]">
            {isAr
              ? 'مخطط الفكين من الأعلى (Occlusal View) — ترقيم الأرباع (1 إلى 8 لكل ربع / 16 سن لكل فك)'
              : 'Top-Down Occlusal Arch View — Quadrant Numbering (1 to 8 per Quadrant • 16 Teeth/Arch)'}
          </p>
          <p className="text-[11px] text-slate-500">
            {multiSelect
              ? isAr
                ? 'اضغط مباشرة على السن في الرسم التشريحي أو في شبكة الأرباع لتحديد أو إلغاء تحديد الأسنان'
                : 'Tap teeth directly on the occlusal arch or Palmer cross grid to toggle selection'
              : isAr
              ? 'اضغط مباشرة على السن من الرسم العلوي/السفلي لاختياره فوراً'
              : 'Tap any tooth on the top-down upper/lower arch to select it'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-300 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: activeFill }} />
            {isAr ? 'السن المحدد' : 'Selected'}
          </span>
          {ponticTeeth.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-300 text-amber-800">
              <span className="w-2.5 h-2.5 rounded-full inline-block bg-amber-400" />
              {isAr ? 'دمية جسر (Pontic)' : 'Bridge Pontic'}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        {/* LEFT: ANATOMICAL TOP-DOWN OCCLUSAL ARCH SVG (32 TEETH LOOKING DOWN ON OCCLUSAL SURFACES) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-2 flex flex-col items-center">
          <svg
            viewBox="0 0 380 434"
            className="w-full max-w-[330px] h-auto select-none"
            dir="ltr"
          >
            {/* Soft Gingival Arch Horse-Shoe Guides */}
            <path
              d="M 64 190 C 64 72, 125 25, 190 25 C 255 25, 316 72, 316 190"
              fill="none"
              stroke="#ffe4e6"
              strokeWidth="34"
              strokeLinecap="round"
            />
            <path
              d="M 68 245 C 68 355, 128 404, 190 404 C 252 404, 312 355, 312 245"
              fill="none"
              stroke="#ffe4e6"
              strokeWidth="32"
              strokeLinecap="round"
            />

            {/* Quadrant Crosshair Midlines (Vertical Sagittal Midline + Horizontal Occlusal Plane) */}
            <line x1="190" y1="8" x2="190" y2="426" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="22" y1="217" x2="358" y2="217" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="5 4" />

            {/* Quadrant Labels inside Arch */}
            <text x="135" y="130" textAnchor="middle" className="fill-slate-400 text-[10px] font-bold">
              UR (1-8)
            </text>
            <text x="245" y="130" textAnchor="middle" className="fill-slate-400 text-[10px] font-bold">
              UL (1-8)
            </text>
            <text x="190" y="160" textAnchor="middle" className="fill-teal-700 text-[11px] font-extrabold">
              {isAr ? 'الفك العلوي • Upper (16)' : 'Upper Arch (16)'}
            </text>

            <text x="82" y="212" textAnchor="middle" className="fill-slate-500 text-[9px] font-bold">
              {isAr ? 'يمين المريض (R)' : 'Patient Right (R)'}
            </text>
            <text x="298" y="212" textAnchor="middle" className="fill-slate-500 text-[9px] font-bold">
              {isAr ? 'يسار المريض (L)' : 'Patient Left (L)'}
            </text>

            <text x="190" y="276" textAnchor="middle" className="fill-teal-700 text-[11px] font-extrabold">
              {isAr ? 'الفك السفلي • Lower (16)' : 'Lower Arch (16)'}
            </text>
            <text x="135" y="306" textAnchor="middle" className="fill-slate-400 text-[10px] font-bold">
              LR (1-8)
            </text>
            <text x="245" y="306" textAnchor="middle" className="fill-slate-400 text-[10px] font-bold">
              LL (1-8)
            </text>

            {/* Render All 32 Occlusal Teeth (1-8 in each of the 4 Quadrants) */}
            {OCCLUSAL_TEETH_LAYOUT.map((tooth) => {
              const isSelected = selectedTeeth.includes(tooth.fdi);
              const isPontic = !isSelected && ponticTeeth.includes(tooth.fdi);

              // Realistic top-down occlusal proportions by tooth class
              let w = 22;
              let h = 18;
              let rx = 7;
              if (tooth.kind === 'molar') {
                w = 27;
                h = 23;
                rx = 7;
              } else if (tooth.kind === 'premolar') {
                w = 22;
                h = 18;
                rx = 8;
              } else if (tooth.kind === 'canine') {
                w = 19;
                h = 18;
                rx = 9;
              } else if (tooth.kind === 'central') {
                w = 21;
                h = 15;
                rx = 5;
              } else {
                w = 18;
                h = 14;
                rx = 5;
              }

              const fillCol = isSelected ? activeFill : isPontic ? '#fbbf24' : '#ffffff';
              const strokeCol = isSelected ? activeStroke : isPontic ? '#b45309' : '#475569';
              const textCol = isSelected ? '#ffffff' : isPontic ? '#78350f' : '#0f2942';
              const grooveCol = isSelected ? 'rgba(255,255,255,0.38)' : '#cbd5e1';

              return (
                <g
                  key={tooth.fdi}
                  onClick={() => onSelectTooth(tooth.fdi)}
                  className="cursor-pointer transition-transform"
                  style={{ transformOrigin: `${tooth.x}px ${tooth.y}px` }}
                >
                  <title>{`${tooth.q} ${tooth.num} (FDI #${tooth.fdi})`}</title>
                  <g transform={`translate(${tooth.x}, ${tooth.y}) rotate(${tooth.rot})`}>
                    {/* Outer Occlusal Crown Outline */}
                    <rect
                      x={-w / 2}
                      y={-h / 2}
                      width={w}
                      height={h}
                      rx={rx}
                      fill={fillCol}
                      stroke={strokeCol}
                      strokeWidth={isSelected ? 2.4 : 1.5}
                    />
                    {/* Subtle Anatomical Occlusal Fissure / Developmental Grooves on Molars & Premolars */}
                    {tooth.kind === 'molar' && (
                      <>
                        <line x1={-w * 0.28} y1={0} x2={w * 0.28} y2={0} stroke={grooveCol} strokeWidth="1.1" />
                        <line x1={0} y1={-h * 0.28} x2={0} y2={h * 0.28} stroke={grooveCol} strokeWidth="1.1" />
                      </>
                    )}
                    {tooth.kind === 'premolar' && (
                      <line x1={-w * 0.24} y1={0} x2={w * 0.24} y2={0} stroke={grooveCol} strokeWidth="1.1" />
                    )}
                  </g>

                  {/* Upright Quadrant Number (1 to 8) Centered Clearly on Occlusal Surface */}
                  <text
                    x={tooth.x}
                    y={tooth.y + 4}
                    textAnchor="middle"
                    fill={textCol}
                    fontSize="11.5"
                    fontWeight="800"
                    className="pointer-events-none"
                  >
                    {tooth.num}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* RIGHT: CLASSIC IRAQI PALMER CROSS CHART (8..1 | 1..8 OVER 8..1 | 1..8) FOR RAPID SELECTION */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2" dir="ltr">
            <p className="text-[11px] font-extrabold text-center text-[#0f2942]">
              {isAr ? 'شبكة الأرباع السريعة (Palmer Chart 1–8)' : 'Palmer Quadrant Cross Chart (1–8)'}
            </p>

            {/* Upper Quadrants Row: UR (8..1) | UL (1..8) */}
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 px-1">
              <span>UR (علوي يمين)</span>
              <span>UL (علوي يسار)</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 border-b-2 border-slate-400 pb-2">
              {/* UR 8->1 */}
              <div className="grid grid-cols-8 gap-0.5 pr-1.5 border-r-2 border-slate-400">
                {FDI_UPPER_RIGHT.map((fdi) => {
                  const active = selectedTeeth.includes(fdi);
                  return (
                    <button
                      key={fdi}
                      type="button"
                      onClick={() => onSelectTooth(fdi)}
                      title={`UR ${fdi[1]} (#${fdi})`}
                      className={`h-7 rounded text-[11px] font-extrabold border transition ${
                        active ? activeSoftBg : `bg-slate-50 text-slate-800 border-slate-200 ${hoverBorder}`
                      }`}
                    >
                      {fdi[1]}
                    </button>
                  );
                })}
              </div>
              {/* UL 1->8 */}
              <div className="grid grid-cols-8 gap-0.5 pl-0.5">
                {FDI_UPPER_LEFT.map((fdi) => {
                  const active = selectedTeeth.includes(fdi);
                  return (
                    <button
                      key={fdi}
                      type="button"
                      onClick={() => onSelectTooth(fdi)}
                      title={`UL ${fdi[1]} (#${fdi})`}
                      className={`h-7 rounded text-[11px] font-extrabold border transition ${
                        active ? activeSoftBg : `bg-slate-50 text-slate-800 border-slate-200 ${hoverBorder}`
                      }`}
                    >
                      {fdi[1]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lower Quadrants Row: LR (8..1) | LL (1..8) */}
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              {/* LR 8->1 */}
              <div className="grid grid-cols-8 gap-0.5 pr-1.5 border-r-2 border-slate-400">
                {FDI_LOWER_RIGHT.map((fdi) => {
                  const active = selectedTeeth.includes(fdi);
                  return (
                    <button
                      key={fdi}
                      type="button"
                      onClick={() => onSelectTooth(fdi)}
                      title={`LR ${fdi[1]} (#${fdi})`}
                      className={`h-7 rounded text-[11px] font-extrabold border transition ${
                        active ? activeSoftBg : `bg-slate-50 text-slate-800 border-slate-200 ${hoverBorder}`
                      }`}
                    >
                      {fdi[1]}
                    </button>
                  );
                })}
              </div>
              {/* LL 1->8 */}
              <div className="grid grid-cols-8 gap-0.5 pl-0.5">
                {FDI_LOWER_LEFT.map((fdi) => {
                  const active = selectedTeeth.includes(fdi);
                  return (
                    <button
                      key={fdi}
                      type="button"
                      onClick={() => onSelectTooth(fdi)}
                      title={`LL ${fdi[1]} (#${fdi})`}
                      className={`h-7 rounded text-[11px] font-extrabold border transition ${
                        active ? activeSoftBg : `bg-slate-50 text-slate-800 border-slate-200 ${hoverBorder}`
                      }`}
                    >
                      {fdi[1]}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 px-1">
              <span>LR (سفلي يمين)</span>
              <span>LL (سفلي يسار)</span>
            </div>
          </div>

          {/* Selected Summary Pill Box */}
          <div className="bg-white rounded-xl border border-slate-200 p-3 text-xs space-y-1.5">
            <span className="text-[11px] font-bold text-slate-500 block">
              {isAr ? 'الأسنان المختارة حالياً (بالربع 1–8):' : 'Currently Selected (Quadrant 1–8):'}
            </span>
            {selectedTeeth.length === 0 ? (
              <span className="text-xs text-slate-400">
                {isAr ? 'لم يتم تحديد سن بعد — اضغط على الرسم' : 'None selected — tap a tooth'}
              </span>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {selectedTeeth.map((fdi) => (
                  <span
                    key={fdi}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold border ${activeSoftBg}`}
                  >
                    {formatPalmerTooth(fdi, lang)}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const CLINICAL_RECORDS_SQL_UPGRADE = `-- ClinicFlow Iraq — Specialty Clinical Dental Records (Endo, Crown/Bridge, Ortho)
alter table public.patients
  add column if not exists clinical_chart jsonb not null default '{}'::jsonb;`;

const SUPABASE_SQL_SCHEMA = `-- ClinicFlow Iraq — Cloud Sync PostgreSQL + RLS Schema (Supabase)
create extension if not exists "pgcrypto";

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid unique not null references auth.users(id) on delete cascade,
  name text not null,
  owner_name text not null,
  phone text not null,
  email text unique not null,
  city text not null default 'Baghdad',
  address text default '',
  preferred_language text not null default 'ar',
  timezone text not null default 'Asia/Baghdad',
  default_duration integer not null default 30,
  open_time text not null default '09:00',
  close_time text not null default '20:00',
  template_ar text,
  template_en text,
  plan text not null default 'professional',
  subscription_status text not null default 'trial',
  subscription_start date not null default current_date,
  subscription_end date not null default (current_date + interval '14 days'),
  created_at timestamptz not null default now()
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text default '',
  dob text default '',
  gender text default '',
  total_amount_iqd numeric(12,0) not null default 0,
  paid_amount_iqd numeric(12,0) not null default 0,
  notes text default '',
  clinical_chart jsonb not null default '{}'::jsonb,
  registration_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  appointment_date text not null,
  appointment_time text not null,
  duration_minutes integer not null default 30,
  appointment_type text not null,
  status text not null default 'scheduled'
    check (status in ('scheduled','confirmed','waiting','completed','cancelled','missed')),
  notes text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  due_date text not null,
  note text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  text_ar text not null,
  text_en text not null,
  created_at timestamptz not null default now()
);

alter table public.clinics enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.follow_ups enable row level security;
alter table public.activities enable row level security;

drop policy if exists "Clinic isolation on clinics" on public.clinics;
create policy "Clinic isolation on clinics" on public.clinics
  for all using (
    owner_user_id = auth.uid()
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'placeyorgan@gmail.com'
  )
  with check (
    owner_user_id = auth.uid()
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'placeyorgan@gmail.com'
  );

drop policy if exists "Clinic isolation on patients" on public.patients;
create policy "Clinic isolation on patients" on public.patients
  for all using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()))
  with check (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));

drop policy if exists "Clinic isolation on appointments" on public.appointments;
create policy "Clinic isolation on appointments" on public.appointments
  for all using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()))
  with check (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));

drop policy if exists "Clinic isolation on follow_ups" on public.follow_ups;
create policy "Clinic isolation on follow_ups" on public.follow_ups
  for all using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()))
  with check (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));

drop policy if exists "Clinic isolation on activities" on public.activities;
create policy "Clinic isolation on activities" on public.activities
  for all using (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()))
  with check (clinic_id in (select id from public.clinics where owner_user_id = auth.uid()));

alter publication supabase_realtime add table public.patients;
alter publication supabase_realtime add table public.appointments;
alter publication supabase_realtime add table public.follow_ups;
alter publication supabase_realtime add table public.activities;`;

// =====================================================================
// HELPERS (IRAQI DINAR, BAGHDAD TIME, ARABIC DIGITS, IRAQI WHATSAPP)
// =====================================================================
function normalizeDigits(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
}

function getTodayStr() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Baghdad',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch (e) {
    // fallback
  }
  return new Date().toISOString().slice(0, 10);
}

function addDaysStr(dateStr, days) {
  const [y, m, d] = (dateStr || getTodayStr()).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return dt.toISOString().slice(0, 10);
}

function diffDaysStr(fromDateStr, toDateStr) {
  const [fy, fm, fd] = (fromDateStr || getTodayStr()).split('-').map(Number);
  const [ty, tm, td] = (toDateStr || getTodayStr()).split('-').map(Number);
  const fromMs = Date.UTC(fy || 2026, (fm || 1) - 1, fd || 1);
  const toMs = Date.UTC(ty || 2026, (tm || 1) - 1, td || 1);
  return Math.round((toMs - fromMs) / 86400000);
}

function parseIQDNumber(rawVal) {
  if (rawVal === null || rawVal === undefined || rawVal === '') return 0;
  const cleaned = normalizeDigits(String(rawVal)).replace(/[^0-9.-]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

function formatIQD(amount, lang = 'ar') {
  const num = parseIQDNumber(amount);
  const formatted = num.toLocaleString('en-US');
  return lang === 'ar' ? `${formatted} د.ع` : `${formatted} IQD`;
}

// Determine whether a patient / appointment belongs to Beauty & Laser (Purple) vs Dental (Green)
function isBeautyAppointment(patient, apt = null) {
  if (patient && normalizeClinicalChart(patient.clinicalChart).department === 'beauty') {
    return true;
  }
  if (
    apt &&
    /(فيلر|فلر|بوتوكس|بوتكس|هيدرافيشل|هايدرافيشل|ليزر|نضارة|بلازما|ميزو|بشرة|خيوط تجميل|تقشير|filler|botox|hydra|laser|prp|skin\s*booster|aesthetic)/i.test(
      String(apt.type || '')
    )
  ) {
    return true;
  }
  return false;
}

// Detect exact specialty tag (Ortho, Laser, Beauty/Filler/Botox, Endo, Crown/Bridge, or Dental) + clinical preparation note
function getAppointmentSpecialtyDetails(patient, apt, lang = 'ar') {
  const isAr = lang === 'ar';
  const typeStr = String(apt?.type || '').trim();
  const cc = normalizeClinicalChart(patient?.clinicalChart);
  const isBeauty = isBeautyAppointment(patient, apt);

  let categoryId = isBeauty ? 'beauty' : 'dental';
  let badgeAr = isBeauty ? '💆‍♀️ تجميل وبشرة' : '🦷 طب أسنان';
  let badgeEn = isBeauty ? '💆‍♀️ Beauty & Aesthetics' : '🦷 Dental';
  let badgeCls = isBeauty
    ? 'bg-purple-100 text-purple-950 border-purple-300'
    : 'bg-emerald-100 text-emerald-950 border-emerald-300';

  if (/(ليزر|laser)/i.test(typeStr)) {
    categoryId = 'laser';
    badgeAr = '⚡ جلسة ليزر';
    badgeEn = '⚡ Laser';
    badgeCls = 'bg-fuchsia-100 text-fuchsia-950 border-fuchsia-300';
  } else if (/(فيلر|فلر|بوتوكس|بوتكس|هيدرافيشل|هايدرافيشل|نضارة|بلازما|ميزو|تقشير|خيوط|filler|botox|hydra|prp|booster|peel)/i.test(typeStr) || isBeauty) {
    categoryId = 'beauty';
    badgeAr = '💆‍♀️ تجميل (فيلر/بوتوكس/بشرة)';
    badgeEn = '💆‍♀️ Beauty & Skin';
    badgeCls = 'bg-purple-100 text-purple-950 border-purple-300';
  } else if (/(تقويم|ortho|سلك|wire|aligner)/i.test(typeStr) || (cc.ortho?.active && !typeStr)) {
    categoryId = 'ortho';
    badgeAr = '✨ تقويم أسنان';
    badgeEn = '✨ Orthodontics';
    badgeCls = 'bg-teal-100 text-teal-950 border-teal-300';
  } else if (/(عصب|جذر|حشوة جذر|endo|root\s*canal)/i.test(typeStr)) {
    categoryId = 'endo';
    badgeAr = '🦷 علاج عصب';
    badgeEn = '🦷 Root Canal (Endo)';
    badgeCls = 'bg-rose-100 text-rose-950 border-rose-300';
  } else if (/(زركون|تاج|جسر|تغليف|فينير|تركيب|crown|bridge|zircon|veneer|emax)/i.test(typeStr)) {
    categoryId = 'prostho';
    badgeAr = '👑 تركيبات وزركون';
    badgeEn = '👑 Crown & Bridge';
    badgeCls = 'bg-indigo-100 text-indigo-950 border-indigo-300';
  }

  // Build concise clinical preparation reminder from the patient's chart so doctor/assistant remembers even after 1 month!
  const prepNotes = [];
  if (cc.ortho?.active && (categoryId === 'ortho' || !isBeauty)) {
    prepNotes.push(
      isAr
        ? `تقويم شهر ${cc.ortho.monthNumber} (علوي: ${cc.ortho.upperWire} | سفلي: ${cc.ortho.lowerWire})${
            cc.ortho.nextVisitPlan ? ` — الخطة: ${cc.ortho.nextVisitPlan}` : ''
          }`
        : `Ortho M${cc.ortho.monthNumber} (U: ${cc.ortho.upperWire} | L: ${cc.ortho.lowerWire})${
            cc.ortho.nextVisitPlan ? ` — Plan: ${cc.ortho.nextVisitPlan}` : ''
          }`
    );
  }
  if (cc.endoCases.length > 0 && !isBeauty) {
    const eSummary = cc.endoCases
      .slice(0, 2)
      .map((ec) => {
        const st = ENDO_STEPS.find((s) => s.id === ec.step);
        return `${formatPalmerShort(ec.tooth)} (${isAr ? st?.ar?.split(' (')[0] : st?.en})`;
      })
      .join(' ، ');
    prepNotes.push(isAr ? `سجل العصب: ${eSummary}` : `Endo: ${eSummary}`);
  }
  if (cc.prosthoCases.length > 0 && !isBeauty) {
    const pSummary = cc.prosthoCases
      .slice(0, 2)
      .map((pc) => `${(pc.abutmentTeeth || []).map(formatPalmerShort).join('+')} ${pc.shade ? `Shade ${pc.shade}` : ''}`.trim())
      .join(' ، ');
    prepNotes.push(isAr ? `التركيبات: ${pSummary}` : `Crown/Bridge: ${pSummary}`);
  }
  if (isBeauty) {
    if (cc.beautyCases.length > 0) {
      const latestB = cc.beautyCases[0];
      const bt = BEAUTY_TREATMENT_TYPES.find((b) => b.id === latestB.treatmentType);
      const bLabel = isAr ? bt?.ar?.split(' (')[0] : bt?.en;
      prepNotes.push(
        [bLabel, latestB.area ? latestB.area.split(' (')[0] : '', latestB.productDevice, latestB.doseOrSession]
          .filter(Boolean)
          .join(' • ')
      );
    } else if ((cc.beautyParagraph || '').trim()) {
      prepNotes.push((cc.beautyParagraph || '').trim().slice(0, 110));
    }
  }
  if ((apt?.notes || '').trim()) {
    prepNotes.push((apt.notes || '').trim());
  }

  return {
    categoryId,
    isBeauty,
    badgeLabel: isAr ? badgeAr : badgeEn,
    badgeCls,
    clinicalPrepSummary: prepNotes.join(' | '),
  };
}

// Zero-Free Smart Iraqi Dinar Builder:
// 1) Press +25,000 or +50,000 multiple times (e.g. 4x 50,000 = 200,000 IQD)
// 2) Or type ONLY the short thousands number (e.g. 75 -> 75,000 IQD) with ',000' locked in!
function SmartIQDInput({
  label,
  value,
  onChange,
  accent = 'navy', // 'navy' | 'emerald' | 'purple'
  lang = 'ar',
  compact = false,
}) {
  const isAr = lang === 'ar';
  const currentIQD = parseIQDNumber(value);
  const thousandsVal = currentIQD > 0 ? currentIQD / 1000 : '';

  const [focusedText, setFocusedText] = useState(null);

  const displayThousands =
    focusedText !== null
      ? focusedText
      : thousandsVal === ''
      ? ''
      : Number.isInteger(thousandsVal)
      ? String(thousandsVal)
      : String(Number(thousandsVal.toFixed(2)));

  const addDelta = (deltaIQD) => {
    const next = Math.max(0, currentIQD + deltaIQD);
    setFocusedText(null);
    onChange(String(next));
  };

  const handleThousandsType = (rawInput) => {
    const norm = normalizeDigits(rawInput).replace(/[^0-9.]/g, '');
    setFocusedText(norm);
    if (!norm || norm === '.') {
      onChange('0');
      return;
    }
    const numK = Number(norm);
    if (Number.isFinite(numK)) {
      onChange(String(Math.max(0, Math.round(numK * 1000))));
    }
  };

  const accentBadgeCls =
    accent === 'emerald'
      ? 'bg-emerald-700 text-white'
      : accent === 'purple'
      ? 'bg-purple-700 text-white'
      : 'bg-[#0f2942] text-white';

  const primaryBtnCls =
    accent === 'emerald'
      ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white border-emerald-700'
      : accent === 'purple'
      ? 'bg-purple-600 hover:bg-purple-700 active:scale-95 text-white border-purple-700'
      : 'bg-teal-600 hover:bg-teal-700 active:scale-95 text-white border-teal-700';

  // Catch accidental extra zeros if user typed '50000' into the ',000' box (= 50,000,000 IQD)
  const accidentalZerosSuggested =
    currentIQD >= 10000000 && currentIQD % 1000000 === 0 ? Math.round(currentIQD / 1000) : null;

  return (
    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
      {/* Top Row: Label + Live Big Comma-Formatted Total + Clear/Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label && <span className="text-xs font-extrabold text-slate-700">{label}</span>}
        <div className="flex items-center gap-1.5 ml-auto">
          <span className={`px-3 py-1 rounded-xl text-xs sm:text-sm font-extrabold shadow-sm ${accentBadgeCls}`}>
            {formatIQD(currentIQD, lang)}
          </span>
          {currentIQD > 0 && (
            <button
              type="button"
              onClick={() => {
                setFocusedText(null);
                onChange('0');
              }}
              className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-extrabold"
              title={isAr ? 'تصفير المبلغ إلى 0' : 'Reset to 0'}
            >
              {isAr ? 'تصفير 0' : 'Clear 0'}
            </button>
          )}
        </div>
      </div>

      {/* Primary Big Tap Buttons: +25,000 & +50,000 (Tap 4x 50,000 = 200,000!) */}
      <div className="grid grid-cols-2 gap-2" dir="ltr">
        <button
          type="button"
          onClick={() => addDelta(25000)}
          className={`py-2 px-3 rounded-xl font-extrabold text-xs sm:text-sm border shadow-sm transition flex items-center justify-center gap-1 ${primaryBtnCls}`}
        >
          <span>+25,000</span>
          <span className="text-[10px] opacity-90">{isAr ? 'د.ع' : 'IQD'}</span>
        </button>
        <button
          type="button"
          onClick={() => addDelta(50000)}
          className={`py-2 px-3 rounded-xl font-extrabold text-xs sm:text-sm border shadow-sm transition flex items-center justify-center gap-1 ${primaryBtnCls}`}
        >
          <span>+50,000</span>
          <span className="text-[10px] opacity-90">{isAr ? 'د.ع' : 'IQD'}</span>
        </button>
      </div>

      {/* Secondary Quick Tap Pills: +5k, +10k, +100k, and -25k Undo */}
      <div className="grid grid-cols-4 gap-1.5" dir="ltr">
        <button
          type="button"
          onClick={() => addDelta(5000)}
          className="py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-extrabold text-[11px] border border-slate-200 transition"
        >
          +5,000
        </button>
        <button
          type="button"
          onClick={() => addDelta(10000)}
          className="py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-extrabold text-[11px] border border-slate-200 transition"
        >
          +10,000
        </button>
        <button
          type="button"
          onClick={() => addDelta(100000)}
          className="py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-extrabold text-[11px] border border-slate-200 transition"
        >
          +100,000
        </button>
        <button
          type="button"
          disabled={currentIQD === 0}
          onClick={() => addDelta(-25000)}
          className="py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 disabled:opacity-40 text-amber-800 font-extrabold text-[11px] border border-amber-200 transition"
          title={isAr ? 'إنقاص 25,000 د.ع' : 'Subtract 25,000 IQD'}
        >
          -25,000
        </button>
      </div>

      {/* Zero-Free Short Number Input: Type '75' -> ',000' is pre-attached (= 75,000 IQD) */}
      <div className="pt-0.5">
        {!compact && (
          <span className="block text-[10px] font-bold text-slate-500 mb-1">
            {isAr
              ? 'أو اكتب الرقم بالآلاف فقط بدون أصفار (مثال: اكتب 75 يعني 75,000 د.ع):'
              : 'Or type short number in thousands without zeros (e.g. 75 = 75,000 IQD):'}
          </span>
        )}
        <div
          className="flex items-stretch rounded-xl border border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-500/20 overflow-hidden bg-slate-50"
          dir="ltr"
        >
          <input
            type="text"
            inputMode="decimal"
            placeholder={isAr ? 'اكتب الرقم فقط (مثلاً 75)' : 'Short # (e.g. 75)'}
            value={displayThousands}
            onFocus={() =>
              setFocusedText(
                thousandsVal === ''
                  ? ''
                  : Number.isInteger(thousandsVal)
                  ? String(thousandsVal)
                  : String(Number(thousandsVal.toFixed(2)))
              )
            }
            onBlur={() => setFocusedText(null)}
            onChange={(e) => handleThousandsType(e.target.value)}
            className="flex-1 min-w-0 px-3 py-2 text-sm font-extrabold text-[#0f2942] bg-white focus:outline-none text-right"
          />
          <span className="px-3 py-2 bg-slate-200/90 text-slate-800 font-mono font-extrabold text-xs sm:text-sm flex items-center border-l border-slate-300 shrink-0 select-none">
            ,000 {isAr ? 'د.ع' : 'IQD'}
          </span>
        </div>

        {accidentalZerosSuggested !== null && (
          <button
            type="button"
            onClick={() => {
              setFocusedText(null);
              onChange(String(accidentalZerosSuggested));
            }}
            className="mt-1.5 w-full py-1.5 px-2.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-[11px] font-extrabold text-center"
          >
            {isAr
              ? `تنبيه: الأصفار (,000) مضافة تلقائياً! هل تقصد ${formatIQD(accidentalZerosSuggested, 'ar')}؟ اضغط هنا للتصحيح`
              : `Note: ',000' is added automatically! Did you mean ${formatIQD(accidentalZerosSuggested, 'en')}? Tap to fix`}
          </button>
        )}
      </div>
    </div>
  );
}

function formatIraqiWhatsAppPhone(rawPhone) {
  let digits = normalizeDigits(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00964')) {
    digits = '964' + digits.slice(5);
  } else if (digits.startsWith('964')) {
    if (digits.startsWith('9640')) {
      digits = '964' + digits.slice(4);
    }
  } else if (digits.startsWith('07') && digits.length >= 10) {
    digits = '964' + digits.slice(1);
  } else if (digits.startsWith('7') && digits.length === 10) {
    digits = '964' + digits;
  }
  return digits;
}

function timeToMinutes(tStr) {
  const [h, m] = String(tStr || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

const WEEKDAY_NAMES_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const WEEKDAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_FULL_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES_AR = [
  'كانون الثاني (1)',
  'شباط (2)',
  'آذار (3)',
  'نيسان (4)',
  'أيار (5)',
  'حزيران (6)',
  'تموز (7)',
  'آب (8)',
  'أيلول (9)',
  'تشرين الأول (10)',
  'تشرين الثاني (11)',
  'كانون الأول (12)',
];
const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getWeekdayName(dateStr, lang = 'ar', full = true) {
  const [y, m, d] = String(dateStr || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (lang === 'ar') return WEEKDAY_NAMES_AR[dow] || '';
  return full ? WEEKDAY_FULL_EN[dow] || '' : WEEKDAY_NAMES_EN[dow] || '';
}

function formatTime12h(tStr, lang = 'ar') {
  const [rawH, rawM] = String(tStr || '00:00').slice(0, 5).split(':').map(Number);
  const h = Number.isFinite(rawH) ? rawH : 0;
  const m = String(Number.isFinite(rawM) ? rawM : 0).padStart(2, '0');
  const isPM = h >= 12;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = lang === 'ar' ? (isPM ? 'م' : 'ص') : isPM ? 'PM' : 'AM';
  return `${h12}:${m} ${suffix}`;
}

function formatReadableDayDate(dateStr, lang = 'ar', todayStr = '') {
  if (!dateStr) return '';
  const dayName = getWeekdayName(dateStr, lang, true);
  if (todayStr && dateStr === todayStr) {
    return lang === 'ar' ? `اليوم (${dayName} ${dateStr})` : `Today (${dayName}, ${dateStr})`;
  }
  if (todayStr && dateStr === addDaysStr(todayStr, 1)) {
    return lang === 'ar' ? `غداً (${dayName} ${dateStr})` : `Tomorrow (${dayName}, ${dateStr})`;
  }
  return `${dayName} • ${dateStr}`;
}

function addMonthsStr(dateStr, deltaMonths) {
  const [y, m] = String(dateStr || getTodayStr()).split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1 + deltaMonths, 1));
  return dt.toISOString().slice(0, 10);
}

function getMonthCalendarCells(anchorDateStr) {
  const [y, m] = String(anchorDateStr || getTodayStr()).split('-').map(Number);
  const year = y || 2026;
  const monthIdx = (m || 1) - 1;
  const firstDow = new Date(Date.UTC(year, monthIdx, 1)).getUTCDay(); // 0=Sun..6=Sat
  // Start week on Saturday (Iraqi clinic week: Sat -> Fri)
  const satOffset = (firstDow + 1) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
  const cells = [];
  for (let i = 0; i < satOffset; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dd = String(day).padStart(2, '0');
    const mm = String(monthIdx + 1).padStart(2, '0');
    cells.push({ dateStr: `${year}-${mm}-${dd}`, dayNum: day });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return { year, monthIdx, cells };
}

const COMMON_TREATMENT_REASONS = [
  { ar: 'كشف واستشارة', en: 'Checkup & Consultation' },
  { ar: 'علاج عصب (حشوة جذر)', en: 'Root Canal (Endo)' },
  { ar: 'حشوة تجميلية ضوئية', en: 'Composite Filling' },
  { ar: 'تحضير تاج / جسر زركون', en: 'Crown / Bridge Prep' },
  { ar: 'جلسة تقويم أسنان', en: 'Orthodontic Adjustment' },
  { ar: 'تنظيف وتلميع اللثة', en: 'Scaling & Polishing' },
  { ar: 'قلع سن / جراحة', en: 'Tooth Extraction' },
  { ar: 'جلسة فيلر / بوتوكس', en: 'Filler / Botox Session' },
  { ar: 'جلسة هيدرافيشل / ليزر', en: 'HydraFacial / Laser' },
];

// Row mappers from PostgreSQL -> React State
function mapClinicFromDb(row) {
  const parsedTzAndDocs = parseClinicTimezoneAndDoctors(
    row.timezone,
    row.owner_name || '',
    row.phone || ''
  );
  return {
    id: row.id,
    ownerUserId: row.owner_user_id,
    name: row.name || 'عيادة طب الأسنان',
    ownerName: row.owner_name || '',
    phone: row.phone || '',
    email: row.email || '',
    city: row.city || 'Baghdad',
    address: row.address || '',
    language: row.preferred_language || 'ar',
    timezone: parsedTzAndDocs.cleanTimezone,
    doctors: parsedTzAndDocs.doctors,
    defaultDuration: Number(row.default_duration) || 30,
    openTime: row.open_time || '09:00',
    closeTime: row.close_time || '20:00',
    templateAr: row.template_ar || DEFAULT_TEMPLATE_AR,
    templateEn: row.template_en || DEFAULT_TEMPLATE_EN,
    aiServicesInfo: row.ai_services_info || DEFAULT_AI_SERVICES_AR,
    aiWelcomeMsg: row.ai_welcome_msg || '',
    aiEnabled: row.ai_enabled !== false,
    plan: PLANS[row.plan] ? row.plan : 'professional',
    subscriptionStatus: row.subscription_status || 'trial',
    subscriptionStart: row.subscription_start || getTodayStr(),
    subscriptionEnd: row.subscription_end || addDaysStr(getTodayStr(), 14),
    createdAt: row.created_at || '',
  };
}

function mapPatientFromDb(row) {
  return {
    id: row.id,
    clinicId: row.clinic_id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email || '',
    dob: row.dob || '',
    gender: row.gender || '',
    registrationDate: row.registration_date || getTodayStr(),
    totalAmount: Number(row.total_amount_iqd) || 0,
    paidAmount: Number(row.paid_amount_iqd) || 0,
    notes: row.notes || '',
    clinicalChart: normalizeClinicalChart(row.clinical_chart),
  };
}

function mapAptFromDb(row) {
  return {
    id: row.id,
    clinicId: row.clinic_id,
    patientId: row.patient_id,
    date: row.appointment_date,
    time: String(row.appointment_time || '10:00').slice(0, 5),
    duration: Number(row.duration_minutes) || 30,
    type: row.appointment_type,
    status: row.status || 'scheduled',
    notes: row.notes || '',
  };
}

function mapFollowUpFromDb(row) {
  return {
    id: row.id,
    clinicId: row.clinic_id,
    patientId: row.patient_id,
    dueDate: row.due_date,
    note: row.note,
    completed: Boolean(row.completed),
  };
}

function mapActivityFromDb(row) {
  return {
    id: row.id,
    clinicId: row.clinic_id,
    textAr: row.text_ar,
    textEn: row.text_en,
    timestamp: row.created_at,
  };
}

// Offline Demo Dataset (only used when clicking "Instant Demo Trial")
function createDemoDataset() {
  const today = getTodayStr();
  const tomorrow = addDaysStr(today, 1);
  const clinicId = 'demo_clinic_iq';
  return {
    clinics: [
      {
        id: clinicId,
        name: 'عيادة النخبة لطب الأسنان - بغداد',
        ownerName: 'د. أحمد الربيعي',
        phone: '07701234567',
        email: 'demo@clinicflow-iq.com',
        city: 'Baghdad',
        address: 'المنصور - شارع ١٤ رمضان',
        language: 'ar',
        timezone: 'Asia/Baghdad',
        doctors: [
          {
            id: 'doc_owner',
            name: 'د. أحمد الربيعي',
            specialty: 'علاج عصب وتركيبات زركون (المالك)',
            sharePercent: 100,
            phone: '07701234567',
            color: 'teal',
            isOwner: true,
          },
          {
            id: 'doc_demo_2',
            name: 'د. سرى الكيلاني',
            specialty: 'أخصائية تقويم الأسنان',
            sharePercent: 60,
            phone: '07801112233',
            color: 'indigo',
            isOwner: false,
          },
          {
            id: 'doc_demo_3',
            name: 'د. مريم العبيدي',
            specialty: 'تجميل وفيلر وليزر',
            sharePercent: 70,
            phone: '07719998877',
            color: 'purple',
            isOwner: false,
          },
        ],
        defaultDuration: 30,
        openTime: '09:00',
        closeTime: '20:00',
        templateAr: DEFAULT_TEMPLATE_AR,
        templateEn: DEFAULT_TEMPLATE_EN,
        aiServicesInfo: DEFAULT_AI_SERVICES_AR,
        aiWelcomeMsg: '',
        aiEnabled: true,
        plan: 'professional',
        subscriptionStatus: 'trial',
        subscriptionStart: today,
        subscriptionEnd: addDaysStr(today, 14),
      },
    ],
    patients: [
      {
        id: 'p_demo_1',
        clinicId,
        fullName: 'زهراء عبد الكريم',
        phone: '07712345678',
        email: '',
        dob: '1996-04-12',
        gender: 'female',
        registrationDate: today,
        totalAmount: 350000,
        paidAmount: 200000,
        notes: 'حشوة جذر للسن رقم 36 مع تاج زركون',
        clinicalChart: {
          endoCases: [
            {
              id: 'endo_demo_1',
              tooth: '36',
              arch: 'Lower',
              step: 'master_cone',
              canals: [
                { name: 'MB', lengthMm: '20.5', mafSize: 'F2 (25/.06)', refPoint: 'MB Cusp' },
                { name: 'ML', lengthMm: '20.0', mafSize: 'F2 (25/.06)', refPoint: 'ML Cusp' },
                { name: 'D', lengthMm: '21.0', mafSize: 'F3 (30/.06)', refPoint: 'DB Cusp' },
              ],
              irrigantNotes: 'NaOCl 5.25% + EDTA 17%',
              updatedAt: today,
            },
          ],
          prosthoCases: [
            {
              id: 'pros_demo_1',
              restorationKind: 'crown',
              arch: 'Lower',
              abutmentTeeth: ['36'],
              ponticTeeth: [],
              crownType: 'zirconia_ml',
              shade: 'A2',
              step: 'prep_imp',
              labName: '',
              notes: 'تحضير بعد إكمال حشوة الجذر',
              updatedAt: today,
            },
          ],
          ortho: getEmptyClinicalChart().ortho,
        },
      },
      {
        id: 'p_demo_2',
        clinicId,
        fullName: 'مصطفى حيدر العاني',
        phone: '07809876543',
        email: '',
        dob: '1989-11-03',
        gender: 'male',
        registrationDate: today,
        totalAmount: 75000,
        paidAmount: 75000,
        notes: 'تنظيف لثة وإزالة تكلسات',
      },
      {
        id: 'p_demo_3',
        clinicId,
        fullName: 'سرى محمد الجبوري',
        phone: '07501122334',
        email: '',
        dob: '2001-08-21',
        gender: 'female',
        registrationDate: today,
        totalAmount: 500000,
        paidAmount: 150000,
        notes: 'تقويم أسنان ثابت - متابعة شهرية',
        clinicalChart: {
          doctorId: 'doc_demo_2',
          doctorName: 'د. سرى الكيلاني',
          paymentLogs: [
            {
              id: 'pay_demo_3',
              date: today,
              amount: 150000,
              doctorId: 'doc_demo_2',
              doctorName: 'د. سرى الكيلاني',
              note: 'دفعة أولى تقويم',
            },
          ],
          endoCases: [],
          prosthoCases: [],
          ortho: {
            active: true,
            monthNumber: 5,
            startDate: today,
            overallStage: 'working_archwire',
            upperStage: 'space_closure',
            upperWire: '0.019x0.025 SS',
            lowerStage: 'working_archwire',
            lowerWire: '0.017x0.025 NiTi',
            elasticsChainNotes: 'Power chain U3-U3 + Class II Elastics 1/4 4.5oz',
            nextVisitPlan: 'تبديل سلك الفك السفلي إلى 0.019x0.025 SS',
          },
        },
      },
    ],
    appointments: [
      {
        id: 'apt_demo_1',
        clinicId,
        patientId: 'p_demo_1',
        date: today,
        time: '10:30',
        duration: 45,
        type: 'حشوة عصب (Root Canal)',
        status: 'confirmed',
        notes: 'الجلسة الثانية - قياس التاج',
      },
      {
        id: 'apt_demo_2',
        clinicId,
        patientId: 'p_demo_2',
        date: today,
        time: '12:00',
        duration: 30,
        type: 'تنظيف وتلميع الأسنان',
        status: 'waiting',
        notes: '',
      },
      {
        id: 'apt_demo_3',
        clinicId,
        patientId: 'p_demo_3',
        date: tomorrow,
        time: '16:00',
        duration: 30,
        type: 'مراجعة تقويم الأسنان',
        status: 'scheduled',
        notes: '',
      },
    ],
    followUps: [
      {
        id: 'fu_demo_1',
        clinicId,
        patientId: 'p_demo_1',
        dueDate: tomorrow,
        note: 'الاتصال للتأكد من عدم وجود ألم بعد حشوة الجذر',
        completed: false,
      },
    ],
    activities: [
      {
        id: 'act_demo_1',
        clinicId,
        textAr: 'تم فتح الوضع التجريبي لعيادة النخبة',
        textEn: 'Opened demo clinic session',
        timestamp: new Date().toISOString(),
      },
    ],
    sessionClinicId: clinicId,
  };
}


// =====================================================================
// PER-CLINIC SMART AI RECEPTIONIST & PUBLIC PATIENT BOOKING PORTAL
// (Answers strictly for THAT clinic & connects strictly to THAT clinic's phone)
// =====================================================================
function generateClinicAiReply(questionRaw, clinic, lang = 'ar') {
  const q = normalizeDigits(questionRaw || '').trim().toLowerCase();
  const cityObj = IRAQI_CITIES.find((c) => c.value === clinic.city);
  const cityName = lang === 'ar' ? cityObj?.ar || clinic.city : cityObj?.en || clinic.city;
  const servicesBlock = (clinic.aiServicesInfo || DEFAULT_AI_SERVICES_AR).trim();
  const openT = clinic.openTime || '09:00';
  const closeT = clinic.closeTime || '20:00';
  const addr = clinic.address
    ? `${cityName} - ${clinic.address}`
    : cityName;

  // Match specific procedure lines inside the dentist's custom services list
  const serviceLines = servicesBlock
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const procedureKeywords = [
    { keys: ['تنظيف', 'تلميع', 'تكلس', 'جير', 'لثة', 'لثه', 'clean', 'scal'], labelAr: 'تنظيف الأسنان واللثة' },
    { keys: ['عصب', 'جذر', 'سحب', 'root', 'canal'], labelAr: 'سحب العصب وحشوة الجذر' },
    { keys: ['حشو', 'حشوة', 'حشوه', 'تجميل', 'ضوئي', 'fill'], labelAr: 'الحشوات التجميلية' },
    { keys: ['زركون', 'تغليف', 'تاج', 'تركيب', 'ابتسامة', 'هوليود', 'zircon', 'crown', 'veneer'], labelAr: 'التغليف والزركون' },
    { keys: ['قلع', 'خلع', 'ضرس', 'عقل', 'extract', 'wisdom'], labelAr: 'قلع الأسنان' },
    { keys: ['تقويم', 'شفاف', 'ortho', 'brace'], labelAr: 'تقويم الأسنان' },
    { keys: ['زراعة', 'زرع', 'implant'], labelAr: 'زراعة الأسنان' },
    { keys: ['تبييض', 'whiten', 'bleach'], labelAr: 'تبييض الأسنان' },
    { keys: ['فيلر', 'فلر', 'بوتوكس', 'بوتكس', 'هيدرافيشل', 'هايدرافيشل', 'ليزر', 'نضارة', 'بلازما', 'ميزو', 'بشرة', 'تجميل', 'filler', 'botox', 'hydra', 'laser', 'prp', 'skin'], labelAr: 'التجميل والعناية بالبشرة والليزر' },
    { keys: ['كشف', 'فحص', 'استشار', 'معاين', 'check', 'consult'], labelAr: 'الكشف والاستشارة' },
  ];

  // 1. Emergency / Pain / Toothache
  if (/(ألم|الم|وجع|طوارئ|ورم|انتفاخ|خراج|نزيف|ضرسي يوجعني|اسناني توجعني|pain|hurt|emergenc|swell|toothache)/.test(q)) {
    return lang === 'ar'
      ? `سلامتك ألف سلامة! في (${clinic.name}) نعطي أولوية للحالات الطارئة والألم الشديد ضمن أوقات الدوام (${openT} - ${closeT}).\n\n• يمكنك الضغط على تبويب (حجز موعد أونلاين) بالأعلى لحجز أقرب وقت متاح اليوم.\n• أو تواصل مباشرة مع واتساب العيادة على الرقم (${clinic.phone}) لإرسال صورة الأشعة أو ترتيب دخولك السريع.`
      : `Wishing you immediate relief! At (${clinic.name}), we prioritize urgent dental pain during clinic hours (${openT} - ${closeT}). You can book the earliest slot today in the "Book Online" tab above, or message the clinic directly on WhatsApp at (${clinic.phone}).`;
  }

  // 2. Specific procedure match from clinic's custom price/service text
  for (const pk of procedureKeywords) {
    if (pk.keys.some((k) => q.includes(k))) {
      const matchedLines = serviceLines.filter((line) =>
        pk.keys.some((k) => line.toLowerCase().includes(k))
      );
      if (matchedLines.length > 0) {
        return lang === 'ar'
          ? `بخصوص استفسارك في (${clinic.name}):\n${matchedLines.join('\n')}\n\nللحجز المباشر اضغط (حجز موعد أونلاين) بالأعلى، أو راسل واتساب العيادة على (${clinic.phone}).`
          : `Regarding your inquiry at (${clinic.name}):\n${matchedLines.join('\n')}\n\nTap "Book Online" above to reserve your visit, or WhatsApp the clinic at (${clinic.phone}).`;
      }
    }
  }

  // 3. General Prices / Costs / Installments
  if (/(سعر|اسعار|أسعار|تكلف|كم|بيش|شكد|قائمة|اقساط|أقساط|دفع|فلوس|price|cost|how much|fee|installment)/.test(q)) {
    return lang === 'ar'
      ? `قائمة الخدمات والأسعار المعتمدة في (${clinic.name}):\n\n${servicesBlock}\n\n*(ملاحظة: الخطة العلاجية النهائية تحدد بعد فحص الطبيب ${clinic.ownerName}).* يمكنك حجز موعدك الآن من زر (حجز موعد أونلاين)!`
      : `Here are the services & fees at (${clinic.name}):\n\n${servicesBlock}\n\n*(Final treatment plan is confirmed after examination by ${clinic.ownerName}).* You can reserve an appointment directly using the "Book Online" tab above!`;
  }

  // 4. Location / Address / Where
  if (/(موقع|عنوان|وين|أين|اين|مكان|محافظة|منطقة|شارع|فرع|قرب|خريطة|locat|address|where|city|map)/.test(q)) {
    return lang === 'ar'
      ? `عنوان (${clinic.name}):\n📍 ${addr}\n👨‍⚕️ بإشراف: ${clinic.ownerName}\n📞 هاتف وواتساب العيادة: ${clinic.phone}\n\nيسعدنا استقبالكم يومياً من الساعة ${openT} إلى ${closeT}.`
      : `(${clinic.name}) Location:\n📍 ${addr}\n👨‍⚕️ Doctor: ${clinic.ownerName}\n📞 Clinic Phone & WhatsApp: ${clinic.phone}\n\nOpen from ${openT} to ${closeT}.`;
  }

  // 5. Working Hours / Days / Friday / Open
  if (/(دوام|وقت|اوقات|أوقات|ساع|متى|تفتح|يفتح|مفتوح|عطلة|جمعة|خميس|سبت|hour|open|close|time|when|friday)/.test(q)) {
    const dayLines = serviceLines.filter((l) => /(دوام|جمعة|سبت|أحد|خميس|عطلة|يوم)/.test(l));
    return lang === 'ar'
      ? `أوقات الدوام في (${clinic.name}):\n⏰ من الساعة ${openT} صباحاً حتى ${closeT} مساءً.\n${dayLines.length ? dayLines.join('\n') + '\n' : ''}يمكنك اختيار اليوم والساعة المناسبة لك فوراً من قسم (حجز موعد أونلاين) بالأعلى.`
      : `Working hours at (${clinic.name}):\n⏰ ${openT} to ${closeT}.\n${dayLines.length ? dayLines.join('\n') + '\n' : ''}You can pick your preferred date and time slot in the "Book Online" tab above.`;
  }

  // 6. Booking / Appointment request
  if (/(حجز|موعد|احجز|اريد اجي|مراجعة|زيارة|book|appoint|reserv|schedule|visit)/.test(q)) {
    return lang === 'ar'
      ? `أهلاً بك! لحجز موعدك في (${clinic.name}) خلال ثوانٍ:\n1. اضغط على زر (حجز موعد أونلاين 📅) في أعلى هذه الصفحة.\n2. اختر التاريخ والوقت المتاح واكتب اسمك ورقم هاتفك.\nسيصل حجزك فوراً إلى نظام العيادة لدى (${clinic.ownerName})!`
      : `To book your appointment at (${clinic.name}) in seconds:\n1. Tap the "Book Online 📅" tab at the top of this page.\n2. Pick your preferred date & available time slot and enter your name & phone.\nYour booking appears live in (${clinic.ownerName})'s clinic schedule!`;
  }

  // 7. Doctor Name / Credentials / Phone / WhatsApp
  if (/(دكتور|طبيب|منو|اسم|رقم|هاتف|تلفون|واتس|موبايل|doctor|dentist|phone|whatsapp|contact|call)/.test(q)) {
    return lang === 'ar'
      ? `(${clinic.name}) بإشراف (${clinic.ownerName}).\n📞 رقم هاتف وواتساب العيادة المباشر: ${clinic.phone}\n📍 العنوان: ${addr}\n⏰ الدوام: ${openT} - ${closeT}`
      : `(${clinic.name}) — ${clinic.ownerName}.\n📞 Direct Clinic Phone & WhatsApp: ${clinic.phone}\n📍 Address: ${addr}\n⏰ Hours: ${openT} - ${closeT}`;
  }

  // 8. Greeting / Default comprehensive clinic summary
  return lang === 'ar'
    ? `أهلاً وسهلاً بك في المساعد الذكي لـ (${clinic.name}) 🦷\nبإشراف: ${clinic.ownerName}\n\n📍 العنوان: ${addr}\n⏰ أوقات الدوام: ${openT} - ${closeT}\n📞 هاتف العيادة: ${clinic.phone}\n\nيمكنني إجابتك فوراً عن (الأسعار والخدمات، أوقات الدوام، الموقع، أو الحالات الطارئة)، أو اضغط (حجز موعد أونلاين) بالأعلى لتثبيت موعدك مباشرة!`
    : `Welcome to (${clinic.name})'s AI Receptionist 🦷\nDoctor: ${clinic.ownerName}\n\n📍 Address: ${addr}\n⏰ Hours: ${openT} - ${closeT}\n📞 Clinic Phone: ${clinic.phone}\n\nAsk me about our treatments & fees, working hours, location, or tap "Book Online" above to schedule your appointment!`;
}

function PublicClinicPatientPortal({ clinicIdParam, demoClinicFallback = null, onExitPreview = null }) {
  const [portalLang, setPortalLang] = useState('ar');
  const [clinicInfo, setClinicInfo] = useState(demoClinicFallback);
  const [loading, setLoading] = useState(!demoClinicFallback);
  const [notFound, setNotFound] = useState(false);
  const [portalTab, setPortalTab] = useState('chat'); // chat | book

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [aiTyping, setAiTyping] = useState(false);
  const aiConfigSnapshot = useMemo(() => getStoredAiConfig(), []);

  const today = getTodayStr();
  const [bookForm, setBookForm] = useState({
    fullName: '',
    phone: '',
    date: today,
    time: '10:00',
    type: 'كشف واستشارة',
    notes: '',
  });
  const [busySlots, setBusySlots] = useState([]);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingResult, setBookingResult] = useState(null); // { ok, msg }
  const chatEndRef = useRef(null);

  const pT = useCallback((ar, en) => (portalLang === 'ar' ? ar : en), [portalLang]);
  const isRTL = portalLang === 'ar';

  useEffect(() => {
    if (demoClinicFallback) {
      setClinicInfo(demoClinicFallback);
      setPortalLang(demoClinicFallback.language || 'ar');
      setLoading(false);
      return;
    }
    if (!supabase || !clinicIdParam) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.rpc('get_public_clinic_portal', {
          p_clinic_id: clinicIdParam,
        });
        if (error || !data) {
          setNotFound(true);
        } else {
          setClinicInfo(data);
          setPortalLang(data.language || 'ar');
        }
      } catch (e) {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [clinicIdParam, demoClinicFallback]);

  // Initialize first AI welcome message once clinic loads
  useEffect(() => {
    if (!clinicInfo) return;
    const customWelcome = (clinicInfo.aiWelcomeMsg || '').trim();
    const firstText =
      customWelcome ||
      (portalLang === 'ar'
        ? `مرحباً بك في (${clinicInfo.name}) 🦷\nأنا المساعد الذكي للعيادة (بإشراف ${clinicInfo.ownerName}). اسألني عن الأسعار، أوقات الدوام، العنوان، أو اضغط (حجز موعد أونلاين) لحجز موعدك مباشرة!`
        : `Welcome to (${clinicInfo.name}) 🦷\nI am the clinic's AI Receptionist (${clinicInfo.ownerName}). Ask me about prices, working hours, location, or tap "Book Online" to schedule your visit!`);

    setMessages([{ id: 'welcome', sender: 'ai', text: firstText }]);
  }, [clinicInfo, portalLang]);

  // Load taken slots for chosen date so patients only pick free times
  useEffect(() => {
    if (!clinicInfo || !supabase || demoClinicFallback) return;
    (async () => {
      const { data } = await supabase.rpc('get_public_busy_slots', {
        p_clinic_id: clinicInfo.id,
        p_date: bookForm.date,
      });
      if (Array.isArray(data)) {
        setBusySlots(data.map((s) => s.time));
      }
    })();
  }, [clinicInfo, bookForm.date, demoClinicFallback]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const availableTimeSlots = useMemo(() => {
    if (!clinicInfo) return ['10:00', '10:30', '11:00', '11:30', '16:00', '16:30', '17:00', '17:30'];
    const startM = timeToMinutes(clinicInfo.openTime || '09:00');
    const endM = timeToMinutes(clinicInfo.closeTime || '20:00');
    const step = Number(clinicInfo.defaultDuration) || 30;
    const list = [];
    for (let m = startM; m + step <= endM; m += step) {
      const hh = String(Math.floor(m / 60)).padStart(2, '0');
      const mm = String(m % 60).padStart(2, '0');
      list.push(`${hh}:${mm}`);
    }
    return list.length > 0 ? list : ['10:00', '11:00', '16:00', '17:00'];
  }, [clinicInfo]);

  const buildPublicPatientSystemPrompt = useCallback(() => {
    if (!clinicInfo) return '';
    const cityObj = IRAQI_CITIES.find((c) => c.value === clinicInfo.city);
    const cityLabelPrompt = portalLang === 'ar' ? cityObj?.ar || clinicInfo.city : cityObj?.en || clinicInfo.city;
    const addr = clinicInfo.address ? `${cityLabelPrompt} - ${clinicInfo.address}` : cityLabelPrompt;
    const services = (clinicInfo.aiServicesInfo || DEFAULT_AI_SERVICES_AR).trim();
    const doctorsRoster = Array.isArray(clinicInfo.doctors) && clinicInfo.doctors.length > 0
      ? clinicInfo.doctors.map((d) => `${d.name} (${d.specialty || 'طب أسنان'})`).join(' ، ')
      : clinicInfo.ownerName;
    const freeSlotsToday = availableTimeSlots.filter((s) => !busySlots.includes(s)).slice(0, 10).join(', ');

    return `أنت موظف الاستقبال الذكي الرسمي لعيادة "${clinicInfo.name}" في العراق.
معلومات العيادة المعتمدة فقط:
- اسم العيادة: ${clinicInfo.name}
- إشراف / أطباء العيادة: ${doctorsRoster}
- العنوان والموقع: ${addr}
- أوقات الدوام: من الساعة ${clinicInfo.openTime || '09:00'} إلى الساعة ${clinicInfo.closeTime || '20:00'}
- رقم هاتف وواتساب العيادة المباشر: ${clinicInfo.phone}
- تاريخ اليوم بتوقيت بغداد: ${today}
- بعض الأوقات المتاحة للحجز بتاريخ (${bookForm.date}): ${freeSlotsToday || 'متوفرة في تبويب حجز موعد أونلاين'}
- قائمة الخدمات والأسعار والملاحظات الخاصة بالعيادة:
${services}

تعليمات صارمة للرد:
1. أجب بلطف واحترافية وباختصار مفيد (٢ إلى ٥ أسطر)، وبنفس لغة المريض (إذا سأل بالعربية أو باللهجة العراقية أجب بعربية واضحة وودودة تناسب المراجع العراقي، وإذا سأل بالإنجليزية أجب بالإنجليزية).
2. اعتمد حصراً على أسعار ومعلومات العيادة المذكورة أعلاه. لا تخترع أسعاراً غير موجودة في القائمة؛ إذا سأل المريض عن علاج غير مذكور سعره، وضح أن السعر الدقيق يحدد بعد فحص الطبيب في العيادة.
3. لا تقم أبداً بتشخيص طبي نهائي أو وصف أدوية أو مضادات حيوية؛ في حالات الألم الشديد أو الطوارئ طمئن المريض ووجهه لحجز أقرب موعد من تبويب (حجز موعد أونلاين) بالأعلى أو مراسلة واتساب العيادة (${clinicInfo.phone}).
4. شجع المريض دائماً عند الرغبة بالحجز على الضغط على زر (حجز موعد أونلاين) في أعلى الصفحة لتثبيت موعده فوراً.`;
  }, [clinicInfo, portalLang, availableTimeSlots, busySlots, today, bookForm.date]);

  const sendQuestion = async (qText) => {
    const clean = (qText ?? chatInput).trim();
    if (!clean || !clinicInfo || aiTyping) return;
    const historySnapshot = messages;
    const userMsg = { id: 'u_' + Date.now(), sender: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput('');

    const liveCfg = getStoredAiConfig();
    if (liveCfg.isLiveConfigured) {
      setAiTyping(true);
      try {
        const res = await callLiveGeminiChat({
          systemInstruction: buildPublicPatientSystemPrompt(),
          historyMessages: historySnapshot,
          userText: clean,
        });
        if (res.ok && res.text) {
          setMessages((prev) => [
            ...prev,
            { id: 'a_' + Date.now(), sender: 'ai', text: res.text, engine: 'gemini' },
          ]);
          return;
        }
      } finally {
        setAiTyping(false);
      }
    }

    // Automatic zero-downtime fallback to built-in clinic smart reply rules
    const fallbackReply = generateClinicAiReply(clean, clinicInfo, portalLang);
    setMessages((prev) => [
      ...prev,
      { id: 'a_' + (Date.now() + 1), sender: 'ai', text: fallbackReply, engine: 'rules' },
    ]);
  };

  const launchClinicDirectWhatsApp = (customText = '') => {
    if (!clinicInfo) return;
    const cleanPhone = formatIraqiWhatsAppPhone(clinicInfo.phone);
    if (!cleanPhone) return;
    const msg =
      customText ||
      (portalLang === 'ar'
        ? `مرحباً (${clinicInfo.name})، لدي استفسار بخصوص موعد علاج الأسنان.`
        : `Hello (${clinicInfo.name}), I have a question regarding a dental appointment.`);
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handlePublicBookSubmit = async (e) => {
    e.preventDefault();
    if (!clinicInfo) return;
    setBookingResult(null);

    if (!bookForm.fullName.trim() || !bookForm.phone.trim()) {
      setBookingResult({
        ok: false,
        msg: pT('يرجى كتابة الاسم الكامل ورقم الهاتف', 'Please enter your full name and phone number'),
      });
      return;
    }

    if (demoClinicFallback) {
      setBookingResult({
        ok: true,
        msg: pT(
          'تم استلام حجزك بنجاح (معاينة)! في الرابط الحقيقي للعيادة ينزل الموعد مباشرة في جدول مواعيد الطبيب.',
          'Booking preview successful! On your live link, this saves straight into your clinic appointments.'
        ),
      });
      return;
    }

    setBookingBusy(true);
    try {
      const { data, error } = await supabase.rpc('book_public_patient_appointment', {
        p_clinic_id: clinicInfo.id,
        p_full_name: bookForm.fullName.trim(),
        p_phone: normalizeDigits(bookForm.phone).trim(),
        p_date: bookForm.date,
        p_time: bookForm.time,
        p_type: bookForm.type,
        p_notes: bookForm.notes,
      });

      if (error || !data?.ok) {
        const isConflict = data?.error === 'TIME_CONFLICT';
        setBookingResult({
          ok: false,
          msg: isConflict
            ? pT('هذا الوقت محجوز مسبقاً، يرجى اختيار ساعة أخرى متاحة.', 'This time slot is already taken, please choose another time.')
            : pT(
                'تعذر إتمام الحجز التلقائي — يمكنك إرسال الحجز مباشرة لواتساب العيادة بالزر أدناه.',
                'Could not auto-book — tap the WhatsApp button below to send your booking directly to the clinic.'
              ),
        });
        return;
      }

      setBusySlots((prev) => [...prev, bookForm.time]);
      setBookingResult({
        ok: true,
        msg: pT(
          `تم تثبيت حجزك في (${clinicInfo.name}) بتاريخ ${bookForm.date} الساعة ${bookForm.time}! يمكنك أيضاً إرسال تأكيد سريع لواتساب العيادة أدناه.`,
          `Your appointment at (${clinicInfo.name}) on ${bookForm.date} at ${bookForm.time} is confirmed!`
        ),
      });
    } finally {
      setBookingBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="w-14 h-14 rounded-2xl bg-[#0f2942] text-white flex items-center justify-center text-2xl shadow-lg mb-3 animate-pulse">
          🦷
        </div>
        <p className="text-sm font-bold text-[#0f2942]">جاري فتح المساعد الذكي للعيادة...</p>
      </div>
    );
  }

  if (notFound || !clinicInfo) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-3" dir="rtl">
        <AlertCircle className="w-10 h-10 text-rose-500" />
        <h2 className="text-lg font-bold text-[#0f2942]">رابط العيادة غير متاح حالياً</h2>
        <p className="text-xs text-slate-500 max-w-sm">
          يرجى التأكد من نسخ الرابط الكامل للعيادة (أو تشغيل كود SQL الخاص بالمساعد الذكي في Supabase).
        </p>
      </div>
    );
  }

  const cityObj = IRAQI_CITIES.find((c) => c.value === clinicInfo.city);
  const cityLabel = portalLang === 'ar' ? cityObj?.ar || clinicInfo.city : cityObj?.en || clinicInfo.city;

  const quickChips =
    portalLang === 'ar'
      ? [
          'ما هي الأسعار والخدمات؟ 💰',
          'متى أوقات الدوام؟ ⏰',
          'أين موقع وعنوان العيادة؟ 📍',
          'عندي ألم شديد / حالة طارئة 🦷',
        ]
      : [
          'Prices & Services 💰',
          'Working Hours ⏰',
          'Clinic Location 📍',
          'Urgent Toothache 🦷',
        ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 flex flex-col items-center p-3 sm:p-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col">
        {/* Preview Exit Banner if Dentist opened preview from inside Settings */}
        {onExitPreview && (
          <div className="bg-amber-500 text-white px-4 py-2 text-xs font-bold flex items-center justify-between">
            <span>{pT('معاينة صفحة المريض والمساعد الذكي الخاصة بعيادتك', 'Previewing Your Clinic Patient AI Page')}</span>
            <button
              type="button"
              onClick={onExitPreview}
              className="px-2.5 py-1 rounded-lg bg-white text-amber-900 font-bold"
            >
              {pT('العودة للوحة العيادة', 'Back to Dashboard')}
            </button>
          </div>
        )}

        {/* Clinic Branded Header (ONLY THIS CLINIC'S NAME & PHONE) */}
        <div className="bg-gradient-to-r from-[#0f2942] to-teal-800 text-white p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-2xl shrink-0">
                🦷
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-bold text-base sm:text-lg">{clinicInfo.name}</h1>
                  <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 font-bold">
                    ● {aiConfigSnapshot.isLiveConfigured ? pT(`${aiConfigSnapshot.providerLabel} حي`, `Live ${aiConfigSnapshot.providerLabel}`) : pT('رد ذكي فوري', 'Smart Online')}
                  </span>
                </div>
                <p className="text-xs text-teal-200">{clinicInfo.ownerName}</p>
                <p className="text-[11px] text-slate-200 mt-0.5">
                  📍 {cityLabel} {clinicInfo.address ? `• ${clinicInfo.address}` : ''} | ⏰ {clinicInfo.openTime} - {clinicInfo.closeTime}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPortalLang(portalLang === 'ar' ? 'en' : 'ar')}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold shrink-0"
            >
              {portalLang === 'ar' ? 'EN' : 'عربي'}
            </button>
          </div>

          {/* Tab Switcher: AI Receptionist vs Online Booking + Direct Clinic WhatsApp */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setPortalTab('chat')}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                portalTab === 'chat' ? 'bg-white text-[#0f2942] shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>{pT('المساعد الذكي', 'AI Chat')}</span>
            </button>
            <button
              type="button"
              onClick={() => setPortalTab('book')}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                portalTab === 'book' ? 'bg-teal-400 text-[#0f2942] shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{pT('حجز موعد أونلاين', 'Book Online')}</span>
            </button>
            <button
              type="button"
              onClick={() => launchClinicDirectWhatsApp()}
              className="py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{pT('واتساب العيادة', 'Clinic WhatsApp')}</span>
            </button>
          </div>
        </div>

        {/* TAB 1: AI RECEPTIONIST CHAT */}
        {portalTab === 'chat' && (
          <div className="flex flex-col h-[480px]">
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed shadow-sm ${
                      m.sender === 'user'
                        ? 'bg-[#0f2942] text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {aiTyping && (
                <div className="flex justify-start">
                  <div className="bg-white text-teal-800 border border-teal-200 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs font-bold shadow-sm flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
                    <span>{pT('جاري كتابة الرد الذكي...', 'AI is typing...')}</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Question Chips */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
              {quickChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendQuestion(chip)}
                  className="px-3 py-1.5 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] font-bold whitespace-nowrap shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={pT('اكتب سؤالك هنا (مثال: كم سعر تنظيف الأسنان؟)...', 'Type your question (e.g. teeth cleaning price?)...')}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{pT('إرسال', 'Send')}</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: DIRECT PATIENT ONLINE APPOINTMENT BOOKING */}
        {portalTab === 'book' && (
          <form onSubmit={handlePublicBookSubmit} className="p-5 space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#0f2942]">
                {pT(`حجز موعد مباشر في ${clinicInfo.name}`, `Book Appointment at ${clinicInfo.name}`)}
              </h3>
              <p className="text-xs text-slate-500">
                {pT(
                  'اختر الموعد المناسب لك وسيصل فوراً إلى جدول مواعيد الطبيب في العيادة.',
                  'Pick an available slot — it goes directly into the dentist schedule.'
                )}
              </p>
            </div>

            {bookingResult && (
              <div
                className={`p-4 rounded-2xl border text-xs space-y-2.5 ${
                  bookingResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                <p className="font-bold leading-relaxed">{bookingResult.msg}</p>
                <button
                  type="button"
                  onClick={() =>
                    launchClinicDirectWhatsApp(
                      portalLang === 'ar'
                        ? `مرحباً (${clinicInfo.name})، قمت بحجز موعد باسم (${bookForm.fullName}) ليوم ${bookForm.date} الساعة ${bookForm.time} (${bookForm.type}).`
                        : `Hello (${clinicInfo.name}), I booked an appointment under (${bookForm.fullName}) for ${bookForm.date} at ${bookForm.time} (${bookForm.type}).`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{pT(`إرسال إشعار الحجز لواتساب العيادة (${clinicInfo.phone})`, 'Notify Clinic on WhatsApp')}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pT('اسمك الكامل *', 'Your Full Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={bookForm.fullName}
                  onChange={(e) => setBookForm({ ...bookForm, fullName: e.target.value })}
                  placeholder={pT('مثال: علي حسين...', 'e.g. Ali Hussein')}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pT('رقم هاتفك (واتساب) *', 'Your Phone (WhatsApp) *')}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={bookForm.phone}
                  onChange={(e) => setBookForm({ ...bookForm, phone: e.target.value })}
                  placeholder="0770..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pT('تاريخ الموعد', 'Preferred Date')}
                </label>
                <input
                  type="date"
                  min={today}
                  required
                  value={bookForm.date}
                  onChange={(e) => setBookForm({ ...bookForm, date: e.target.value || today })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {pT('سبب المراجعة / العلاج', 'Reason for Visit')}
                </label>
                <select
                  value={bookForm.type}
                  onChange={(e) => setBookForm({ ...bookForm, type: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="كشف واستشارة">{pT('كشف واستشارة أولية', 'Checkup & Consultation')}</option>
                  <option value="ألم أسنان / حالة طارئة">{pT('ألم أسنان / حالة طارئة', 'Toothache / Urgent')}</option>
                  <option value="تنظيف وتلميع الأسنان">{pT('تنظيف وتلميع الأسنان', 'Teeth Cleaning & Scaling')}</option>
                  <option value="حشوة تجميلية / عصب">{pT('حشوة تجميلية / سحب عصب', 'Filling / Root Canal')}</option>
                  <option value="تغليف زركون / تجميل">{pT('تغليف زركون / ابتسامة', 'Zirconia Crown / Smile')}</option>
                  <option value="تقويم الأسنان">{pT('تقويم الأسنان', 'Orthodontics')}</option>
                  <option value="قلع سن">{pT('قلع سن', 'Tooth Extraction')}</option>
                  <option value="تجميل (فيلر / بوتوكس / نضارة)">{pT('جلسة تجميل (فيلر / بوتوكس / إبر نضارة)', 'Aesthetics (Filler / Botox / Skin Booster)')}</option>
                  <option value="هيدرافيشل / ليزر وعناية بالبشرة">{pT('جلسة هيدرافيشل / ليزر وعناية بالبشرة', 'HydraFacial / Laser & Skincare')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {pT('اختر الساعة المتاحة:', 'Select Available Time:')}
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-36 overflow-y-auto p-1">
                {availableTimeSlots.map((slot) => {
                  const taken = busySlots.includes(slot);
                  const selected = bookForm.time === slot && !taken;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      onClick={() => setBookForm({ ...bookForm, time: slot })}
                      dir="ltr"
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        taken
                          ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                          : selected
                          ? 'bg-[#0f2942] text-white border-[#0f2942]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-teal-500'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {pT('ملاحظة للطبيب (اختياري)', 'Note for Dentist (Optional)')}
              </label>
              <input
                type="text"
                value={bookForm.notes}
                onChange={(e) => setBookForm({ ...bookForm, notes: e.target.value })}
                placeholder={pT('مثال: ألم في الضرس الأيمن السفلي...', 'e.g. Pain in lower right molar...')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={bookingBusy}
              className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-sm shadow-sm"
            >
              {bookingBusy ? pT('جاري تثبيت الحجز...', 'Booking...') : pT('تأكيد حجز الموعد الآن', 'Confirm Appointment Booking')}
            </button>
          </form>
        )}

        {/* Footer strictly showing THIS clinic's direct contact */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <span>
            📞 {pT('هاتف العيادة:', 'Clinic Phone:')} <strong dir="ltr">{clinicInfo.phone}</strong>
          </span>
          <span>Powered by ClinicFlow Iraq</span>
        </div>
      </div>
    </div>
  );
}

export default function ClinicFlowIraq() {
  const publicClinicIdParam = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('clinic') || null;
  }, []);
  const [previewPatientPortal, setPreviewPatientPortal] = useState(false);

  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [cloudBooting, setCloudBooting] = useState(IS_CLOUD_CONFIGURED);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [dbSchemaMissing, setDbSchemaMissing] = useState(false);

  const [store, setStore] = useState({
    clinics: [],
    patients: [],
    appointments: [],
    followUps: [],
    activities: [],
    sessionClinicId: null,
  });

  const [lang, setLang] = useState('ar');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Auth states
  const [authMode, setAuthMode] = useState('login'); // login | register | forgot
  const [authBusy, setAuthBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '',
    ownerName: '',
    phone: '',
    email: '',
    password: '',
    city: 'Baghdad',
    language: 'ar',
  });
  const [resetForm, setResetForm] = useState({ email: '' });

  // Modals & drawers
  const [patientModal, setPatientModal] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [patientDetailTab, setPatientDetailTab] = useState('endo'); // endo | prostho | ortho | payments
  const [clinicalDraft, setClinicalDraft] = useState(getEmptyClinicalChart());
  const [clinicalSaving, setClinicalSaving] = useState(false);
  const [paymentAddAmount, setPaymentAddAmount] = useState('');
  const [financialEditDraft, setFinancialEditDraft] = useState({ totalAmount: '0', paidAmount: '0', notes: '' });
  const [financialSaving, setFinancialSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { patient, permanent: boolean }
  const [showTrashBinModal, setShowTrashBinModal] = useState(false);
  const [trashSearch, setTrashSearch] = useState('');
  const [restorePreviewModal, setRestorePreviewModal] = useState(null); // { fileName, payload, summary }
  const [restoringBusy, setRestoringBusy] = useState(false);
  const [lastBackupAt, setLastBackupAt] = useState('');
  const backupFileInputRef = useRef(null);

  // Live Gemini AI Config & Internal Clinic Owner/Doctor AI Assistant States
  const [geminiKeyInput, setGeminiKeyInput] = useState(() => getStoredAiConfig().savedKeyRaw || '');
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [geminiModelChoice, setGeminiModelChoice] = useState(() => getStoredAiConfig().model);
  const [aiProxyInput, setAiProxyInput] = useState(() => getStoredAiConfig().savedProxyRaw || '');
  const [geminiTestStatus, setGeminiTestStatus] = useState(null); // null | { loading, ok, msg }

  const [showInternalAiOpen, setShowInternalAiOpen] = useState(false);
  const [internalAiMessages, setInternalAiMessages] = useState([]);
  const [internalAiInput, setInternalAiInput] = useState('');
  const [internalAiTyping, setInternalAiTyping] = useState(false);
  const internalAiEndRef = useRef(null);

  // 1-Day & 2-Day Advance Appointment Notification Center States
  const [showDailyBriefingModal, setShowDailyBriefingModal] = useState(false);
  const [staffAlertPhone, setStaffAlertPhone] = useState('');
  const [browserNotifPerm, setBrowserNotifPerm] = useState(
    typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'unsupported'
  );
  const dailyAutoPopupCheckedRef = useRef('');

  const [appointmentModal, setAppointmentModal] = useState(null);
  const [aptPatientSearch, setAptPatientSearch] = useState('');
  const [aptPatientDropdownOpen, setAptPatientDropdownOpen] = useState(false);
  const [transferAptModal, setTransferAptModal] = useState(null);
  const [draggedAptId, setDraggedAptId] = useState(null);
  const [quickNewPatient, setQuickNewPatient] = useState(false);
  const [quickPatientData, setQuickPatientData] = useState({
    fullName: '',
    phone: '',
    totalAmount: '',
    paidAmount: '',
    doctorId: 'doc_owner',
  });

  const [followUpModal, setFollowUpModal] = useState(false);
  const [followUpForm, setFollowUpForm] = useState({
    patientId: '',
    dueDate: getTodayStr(),
    note: '',
  });

  const [whatsAppModal, setWhatsAppModal] = useState(null);
  const [receiptModal, setReceiptModal] = useState(null);
  const desiredPatientTabRef = useRef(null);
  const [copiedText, setCopiedText] = useState(false);
  const [savingBusy, setSavingBusy] = useState(false);

  // Filters & Multi-Doctor Revenue States
  const [patientSearch, setPatientSearch] = useState('');
  const [patientPayFilter, setPatientPayFilter] = useState('all');
  const [patientDoctorFilter, setPatientDoctorFilter] = useState('all'); // 'all' | doctor.id
  const [aptSearch, setAptSearch] = useState('');
  const [aptStatusFilter, setAptStatusFilter] = useState('all');
  const [aptDeptFilter, setAptDeptFilter] = useState('all'); // 'all' | 'dental' | 'beauty'
  const [aptDoctorFilter, setAptDoctorFilter] = useState('all'); // 'all' | doctor.id

  // Revenues & Doctors Management States
  const [revenueSelectedDoctorId, setRevenueSelectedDoctorId] = useState('all'); // 'all' | doctor.id
  const [revenuePeriod, setRevenuePeriod] = useState('all'); // 'all' | 'month' | 'today' | 'custom_month'
  const [revenueCustomMonth, setRevenueCustomMonth] = useState(() => getTodayStr().slice(0, 7));
  const [revenueCaseSearch, setRevenueCaseSearch] = useState('');
  const [revenuePayFilter, setRevenuePayFilter] = useState('all'); // 'all' | 'remaining' | 'paid'
  const [showDoctorsModal, setShowDoctorsModal] = useState(false);
  const [doctorFormDraft, setDoctorFormDraft] = useState({
    id: '',
    name: '',
    specialty: 'طب أسنان عام وعصب',
    sharePercent: '100',
    phone: '',
    color: 'indigo',
  });
  const [doctorsSaving, setDoctorsSaving] = useState(false);
  const [aptDateFilter, setAptDateFilter] = useState('');
  const [calendarView, setCalendarView] = useState('daily'); // daily | weekly | list
  const [calendarDate, setCalendarDate] = useState(getTodayStr());
  const [followUpFilter, setFollowUpFilter] = useState('all');

  // SuperQi Billing & Owner Super-Admin States
  const [selectedBillingPlan, setSelectedBillingPlan] = useState('professional');
  const [selectedBillingCycle, setSelectedBillingCycle] = useState('1m');
  const [adminClinics, setAdminClinics] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminStatusFilter, setAdminStatusFilter] = useState('all');
  const [adminCustomDates, setAdminCustomDates] = useState({});
  const [adminPlanDrafts, setAdminPlanDrafts] = useState({});
  const [adminBusyId, setAdminBusyId] = useState(null);

  const pendingRegMetaRef = useRef(null);
  const activeClinicIdRef = useRef(null);

  const todayStr = getTodayStr();
  const isRTL = lang === 'ar';
  const t = useCallback((ar, en) => (lang === 'ar' ? ar : en), [lang]);

  const notify = useCallback(
    (ar, en, type = 'success') => {
      setToast({ message: lang === 'ar' ? ar : en, type });
      setTimeout(() => setToast(null), 3800);
    },
    [lang]
  );

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.style.colorScheme = 'light';
    document.body.style.backgroundColor = '#f8fafc';
    document.body.style.color = '#0f172a';
  }, [lang]);

  // Save demo mode edits locally if user is playing with demo account
  useEffect(() => {
    if (isDemoMode) {
      try {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(store));
      } catch (e) {
        // ignore
      }
    }
  }, [store, isDemoMode]);

  // =====================================================================
  // SUPABASE CLOUD LOADER & REAL-TIME MULTI-DEVICE SYNC
  // =====================================================================
  const loadCloudClinicData = useCallback(async (user, silent = false) => {
    if (!supabase || !user) {
      setCloudBooting(false);
      return;
    }
    if (!silent) setCloudSyncing(true);
    try {
      let { data: clinicRow, error: clinicErr } = await supabase
        .from('clinics')
        .select('*')
        .eq('owner_user_id', user.id)
        .maybeSingle();

      if (clinicErr) {
        if (
          clinicErr.code === '42P01' ||
          String(clinicErr.message || '').toLowerCase().includes('does not exist') ||
          String(clinicErr.message || '').toLowerCase().includes('schema cache')
        ) {
          setDbSchemaMissing(true);
        }
        console.error('Supabase clinic fetch error:', clinicErr);
      }

      if (!clinicRow && !clinicErr) {
        const meta = pendingRegMetaRef.current || user.user_metadata || {};
        const { data: createdClinic, error: insErr } = await supabase
          .from('clinics')
          .insert({
            owner_user_id: user.id,
            name: meta.clinic_name || 'عيادة طب الأسنان',
            owner_name: meta.owner_name || user.email?.split('@')[0] || 'Doctor',
            phone: meta.phone || '07700000000',
            email: user.email,
            city: meta.city || 'Baghdad',
            preferred_language: meta.preferred_language || 'ar',
            template_ar: DEFAULT_TEMPLATE_AR,
            template_en: DEFAULT_TEMPLATE_EN,
          })
          .select('*')
          .single();

        if (insErr) {
          console.error('Supabase clinic create error:', insErr);
          if (
            insErr.code === '42P01' ||
            String(insErr.message || '').toLowerCase().includes('does not exist')
          ) {
            setDbSchemaMissing(true);
          }
        } else {
          clinicRow = createdClinic;
          pendingRegMetaRef.current = null;
        }
      }

      if (!clinicRow) {
        setCloudBooting(false);
        setCloudSyncing(false);
        return;
      }

      setDbSchemaMissing(false);
      activeClinicIdRef.current = clinicRow.id;

      const [ptsRes, aptsRes, fusRes, actsRes] = await Promise.all([
        supabase
          .from('patients')
          .select('*')
          .eq('clinic_id', clinicRow.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('appointments')
          .select('*')
          .eq('clinic_id', clinicRow.id)
          .order('appointment_date', { ascending: true }),
        supabase
          .from('follow_ups')
          .select('*')
          .eq('clinic_id', clinicRow.id)
          .order('due_date', { ascending: true }),
        supabase
          .from('activities')
          .select('*')
          .eq('clinic_id', clinicRow.id)
          .order('created_at', { ascending: false })
          .limit(40),
      ]);

      const mappedClinic = mapClinicFromDb(clinicRow);
      setStore({
        clinics: [mappedClinic],
        patients: (ptsRes.data || []).map(mapPatientFromDb),
        appointments: (aptsRes.data || []).map(mapAptFromDb),
        followUps: (fusRes.data || []).map(mapFollowUpFromDb),
        activities: (actsRes.data || []).map(mapActivityFromDb),
        sessionClinicId: mappedClinic.id,
      });
    } catch (err) {
      console.error('Cloud load error:', err);
    } finally {
      setCloudBooting(false);
      setCloudSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setCloudBooting(false);
      return;
    }

    let currentUser = null;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        currentUser = session.user;
        setAuthUser(session.user);
        setIsDemoMode(false);
        loadCloudClinicData(session.user);
      } else {
        setCloudBooting(false);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        currentUser = session.user;
        setAuthUser(session.user);
        setIsDemoMode(false);
        loadCloudClinicData(session.user);
      } else {
        currentUser = null;
        setAuthUser(null);
        activeClinicIdRef.current = null;
        setStore((prev) => (isDemoMode ? prev : {
          clinics: [],
          patients: [],
          appointments: [],
          followUps: [],
          activities: [],
          sessionClinicId: null,
        }));
        setCloudBooting(false);
      }
    });

    const realtimeChannel = supabase
      .channel('clinicflow-iraq-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, () => {
        if (currentUser) loadCloudClinicData(currentUser, true);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => {
        if (currentUser) loadCloudClinicData(currentUser, true);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'follow_ups' }, () => {
        if (currentUser) loadCloudClinicData(currentUser, true);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clinics' }, () => {
        if (currentUser) loadCloudClinicData(currentUser, true);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activities' }, () => {
        if (currentUser) loadCloudClinicData(currentUser, true);
      })
      .subscribe();

    return () => {
      authListener?.subscription?.unsubscribe();
      supabase.removeChannel(realtimeChannel);
    };
  }, [loadCloudClinicData, isDemoMode]);

  const currentClinic = useMemo(
    () => store.clinics.find((c) => c.id === store.sessionClinicId) || null,
    [store.clinics, store.sessionClinicId]
  );

  useEffect(() => {
    if (currentClinic?.language) {
      setLang(currentClinic.language);
    }
    if (currentClinic?.plan && PLANS[currentClinic.plan]) {
      setSelectedBillingPlan(currentClinic.plan);
    }
    if (currentClinic?.id) {
      try {
        setLastBackupAt(localStorage.getItem(`clinicflow_last_backup_${currentClinic.id}`) || '');
        const savedStaffPhone = localStorage.getItem(`clinicflow_staff_alert_phone_${currentClinic.id}`);
        setStaffAlertPhone(savedStaffPhone || currentClinic.phone || '');
      } catch (e) {
        setLastBackupAt('');
        setStaffAlertPhone(currentClinic.phone || '');
      }
    }
  }, [currentClinic?.id]);

  const isOwnerAdmin = useMemo(() => {
    if (isDemoMode) return false;
    const uEmail = String(authUser?.email || '').trim().toLowerCase();
    const cEmail = String(currentClinic?.email || '').trim().toLowerCase();
    return OWNER_ADMIN_EMAILS.includes(uEmail) || OWNER_ADMIN_EMAILS.includes(cEmail);
  }, [isDemoMode, authUser?.email, currentClinic?.email]);

  const subscriptionMeta = useMemo(() => {
    if (!currentClinic) {
      return { daysLeft: 14, isExpired: false, isExpiringSoon: false, statusCode: 'trial' };
    }
    const daysLeft = diffDaysStr(todayStr, currentClinic.subscriptionEnd);
    const rawStatus = currentClinic.subscriptionStatus || 'trial';
    const expiredByDate = daysLeft < 0;
    const isSuspended = rawStatus === 'suspended';
    const isExpired = !isOwnerAdmin && !isDemoMode && (isSuspended || rawStatus === 'expired' || expiredByDate);
    const isExpiringSoon = !isExpired && !isOwnerAdmin && daysLeft >= 0 && daysLeft <= 5;
    let statusCode = rawStatus;
    if (isSuspended) statusCode = 'suspended';
    else if (expiredByDate || rawStatus === 'expired') statusCode = 'expired';
    return { daysLeft, isExpired, isExpiringSoon, statusCode };
  }, [currentClinic, todayStr, isOwnerAdmin, isDemoMode]);

  useEffect(() => {
    if (subscriptionMeta.isExpired && activeTab !== 'billing') {
      setActiveTab('billing');
    }
  }, [subscriptionMeta.isExpired, activeTab]);

  const loadOwnerClinics = useCallback(async () => {
    if (!supabase || !isOwnerAdmin) return;
    setAdminLoading(true);
    try {
      const { data, error } = await supabase
        .from('clinics')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        setAdminClinics(data.map(mapClinicFromDb));
      }
    } finally {
      setAdminLoading(false);
    }
  }, [isOwnerAdmin]);

  useEffect(() => {
    if (isOwnerAdmin) {
      loadOwnerClinics();
    }
  }, [isOwnerAdmin, activeTab, loadOwnerClinics]);

  const handleOwnerExtendClinic = async (clinic, daysToAdd) => {
    if (!supabase || !isOwnerAdmin) return;
    const chosenPlan = 'professional';
    const baseDate = clinic.subscriptionEnd >= todayStr ? clinic.subscriptionEnd : todayStr;
    const nextEnd = addDaysStr(baseDate, daysToAdd);

    setAdminBusyId(clinic.id);
    try {
      const { data: row, error } = await supabase
        .from('clinics')
        .update({
          plan: chosenPlan,
          subscription_status: 'active',
          subscription_end: nextEnd,
        })
        .eq('id', clinic.id)
        .select('*')
        .single();

      if (error) {
        notify(
          `تعذر التحديث: تأكد من تشغيل كود SQL الخاص بالمالك (${error.message})`,
          `Update blocked: Run Owner Admin SQL in Supabase first (${error.message})`,
          'error'
        );
        return;
      }

      const mapped = mapClinicFromDb(row);
      setAdminClinics((prev) => prev.map((c) => (c.id === mapped.id ? mapped : c)));
      setStore((prev) => ({
        ...prev,
        clinics: prev.clinics.map((c) => (c.id === mapped.id ? mapped : c)),
      }));
      notify(
        `تم تفعيل وتمديد اشتراك (${mapped.name}) لغاية ${mapped.subscriptionEnd}`,
        `Extended (${mapped.name}) until ${mapped.subscriptionEnd}`
      );
    } finally {
      setAdminBusyId(null);
    }
  };

  const handleOwnerSetCustomDate = async (clinic) => {
    if (!supabase || !isOwnerAdmin) return;
    const targetDate = adminCustomDates[clinic.id] || clinic.subscriptionEnd;
    const chosenPlan = 'professional';
    if (!targetDate) return;
    const nextStatus = targetDate < todayStr ? 'expired' : 'active';

    setAdminBusyId(clinic.id);
    try {
      const { data: row, error } = await supabase
        .from('clinics')
        .update({
          plan: chosenPlan,
          subscription_status: nextStatus,
          subscription_end: targetDate,
        })
        .eq('id', clinic.id)
        .select('*')
        .single();

      if (error) {
        notify(`خطأ: ${error.message}`, `Error: ${error.message}`, 'error');
        return;
      }
      const mapped = mapClinicFromDb(row);
      setAdminClinics((prev) => prev.map((c) => (c.id === mapped.id ? mapped : c)));
      setStore((prev) => ({
        ...prev,
        clinics: prev.clinics.map((c) => (c.id === mapped.id ? mapped : c)),
      }));
      notify(
        `تم تحديث صلاحية (${mapped.name}) إلى ${mapped.subscriptionEnd}`,
        `Updated (${mapped.name}) expiry to ${mapped.subscriptionEnd}`
      );
    } finally {
      setAdminBusyId(null);
    }
  };

  const handleOwnerToggleSuspend = async (clinic) => {
    if (!supabase || !isOwnerAdmin) return;
    const nextStatus = clinic.subscriptionStatus === 'suspended' ? 'active' : 'suspended';
    setAdminBusyId(clinic.id);
    try {
      const { data: row, error } = await supabase
        .from('clinics')
        .update({ subscription_status: nextStatus })
        .eq('id', clinic.id)
        .select('*')
        .single();

      if (error) {
        notify(`خطأ: ${error.message}`, `Error: ${error.message}`, 'error');
        return;
      }
      const mapped = mapClinicFromDb(row);
      setAdminClinics((prev) => prev.map((c) => (c.id === mapped.id ? mapped : c)));
      setStore((prev) => ({
        ...prev,
        clinics: prev.clinics.map((c) => (c.id === mapped.id ? mapped : c)),
      }));
      notify(
        nextStatus === 'suspended' ? `تم إيقاف حساب (${mapped.name})` : `تم إعادة تفعيل (${mapped.name})`,
        nextStatus === 'suspended' ? `Suspended (${mapped.name})` : `Reactivated (${mapped.name})`
      );
    } finally {
      setAdminBusyId(null);
    }
  };

  const sendSuperQiRenewalWhatsApp = (planId = selectedBillingPlan, cycleId = selectedBillingCycle) => {
    if (!currentClinic) return;
    const planObj = PLANS[planId] || PLANS.professional;
    const cycleObj = BILLING_CYCLES.find((c) => c.id === cycleId) || BILLING_CYCLES[0];
    const totalIQD = planObj.priceIQD * cycleObj.months;

    const msg =
      lang === 'ar'
        ? `مرحباً إدارة ClinicFlow Iraq،
أرغب بتفعيل / تجديد اشتراك العيادة عبر سوبر كي (SuperQi):
• اسم العيادة: ${currentClinic.name}
• الطبيب: ${currentClinic.ownerName}
• البريد المسجل: ${currentClinic.email}
• الباقة المطلوبة: ${planObj.nameAr}
• المدة: ${cycleObj.ar}
• المبلغ المحول: ${formatIQD(totalIQD, 'ar')}
• تم التحويل إلى حساب سوبر كي (${SUPER_QI_PAYMENT.qiCardAccount} / ${SUPER_QI_PAYMENT.superQiPhone}) — مرفق صورة إيصال التحويل.`
        : `Hello ClinicFlow Iraq Support,
I would like to activate/renew my clinic subscription via SuperQi:
• Clinic: ${currentClinic.name}
• Doctor: ${currentClinic.ownerName}
• Account Email: ${currentClinic.email}
• Plan: ${planObj.nameEn}
• Duration: ${cycleObj.en}
• Total Amount: ${formatIQD(totalIQD, 'en')}
• Transferred to SuperQi (${SUPER_QI_PAYMENT.qiCardAccount} / ${SUPER_QI_PAYMENT.superQiPhone}) — receipt screenshot attached.`;

    window.open(
      `https://wa.me/${SUPER_QI_PAYMENT.whatsappIntl}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const sendOwnerConfirmationToDoctor = (clinic) => {
    const cleanPhone = formatIraqiWhatsAppPhone(clinic.phone);
    if (!cleanPhone) {
      notify('رقم هاتف العيادة غير صالح لواتساب', 'Invalid clinic WhatsApp number', 'error');
      return;
    }
    const planObj = PLANS[clinic.plan] || PLANS.professional;
    const msg = `مرحباً ${clinic.ownerName}،
تم استلام دفعة سوبر كي وتفعيل اشتراك (${clinic.name}) على منصة ClinicFlow Iraq بنجاح!
• الباقة: ${planObj.nameAr}
• الحالة: اشتراك فعال
• صالح لغاية: ${clinic.subscriptionEnd}

شكراً لثقتكم، ونتمنى لكم دوام التوفيق والنجاح.`;
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  // Derived per-clinic data (Active vs Soft-Deleted Trash Bin)
  const allClinicPatients = useMemo(
    () => (currentClinic ? store.patients.filter((p) => p.clinicId === currentClinic.id) : []),
    [store.patients, currentClinic]
  );

  const clinicPatients = useMemo(
    () => allClinicPatients.filter((p) => !isPatientTrashed(p)),
    [allClinicPatients]
  );

  const trashedPatients = useMemo(
    () =>
      allClinicPatients
        .filter((p) => isPatientTrashed(p))
        .sort((a, b) =>
          String(normalizeClinicalChart(b.clinicalChart).deletedAt).localeCompare(
            String(normalizeClinicalChart(a.clinicalChart).deletedAt)
          )
        ),
    [allClinicPatients]
  );

  const trashedPatientIdsSet = useMemo(
    () => new Set(trashedPatients.map((p) => p.id)),
    [trashedPatients]
  );

  const allClinicAppointments = useMemo(
    () => (currentClinic ? store.appointments.filter((a) => a.clinicId === currentClinic.id) : []),
    [store.appointments, currentClinic]
  );

  const clinicAppointments = useMemo(
    () => allClinicAppointments.filter((a) => !trashedPatientIdsSet.has(a.patientId)),
    [allClinicAppointments, trashedPatientIdsSet]
  );

  const allClinicFollowUps = useMemo(
    () => (currentClinic ? store.followUps.filter((f) => f.clinicId === currentClinic.id) : []),
    [store.followUps, currentClinic]
  );

  const clinicFollowUps = useMemo(
    () => allClinicFollowUps.filter((f) => !trashedPatientIdsSet.has(f.patientId)),
    [allClinicFollowUps, trashedPatientIdsSet]
  );

  const clinicActivities = useMemo(
    () => (currentClinic ? store.activities.filter((ac) => ac.clinicId === currentClinic.id) : []),
    [store.activities, currentClinic]
  );

  const allPatientMap = useMemo(() => {
    const map = {};
    allClinicPatients.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [allClinicPatients]);

  const patientMap = useMemo(() => {
    const map = {};
    clinicPatients.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [clinicPatients]);

  // Live Multi-Doctor Roster for Current Clinic (auto-discovers any doctor saved on patient records too)
  const clinicDoctors = useMemo(() => {
    if (!currentClinic) return [];
    const baseDocs = normalizeDoctorsList(
      currentClinic.doctors,
      currentClinic.ownerName,
      currentClinic.phone
    );
    const knownIds = new Set(baseDocs.map((d) => d.id));
    const knownNames = new Set(baseDocs.map((d) => d.name.trim().toLowerCase()));
    const extraDocs = [];
    const colorKeys = Object.keys(DOCTOR_COLOR_THEMES);

    allClinicPatients.forEach((pt) => {
      const cc = normalizeClinicalChart(pt.clinicalChart);
      if (cc.doctorId && !knownIds.has(cc.doctorId) && cc.doctorName) {
        if (!knownNames.has(cc.doctorName.trim().toLowerCase())) {
          knownIds.add(cc.doctorId);
          knownNames.add(cc.doctorName.trim().toLowerCase());
          extraDocs.push({
            id: cc.doctorId,
            name: cc.doctorName.trim(),
            specialty: cc.department === 'beauty' ? 'تجميل وليزر' : 'طب أسنان',
            sharePercent: 100,
            phone: '',
            color: colorKeys[(baseDocs.length + extraDocs.length) % colorKeys.length],
            isOwner: false,
          });
        }
      }
    });

    return [...baseDocs, ...extraDocs];
  }, [currentClinic, allClinicPatients]);

  const doctorMap = useMemo(() => {
    const map = {};
    clinicDoctors.forEach((d) => {
      map[d.id] = d;
    });
    return map;
  }, [clinicDoctors]);

  const logActivity = async (clinicId, textAr, textEn) => {
    const tempEntry = {
      id: 'act_' + Date.now(),
      clinicId,
      textAr,
      textEn,
      timestamp: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      activities: [tempEntry, ...prev.activities.slice(0, 39)],
    }));

    if (supabase && !isDemoMode && authUser) {
      await supabase.from('activities').insert({
        clinic_id: clinicId,
        text_ar: textAr,
        text_en: textEn,
      });
    }
  };

  const getPaymentMeta = (patient) => {
    const total = Number(patient?.totalAmount) || 0;
    const paid = Number(patient?.paidAmount) || 0;
    const remaining = Math.max(0, total - paid);
    if (total === 0 && paid === 0) {
      return {
        total,
        paid,
        remaining,
        code: 'none',
        ar: 'بدون رصيد',
        en: 'No Balance',
        cls: 'bg-slate-100 text-slate-600 border-slate-200',
      };
    }
    if (remaining === 0 && total > 0) {
      return {
        total,
        paid,
        remaining: 0,
        code: 'paid',
        ar: 'مدفوع بالكامل',
        en: 'Paid in Full',
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    }
    if (paid === 0 && total > 0) {
      return {
        total,
        paid,
        remaining,
        code: 'unpaid',
        ar: 'غير مدفوع',
        en: 'Unpaid',
        cls: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    }
    return {
      total,
      paid,
      remaining,
      code: 'partial',
      ar: 'دفعة جزئية',
      en: 'Partial Payment',
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
    };
  };

  // =====================================================================
  // AUTHENTICATION HANDLERS (SUPABASE CLOUD AUTH + DEMO TRIAL)
  // =====================================================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    const emailClean = loginForm.email.trim().toLowerCase();
    if (!emailClean || !loginForm.password) {
      setAuthError(t('يرجى إدخال البريد الإلكتروني وكلمة المرور', 'Please enter your email and password'));
      return;
    }

    if (!supabase) {
      setAuthError(t('الاتصال السحابي غير مفعل', 'Cloud connection not configured'));
      return;
    }

    setAuthBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailClean,
        password: loginForm.password,
      });
      if (error) {
        const msg = String(error.message || '');
        if (msg.toLowerCase().includes('email not confirmed')) {
          setAuthError(
            t(
              'يرجى تأكيد البريد الإلكتروني أو إيقاف خيار (Confirm email) من إعدادات Supabase Authentication.',
              'Email not confirmed yet. Confirm via email or turn OFF "Confirm email" in Supabase -> Authentication -> Providers -> Email.'
            )
          );
        } else {
          setAuthError(
            t(
              'البريد الإلكتروني أو كلمة المرور غير صحيحة. إذا لم تسجل عيادتك بعد اضغط (سجل عيادتك مجاناً).',
              'Invalid email or password. If you have not registered your cloud clinic yet, click Register Free.'
            )
          );
        }
        return;
      }
      if (data?.user) {
        setIsDemoMode(false);
        setAuthUser(data.user);
        await loadCloudClinicData(data.user);
        setActiveTab('dashboard');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    const emailClean = regForm.email.trim().toLowerCase();
    if (!regForm.name.trim() || !regForm.ownerName.trim() || !regForm.phone.trim() || !emailClean) {
      setAuthError(t('يرجى ملء جميع الحقول المطلوبة', 'Please fill in all required fields'));
      return;
    }
    if (regForm.password.length < 6) {
      setAuthError(t('يجب أن تتكون كلمة المرور من 6 أحرف أو أرقام على الأقل', 'Password must be at least 6 characters'));
      return;
    }

    setAuthBusy(true);
    try {
      const meta = {
        clinic_name: regForm.name.trim(),
        owner_name: regForm.ownerName.trim(),
        phone: normalizeDigits(regForm.phone).trim(),
        city: regForm.city,
        preferred_language: regForm.language,
      };
      pendingRegMetaRef.current = meta;

      const { data, error } = await supabase.auth.signUp({
        email: emailClean,
        password: regForm.password,
        options: {
          data: meta,
        },
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      if (data?.user && !data?.session) {
        setAuthSuccess(
          t(
            'تم إنشاء الحساب! يرجى فتح بريدك الإلكتروني لتأكيد الحساب (أو إيقاف Confirm email من Supabase للدخول الفوري).',
            'Account created! Please check your email inbox to confirm (or turn off "Confirm email" in Supabase Auth for instant sign-in).'
          )
        );
        setAuthMode('login');
        setLoginForm({ email: emailClean, password: regForm.password });
        return;
      }

      if (data?.user && data?.session) {
        setIsDemoMode(false);
        setAuthUser(data.user);
        await loadCloudClinicData(data.user);
        setLang(regForm.language);
        setActiveTab('dashboard');
        notify('تم إنشاء حساب العيادة السحابي بنجاح!', 'Cloud clinic created and synced!');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    const emailClean = resetForm.email.trim().toLowerCase();
    if (!emailClean) {
      setAuthError(t('يرجى إدخال البريد الإلكتروني', 'Please enter your clinic email'));
      return;
    }
    setAuthBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(emailClean, {
        redirectTo: window.location.origin,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      setAuthSuccess(
        t(
          'تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.',
          'Password reset link sent to your email address.'
        )
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDemoLogin = () => {
    setIsDemoMode(true);
    try {
      const cached = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) || 'null');
      if (cached && Array.isArray(cached.clinics) && cached.clinics.length > 0) {
        setStore({ ...cached, sessionClinicId: cached.clinics[0].id });
      } else {
        setStore(createDemoDataset());
      }
    } catch (e) {
      setStore(createDemoDataset());
    }
    setActiveTab('dashboard');
  };

  const handleLogout = async () => {
    if (supabase && !isDemoMode) {
      await supabase.auth.signOut();
    }
    setIsDemoMode(false);
    setAuthUser(null);
    setSelectedPatientId(null);
    setStore({
      clinics: [],
      patients: [],
      appointments: [],
      followUps: [],
      activities: [],
      sessionClinicId: null,
    });
  };

  // =====================================================================
  // PATIENT CRUD + IQD PAYMENTS (CLOUD SYNCED)
  // =====================================================================
  const openAddPatient = (defaultDept = null, preselectedDocId = null) => {
    if (subscriptionMeta.isExpired) {
      setActiveTab('billing');
      notify('انتهى الاشتراك الحالي — يرجى التجديد عبر سوبر كي للمتابعة', 'Subscription expired — please renew via SuperQi', 'error');
      return;
    }
    const chosenDept = defaultDept || (activeTab === 'beauty_patients' ? 'beauty' : 'dental');
    const defaultDocId =
      preselectedDocId ||
      (patientDoctorFilter !== 'all' ? patientDoctorFilter : null) ||
      (revenueSelectedDoctorId !== 'all' ? revenueSelectedDoctorId : null) ||
      clinicDoctors[0]?.id ||
      'doc_owner';

    setPatientModal({
      mode: 'add',
      aptConflictError: '',
      data: {
        department: chosenDept,
        doctorId: defaultDocId,
        fullName: '',
        phone: '',
        email: '',
        dob: '',
        gender: '',
        totalAmount: '',
        paidAmount: '',
        notes: '',
        scheduleNow: true,
        aptDate: todayStr,
        aptTime: '16:00',
        aptDuration: currentClinic?.defaultDuration || 30,
        aptReason: chosenDept === 'beauty' ? 'جلسة فيلر / بوتوكس' : 'كشف واستشارة',
      },
    });
  };

  const openEditPatient = (patient) => {
    const cc = normalizeClinicalChart(patient.clinicalChart);
    const assignedDoc = resolvePatientDoctor(patient, clinicDoctors);
    const nextExistingApt = clinicAppointments
      .filter((a) => a.patientId === patient.id && a.status !== 'cancelled' && a.status !== 'missed' && a.date >= todayStr)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];

    setPatientModal({
      mode: 'edit',
      aptConflictError: '',
      data: {
        ...patient,
        department: cc.department || 'dental',
        doctorId: assignedDoc.id,
        totalAmount: String(patient.totalAmount || 0),
        paidAmount: String(patient.paidAmount || 0),
        scheduleNow: false,
        existingNextApt: nextExistingApt || null,
        aptDate: nextExistingApt?.date || todayStr,
        aptTime: nextExistingApt?.time || '16:00',
        aptDuration: nextExistingApt?.duration || currentClinic?.defaultDuration || 30,
        aptReason: nextExistingApt?.type || (cc.department === 'beauty' ? 'جلسة فيلر / بوتوكس' : 'كشف واستشارة'),
      },
    });
  };

  const handleSavePatient = async (e) => {
    e.preventDefault();
    if (!currentClinic || !patientModal) return;
    const d = patientModal.data;
    if (!d.fullName.trim() || !d.phone.trim()) {
      notify('يرجى إدخال اسم المريض ورقم الهاتف', 'Please enter patient name and phone', 'error');
      return;
    }

    // If user checked "Book / Add Appointment right here", check time conflict first so it's clean & safe
    if (d.scheduleNow) {
      if (!d.aptDate || !d.aptTime || !(d.aptReason || '').trim()) {
        setPatientModal((prev) => ({
          ...prev,
          aptConflictError: t('يرجى تحديد تاريخ ووقت الموعد وسبب الموعد', 'Please select appointment date, time, and reason'),
        }));
        return;
      }
      const startMin = timeToMinutes(d.aptTime);
      const endMin = startMin + (Number(d.aptDuration) || 30);
      const conflict = clinicAppointments.find((a) => {
        if (a.date !== d.aptDate) return false;
        if (a.status === 'cancelled' || a.status === 'missed') return false;
        const aStart = timeToMinutes(a.time);
        const aEnd = aStart + (Number(a.duration) || 30);
        return startMin < aEnd && endMin > aStart;
      });
      if (conflict) {
        const cName = patientMap[conflict.patientId]?.fullName || '';
        setPatientModal((prev) => ({
          ...prev,
          aptConflictError: t(
            `هذا الوقت محجوز للمريض (${cName}) الساعة ${formatTime12h(conflict.time, 'ar')} — اختر وقتاً آخر`,
            `Time conflict with (${cName}) at ${formatTime12h(conflict.time, 'en')} — pick another slot`
          ),
        }));
        return;
      }
    }

    const totalAmount = parseIQDNumber(d.totalAmount);
    const paidAmount = parseIQDNumber(d.paidAmount);
    setSavingBusy(true);

    try {
      let savedPatientId = d.id || null;
      const chosenDept = d.department === 'beauty' ? 'beauty' : 'dental';
      const chosenDoc = doctorMap[d.doctorId] || clinicDoctors[0] || { id: 'doc_owner', name: currentClinic.ownerName || 'الطبيب المالك' };

      if (patientModal.mode === 'add') {
        const initialChart = {
          ...getEmptyClinicalChart(chosenDept, chosenDoc.id, chosenDoc.name),
          paymentLogs:
            paidAmount > 0
              ? [
                  {
                    id: 'pay_' + Date.now(),
                    date: todayStr,
                    amount: paidAmount,
                    doctorId: chosenDoc.id,
                    doctorName: chosenDoc.name,
                    note: 'دفعة أولى عند التسجيل',
                  },
                ]
              : [],
        };
        if (supabase && !isDemoMode) {
          const { data: row, error } = await supabase
            .from('patients')
            .insert({
              clinic_id: currentClinic.id,
              full_name: d.fullName.trim(),
              phone: normalizeDigits(d.phone).trim(),
              email: (d.email || '').trim(),
              dob: d.dob || '',
              gender: d.gender || '',
              total_amount_iqd: totalAmount,
              paid_amount_iqd: paidAmount,
              notes: (d.notes || '').trim(),
              clinical_chart: initialChart,
              registration_date: todayStr,
            })
            .select('*')
            .single();

          if (error) {
            notify(`خطأ في الحفظ السحابي: ${formatCloudErrorMessage(error, 'ar')}`, `Cloud save error: ${formatCloudErrorMessage(error, 'en')}`, 'error');
            return;
          }
          const mapped = mapPatientFromDb(row);
          savedPatientId = mapped.id;
          setStore((prev) => ({
            ...prev,
            patients: [mapped, ...prev.patients.filter((p) => p.id !== mapped.id)],
          }));
        } else {
          const newP = {
            id: 'p_' + Date.now(),
            clinicId: currentClinic.id,
            fullName: d.fullName.trim(),
            phone: normalizeDigits(d.phone).trim(),
            email: (d.email || '').trim(),
            dob: d.dob || '',
            gender: d.gender || '',
            registrationDate: todayStr,
            totalAmount,
            paidAmount,
            notes: (d.notes || '').trim(),
            clinicalChart: initialChart,
          };
          savedPatientId = newP.id;
          setStore((prev) => ({ ...prev, patients: [newP, ...prev.patients] }));
        }
        await logActivity(
          currentClinic.id,
          `تمت إضافة مريض جديد: ${d.fullName.trim()}`,
          `Added new patient: ${d.fullName.trim()}`
        );
      } else {
        const prevPatient = allPatientMap[d.id];
        const prevPaid = Number(prevPatient?.paidAmount) || 0;
        const prevChart = normalizeClinicalChart(prevPatient?.clinicalChart || d.clinicalChart);
        const deltaPaid = paidAmount - prevPaid;
        const nextLogs =
          deltaPaid !== 0
            ? [
                ...(prevChart.paymentLogs || []),
                {
                  id: 'pay_' + Date.now(),
                  date: todayStr,
                  amount: deltaPaid,
                  doctorId: chosenDoc.id,
                  doctorName: chosenDoc.name,
                  note: deltaPaid > 0 ? 'تحديث دفعة مالية' : 'تعديل رصيد مدفوع',
                },
              ]
            : prevChart.paymentLogs || [];
        const updatedChart = {
          ...prevChart,
          department: chosenDept,
          doctorId: chosenDoc.id,
          doctorName: chosenDoc.name,
          paymentLogs: nextLogs,
        };
        if (supabase && !isDemoMode) {
          const { data: row, error } = await supabase
            .from('patients')
            .update({
              full_name: d.fullName.trim(),
              phone: normalizeDigits(d.phone).trim(),
              email: (d.email || '').trim(),
              dob: d.dob || '',
              gender: d.gender || '',
              total_amount_iqd: totalAmount,
              paid_amount_iqd: paidAmount,
              notes: (d.notes || '').trim(),
              clinical_chart: updatedChart,
            })
            .eq('id', d.id)
            .select('*')
            .single();

          if (error) {
            notify(`خطأ في التحديث: ${error.message}`, `Update error: ${error.message}`, 'error');
            return;
          }
          const mapped = mapPatientFromDb(row);
          savedPatientId = mapped.id;
          setStore((prev) => ({
            ...prev,
            patients: prev.patients.map((p) => (p.id === mapped.id ? mapped : p)),
          }));
        } else {
          setStore((prev) => ({
            ...prev,
            patients: prev.patients.map((p) =>
              p.id === d.id
                ? {
                    ...p,
                    fullName: d.fullName.trim(),
                    phone: normalizeDigits(d.phone).trim(),
                    email: (d.email || '').trim(),
                    dob: d.dob || '',
                    gender: d.gender || '',
                    totalAmount,
                    paidAmount,
                    notes: (d.notes || '').trim(),
                    clinicalChart: updatedChart,
                  }
                : p
            ),
          }));
        }
      }

      // Create the linked appointment right away if scheduleNow is toggled ON
      if (d.scheduleNow && savedPatientId) {
        if (supabase && !isDemoMode) {
          const { data: aRow, error: aErr } = await supabase
            .from('appointments')
            .insert({
              clinic_id: currentClinic.id,
              patient_id: savedPatientId,
              appointment_date: d.aptDate,
              appointment_time: d.aptTime,
              duration_minutes: Number(d.aptDuration) || 30,
              appointment_type: d.aptReason.trim(),
              status: 'scheduled',
              notes: '',
            })
            .select('*')
            .single();

          if (!aErr && aRow) {
            const mappedA = mapAptFromDb(aRow);
            setStore((prev) => ({
              ...prev,
              appointments: [...prev.appointments.filter((x) => x.id !== mappedA.id), mappedA],
            }));
          }
        } else {
          const localApt = {
            id: 'apt_' + (Date.now() + 1),
            clinicId: currentClinic.id,
            patientId: savedPatientId,
            date: d.aptDate,
            time: d.aptTime,
            duration: Number(d.aptDuration) || 30,
            type: d.aptReason.trim(),
            status: 'scheduled',
            notes: '',
          };
          setStore((prev) => ({ ...prev, appointments: [...prev.appointments, localApt] }));
        }
        notify(
          `تم حفظ المريض وتثبيت موعده (${d.aptReason.trim()}) يوم ${d.aptDate} الساعة ${formatTime12h(d.aptTime, 'ar')}`,
          `Saved patient & scheduled (${d.aptReason.trim()}) on ${d.aptDate} at ${formatTime12h(d.aptTime, 'en')}`
        );
      } else {
        notify('تم حفظ بيانات المريض بنجاح', 'Patient saved & synced');
      }

      setPatientModal(null);
    } finally {
      setSavingBusy(false);
    }
  };

  const openPatientChartTab = useCallback((patientOrId, targetTab = null) => {
    const pid = typeof patientOrId === 'string' ? patientOrId : patientOrId?.id;
    if (!pid) return;
    desiredPatientTabRef.current = targetTab;
    setSelectedPatientId(pid);
    if (targetTab) {
      setPatientDetailTab(targetTab);
    }
  }, []);

  const openPrintReceipt = useCallback(
    (patient, appointment = null, specificPaymentAmount = null, overrideTotals = null) => {
      if (!patient || !currentClinic) return;
      const livePt = patientMap[patient.id] || patient;
      const cc = normalizeClinicalChart(livePt.clinicalChart);
      const assignedDoc = resolvePatientDoctor(livePt, clinicDoctors);
      const logs = Array.isArray(cc.paymentLogs) ? cc.paymentLogs : [];
      const latestPositiveLog = logs
        .slice()
        .reverse()
        .find((l) => Number(l?.amount) > 0);

      const ptAptsSorted = clinicAppointments
        .filter((a) => a.patientId === livePt.id)
        .slice()
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      const nextUpcomingApt =
        ptAptsSorted.find((a) => a.date >= todayStr && a.status !== 'cancelled' && a.status !== 'missed') || null;
      const pastApts = ptAptsSorted.filter((a) => a.date < todayStr || a.status === 'completed');
      const lastPastApt = pastApts.length > 0 ? pastApts[pastApts.length - 1] : null;
      const linkedApt = appointment || nextUpcomingApt || lastPastApt || null;

      const autoServiceParts = [];
      if (linkedApt?.type) autoServiceParts.push(linkedApt.type);
      const casesSummary = summarizeClinicalChartForCsv(livePt.clinicalChart, lang);
      if (casesSummary) autoServiceParts.push(casesSummary);
      if (autoServiceParts.length === 0 && (livePt.notes || '').trim()) {
        autoServiceParts.push(livePt.notes.trim());
      }
      const defaultServiceDesc =
        autoServiceParts.join(' — ') ||
        (cc.department === 'beauty'
          ? lang === 'ar'
            ? 'جلسة تجميل وعناية بالبشرة'
            : 'Aesthetic & Laser Treatment'
          : lang === 'ar'
          ? 'علاج ومراجعة طب أسنان'
          : 'Dental Treatment & Care');

      const totalVal =
        overrideTotals?.total !== undefined ? Number(overrideTotals.total) || 0 : Number(livePt.totalAmount) || 0;
      const paidVal =
        overrideTotals?.paid !== undefined ? Number(overrideTotals.paid) || 0 : Number(livePt.paidAmount) || 0;
      const todayPayVal =
        specificPaymentAmount !== null
          ? Number(specificPaymentAmount) || 0
          : latestPositiveLog && latestPositiveLog.date === todayStr
          ? Number(latestPositiveLog.amount) || 0
          : paidVal;

      const last4 =
        String(livePt.phone || '')
          .replace(/\D/g, '')
          .slice(-4) || String(Date.now()).slice(-4);

      setReceiptModal({
        patientId: livePt.id,
        receiptNo: `RC-${todayStr.replace(/-/g, '')}-${last4}`,
        issueDate: todayStr,
        paperSize: 'a5', // 'a5' (Standard Clinic A5/A4) | 'thermal80' (80mm Cashier POS Roll)
        paymentMethod: lang === 'ar' ? 'نقدي (Cash)' : 'Cash',
        patientName: livePt.fullName || '',
        patientPhone: livePt.phone || '',
        doctorName: assignedDoc?.name || currentClinic.ownerName || '',
        doctorSpecialty: assignedDoc?.specialty || '',
        serviceDescription: defaultServiceDesc,
        thisPaymentIQD: String(todayPayVal),
        totalAmountIQD: String(totalVal),
        paidAmountIQD: String(paidVal),
        nextAptText: nextUpcomingApt
          ? `${nextUpcomingApt.date} (${formatTime12h(nextUpcomingApt.time, lang)}) — ${nextUpcomingApt.type}`
          : '',
        footerNote:
          lang === 'ar'
            ? 'شكراً لثقتكم بعيادتنا — نتمنى لكم دوام الصحة والعافية والابتسامة الجميلة.'
            : 'Thank you for trusting our clinic — wishing you lasting health and a bright smile.',
      });
    },
    [currentClinic, patientMap, clinicDoctors, clinicAppointments, lang, todayStr]
  );

  const handlePrintReceiptNow = () => {
    if (!receiptModal || !currentClinic) return;
    const isAr = lang === 'ar';
    const isThermal = receiptModal.paperSize === 'thermal80';
    const totalIQD = parseIQDNumber(receiptModal.totalAmountIQD);
    const paidIQD = parseIQDNumber(receiptModal.paidAmountIQD);
    const remIQD = Math.max(0, totalIQD - paidIQD);
    const thisPayIQD = parseIQDNumber(receiptModal.thisPaymentIQD);

    const cityObj = IRAQI_CITIES.find((c) => c.value === currentClinic.city);
    const cityLabel = isAr ? cityObj?.ar || currentClinic.city : cityObj?.en || currentClinic.city;
    const fullAddress = currentClinic.address ? `${cityLabel} — ${currentClinic.address}` : cityLabel;

    const esc = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const pageSizeCss = isThermal ? '80mm auto' : 'A5 portrait';
    const containerMaxW = isThermal ? '74mm' : '138mm';

    const htmlDoc = `<!DOCTYPE html>
<html lang="${isAr ? 'ar' : 'en'}" dir="${isAr ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <title>${esc(currentClinic.name)} - ${esc(receiptModal.receiptNo)}</title>
  <style>
    @page { size: ${pageSizeCss}; margin: ${isThermal ? '3mm' : '8mm'}; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body {
      font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: ${isThermal ? '2mm' : '4mm'};
      direction: ${isAr ? 'rtl' : 'ltr'};
    }
    .receipt-box {
      max-width: ${containerMaxW};
      margin: 0 auto;
      border: ${isThermal ? '1px dashed #334155' : '2px solid #0f2942'};
      border-radius: ${isThermal ? '6px' : '14px'};
      padding: ${isThermal ? '8px' : '16px 18px'};
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #0f2942;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .clinic-title {
      font-size: ${isThermal ? '15px' : '20px'};
      font-weight: 800;
      color: #0f2942;
      margin: 0 0 3px 0;
    }
    .clinic-sub {
      font-size: ${isThermal ? '10.5px' : '12px'};
      color: #334155;
      margin: 2px 0;
    }
    .badge-title {
      display: inline-block;
      margin-top: 6px;
      padding: 3px 12px;
      border-radius: 999px;
      background: #0f2942;
      color: #ffffff;
      font-size: ${isThermal ? '11px' : '12.5px'};
      font-weight: 800;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: ${isThermal ? '1fr' : '1fr 1fr'};
      gap: 6px 12px;
      font-size: ${isThermal ? '11px' : '12px'};
      margin-bottom: 12px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 9px 11px;
    }
    .meta-row { display: flex; justify-content: space-between; gap: 6px; }
    .meta-label { color: #64748b; font-weight: 600; }
    .meta-val { color: #0f172a; font-weight: 800; }
    .service-box {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 9px 11px;
      margin-bottom: 12px;
      font-size: ${isThermal ? '11px' : '12.5px'};
    }
    .service-label { font-size: 11px; color: #64748b; font-weight: 700; margin-bottom: 3px; }
    .service-text { font-weight: 700; color: #0f2942; line-height: 1.45; }
    table.money-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: ${isThermal ? '11.5px' : '13px'};
    }
    table.money-table td {
      padding: 7px 9px;
      border: 1px solid #cbd5e1;
    }
    table.money-table tr.highlight-paid {
      background: #ecfdf5;
      font-weight: 800;
      color: #065f46;
    }
    table.money-table tr.highlight-rem {
      background: ${remIQD > 0 ? '#fffbeb' : '#f8fafc'};
      font-weight: 800;
      color: ${remIQD > 0 ? '#92400e' : '#0f172a'};
    }
    .next-apt {
      font-size: ${isThermal ? '10.5px' : '11.5px'};
      background: #f0fdfa;
      border: 1px solid #99f6e4;
      color: #115e59;
      padding: 7px 10px;
      border-radius: 8px;
      font-weight: 700;
      margin-bottom: 10px;
    }
    .sig-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 14px;
      padding-top: 10px;
      border-top: 1px dashed #94a3b8;
      font-size: ${isThermal ? '10px' : '11.5px'};
      color: #475569;
    }
    .footer-note {
      text-align: center;
      font-size: ${isThermal ? '10px' : '11px'};
      color: #475569;
      margin-top: 10px;
    }
  </style>
</head>
<body>
  <div class="receipt-box">
    <div class="header">
      <h1 class="clinic-title">🦷 ${esc(currentClinic.name)}</h1>
      <div class="clinic-sub">${esc(receiptModal.doctorName)}${
      receiptModal.doctorSpecialty ? ` — ${esc(receiptModal.doctorSpecialty)}` : ''
    }</div>
      <div class="clinic-sub">📍 ${esc(fullAddress)} | 📞 <span dir="ltr">${esc(currentClinic.phone)}</span></div>
      <div class="badge-title">${isAr ? 'وصل قبض وكشف حساب مريض' : 'Official Patient Payment Receipt'}</div>
    </div>

    <div class="meta-grid">
      <div class="meta-row"><span class="meta-label">${isAr ? 'اسم المريض:' : 'Patient:'}</span><span class="meta-val">${esc(
      receiptModal.patientName
    )}</span></div>
      <div class="meta-row"><span class="meta-label">${isAr ? 'رقم الوصل:' : 'Receipt #:'}</span><span class="meta-val" dir="ltr">${esc(
      receiptModal.receiptNo
    )}</span></div>
      <div class="meta-row"><span class="meta-label">${isAr ? 'هاتف المريض:' : 'Phone:'}</span><span class="meta-val" dir="ltr">${esc(
      receiptModal.patientPhone
    )}</span></div>
      <div class="meta-row"><span class="meta-label">${isAr ? 'التاريخ:' : 'Date:'}</span><span class="meta-val" dir="ltr">${esc(
      receiptModal.issueDate
    )}</span></div>
      <div class="meta-row"><span class="meta-label">${isAr ? 'الطبيب المعالج:' : 'Doctor:'}</span><span class="meta-val">${esc(
      receiptModal.doctorName
    )}</span></div>
      <div class="meta-row"><span class="meta-label">${isAr ? 'طريقة الدفع:' : 'Method:'}</span><span class="meta-val">${esc(
      receiptModal.paymentMethod
    )}</span></div>
    </div>

    <div class="service-box">
      <div class="service-label">${isAr ? 'تفاصيل الإجراء العلاجي / الخدمة:' : 'Treatment / Procedure Details:'}</div>
      <div class="service-text">${esc(receiptModal.serviceDescription)}</div>
    </div>

    <table class="money-table">
      <tbody>
        <tr>
          <td><strong>${isAr ? 'المبلغ الكلي للعلاج (Total Cost)' : 'Total Treatment Cost'}</strong></td>
          <td style="text-align:${isAr ? 'left' : 'right'};font-weight:800;">${esc(formatIQD(totalIQD, lang))}</td>
        </tr>
        ${
          thisPayIQD > 0
            ? `<tr class="highlight-paid">
          <td>${isAr ? 'الدفعة المستلمة بهذا الوصل (Received Now)' : 'Amount Received Now'}</td>
          <td style="text-align:${isAr ? 'left' : 'right'};">${esc(formatIQD(thisPayIQD, lang))}</td>
        </tr>`
            : ''
        }
        <tr>
          <td><strong>${isAr ? 'إجمالي المبلغ المدفوع (Total Paid)' : 'Total Paid to Date'}</strong></td>
          <td style="text-align:${isAr ? 'left' : 'right'};font-weight:800;color:#047857;">${esc(
      formatIQD(paidIQD, lang)
    )}</td>
        </tr>
        <tr class="highlight-rem">
          <td>${isAr ? 'المبلغ المتبقي بذمة المريض (Remaining)' : 'Remaining Balance Due'}</td>
          <td style="text-align:${isAr ? 'left' : 'right'};">${esc(formatIQD(remIQD, lang))}</td>
        </tr>
      </tbody>
    </table>

    ${
      receiptModal.nextAptText
        ? `<div class="next-apt">📅 ${isAr ? 'الموعد القادم:' : 'Next Appointment:'} ${esc(
            receiptModal.nextAptText
          )}</div>`
        : ''
    }

    <div class="sig-row">
      <div>${isAr ? 'توقيع وختم العيادة: ________________' : 'Clinic Stamp & Signature: ____________'}</div>
      <div dir="ltr">${esc(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }))}</div>
    </div>

    ${receiptModal.footerNote ? `<div class="footer-note">${esc(receiptModal.footerNote)}</div>` : ''}
  </div>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(htmlDoc);
      doc.close();
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (err) {
          const w = window.open('', '_blank');
          if (w) {
            w.document.write(htmlDoc);
            w.document.close();
            w.focus();
            w.print();
          }
        }
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 4000);
      }, 250);
    }
    logActivity(
      currentClinic.id,
      `طباعة وصل قبض (${receiptModal.receiptNo}) للمريض ${receiptModal.patientName}`,
      `Printed receipt (${receiptModal.receiptNo}) for ${receiptModal.patientName}`
    );
  };

  // Universal 1-Tap Quick Controls (Edit Info + Edit Payments + Print Receipt) for every screen & card
  const renderQuickPatientControls = (pt, apt = null, compact = false) => {
    if (!pt) return null;
    const pay = getPaymentMeta(pt);
    return (
      <div className="inline-flex flex-wrap items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => openEditPatient(pt)}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-[11px] font-bold shadow-sm transition"
          title={t('تعديل اسم ورقم ومعلومات المريض', 'Edit Patient Name, Phone & Info')}
        >
          <Edit3 className="w-3 h-3 text-slate-600 shrink-0" />
          <span>{compact ? t('بيانات', 'Info') : t('تعديل البيانات', 'Edit Info')}</span>
        </button>

        <button
          type="button"
          onClick={() => openPatientChartTab(pt.id, 'payments')}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-[11px] font-extrabold shadow-sm transition"
          title={t('تعديل المبلغ الكلي والمدفوع للمريض', 'Adjust Patient Total & Paid IQD')}
        >
          <Wallet className="w-3 h-3 text-amber-700 shrink-0" />
          <span>
            {compact
              ? t('الدفعات', 'Pay')
              : pay.remaining > 0
              ? `${t('الدفعات', 'Pay')} (${formatIQD(pay.remaining, lang)})`
              : t('الدفعات ✓', 'Payments ✓')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => openPrintReceipt(pt, apt)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0f2942] hover:bg-[#163a5c] text-white text-[11px] font-extrabold shadow-sm transition"
          title={t('إصدار وطباعة وصل قبض للمريض مباشرة', 'Print Official Clinic Receipt')}
        >
          <Printer className="w-3 h-3 text-teal-300 shrink-0" />
          <span>{t('وصل', 'Receipt')}</span>
        </button>
      </div>
    );
  };

  useEffect(() => {
    if (!selectedPatientId) return;
    const pt = patientMap[selectedPatientId];
    if (pt) {
      const chart = normalizeClinicalChart(pt.clinicalChart);
      setClinicalDraft(chart);
      setFinancialEditDraft({
        totalAmount: String(Number(pt.totalAmount) || 0),
        paidAmount: String(Number(pt.paidAmount) || 0),
        notes: pt.notes || '',
      });
      setPaymentAddAmount('');
      if (desiredPatientTabRef.current) {
        setPatientDetailTab(desiredPatientTabRef.current);
        desiredPatientTabRef.current = null;
      } else if (chart.department === 'beauty') setPatientDetailTab('beauty');
      else if (chart.endoCases.length > 0) setPatientDetailTab('endo');
      else if (chart.prosthoCases.length > 0) setPatientDetailTab('prostho');
      else if (chart.ortho?.active) setPatientDetailTab('ortho');
      else setPatientDetailTab('endo');
    }
  }, [selectedPatientId]);

  const handleSaveClinicalChart = async (patient, nextChartOverride = null) => {
    if (!currentClinic || !patient) return;
    const chartToSave = normalizeClinicalChart(nextChartOverride || clinicalDraft);
    const nextTotal = parseIQDNumber(financialEditDraft.totalAmount);
    const nextPaid = parseIQDNumber(financialEditDraft.paidAmount);
    const nextNotes = (financialEditDraft.notes ?? patient.notes ?? '').trim();
    setClinicalDraft(chartToSave);

    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patient.id
          ? {
              ...p,
              clinicalChart: chartToSave,
              totalAmount: nextTotal,
              paidAmount: nextPaid,
              notes: nextNotes,
            }
          : p
      ),
    }));

    if (supabase && !isDemoMode) {
      setClinicalSaving(true);
      try {
        const { error } = await supabase
          .from('patients')
          .update({
            clinical_chart: chartToSave,
            total_amount_iqd: nextTotal,
            paid_amount_iqd: nextPaid,
            notes: nextNotes,
          })
          .eq('id', patient.id);

        if (error) {
          if (String(error.message || '').includes('clinical_chart')) {
            notify(
              'يرجى تشغيل سطر SQL الخاص بالسجل السريري في Supabase أولاً (انسخه من زر نسخ SQL بالأسفل)',
              'Run the 1-line Clinical Records SQL in Supabase first (click Copy Clinical SQL below)',
              'error'
            );
          } else {
            notify(`خطأ في حفظ الملف السريري: ${error.message}`, `Clinical save error: ${error.message}`, 'error');
          }
          return;
        }
      } finally {
        setClinicalSaving(false);
      }
    }

    await logActivity(
      currentClinic.id,
      `تحديث السجل السريري التخصصي للمريض: ${patient.fullName}`,
      `Updated specialty clinical chart for: ${patient.fullName}`
    );
    notify('تم حفظ السجل السريري والتجميلي (عصب / تركيبات / تقويم / تجميل) سحابياً!', 'Clinical & Beauty chart saved & synced!');
  };

  const handleRecordInstallment = async (patient) => {
    const addVal = parseIQDNumber(paymentAddAmount);
    if (!addVal || !currentClinic) return;
    const basePaid = parseIQDNumber(financialEditDraft.paidAmount ?? patient.paidAmount);
    const newPaid = basePaid + addVal;

    const assignedDoc =
      doctorMap[clinicalDraft.doctorId] || resolvePatientDoctor(patient, clinicDoctors);
    const baseChart = normalizeClinicalChart(clinicalDraft || patient.clinicalChart);
    const newLogEntry = {
      id: 'pay_' + Date.now(),
      date: todayStr,
      amount: addVal,
      doctorId: assignedDoc.id,
      doctorName: assignedDoc.name,
      note: 'دفعة قسط',
    };
    const nextChart = {
      ...baseChart,
      doctorId: assignedDoc.id,
      doctorName: assignedDoc.name,
      paymentLogs: [...(baseChart.paymentLogs || []), newLogEntry],
    };

    setClinicalDraft(nextChart);
    setFinancialEditDraft((prev) => ({ ...prev, paidAmount: String(newPaid) }));
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patient.id ? { ...p, paidAmount: newPaid, clinicalChart: nextChart } : p
      ),
    }));
    setPaymentAddAmount('');

    if (supabase && !isDemoMode) {
      const { error } = await supabase
        .from('patients')
        .update({ paid_amount_iqd: newPaid, clinical_chart: nextChart })
        .eq('id', patient.id);
      if (error) {
        notify(`خطأ في حفظ الدفعة: ${formatCloudErrorMessage(error, 'ar')}`, `Payment sync error: ${formatCloudErrorMessage(error, 'en')}`, 'error');
        return;
      }
    }

    await logActivity(
      currentClinic.id,
      `استلام دفعة ${formatIQD(addVal, 'ar')} من ${patient.fullName} (${assignedDoc.name})`,
      `Recorded payment of ${formatIQD(addVal, 'en')} from ${patient.fullName} (${assignedDoc.name})`
    );
    notify('تم تسجيل الدفعة وإضافتها لإيرادات الطبيب فوراً!', 'Payment recorded & added to doctor revenues!');
  };

  const handleSavePatientFinancials = async (patient) => {
    if (!patient || !currentClinic) return;
    const nextTotal = parseIQDNumber(financialEditDraft.totalAmount);
    const nextPaid = parseIQDNumber(financialEditDraft.paidAmount);
    const nextNotes = (financialEditDraft.notes ?? '').trim();

    const prevPaid = Number(patient.paidAmount) || 0;
    const deltaPaid = nextPaid - prevPaid;
    const assignedDoc =
      doctorMap[clinicalDraft.doctorId] || resolvePatientDoctor(patient, clinicDoctors);
    const baseChart = normalizeClinicalChart(clinicalDraft || patient.clinicalChart);
    const nextChart = {
      ...baseChart,
      doctorId: assignedDoc.id,
      doctorName: assignedDoc.name,
      paymentLogs:
        deltaPaid !== 0
          ? [
              ...(baseChart.paymentLogs || []),
              {
                id: 'pay_' + Date.now(),
                date: todayStr,
                amount: deltaPaid,
                doctorId: assignedDoc.id,
                doctorName: assignedDoc.name,
                note: deltaPaid > 0 ? 'تعديل/إضافة مبلغ مدفوع' : 'تخفيض رصيد مدفوع',
              },
            ]
          : baseChart.paymentLogs || [],
    };

    setClinicalDraft(nextChart);
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patient.id
          ? { ...p, totalAmount: nextTotal, paidAmount: nextPaid, notes: nextNotes, clinicalChart: nextChart }
          : p
      ),
    }));

    if (supabase && !isDemoMode) {
      setFinancialSaving(true);
      try {
        const { error } = await supabase
          .from('patients')
          .update({
            total_amount_iqd: nextTotal,
            paid_amount_iqd: nextPaid,
            notes: nextNotes,
            clinical_chart: nextChart,
          })
          .eq('id', patient.id);
        if (error) {
          notify(`خطأ في تعديل الحساب المالي: ${formatCloudErrorMessage(error, 'ar')}`, `Financial update error: ${formatCloudErrorMessage(error, 'en')}`, 'error');
          return;
        }
      } finally {
        setFinancialSaving(false);
      }
    }

    await logActivity(
      currentClinic.id,
      `تعديل الحساب المالي للمريض ${patient.fullName} — ${assignedDoc.name} (الكلي: ${formatIQD(nextTotal, 'ar')} • المدفوع: ${formatIQD(nextPaid, 'ar')})`,
      `Updated financials for ${patient.fullName} — ${assignedDoc.name} (Total: ${formatIQD(nextTotal, 'en')} • Paid: ${formatIQD(nextPaid, 'en')})`
    );
    notify('تم تعديل وحفظ المبلغ الكلي والمدفوع وإيرادات الطبيب بنجاح!', 'Total & Paid amounts updated and synced!');
  };

  // Reassign any patient to another doctor in 1 click (from Revenues Ledger or Patient Clinical Modal)
  const handleQuickAssignPatientDoctor = async (patient, nextDoctorId) => {
    if (!currentClinic || !patient) return;
    const chosenDoc = doctorMap[nextDoctorId] || clinicDoctors[0];
    if (!chosenDoc) return;

    const baseChart = normalizeClinicalChart(
      selectedPatientId === patient.id ? clinicalDraft : patient.clinicalChart
    );
    const nextChart = {
      ...baseChart,
      doctorId: chosenDoc.id,
      doctorName: chosenDoc.name,
    };

    if (selectedPatientId === patient.id) {
      setClinicalDraft(nextChart);
    }
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patient.id ? { ...p, clinicalChart: nextChart } : p
      ),
    }));

    if (supabase && !isDemoMode) {
      const { error } = await supabase
        .from('patients')
        .update({ clinical_chart: nextChart })
        .eq('id', patient.id);
      if (error) {
        notify(`تعذر تحديث الطبيب المعالج: ${formatCloudErrorMessage(error, 'ar')}`, `Cloud sync error: ${formatCloudErrorMessage(error, 'en')}`, 'error');
        return;
      }
    }

    notify(
      `تم تحويل المريض (${patient.fullName}) إلى حساب (${chosenDoc.name})`,
      `Assigned (${patient.fullName}) to (${chosenDoc.name})`
    );
  };

  // Persist Clinic Multi-Doctor Roster to Cloud (Zero SQL Needed!)
  const handlePersistDoctorsRoster = async (nextDoctorsList) => {
    if (!currentClinic) return;
    const normalized = normalizeDoctorsList(
      nextDoctorsList,
      currentClinic.ownerName,
      currentClinic.phone
    );
    const nextOwnerName = normalized[0]?.name || currentClinic.ownerName;

    setStore((prev) => ({
      ...prev,
      clinics: prev.clinics.map((c) =>
        c.id === currentClinic.id
          ? { ...c, doctors: normalized, ownerName: nextOwnerName }
          : c
      ),
    }));

    if (supabase && !isDemoMode) {
      setDoctorsSaving(true);
      try {
        const encodedTz = encodeClinicTimezoneWithDoctors(
          currentClinic.timezone || 'Asia/Baghdad',
          normalized,
          nextOwnerName,
          currentClinic.phone
        );
        const { error } = await supabase
          .from('clinics')
          .update({
            timezone: encodedTz,
            owner_name: nextOwnerName,
          })
          .eq('id', currentClinic.id);

        if (error) {
          notify(
            `تعذر حفظ قائمة الأطباء سحابياً: ${formatCloudErrorMessage(error, 'ar')}`,
            `Could not sync doctors list: ${formatCloudErrorMessage(error, 'en')}`,
            'error'
          );
          return;
        }
      } finally {
        setDoctorsSaving(false);
      }
    }
    notify('تم تحديث وحفظ أطباء العيادة ونسبهم سحابياً!', 'Clinic doctors & shares saved & synced!');
  };

  const handleSaveDoctorForm = async (e) => {
    if (e) e.preventDefault();
    if (!currentClinic) return;
    const cleanName = (doctorFormDraft.name || '').trim();
    if (!cleanName) {
      notify('يرجى كتابة اسم الطبيب', 'Please enter the doctor name', 'error');
      return;
    }
    const shareNum = Number(normalizeDigits(doctorFormDraft.sharePercent));
    const validShare = Number.isFinite(shareNum) ? Math.min(100, Math.max(0, shareNum)) : 100;

    let nextDocs;
    if (doctorFormDraft.id) {
      nextDocs = clinicDoctors.map((d) =>
        d.id === doctorFormDraft.id
          ? {
              ...d,
              name: cleanName,
              specialty: (doctorFormDraft.specialty || 'طب أسنان').trim(),
              sharePercent: validShare,
              phone: normalizeDigits(doctorFormDraft.phone || '').trim(),
              color: doctorFormDraft.color || d.color || 'teal',
            }
          : d
      );
    } else {
      const colorKeys = Object.keys(DOCTOR_COLOR_THEMES);
      const newDoc = {
        id: 'doc_' + Date.now(),
        name: cleanName,
        specialty: (doctorFormDraft.specialty || 'طب أسنان').trim(),
        sharePercent: validShare,
        phone: normalizeDigits(doctorFormDraft.phone || '').trim(),
        color: doctorFormDraft.color || colorKeys[clinicDoctors.length % colorKeys.length],
        isOwner: false,
      };
      nextDocs = [...clinicDoctors, newDoc];
    }

    await handlePersistDoctorsRoster(nextDocs);
    const colorKeys = Object.keys(DOCTOR_COLOR_THEMES);
    setDoctorFormDraft({
      id: '',
      name: '',
      specialty: 'طب أسنان عام وعصب',
      sharePercent: '100',
      phone: '',
      color: colorKeys[nextDocs.length % colorKeys.length],
    });
  };

  const handleRemoveDoctorFromRoster = async (docId) => {
    if (!currentClinic) return;
    const target = doctorMap[docId];
    if (!target || target.isOwner || clinicDoctors.length <= 1) {
      notify('لا يمكن حذف الطبيب الرئيسي (مالك العيادة) — يمكنك تعديل اسمه فقط', 'Cannot delete the primary clinic owner doctor', 'error');
      return;
    }
    const nextDocs = clinicDoctors.filter((d) => d.id !== docId);
    if (revenueSelectedDoctorId === docId) setRevenueSelectedDoctorId('all');
    if (patientDoctorFilter === docId) setPatientDoctorFilter('all');
    if (aptDoctorFilter === docId) setAptDoctorFilter('all');
    await handlePersistDoctorsRoster(nextDocs);
  };

  // SOFT-DELETE TO TRASH BIN (Recovers 100% of patient chart, IQD & appointments in 1 tap!)
  const handleSoftDeletePatient = async (patientId) => {
    if (!currentClinic) return;
    const target = allPatientMap[patientId];
    if (!target) return;

    const deletedStamp = new Date().toISOString();
    const trashedChart = {
      ...normalizeClinicalChart(target.clinicalChart),
      deletedAt: deletedStamp,
    };

    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId ? { ...p, clinicalChart: trashedChart } : p
      ),
    }));
    if (selectedPatientId === patientId) setSelectedPatientId(null);
    setDeleteConfirm(null);

    if (supabase && !isDemoMode) {
      const { error } = await supabase
        .from('patients')
        .update({ clinical_chart: trashedChart })
        .eq('id', patientId);
      if (error) {
        notify(
          `تعذر نقل الملف سحابياً: ${formatCloudErrorMessage(error, 'ar')}`,
          `Cloud sync warning: ${formatCloudErrorMessage(error, 'en')}`,
          'error'
        );
      }
    }

    await logActivity(
      currentClinic.id,
      `نقل ملف المريض إلى سلة المحذوفات: ${target.fullName}`,
      `Moved patient to Trash Bin: ${target.fullName}`
    );
    notify(
      'تم نقل المريض إلى سلة المحذوفات بأمان — يمكنك استعادته في أي وقت',
      'Moved to Trash Bin — you can restore this patient anytime'
    );
  };

  // 1-TAP RESTORE FROM TRASH BIN
  const handleRestorePatient = async (patientId) => {
    if (!currentClinic) return;
    const target = allPatientMap[patientId];
    if (!target) return;

    const restoredChart = {
      ...normalizeClinicalChart(target.clinicalChart),
      deletedAt: '',
    };

    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) =>
        p.id === patientId ? { ...p, clinicalChart: restoredChart } : p
      ),
    }));

    if (supabase && !isDemoMode) {
      const { error } = await supabase
        .from('patients')
        .update({ clinical_chart: restoredChart })
        .eq('id', patientId);
      if (error) {
        notify(
          `تعذر الاستعادة السحابية: ${formatCloudErrorMessage(error, 'ar')}`,
          `Cloud restore error: ${formatCloudErrorMessage(error, 'en')}`,
          'error'
        );
        return;
      }
    }

    await logActivity(
      currentClinic.id,
      `استعادة ملف المريض من سلة المحذوفات: ${target.fullName}`,
      `Restored patient from Trash Bin: ${target.fullName}`
    );
    notify(
      `تمت استعادة ملف (${target.fullName}) وجميع مواعيده وحساباته بنجاح!`,
      `Restored (${target.fullName}) and all linked appointments & balances!`
    );
  };

  // PERMANENT DELETE (Only reachable inside the Trash Bin after secondary confirmation)
  const handlePermanentDeletePatient = async (patientId) => {
    if (!currentClinic) return;
    const target = allPatientMap[patientId];
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.filter((p) => p.id !== patientId),
      appointments: prev.appointments.filter((a) => a.patientId !== patientId),
      followUps: prev.followUps.filter((f) => f.patientId !== patientId),
    }));
    if (selectedPatientId === patientId) setSelectedPatientId(null);
    setDeleteConfirm(null);

    if (supabase && !isDemoMode) {
      await supabase.from('patients').delete().eq('id', patientId);
    }
    if (target) {
      await logActivity(
        currentClinic.id,
        `حذف نهائي لسجل المريض من سلة المحذوفات: ${target.fullName}`,
        `Permanently purged patient from Trash Bin: ${target.fullName}`
      );
    }
    notify('تم حذف السجل نهائياً من سلة المحذوفات', 'Permanently deleted from Trash Bin');
  };

  // =====================================================================
  // 1-CLICK CLINIC BACKUP (FULL JSON + ARABIC EXCEL CSV) & SMART RESTORE
  // =====================================================================
  const recordLastBackupTimestamp = () => {
    if (!currentClinic?.id) return;
    const stamp = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Baghdad' });
    setLastBackupAt(stamp);
    try {
      localStorage.setItem(`clinicflow_last_backup_${currentClinic.id}`, stamp);
    } catch (e) {
      // ignore storage quota errors
    }
  };

  const getSafeClinicFileSlug = () => {
    const raw = (currentClinic?.name || 'ClinicFlow-Iraq').trim();
    return raw.replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40) || 'ClinicFlow';
  };

  // 1. Download Complete Restorable JSON Backup (All Patients + Specialty Charts + Appointments + Follow-Ups)
  const handleDownloadJsonBackup = () => {
    if (!currentClinic) return;
    const payload = {
      app: 'ClinicFlow Iraq',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      baghdadDate: todayStr,
      clinic: {
        id: currentClinic.id,
        name: currentClinic.name,
        ownerName: currentClinic.ownerName,
        phone: currentClinic.phone,
        email: currentClinic.email,
        city: currentClinic.city,
        address: currentClinic.address,
        language: currentClinic.language,
        defaultDuration: currentClinic.defaultDuration,
        openTime: currentClinic.openTime,
        closeTime: currentClinic.closeTime,
        templateAr: currentClinic.templateAr,
        templateEn: currentClinic.templateEn,
        aiServicesInfo: currentClinic.aiServicesInfo,
        aiWelcomeMsg: currentClinic.aiWelcomeMsg,
        doctors: clinicDoctors,
      },
      summary: {
        totalPatients: allClinicPatients.length,
        activePatients: clinicPatients.length,
        trashedPatients: trashedPatients.length,
        totalAppointments: allClinicAppointments.length,
        totalFollowUps: allClinicFollowUps.length,
      },
      patients: allClinicPatients,
      appointments: allClinicAppointments,
      followUps: allClinicFollowUps,
    };

    const fileName = `ClinicFlow-FullBackup-${getSafeClinicFileSlug()}-${todayStr}.json`;
    triggerBrowserFileDownload(JSON.stringify(payload, null, 2), fileName, 'application/json;charset=utf-8');
    recordLastBackupTimestamp();
    logActivity(
      currentClinic.id,
      `تنزيل نسخة احتياطية شاملة لبيانات العيادة (JSON — ${allClinicPatients.length} مريض)`,
      `Downloaded full clinic JSON backup (${allClinicPatients.length} patients)`
    );
    notify(
      'تم تنزيل النسخة الاحتياطية الكاملة (JSON) بنجاح!',
      'Full clinic JSON backup downloaded!'
    );
  };

  // 2. Download Arabic-Safe Excel CSV (Patients + IQD Balances + Appointments + Specialty Summary)
  const handleDownloadExcelCsvBackup = () => {
    if (!currentClinic) return;
    const headers =
      lang === 'ar'
        ? [
            'اسم المريض',
            'الطبيب المعالج',
            'القسم',
            'رقم الهاتف',
            'المبلغ الكلي (د.ع)',
            'المبلغ المدفوع (د.ع)',
            'المبلغ المتبقي (د.ع)',
            'الحالة المالية',
            'عدد المواعيد',
            'الموعد القادم / الأخير',
            'ملخص السجل السريري والتجميلي',
            'الملاحظات العامة',
            'حالة الملف',
            'تاريخ التسجيل',
          ]
        : [
            'Patient Name',
            'Treating Doctor',
            'Department',
            'Phone',
            'Total IQD',
            'Paid IQD',
            'Remaining IQD',
            'Payment Status',
            'Appointments Count',
            'Next / Last Appointment',
            'Clinical & Aesthetic Summary',
            'General Notes',
            'Record Status',
            'Registration Date',
          ];

    const rows = allClinicPatients.map((pt) => {
      const cc = normalizeClinicalChart(pt.clinicalChart);
      const deptLabel =
        cc.department === 'beauty'
          ? lang === 'ar'
            ? 'تجميل وليزر'
            : 'Beauty & Laser'
          : lang === 'ar'
          ? 'طب أسنان'
          : 'Dental';
      const pay = getPaymentMeta(pt);
      const ptApts = allClinicAppointments
        .filter((a) => a.patientId === pt.id)
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      const latestOrNext =
        ptApts.find((a) => a.date >= todayStr && a.status !== 'cancelled') ||
        ptApts[ptApts.length - 1] ||
        null;
      const aptSummary = latestOrNext
        ? `${latestOrNext.date} ${latestOrNext.time} (${latestOrNext.type})`
        : '—';
      const trashed = isPatientTrashed(pt);
      const statusLabel = trashed
        ? lang === 'ar'
          ? 'في سلة المحذوفات'
          : 'In Trash Bin'
        : lang === 'ar'
        ? 'نشط'
        : 'Active';

      const docObj = resolvePatientDoctor(pt, clinicDoctors);
      return [
        pt.fullName || '',
        docObj.name || '',
        deptLabel,
        pt.phone || '',
        pay.total,
        pay.paid,
        pay.remaining,
        lang === 'ar' ? pay.ar : pay.en,
        ptApts.length,
        aptSummary,
        summarizeClinicalChartForCsv(pt.clinicalChart, lang),
        (pt.notes || '').replace(/\s+/g, ' '),
        statusLabel,
        pt.registrationDate || '',
      ]
        .map(csvEscapeCell)
        .join(',');
    });

    // Prepend UTF-8 BOM (\uFEFF) so Microsoft Excel opens Arabic letters cleanly
    const csvContent = '\uFEFF' + [headers.map(csvEscapeCell).join(','), ...rows].join('\r\n');
    const fileName = `ClinicFlow-Patients-Excel-${getSafeClinicFileSlug()}-${todayStr}.csv`;
    triggerBrowserFileDownload(csvContent, fileName, 'text/csv;charset=utf-8');
    recordLastBackupTimestamp();
    notify(
      'تم تنزيل جدول المرضى والحسابات بصيغة Excel (CSV) بنجاح!',
      'Patients & IQD Excel (CSV) downloaded!'
    );
  };

  // 3. Download All Appointments Schedule Excel CSV
  const handleDownloadAppointmentsCsvBackup = () => {
    if (!currentClinic) return;
    const headers =
      lang === 'ar'
        ? ['التاريخ', 'اليوم', 'الوقت', 'اسم المريض', 'الطبيب المعالج', 'رقم الهاتف', 'القسم', 'الإجراء / السبب', 'المدة (دقيقة)', 'الحالة', 'ملاحظات']
        : ['Date', 'Day', 'Time', 'Patient Name', 'Treating Doctor', 'Phone', 'Department', 'Procedure / Reason', 'Duration (min)', 'Status', 'Notes'];

    const sortedApts = allClinicAppointments
      .slice()
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    const rows = sortedApts.map((apt) => {
      const pt = allPatientMap[apt.patientId];
      const isBty = isBeautyAppointment(pt, apt);
      const st = STATUS_META[apt.status] || STATUS_META.scheduled;
      return [
        apt.date || '',
        getWeekdayName(apt.date, lang, true),
        formatTime12h(apt.time, lang),
        pt?.fullName || '—',
        resolvePatientDoctor(pt, clinicDoctors)?.name || '',
        pt?.phone || '',
        isBty ? (lang === 'ar' ? 'تجميل وليزر' : 'Beauty') : lang === 'ar' ? 'طب أسنان' : 'Dental',
        apt.type || '',
        apt.duration || 30,
        lang === 'ar' ? st.ar : st.en,
        (apt.notes || '').replace(/\s+/g, ' '),
      ]
        .map(csvEscapeCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(csvEscapeCell).join(','), ...rows].join('\r\n');
    const fileName = `ClinicFlow-Appointments-Excel-${getSafeClinicFileSlug()}-${todayStr}.csv`;
    triggerBrowserFileDownload(csvContent, fileName, 'text/csv;charset=utf-8');
    recordLastBackupTimestamp();
    notify(
      'تم تنزيل جدول المواعيد بصيغة Excel (CSV) بنجاح!',
      'Appointments Excel (CSV) downloaded!'
    );
  };

  // 4. Parse & Preview JSON Backup File Before Smart Restore
  const handleSelectBackupFile = (e) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (!parsed || !Array.isArray(parsed.patients)) {
          notify(
            'ملف النسخة الاحتياطية غير صالح — يرجى اختيار ملف JSON تم تنزيله من ClinicFlow Iraq',
            'Invalid backup file — please choose a ClinicFlow Iraq .json backup file',
            'error'
          );
          return;
        }
        setRestorePreviewModal({
          fileName: file.name,
          payload: parsed,
          summary: {
            exportedAt: parsed.exportedAt || parsed.baghdadDate || '—',
            clinicName: parsed.clinic?.name || currentClinic?.name || '—',
            patientsCount: parsed.patients.length,
            appointmentsCount: Array.isArray(parsed.appointments) ? parsed.appointments.length : 0,
            followUpsCount: Array.isArray(parsed.followUps) ? parsed.followUps.length : 0,
          },
        });
      } catch (err) {
        notify(
          'تعذر قراءة ملف JSON — تأكد من اختيار ملف النسخة الاحتياطية الصحيح (.json)',
          'Could not parse JSON backup file — make sure you selected a valid .json file',
          'error'
        );
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  // 5. Execute Smart Non-Destructive Merge Restore (Cloud + Demo Compatible, Zero Duplicates)
  const handleConfirmRestoreBackup = async () => {
    if (!currentClinic || !restorePreviewModal?.payload) return;
    const backup = restorePreviewModal.payload;
    const bPatients = Array.isArray(backup.patients) ? backup.patients : [];
    const bApts = Array.isArray(backup.appointments) ? backup.appointments : [];
    const bFollowUps = Array.isArray(backup.followUps) ? backup.followUps : [];

    setRestoringBusy(true);
    try {
      if (Array.isArray(backup.clinic?.doctors) && backup.clinic.doctors.length > 0) {
        const existingDocIds = new Set(clinicDoctors.map((d) => d.id));
        const existingDocNames = new Set(clinicDoctors.map((d) => d.name.trim().toLowerCase()));
        const mergedDocs = [...clinicDoctors];
        backup.clinic.doctors.forEach((bd) => {
          if (bd?.name && !existingDocIds.has(bd.id) && !existingDocNames.has(String(bd.name).trim().toLowerCase())) {
            mergedDocs.push(bd);
          }
        });
        if (mergedDocs.length > clinicDoctors.length) {
          await handlePersistDoctorsRoster(mergedDocs);
        }
      }
      const oldIdToLiveId = {};
      let restoredPtsCount = 0;
      let restoredAptsCount = 0;
      let restoredFusCount = 0;

      // Index current clinic patients by ID and by normalized phone+name to avoid duplicates
      const existingById = {};
      const existingByPhoneName = {};
      allClinicPatients.forEach((p) => {
        existingById[p.id] = p;
        const key = `${normalizeDigits(p.phone).replace(/\D/g, '')}|${(p.fullName || '').trim().toLowerCase()}`;
        existingByPhoneName[key] = p;
      });

      const localAddedPatients = [];
      const localUnTrashedIds = new Set();

      for (const bp of bPatients) {
        if (!bp || !(bp.fullName || '').trim()) continue;
        const matchKey = `${normalizeDigits(bp.phone || '').replace(/\D/g, '')}|${(bp.fullName || '').trim().toLowerCase()}`;
        const existing = existingById[bp.id] || existingByPhoneName[matchKey] || null;

        if (existing) {
          oldIdToLiveId[bp.id] = existing.id;
          // If patient is currently in Trash Bin, restore them to Active automatically!
          if (isPatientTrashed(existing) && !isPatientTrashed(bp)) {
            const cleanChart = {
              ...normalizeClinicalChart(existing.clinicalChart),
              deletedAt: '',
            };
            localUnTrashedIds.add(existing.id);
            if (supabase && !isDemoMode) {
              await supabase.from('patients').update({ clinical_chart: cleanChart }).eq('id', existing.id);
            }
            restoredPtsCount++;
          }
          continue;
        }

        // Patient does not exist in live DB -> Re-create them with full clinical chart & IQD balances!
        const cleanChart = {
          ...normalizeClinicalChart(bp.clinicalChart),
          deletedAt: '', // Always restore missing records as active
        };
        const totalAmount = parseIQDNumber(bp.totalAmount);
        const paidAmount = parseIQDNumber(bp.paidAmount);

        if (supabase && !isDemoMode) {
          const { data: insRow, error: insErr } = await supabase
            .from('patients')
            .insert({
              clinic_id: currentClinic.id,
              full_name: bp.fullName.trim(),
              phone: normalizeDigits(bp.phone || '').trim() || '07700000000',
              email: (bp.email || '').trim(),
              dob: bp.dob || '',
              gender: bp.gender || '',
              total_amount_iqd: totalAmount,
              paid_amount_iqd: paidAmount,
              notes: (bp.notes || '').trim(),
              clinical_chart: cleanChart,
              registration_date: bp.registrationDate || todayStr,
            })
            .select('*')
            .single();

          if (!insErr && insRow) {
            oldIdToLiveId[bp.id] = insRow.id;
            restoredPtsCount++;
          }
        } else {
          const newLocalId = 'p_rest_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
          oldIdToLiveId[bp.id] = newLocalId;
          localAddedPatients.push({
            id: newLocalId,
            clinicId: currentClinic.id,
            fullName: bp.fullName.trim(),
            phone: normalizeDigits(bp.phone || '').trim() || '07700000000',
            email: (bp.email || '').trim(),
            dob: bp.dob || '',
            gender: bp.gender || '',
            registrationDate: bp.registrationDate || todayStr,
            totalAmount,
            paidAmount,
            notes: (bp.notes || '').trim(),
            clinicalChart: cleanChart,
          });
          restoredPtsCount++;
        }
      }

      // Deduplicate & restore missing Appointments
      const existingAptKeys = new Set(
        allClinicAppointments.map((a) => `${a.patientId}|${a.date}|${String(a.time || '').slice(0, 5)}`)
      );
      const localAddedApts = [];

      for (const ba of bApts) {
        const livePid = oldIdToLiveId[ba.patientId] || (existingById[ba.patientId] ? ba.patientId : null);
        if (!livePid || !ba.date || !ba.time) continue;
        const aptKey = `${livePid}|${ba.date}|${String(ba.time).slice(0, 5)}`;
        if (existingAptKeys.has(aptKey)) continue;
        existingAptKeys.add(aptKey);

        if (supabase && !isDemoMode) {
          const { error: aErr } = await supabase.from('appointments').insert({
            clinic_id: currentClinic.id,
            patient_id: livePid,
            appointment_date: ba.date,
            appointment_time: String(ba.time).slice(0, 5),
            duration_minutes: Number(ba.duration) || 30,
            appointment_type: (ba.type || 'مراجعة').trim(),
            status: STATUS_META[ba.status] ? ba.status : 'scheduled',
            notes: (ba.notes || '').trim(),
          });
          if (!aErr) restoredAptsCount++;
        } else {
          localAddedApts.push({
            id: 'apt_rest_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            clinicId: currentClinic.id,
            patientId: livePid,
            date: ba.date,
            time: String(ba.time).slice(0, 5),
            duration: Number(ba.duration) || 30,
            type: (ba.type || 'مراجعة').trim(),
            status: STATUS_META[ba.status] ? ba.status : 'scheduled',
            notes: (ba.notes || '').trim(),
          });
          restoredAptsCount++;
        }
      }

      // Deduplicate & restore missing Follow-Ups
      const existingFuKeys = new Set(
        allClinicFollowUps.map((f) => `${f.patientId}|${f.dueDate}|${(f.note || '').trim().toLowerCase()}`)
      );
      const localAddedFus = [];

      for (const bf of bFollowUps) {
        const livePid = oldIdToLiveId[bf.patientId] || (existingById[bf.patientId] ? bf.patientId : null);
        if (!livePid || !bf.dueDate || !(bf.note || '').trim()) continue;
        const fuKey = `${livePid}|${bf.dueDate}|${bf.note.trim().toLowerCase()}`;
        if (existingFuKeys.has(fuKey)) continue;
        existingFuKeys.add(fuKey);

        if (supabase && !isDemoMode) {
          const { error: fErr } = await supabase.from('follow_ups').insert({
            clinic_id: currentClinic.id,
            patient_id: livePid,
            due_date: bf.dueDate,
            note: bf.note.trim(),
            completed: Boolean(bf.completed),
          });
          if (!fErr) restoredFusCount++;
        } else {
          localAddedFus.push({
            id: 'fu_rest_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            clinicId: currentClinic.id,
            patientId: livePid,
            dueDate: bf.dueDate,
            note: bf.note.trim(),
            completed: Boolean(bf.completed),
          });
          restoredFusCount++;
        }
      }

      if (supabase && !isDemoMode && authUser) {
        await loadCloudClinicData(authUser, true);
      } else {
        setStore((prev) => ({
          ...prev,
          patients: [
            ...localAddedPatients,
            ...prev.patients.map((p) =>
              localUnTrashedIds.has(p.id)
                ? { ...p, clinicalChart: { ...normalizeClinicalChart(p.clinicalChart), deletedAt: '' } }
                : p
            ),
          ],
          appointments: [...prev.appointments, ...localAddedApts],
          followUps: [...prev.followUps, ...localAddedFus],
        }));
      }

      await logActivity(
        currentClinic.id,
        `استعادة بيانات من نسخة احتياطية (${restoredPtsCount} مرضى جدد/مستعادين، ${restoredAptsCount} مواعيد)`,
        `Restored backup (${restoredPtsCount} patients, ${restoredAptsCount} appointments)`
      );
      setRestorePreviewModal(null);
      notify(
        `اكتملت الاستعادة بنجاح! (مرضى مستعادون: ${restoredPtsCount} • مواعيد: ${restoredAptsCount} • متابعات: ${restoredFusCount})`,
        `Restore complete! (Patients: ${restoredPtsCount} • Appointments: ${restoredAptsCount} • Follow-ups: ${restoredFusCount})`
      );
    } catch (err) {
      notify(
        `حدث خطأ أثناء الاستعادة: ${formatCloudErrorMessage(err, 'ar')}`,
        `Restore error: ${formatCloudErrorMessage(err, 'en')}`,
        'error'
      );
    } finally {
      setRestoringBusy(false);
    }
  };

  // =====================================================================
  // APPOINTMENTS CRUD + CONFLICT DETECTION (CLOUD SYNCED)
  // =====================================================================
  const openBookAppointment = (prefill = {}) => {
    if (subscriptionMeta.isExpired) {
      setActiveTab('billing');
      notify('انتهى الاشتراك الحالي — يرجى التجديد عبر سوبر كي للمتابعة', 'Subscription expired — please renew via SuperQi', 'error');
      return;
    }
    const prefilledPid = prefill.patientId || '';
    const prefilledPt = prefilledPid ? patientMap[prefilledPid] : null;
    setAptPatientSearch(prefilledPt ? prefilledPt.fullName : '');
    setAptPatientDropdownOpen(!prefilledPid && clinicPatients.length > 0);
    setQuickNewPatient(clinicPatients.length === 0);
    setQuickPatientData({ fullName: '', phone: '', totalAmount: '', paidAmount: '', doctorId: aptDoctorFilter !== 'all' ? aptDoctorFilter : (clinicDoctors[0]?.id || 'doc_owner') });
    setAppointmentModal({
      mode: prefill.id ? 'edit' : 'add',
      overlapError: '',
      data: {
        id: prefill.id || null,
        patientId: prefilledPid,
        date: prefill.date || calendarDate || todayStr,
        time: prefill.time || '10:00',
        duration: prefill.duration || currentClinic?.defaultDuration || 30,
        type: prefill.type || '',
        status: prefill.status || 'scheduled',
        notes: prefill.notes || '',
      },
    });
  };

  // Open Quick Transfer / Next-Session Copy Modal from ANY calendar appointment card
  const openTransferAppointment = (apt, defaultAction = 'move', suggestedDate = null) => {
    if (!apt) return;
    if (subscriptionMeta.isExpired) {
      setActiveTab('billing');
      notify('انتهى الاشتراك الحالي — يرجى التجديد عبر سوبر كي للمتابعة', 'Subscription expired — please renew via SuperQi', 'error');
      return;
    }
    const targetDay = suggestedDate || addDaysStr(apt.date || todayStr, 1);
    setTransferAptModal({
      apt,
      actionMode: defaultAction, // 'move' (transfer existing appt to another day) | 'copy' (keep today & book new appt on another day)
      newDate: targetDay,
      newTime: apt.time || '10:00',
      newType: apt.type || 'مراجعة / جلسة قادمة',
      newDuration: Number(apt.duration) || currentClinic?.defaultDuration || 30,
      conflictError: '',
    });
  };

  const handleConfirmTransferAppointment = async (e) => {
    if (e) e.preventDefault();
    if (!currentClinic || !transferAptModal) return;
    const { apt, actionMode, newDate, newTime, newType, newDuration } = transferAptModal;
    const pt = patientMap[apt.patientId];
    const cleanType = (newType || apt.type || 'مراجعة').trim();

    if (!newDate || !newTime || !cleanType) {
      setTransferAptModal((prev) => ({
        ...prev,
        conflictError: t('يرجى تحديد اليوم الجديد والوقت ونوع الجلسة', 'Please choose target day, time, and reason'),
      }));
      return;
    }

    // Overlap check on target day
    const startMin = timeToMinutes(newTime);
    const endMin = startMin + (Number(newDuration) || 30);
    const conflict = clinicAppointments.find((a) => {
      if (actionMode === 'move' && a.id === apt.id) return false;
      if (a.date !== newDate) return false;
      if (a.status === 'cancelled' || a.status === 'missed') return false;
      const aStart = timeToMinutes(a.time);
      const aEnd = aStart + (Number(a.duration) || 30);
      return startMin < aEnd && endMin > aStart;
    });

    if (conflict) {
      const cName = patientMap[conflict.patientId]?.fullName || '';
      setTransferAptModal((prev) => ({
        ...prev,
        conflictError: t(
          `تعارض بالوقت يوم ${newDate} مع (${cName}) الساعة ${formatTime12h(conflict.time, 'ar')} — غيّر الساعة بالأعلى`,
          `Time conflict on ${newDate} with (${cName}) at ${formatTime12h(conflict.time, 'en')} — adjust the time`
        ),
      }));
      return;
    }

    setSavingBusy(true);
    try {
      if (actionMode === 'move') {
        if (supabase && !isDemoMode) {
          const { data: aRow, error: aErr } = await supabase
            .from('appointments')
            .update({
              appointment_date: newDate,
              appointment_time: newTime,
              duration_minutes: Number(newDuration) || 30,
              appointment_type: cleanType,
              status: apt.status === 'cancelled' || apt.status === 'missed' ? 'scheduled' : apt.status,
            })
            .eq('id', apt.id)
            .select('*')
            .single();

          if (aErr) {
            setTransferAptModal((prev) => ({ ...prev, conflictError: aErr.message }));
            return;
          }
          const mappedA = mapAptFromDb(aRow);
          setStore((prev) => ({
            ...prev,
            appointments: prev.appointments.map((x) => (x.id === mappedA.id ? mappedA : x)),
          }));
        } else {
          setStore((prev) => ({
            ...prev,
            appointments: prev.appointments.map((x) =>
              x.id === apt.id
                ? {
                    ...x,
                    date: newDate,
                    time: newTime,
                    duration: Number(newDuration) || 30,
                    type: cleanType,
                    status: x.status === 'cancelled' || x.status === 'missed' ? 'scheduled' : x.status,
                  }
                : x
            ),
          }));
        }

        await logActivity(
          currentClinic.id,
          `نقل موعد المريض ${pt?.fullName || ''} من ${apt.date} إلى ${newDate} الساعة ${newTime}`,
          `Transferred ${pt?.fullName || ''} appointment from ${apt.date} to ${newDate} at ${newTime}`
        );
        notify(
          `تم نقل موعد (${pt?.fullName || ''}) إلى ${formatReadableDayDate(newDate, 'ar', todayStr)} الساعة ${formatTime12h(newTime, 'ar')}`,
          `Transferred (${pt?.fullName || ''}) to ${newDate} at ${formatTime12h(newTime, 'en')}`
        );
      } else {
        // actionMode === 'copy': Keep original appointment AND create a brand-new appointment on newDate!
        if (supabase && !isDemoMode) {
          const { data: aRow, error: aErr } = await supabase
            .from('appointments')
            .insert({
              clinic_id: currentClinic.id,
              patient_id: apt.patientId,
              appointment_date: newDate,
              appointment_time: newTime,
              duration_minutes: Number(newDuration) || 30,
              appointment_type: cleanType,
              status: 'scheduled',
              notes: apt.notes || '',
            })
            .select('*')
            .single();

          if (aErr) {
            setTransferAptModal((prev) => ({ ...prev, conflictError: aErr.message }));
            return;
          }
          const mappedA = mapAptFromDb(aRow);
          setStore((prev) => ({
            ...prev,
            appointments: [...prev.appointments.filter((x) => x.id !== mappedA.id), mappedA],
          }));
        } else {
          const newCopyApt = {
            id: 'apt_' + Date.now(),
            clinicId: currentClinic.id,
            patientId: apt.patientId,
            date: newDate,
            time: newTime,
            duration: Number(newDuration) || 30,
            type: cleanType,
            status: 'scheduled',
            notes: apt.notes || '',
          };
          setStore((prev) => ({ ...prev, appointments: [...prev.appointments, newCopyApt] }));
        }

        await logActivity(
          currentClinic.id,
          `حجز موعد جلسة جديدة للمريض ${pt?.fullName || ''} يوم ${newDate} الساعة ${newTime}`,
          `Booked new follow-on appointment for ${pt?.fullName || ''} on ${newDate} at ${newTime}`
        );
        notify(
          `تم تثبيت موعد جديد لـ (${pt?.fullName || ''}) يوم ${formatReadableDayDate(newDate, 'ar', todayStr)} الساعة ${formatTime12h(newTime, 'ar')}`,
          `Booked new appointment for (${pt?.fullName || ''}) on ${newDate} at ${formatTime12h(newTime, 'en')}`
        );
      }

      setCalendarDate(newDate);
      setTransferAptModal(null);
    } finally {
      setSavingBusy(false);
    }
  };

  const handleSaveAppointment = async (e) => {
    e.preventDefault();
    if (!currentClinic || !appointmentModal) return;
    const d = appointmentModal.data;
    let targetPatientId = d.patientId;

    if (quickNewPatient) {
      if (!quickPatientData.fullName.trim() || !quickPatientData.phone.trim()) {
        setAppointmentModal((prev) => ({
          ...prev,
          overlapError: t('يرجى إدخال اسم ورقم هاتف المريض الجديد', 'Please enter new patient name and phone'),
        }));
        return;
      }
    } else if (!targetPatientId) {
      setAppointmentModal((prev) => ({
        ...prev,
        overlapError: t('يرجى اختيار المريض أولاً', 'Please select a patient first'),
      }));
      return;
    }

    if (!d.date || !d.time || !d.type.trim()) {
      setAppointmentModal((prev) => ({
        ...prev,
        overlapError: t('يرجى تحديد التاريخ والوقت ونوع الإجراء العلاجي', 'Please fill date, time, and treatment type'),
      }));
      return;
    }

    // Overlap check on active appointments
    const startMin = timeToMinutes(d.time);
    const endMin = startMin + (Number(d.duration) || 30);
    const conflict = clinicAppointments.find((a) => {
      if (a.id === d.id) return false;
      if (a.date !== d.date) return false;
      if (a.status === 'cancelled' || a.status === 'missed') return false;
      const aStart = timeToMinutes(a.time);
      const aEnd = aStart + (Number(a.duration) || 30);
      return startMin < aEnd && endMin > aStart;
    });

    if (conflict) {
      const cName = patientMap[conflict.patientId]?.fullName || '';
      setAppointmentModal((prev) => ({
        ...prev,
        overlapError: t(
          `تعارض بالوقت مع موعد المريض (${cName}) الساعة ${conflict.time}`,
          `Time conflict with ${cName} at ${conflict.time}`
        ),
      }));
      return;
    }

    setSavingBusy(true);
    try {
      let patientNameForLog = patientMap[targetPatientId]?.fullName || '';

      if (quickNewPatient) {
        const qTotal = parseIQDNumber(quickPatientData.totalAmount);
        const qPaid = parseIQDNumber(quickPatientData.paidAmount);
        const qDoc =
          doctorMap[quickPatientData.doctorId] ||
          clinicDoctors[0] || { id: 'doc_owner', name: currentClinic.ownerName || 'الطبيب المالك' };
        const qInitialChart = {
          ...getEmptyClinicalChart('dental', qDoc.id, qDoc.name),
          paymentLogs:
            qPaid > 0
              ? [
                  {
                    id: 'pay_' + Date.now(),
                    date: todayStr,
                    amount: qPaid,
                    doctorId: qDoc.id,
                    doctorName: qDoc.name,
                    note: 'دفعة عند حجز الموعد',
                  },
                ]
              : [],
        };
        patientNameForLog = quickPatientData.fullName.trim();

        if (supabase && !isDemoMode) {
          const { data: pRow, error: pErr } = await supabase
            .from('patients')
            .insert({
              clinic_id: currentClinic.id,
              full_name: quickPatientData.fullName.trim(),
              phone: normalizeDigits(quickPatientData.phone).trim(),
              total_amount_iqd: qTotal,
              paid_amount_iqd: qPaid,
              clinical_chart: qInitialChart,
              registration_date: todayStr,
            })
            .select('*')
            .single();

          if (pErr) {
            setAppointmentModal((prev) => ({ ...prev, overlapError: formatCloudErrorMessage(pErr, lang) }));
            return;
          }
          const mappedP = mapPatientFromDb(pRow);
          targetPatientId = mappedP.id;
          setStore((prev) => ({
            ...prev,
            patients: [mappedP, ...prev.patients.filter((x) => x.id !== mappedP.id)],
          }));
        } else {
          const localP = {
            id: 'p_' + Date.now(),
            clinicId: currentClinic.id,
            fullName: quickPatientData.fullName.trim(),
            phone: normalizeDigits(quickPatientData.phone).trim(),
            email: '',
            dob: '',
            gender: '',
            registrationDate: todayStr,
            totalAmount: qTotal,
            paidAmount: qPaid,
            notes: '',
            clinicalChart: qInitialChart,
          };
          targetPatientId = localP.id;
          setStore((prev) => ({ ...prev, patients: [localP, ...prev.patients] }));
        }
      }

      if (appointmentModal.mode === 'add') {
        if (supabase && !isDemoMode) {
          const { data: aRow, error: aErr } = await supabase
            .from('appointments')
            .insert({
              clinic_id: currentClinic.id,
              patient_id: targetPatientId,
              appointment_date: d.date,
              appointment_time: d.time,
              duration_minutes: Number(d.duration) || 30,
              appointment_type: d.type.trim(),
              status: d.status,
              notes: (d.notes || '').trim(),
            })
            .select('*')
            .single();

          if (aErr) {
            setAppointmentModal((prev) => ({ ...prev, overlapError: formatCloudErrorMessage(aErr, lang) }));
            return;
          }
          const mappedA = mapAptFromDb(aRow);
          setStore((prev) => ({
            ...prev,
            appointments: [...prev.appointments.filter((x) => x.id !== mappedA.id), mappedA],
          }));
        } else {
          const newApt = {
            id: 'apt_' + Date.now(),
            clinicId: currentClinic.id,
            patientId: targetPatientId,
            date: d.date,
            time: d.time,
            duration: Number(d.duration) || 30,
            type: d.type.trim(),
            status: d.status,
            notes: (d.notes || '').trim(),
          };
          setStore((prev) => ({ ...prev, appointments: [...prev.appointments, newApt] }));
        }

        await logActivity(
          currentClinic.id,
          `حجز موعد للمريض ${patientNameForLog} يوم ${d.date} الساعة ${d.time}`,
          `Booked appointment for ${patientNameForLog} on ${d.date} at ${d.time}`
        );
        notify('تم حجز الموعد ومزامنته على جميع الأجهزة', 'Appointment booked & synced across devices');
      } else {
        if (supabase && !isDemoMode) {
          const { data: aRow, error: aErr } = await supabase
            .from('appointments')
            .update({
              patient_id: targetPatientId,
              appointment_date: d.date,
              appointment_time: d.time,
              duration_minutes: Number(d.duration) || 30,
              appointment_type: d.type.trim(),
              status: d.status,
              notes: (d.notes || '').trim(),
            })
            .eq('id', d.id)
            .select('*')
            .single();

          if (aErr) {
            setAppointmentModal((prev) => ({ ...prev, overlapError: formatCloudErrorMessage(aErr, lang) }));
            return;
          }
          const mappedA = mapAptFromDb(aRow);
          setStore((prev) => ({
            ...prev,
            appointments: prev.appointments.map((a) => (a.id === mappedA.id ? mappedA : a)),
          }));
        } else {
          setStore((prev) => ({
            ...prev,
            appointments: prev.appointments.map((a) =>
              a.id === d.id
                ? {
                    ...a,
                    patientId: targetPatientId,
                    date: d.date,
                    time: d.time,
                    duration: Number(d.duration) || 30,
                    type: d.type.trim(),
                    status: d.status,
                    notes: (d.notes || '').trim(),
                  }
                : a
            ),
          }));
        }
        notify('تم تحديث الموعد بنجاح', 'Appointment updated');
      }

      setAppointmentModal(null);
    } finally {
      setSavingBusy(false);
    }
  };

  const updateAppointmentStatus = async (aptId, newStatus) => {
    setStore((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === aptId ? { ...a, status: newStatus } : a)),
    }));
    if (supabase && !isDemoMode) {
      await supabase.from('appointments').update({ status: newStatus }).eq('id', aptId);
    }
    notify('تم تحديث حالة الموعد', 'Appointment status updated');
  };

  const handleDeleteAppointment = async (aptId) => {
    setStore((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((a) => a.id !== aptId),
    }));
    if (supabase && !isDemoMode) {
      await supabase.from('appointments').delete().eq('id', aptId);
    }
    notify('تم حذف الموعد', 'Appointment deleted');
  };

  // =====================================================================
  // WHATSAPP REMINDERS & BALANCE STATEMENTS (IRAQI +964 FORMAT)
  // =====================================================================
  const buildWhatsAppText = (patient, appointment, mode = 'appointment') => {
    if (!currentClinic || !patient) return '';
    if (mode === 'payment') {
      const meta = getPaymentMeta(patient);
      if (lang === 'ar') {
        return `مرحباً ${patient.fullName}،\n\nتحية طيبة من ${currentClinic.name}.\nنود إعلامكم بملخص حسابكم المالي لدى العيادة:\n• المبلغ الكلي: ${formatIQD(meta.total, 'ar')}\n• المبلغ المدفوع: ${formatIQD(meta.paid, 'ar')}\n• المبلغ المتبقي: ${formatIQD(meta.remaining, 'ar')}\n\nيسعدنا دائماً رؤيتكم ونتمنى لكم دوام الصحة والعافية.`;
      }
      return `Hello ${patient.fullName},\n\nWarm greetings from ${currentClinic.name}.\nHere is your dental treatment balance summary:\n• Total Amount: ${formatIQD(meta.total, 'en')}\n• Paid Amount: ${formatIQD(meta.paid, 'en')}\n• Remaining Balance: ${formatIQD(meta.remaining, 'en')}\n\nWe wish you great health!`;
    }

    const rawTpl =
      lang === 'ar'
        ? currentClinic.templateAr || DEFAULT_TEMPLATE_AR
        : currentClinic.templateEn || DEFAULT_TEMPLATE_EN;

    return rawTpl
      .replace(/\{patientName\}/g, patient.fullName || '')
      .replace(/\{clinicName\}/g, currentClinic.name || '')
      .replace(/\{date\}/g, appointment?.date || todayStr)
      .replace(/\{time\}/g, appointment?.time || '');
  };

  const openWhatsAppReminder = (patient, appointment = null, mode = 'appointment') => {
    if (!patient) return;
    setCopiedText(false);
    setWhatsAppModal({
      patient,
      appointment,
      mode,
      phone: formatIraqiWhatsAppPhone(patient.phone),
      message: buildWhatsAppText(patient, appointment, mode),
    });
  };

  const launchWhatsAppExternal = () => {
    if (!whatsAppModal) return;
    const cleanPhone = formatIraqiWhatsAppPhone(whatsAppModal.phone);
    if (!cleanPhone) {
      notify('يرجى التأكد من رقم هاتف المريض', 'Please check the patient phone number', 'error');
      return;
    }
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(whatsAppModal.message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    if (currentClinic) {
      logActivity(
        currentClinic.id,
        `إرسال رسالة واتساب إلى ${whatsAppModal.patient.fullName}`,
        `Sent WhatsApp message to ${whatsAppModal.patient.fullName}`
      );
    }
  };

  // =====================================================================
  // FOLLOW-UPS & CLINIC SETTINGS (CLOUD SYNCED)
  // =====================================================================
  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!currentClinic) return;
    if (!followUpForm.patientId || !followUpForm.dueDate || !followUpForm.note.trim()) {
      notify('يرجى اختيار المريض والتاريخ وكتابة الملاحظة', 'Please select patient, date, and note', 'error');
      return;
    }
    setSavingBusy(true);
    try {
      if (supabase && !isDemoMode) {
        const { data: row, error } = await supabase
          .from('follow_ups')
          .insert({
            clinic_id: currentClinic.id,
            patient_id: followUpForm.patientId,
            due_date: followUpForm.dueDate,
            note: followUpForm.note.trim(),
            completed: false,
          })
          .select('*')
          .single();

        if (error) {
          notify(`خطأ في الحفظ: ${error.message}`, `Save error: ${error.message}`, 'error');
          return;
        }
        const mapped = mapFollowUpFromDb(row);
        setStore((prev) => ({
          ...prev,
          followUps: [mapped, ...prev.followUps.filter((x) => x.id !== mapped.id)],
        }));
      } else {
        const newFu = {
          id: 'fu_' + Date.now(),
          clinicId: currentClinic.id,
          patientId: followUpForm.patientId,
          dueDate: followUpForm.dueDate,
          note: followUpForm.note.trim(),
          completed: false,
        };
        setStore((prev) => ({ ...prev, followUps: [newFu, ...prev.followUps] }));
      }
      const pName = patientMap[followUpForm.patientId]?.fullName || '';
      await logActivity(
        currentClinic.id,
        `إضافة متابعة للمريض ${pName}`,
        `Added follow-up reminder for ${pName}`
      );
      setFollowUpModal(false);
      setFollowUpForm({ patientId: '', dueDate: todayStr, note: '' });
      notify('تم حفظ تذكير المتابعة', 'Follow-up reminder saved');
    } finally {
      setSavingBusy(false);
    }
  };

  const toggleFollowUpComplete = async (fuId) => {
    const target = clinicFollowUps.find((f) => f.id === fuId);
    if (!target) return;
    const nextVal = !target.completed;
    setStore((prev) => ({
      ...prev,
      followUps: prev.followUps.map((f) => (f.id === fuId ? { ...f, completed: nextVal } : f)),
    }));
    if (supabase && !isDemoMode) {
      await supabase.from('follow_ups').update({ completed: nextVal }).eq('id', fuId);
    }
  };

  const handleSaveClinicSettings = async () => {
    if (!currentClinic) return;
    if (supabase && !isDemoMode) {
      setSavingBusy(true);
      try {
        const syncedDoctors = clinicDoctors.map((d, idx) =>
          idx === 0 ? { ...d, name: currentClinic.ownerName || d.name } : d
        );
        const encodedTz = encodeClinicTimezoneWithDoctors(
          currentClinic.timezone || 'Asia/Baghdad',
          syncedDoctors,
          currentClinic.ownerName,
          currentClinic.phone
        );
        const basePayload = {
          name: currentClinic.name,
          owner_name: currentClinic.ownerName,
          phone: currentClinic.phone,
          city: currentClinic.city,
          address: currentClinic.address || '',
          preferred_language: lang,
          timezone: encodedTz,
          default_duration: Number(currentClinic.defaultDuration) || 30,
          open_time: currentClinic.openTime || '09:00',
          close_time: currentClinic.closeTime || '20:00',
          template_ar: currentClinic.templateAr || DEFAULT_TEMPLATE_AR,
          template_en: currentClinic.templateEn || DEFAULT_TEMPLATE_EN,
        };

        let { error } = await supabase
          .from('clinics')
          .update({
            ...basePayload,
            ai_services_info: currentClinic.aiServicesInfo || DEFAULT_AI_SERVICES_AR,
            ai_welcome_msg: currentClinic.aiWelcomeMsg || '',
            ai_enabled: currentClinic.aiEnabled !== false,
          })
          .eq('id', currentClinic.id);

        if (error && String(error.message || '').includes('ai_')) {
          const retry = await supabase.from('clinics').update(basePayload).eq('id', currentClinic.id);
          error = retry.error;
          if (!error) {
            notify(
              'تم حفظ الإعدادات الأساسية — شغل كود SQL المساعد الذكي لتفعيل حفظ أسعار المساعد الذكي سحابياً',
              'Saved basic settings — run the AI Portal SQL in Supabase to sync AI prices',
              'error'
            );
            return;
          }
        }

        if (error) {
          notify(`خطأ في حفظ الإعدادات: ${error.message}`, `Settings error: ${error.message}`, 'error');
          return;
        }
      } finally {
        setSavingBusy(false);
      }
    }
    notify('تم حفظ إعدادات العيادة والمساعد الذكي بنجاح!', 'Clinic & AI Receptionist settings saved!');
  };

  // =====================================================================
  // COMPUTED DASHBOARD & FILTERED LISTS
  // =====================================================================
  const stats = useMemo(() => {
    const todayApts = clinicAppointments
      .filter((a) => a.date === todayStr)
      .sort((a, b) => a.time.localeCompare(b.time));
    const upcomingApts = clinicAppointments
      .filter((a) => a.date > todayStr && a.status !== 'cancelled')
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const waitingCount = todayApts.filter((a) => a.status === 'waiting' || a.status === 'confirmed').length;
    const completedCount = clinicAppointments.filter((a) => a.status === 'completed').length;
    const pendingFollowUps = clinicFollowUps
      .filter((f) => !f.completed)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const totalReceivables = clinicPatients.reduce((acc, p) => {
      const rem = Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
      return acc + rem;
    }, 0);
    const totalCollected = clinicPatients.reduce((acc, p) => acc + (Number(p.paidAmount) || 0), 0);

    return {
      todayApts,
      upcomingApts,
      waitingCount,
      completedCount,
      pendingFollowUps,
      totalReceivables,
      totalCollected,
    };
  }, [clinicAppointments, clinicFollowUps, clinicPatients, todayStr]);

  const tomorrowDateStr = useMemo(() => addDaysStr(todayStr, 1), [todayStr]);
  const twoDaysDateStr = useMemo(() => addDaysStr(todayStr, 2), [todayStr]);

  // Appointments 1 Day Before (Tomorrow) & 2 Days Before (Day After Tomorrow)
  const advanceAlerts = useMemo(() => {
    const isActiveApt = (a) => a.status !== 'cancelled' && a.status !== 'missed';
    const tomorrowApts = clinicAppointments
      .filter((a) => a.date === tomorrowDateStr && isActiveApt(a))
      .sort((a, b) => a.time.localeCompare(b.time));
    const twoDaysApts = clinicAppointments
      .filter((a) => a.date === twoDaysDateStr && isActiveApt(a))
      .sort((a, b) => a.time.localeCompare(b.time));

    const countBreakdown = (list) => {
      let dental = 0;
      let ortho = 0;
      let beauty = 0;
      let laser = 0;
      list.forEach((apt) => {
        const pt = patientMap[apt.patientId];
        const det = getAppointmentSpecialtyDetails(pt, apt, 'ar');
        if (det.categoryId === 'laser') laser++;
        else if (det.categoryId === 'beauty') beauty++;
        else if (det.categoryId === 'ortho') ortho++;
        else dental++;
      });
      return { dental, ortho, beauty, laser };
    };

    return {
      tomorrowApts,
      twoDaysApts,
      totalAlertsCount: tomorrowApts.length + twoDaysApts.length,
      tomorrowBreakdown: countBreakdown(tomorrowApts),
      twoDaysBreakdown: countBreakdown(twoDaysApts),
    };
  }, [clinicAppointments, tomorrowDateStr, twoDaysDateStr, patientMap]);

  // Trigger Native Browser Notification Banner (Desktop / Android Phone)
  const fireDeviceBrowserNotification = useCallback(
    (forceManual = false) => {
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (window.Notification.permission !== 'granted') return;
      const tCount = advanceAlerts.tomorrowApts.length;
      const d2Count = advanceAlerts.twoDaysApts.length;
      if (!forceManual && tCount === 0 && d2Count === 0) return;

      const title =
        lang === 'ar'
          ? `🔔 تنبيه مواعيد (${currentClinic?.name || 'العيادة'})`
          : `🔔 Upcoming Schedule (${currentClinic?.name || 'Clinic'})`;

      const tomorrowNames = advanceAlerts.tomorrowApts
        .slice(0, 3)
        .map((a) => `${formatTime12h(a.time, lang)} ${patientMap[a.patientId]?.fullName || ''} (${a.type})`)
        .join(' • ');

      const body =
        lang === 'ar'
          ? `غداً (${tomorrowDateStr}): ${tCount} مراجعين | بعد يومين (${twoDaysDateStr}): ${d2Count} مراجعين${
              tomorrowNames ? `\n${tomorrowNames}` : ''
            }`
          : `Tomorrow (${tomorrowDateStr}): ${tCount} patients | In 2 Days (${twoDaysDateStr}): ${d2Count} patients${
              tomorrowNames ? `\n${tomorrowNames}` : ''
            }`;

      try {
        new window.Notification(title, { body });
      } catch (e) {
        // Fallback on mobile browsers that restrict direct Notification constructor
      }
    },
    [advanceAlerts, currentClinic?.name, lang, patientMap, tomorrowDateStr, twoDaysDateStr]
  );

  const handleRequestBrowserNotifPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      notify(
        'هذا المتصفح لا يدعم إشعارات سطح المكتب المنبثقة — استخدم تنبيه واتساب أو النافذة التلقائية',
        'Browser push notifications are not supported on this browser',
        'error'
      );
      return;
    }
    try {
      const perm = await window.Notification.requestPermission();
      setBrowserNotifPerm(perm);
      if (perm === 'granted') {
        notify('تم تفعيل إشعارات الجهاز المنبثقة بنجاح!', 'Device browser notifications enabled!');
        setTimeout(() => fireDeviceBrowserNotification(true), 300);
      } else {
        notify(
          'تم حظر الإشعارات من المتصفح — يمكنك السماح بها من علامة القفل بجانب رابط الموقع',
          'Notifications blocked in browser settings — allow them via the URL lock icon',
          'error'
        );
      }
    } catch (e) {
      // ignore
    }
  };

  // Auto-open Daily Briefing Modal & fire Browser Notification once per day when clinic loads and has 1-day or 2-day appointments!
  useEffect(() => {
    if (!currentClinic?.id || cloudBooting || cloudSyncing || subscriptionMeta.isExpired) return;
    if (advanceAlerts.totalAlertsCount === 0) return;

    const checkKey = `${currentClinic.id}_${todayStr}`;
    if (dailyAutoPopupCheckedRef.current === checkKey) return;
    dailyAutoPopupCheckedRef.current = checkKey;

    try {
      const storageKey = `clinicflow_briefing_dismissed_${checkKey}`;
      const alreadyDismissedToday = localStorage.getItem(storageKey) === '1';
      if (!alreadyDismissedToday) {
        setShowDailyBriefingModal(true);
        fireDeviceBrowserNotification(false);
      }
    } catch (e) {
      setShowDailyBriefingModal(true);
    }
  }, [
    currentClinic?.id,
    cloudBooting,
    cloudSyncing,
    subscriptionMeta.isExpired,
    advanceAlerts.totalAlertsCount,
    todayStr,
    fireDeviceBrowserNotification,
  ]);

  const handleDismissDailyBriefingForToday = () => {
    if (currentClinic?.id) {
      try {
        localStorage.setItem(`clinicflow_briefing_dismissed_${currentClinic.id}_${todayStr}`, '1');
      } catch (e) {
        // ignore
      }
    }
    setShowDailyBriefingModal(false);
  };

  // Build Detailed WhatsApp Briefing Message for Doctor or Assistant (1-Day Tomorrow / 2-Days Ahead / Combined)
  const buildStaffBriefingText = useCallback(
    (targetScope = 'both') => {
      if (!currentClinic) return '';
      const isAr = lang === 'ar';
      const lines = [];

      const formatAptLines = (list) =>
        list.map((apt, i) => {
          const pt = patientMap[apt.patientId];
          const spec = getAppointmentSpecialtyDetails(pt, apt, lang);
          const pay = pt ? getPaymentMeta(pt) : null;
          const remTxt =
            pay && pay.remaining > 0
              ? isAr
                ? ` | المتبقي: ${formatIQD(pay.remaining, 'ar')}`
                : ` | Due: ${formatIQD(pay.remaining, 'en')}`
              : '';
          const prepTxt = spec.clinicalPrepSummary ? `\n   📋 ${spec.clinicalPrepSummary}` : '';
          return `${i + 1}. ⏰ ${formatTime12h(apt.time, lang)} — ${pt?.fullName || '—'} (${pt?.phone || ''})\n   ${spec.badgeLabel} • ${
            apt.type
          }${remTxt}${prepTxt}`;
        });

      if (isAr) {
        lines.push(`🔔 *تقرير تنبيه المواعيد القادمة — ${currentClinic.name}*`);
        if (targetScope === 'tomorrow' || targetScope === 'both') {
          const b = advanceAlerts.tomorrowBreakdown;
          lines.push(
            `\n📅 *مواعيد غداً (${getWeekdayName(tomorrowDateStr, 'ar', true)} ${tomorrowDateStr}) — الإجمالي: (${advanceAlerts.tomorrowApts.length}) مراجعين*`
          );
          if (advanceAlerts.tomorrowApts.length === 0) {
            lines.push('لا توجد مواعيد مسجلة ليوم غد.');
          } else {
            lines.push(
              `التوزيع: أسنان (${b.dental}) • تقويم (${b.ortho}) • تجميل (${b.beauty}) • ليزر (${b.laser})`
            );
            lines.push(...formatAptLines(advanceAlerts.tomorrowApts));
          }
        }
        if (targetScope === 'twodays' || targetScope === 'both') {
          const b2 = advanceAlerts.twoDaysBreakdown;
          lines.push(
            `\n🗓️ *تنبيه مبكر قبل يومين (${getWeekdayName(twoDaysDateStr, 'ar', true)} ${twoDaysDateStr}) — الإجمالي: (${advanceAlerts.twoDaysApts.length}) مراجعين*`
          );
          if (advanceAlerts.twoDaysApts.length === 0) {
            lines.push('لا توجد مواعيد مسجلة لبعد يومين.');
          } else {
            lines.push(
              `التوزيع: أسنان (${b2.dental}) • تقويم (${b2.ortho}) • تجميل (${b2.beauty}) • ليزر (${b2.laser})`
            );
            lines.push(...formatAptLines(advanceAlerts.twoDaysApts));
          }
        }
      } else {
        lines.push(`🔔 *Upcoming Appointments Briefing — ${currentClinic.name}*`);
        if (targetScope === 'tomorrow' || targetScope === 'both') {
          lines.push(
            `\n📅 *TOMORROW (${getWeekdayName(tomorrowDateStr, 'en', true)} ${tomorrowDateStr}) — Total: ${advanceAlerts.tomorrowApts.length} patient(s)*`
          );
          if (advanceAlerts.tomorrowApts.length === 0) {
            lines.push('No appointments scheduled for tomorrow.');
          } else {
            lines.push(...formatAptLines(advanceAlerts.tomorrowApts));
          }
        }
        if (targetScope === 'twodays' || targetScope === 'both') {
          lines.push(
            `\n🗓️ *2 DAYS AHEAD (${getWeekdayName(twoDaysDateStr, 'en', true)} ${twoDaysDateStr}) — Total: ${advanceAlerts.twoDaysApts.length} patient(s)*`
          );
          if (advanceAlerts.twoDaysApts.length === 0) {
            lines.push('No appointments scheduled 2 days from now.');
          } else {
            lines.push(...formatAptLines(advanceAlerts.twoDaysApts));
          }
        }
      }

      return lines.join('\n');
    },
    [currentClinic, lang, advanceAlerts, tomorrowDateStr, twoDaysDateStr, patientMap]
  );

  const sendStaffScheduleToWhatsApp = (targetScope = 'both') => {
    const destPhone = formatIraqiWhatsAppPhone(staffAlertPhone || currentClinic?.phone || '');
    if (!destPhone) {
      notify(
        'يرجى إدخال رقم واتساب الطبيب أو المساعد أولاً لإرسال جدول المواعيد',
        'Please enter Doctor or Assistant WhatsApp number first',
        'error'
      );
      return;
    }
    if (currentClinic?.id) {
      try {
        localStorage.setItem(`clinicflow_staff_alert_phone_${currentClinic.id}`, staffAlertPhone);
      } catch (e) {
        // ignore
      }
    }
    const text = buildStaffBriefingText(targetScope);
    window.open(`https://wa.me/${destPhone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const dentalPatientsCount = useMemo(
    () => clinicPatients.filter((p) => normalizeClinicalChart(p.clinicalChart).department !== 'beauty').length,
    [clinicPatients]
  );

  const beautyPatientsCount = useMemo(
    () => clinicPatients.filter((p) => normalizeClinicalChart(p.clinicalChart).department === 'beauty').length,
    [clinicPatients]
  );

  // Map every patientId -> sorted appointments + next upcoming appointment + last visit
  const patientScheduleMap = useMemo(() => {
    const byPt = {};
    clinicAppointments.forEach((a) => {
      if (!byPt[a.patientId]) byPt[a.patientId] = [];
      byPt[a.patientId].push(a);
    });
    const summary = {};
    Object.keys(byPt).forEach((pid) => {
      const sorted = byPt[pid].slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      const upcoming = sorted.filter((a) => a.date >= todayStr && a.status !== 'cancelled' && a.status !== 'missed');
      const past = sorted.filter((a) => a.date < todayStr || a.status === 'completed');
      summary[pid] = {
        all: sorted,
        upcoming,
        nextApt: upcoming[0] || null,
        lastApt: past.length > 0 ? past[past.length - 1] : null,
      };
    });
    return summary;
  }, [clinicAppointments, todayStr]);

  const filteredPatients = useMemo(() => {
    const q = normalizeDigits(patientSearch).trim().toLowerCase();
    return clinicPatients.filter((p) => {
      const pDept = normalizeClinicalChart(p.clinicalChart).department;
      if (activeTab === 'beauty_patients' && pDept !== 'beauty') return false;
      if (activeTab === 'patients' && pDept === 'beauty') return false;

      if (patientDoctorFilter !== 'all') {
        const assignedDoc = resolvePatientDoctor(p, clinicDoctors);
        if (assignedDoc.id !== patientDoctorFilter) return false;
      }

      const ptApts = patientScheduleMap[p.id]?.all || [];
      const matchesAptType = ptApts.some((a) => (a.type || '').toLowerCase().includes(q));
      const docName = resolvePatientDoctor(p, clinicDoctors)?.name || '';

      const matchesQuery =
        !q ||
        (p.fullName || '').toLowerCase().includes(q) ||
        normalizeDigits(p.phone).includes(q) ||
        (p.notes || '').toLowerCase().includes(q) ||
        docName.toLowerCase().includes(q) ||
        matchesAptType;
      if (!matchesQuery) return false;
      if (patientPayFilter === 'all') return true;
      const code = getPaymentMeta(p).code;
      if (patientPayFilter === 'remaining') return code === 'partial' || code === 'unpaid';
      return code === patientPayFilter;
    });
  }, [clinicPatients, patientSearch, patientPayFilter, patientDoctorFilter, clinicDoctors, activeTab, patientScheduleMap]);

  const matchesAptDeptFilter = useCallback(
    (apt) => {
      const pt = patientMap[apt.patientId];
      if (aptDoctorFilter !== 'all') {
        const assignedDoc = resolvePatientDoctor(pt, clinicDoctors);
        if (assignedDoc.id !== aptDoctorFilter) return false;
      }
      if (aptDeptFilter === 'all') return true;
      const isBeauty = isBeautyAppointment(pt, apt);
      return aptDeptFilter === 'beauty' ? isBeauty : !isBeauty;
    },
    [aptDeptFilter, aptDoctorFilter, patientMap, clinicDoctors]
  );

  // =====================================================================
  // MULTI-DOCTOR REVENUES, WORKING CASES & OWNER ANALYTICS ENGINE
  // =====================================================================
  const currentMonthPrefix = useMemo(() => todayStr.slice(0, 7), [todayStr]);

  const getPatientCollectedForPeriod = useCallback(
    (pt) => {
      const fullPaid = Math.max(0, Number(pt?.paidAmount) || 0);
      if (revenuePeriod === 'all') return fullPaid;

      const cc = normalizeClinicalChart(pt?.clinicalChart);
      const logs = Array.isArray(cc.paymentLogs) ? cc.paymentLogs : [];
      const targetMonth = revenuePeriod === 'custom_month' ? revenueCustomMonth : currentMonthPrefix;

      if (logs.length > 0) {
        const sumLogs = logs.reduce((acc, lg) => {
          const d = String(lg?.date || '');
          const amt = Number(lg?.amount) || 0;
          if (revenuePeriod === 'today' && d === todayStr) return acc + amt;
          if ((revenuePeriod === 'month' || revenuePeriod === 'custom_month') && d.startsWith(targetMonth)) {
            return acc + amt;
          }
          return acc;
        }, 0);
        return Math.max(0, sumLogs);
      }

      // Legacy fallback for patients recorded before paymentLogs existed: match against registrationDate
      const regDate = String(pt?.registrationDate || '');
      if (revenuePeriod === 'today') {
        return regDate === todayStr ? fullPaid : 0;
      }
      if (revenuePeriod === 'month' || revenuePeriod === 'custom_month') {
        return regDate.startsWith(targetMonth) ? fullPaid : 0;
      }
      return fullPaid;
    },
    [revenuePeriod, revenueCustomMonth, currentMonthPrefix, todayStr]
  );

  const buildPatientWorkingCasesList = useCallback(
    (pt) => {
      const cc = normalizeClinicalChart(pt?.clinicalChart);
      const items = [];
      cc.endoCases.forEach((ec) => {
        const stObj = ENDO_STEPS.find((s) => s.id === ec.step);
        items.push({
          kind: 'endo',
          cls: 'bg-rose-50 text-rose-900 border-rose-200',
          label:
            lang === 'ar'
              ? `🦷 عصب [${formatPalmerShort(ec.tooth)}] • ${stObj?.ar?.split(' (')[0] || ''}`
              : `🦷 Endo [${formatPalmerShort(ec.tooth)}] • ${stObj?.en || ''}`,
        });
      });
      cc.prosthoCases.forEach((pc) => {
        const crObj = PROSTHO_CROWN_TYPES.find((c) => c.id === pc.crownType);
        const kindTxt = pc.restorationKind === 'bridge' ? (lang === 'ar' ? 'جسر' : 'Bridge') : lang === 'ar' ? 'تاج' : 'Crown';
        items.push({
          kind: 'prostho',
          cls: 'bg-indigo-50 text-indigo-900 border-indigo-200',
          label: `👑 ${kindTxt} [${(pc.abutmentTeeth || []).map(formatPalmerShort).join('+') || '—'}] • ${
            lang === 'ar' ? crObj?.ar?.split(' (')[0] : crObj?.en
          }${pc.shade ? ` (${pc.shade})` : ''}`,
        });
      });
      if (cc.ortho?.active) {
        items.push({
          kind: 'ortho',
          cls: 'bg-teal-50 text-teal-900 border-teal-200',
          label:
            lang === 'ar'
              ? `✨ تقويم شهر ${cc.ortho.monthNumber} (U: ${cc.ortho.upperWire} | L: ${cc.ortho.lowerWire})`
              : `✨ Ortho M${cc.ortho.monthNumber} (U: ${cc.ortho.upperWire} | L: ${cc.ortho.lowerWire})`,
        });
      }
      cc.beautyCases.forEach((bc) => {
        const btObj = BEAUTY_TREATMENT_TYPES.find((b) => b.id === bc.treatmentType);
        items.push({
          kind: 'beauty',
          cls: 'bg-purple-50 text-purple-900 border-purple-200',
          label: `💆‍♀️ ${lang === 'ar' ? btObj?.ar?.split(' (')[0] : btObj?.en}${
            bc.area ? ` • ${bc.area.split(' (')[0]}` : ''
          }${bc.doseOrSession ? ` (${bc.doseOrSession})` : ''}`,
        });
      });
      if (cc.beautyCases.length === 0 && (cc.beautyParagraph || '').trim()) {
        items.push({
          kind: 'beauty',
          cls: 'bg-purple-50 text-purple-900 border-purple-200',
          label: `💆‍♀️ ${(cc.beautyParagraph || '').trim().slice(0, 55)}`,
        });
      }
      return items;
    },
    [lang]
  );

  const doctorRevenueAnalytics = useMemo(() => {
    const perDoctorMap = {};
    clinicDoctors.forEach((doc) => {
      perDoctorMap[doc.id] = {
        doctor: doc,
        patients: [],
        patientsCount: 0,
        endoCount: 0,
        prosthoCount: 0,
        orthoCount: 0,
        beautyCount: 0,
        totalWorkingCases: 0,
        upcomingAptsCount: 0,
        completedAptsCount: 0,
        totalTreatmentIQD: 0,
        allTimePaidIQD: 0,
        periodCollectedIQD: 0,
        remainingDebtIQD: 0,
        doctorNetShareIQD: 0,
        clinicNetShareIQD: 0,
      };
    });

    clinicPatients.forEach((pt) => {
      const assignedDoc = resolvePatientDoctor(pt, clinicDoctors);
      if (!perDoctorMap[assignedDoc.id]) {
        perDoctorMap[assignedDoc.id] = {
          doctor: assignedDoc,
          patients: [],
          patientsCount: 0,
          endoCount: 0,
          prosthoCount: 0,
          orthoCount: 0,
          beautyCount: 0,
          totalWorkingCases: 0,
          upcomingAptsCount: 0,
          completedAptsCount: 0,
          totalTreatmentIQD: 0,
          allTimePaidIQD: 0,
          periodCollectedIQD: 0,
          remainingDebtIQD: 0,
          doctorNetShareIQD: 0,
          clinicNetShareIQD: 0,
        };
      }

      const bucket = perDoctorMap[assignedDoc.id];
      const cc = normalizeClinicalChart(pt.clinicalChart);
      const pay = getPaymentMeta(pt);
      const periodPaid = getPatientCollectedForPeriod(pt);
      const sched = patientScheduleMap[pt.id];
      const upCount = sched?.upcoming?.length || 0;
      const compCount = (sched?.all || []).filter((a) => a.status === 'completed').length;

      const eCnt = cc.endoCases.length;
      const pCnt = cc.prosthoCases.length;
      const oCnt = cc.ortho?.active ? 1 : 0;
      const bCnt = cc.beautyCases.length + (cc.beautyCases.length === 0 && (cc.beautyParagraph || '').trim() ? 1 : 0);
      const ptCasesTotal = eCnt + pCnt + oCnt + bCnt + (eCnt + pCnt + oCnt + bCnt === 0 && (pt.notes || '').trim() ? 1 : 0);

      bucket.patients.push({
        patient: pt,
        doctor: assignedDoc,
        pay,
        periodPaid,
        casesList: buildPatientWorkingCasesList(pt),
        nextApt: sched?.nextApt || null,
        lastApt: sched?.lastApt || null,
      });

      bucket.patientsCount += 1;
      bucket.endoCount += eCnt;
      bucket.prosthoCount += pCnt;
      bucket.orthoCount += oCnt;
      bucket.beautyCount += bCnt;
      bucket.totalWorkingCases += ptCasesTotal;
      bucket.upcomingAptsCount += upCount;
      bucket.completedAptsCount += compCount;
      bucket.totalTreatmentIQD += pay.total;
      bucket.allTimePaidIQD += pay.paid;
      bucket.periodCollectedIQD += periodPaid;
      bucket.remainingDebtIQD += pay.remaining;
    });

    const doctorSummaries = Object.values(perDoctorMap).map((b) => {
      const sharePct = Number.isFinite(Number(b.doctor.sharePercent)) ? Number(b.doctor.sharePercent) : 100;
      const docShare = Math.round((b.periodCollectedIQD * sharePct) / 100);
      const clinicShare = Math.max(0, b.periodCollectedIQD - docShare);
      return {
        ...b,
        doctorNetShareIQD: docShare,
        clinicNetShareIQD: clinicShare,
      };
    });

    const activeSummaries =
      revenueSelectedDoctorId === 'all'
        ? doctorSummaries
        : doctorSummaries.filter((s) => s.doctor.id === revenueSelectedDoctorId);

    const totals = activeSummaries.reduce(
      (acc, s) => {
        acc.patientsCount += s.patientsCount;
        acc.endoCount += s.endoCount;
        acc.prosthoCount += s.prosthoCount;
        acc.orthoCount += s.orthoCount;
        acc.beautyCount += s.beautyCount;
        acc.totalWorkingCases += s.totalWorkingCases;
        acc.upcomingAptsCount += s.upcomingAptsCount;
        acc.completedAptsCount += s.completedAptsCount;
        acc.totalTreatmentIQD += s.totalTreatmentIQD;
        acc.allTimePaidIQD += s.allTimePaidIQD;
        acc.periodCollectedIQD += s.periodCollectedIQD;
        acc.remainingDebtIQD += s.remainingDebtIQD;
        acc.doctorNetShareIQD += s.doctorNetShareIQD;
        acc.clinicNetShareIQD += s.clinicNetShareIQD;
        return acc;
      },
      {
        patientsCount: 0,
        endoCount: 0,
        prosthoCount: 0,
        orthoCount: 0,
        beautyCount: 0,
        totalWorkingCases: 0,
        upcomingAptsCount: 0,
        completedAptsCount: 0,
        totalTreatmentIQD: 0,
        allTimePaidIQD: 0,
        periodCollectedIQD: 0,
        remainingDebtIQD: 0,
        doctorNetShareIQD: 0,
        clinicNetShareIQD: 0,
      }
    );

    const allLedgerRows = activeSummaries.flatMap((s) => s.patients);

    return {
      doctorSummaries,
      totals,
      allLedgerRows,
    };
  }, [
    clinicDoctors,
    clinicPatients,
    getPatientCollectedForPeriod,
    patientScheduleMap,
    buildPatientWorkingCasesList,
    revenueSelectedDoctorId,
  ]);

  // =====================================================================
  // MULTI-AI (GROQ / GEMINI AQ / OPENROUTER / OPENAI) + LOCAL CLINIC ACTION AGENT
  // =====================================================================
  const liveAiStatus = useMemo(() => {
    const cleanLocalKey = (geminiKeyInput || '').trim();
    const cleanProxy = (aiProxyInput || '').trim();
    const effectiveKey = cleanLocalKey || ENV_GEMINI_API_KEY;
    const effectiveProxy = cleanProxy || ENV_AI_PROXY_URL;
    const provider = detectAiProviderFromKey(effectiveKey, geminiModelChoice);
    const resolvedModel = resolveModelForProvider(provider, geminiModelChoice);
    return {
      isLive: Boolean(effectiveKey || effectiveProxy),
      effectiveKey,
      effectiveProxy,
      provider,
      providerLabel: getProviderDisplayLabel(provider),
      usingEnvKey: !cleanLocalKey && Boolean(ENV_GEMINI_API_KEY),
      usingEnvProxy: !cleanProxy && Boolean(ENV_AI_PROXY_URL),
      model: resolvedModel,
    };
  }, [geminiKeyInput, aiProxyInput, geminiModelChoice]);

  const handleSaveGeminiConfig = () => {
    const nextProvider = detectAiProviderFromKey(geminiKeyInput || ENV_GEMINI_API_KEY, geminiModelChoice);
    const alignedModel = resolveModelForProvider(nextProvider, geminiModelChoice);
    setGeminiModelChoice(alignedModel);
    try {
      const cleanK = (geminiKeyInput || '').trim();
      const cleanP = (aiProxyInput || '').trim();
      if (cleanK) localStorage.setItem(LOCAL_GEMINI_KEY_STORAGE, cleanK);
      else localStorage.removeItem(LOCAL_GEMINI_KEY_STORAGE);

      if (cleanP) localStorage.setItem(LOCAL_AI_PROXY_STORAGE, cleanP);
      else localStorage.removeItem(LOCAL_AI_PROXY_STORAGE);

      localStorage.setItem(LOCAL_GEMINI_MODEL_STORAGE, alignedModel);
    } catch (e) {
      // ignore storage quota errors
    }
    setGeminiTestStatus(null);
    notify(
      liveAiStatus.isLive
        ? `تم حفظ وتفعيل محرك (${getProviderDisplayLabel(nextProvider)}) بنجاح!`
        : 'تم حفظ الإعدادات — يعمل المساعد حالياً بمنفذ الأوامر الذكي المحلي',
      liveAiStatus.isLive
        ? `Saved & activated (${getProviderDisplayLabel(nextProvider)})!`
        : 'Settings saved — running on built-in Clinic Action Agent'
    );
  };

  const handleTestLiveGeminiConnection = async () => {
    handleSaveGeminiConfig();
    if (!liveAiStatus.isLive) {
      setGeminiTestStatus({
        loading: false,
        ok: false,
        msg: t(
          'يرجى لصق مفتاح Groq المجاني (يبدأ بـ gsk_ من console.groq.com/keys) أو مفتاح Gemini / OpenRouter أولاً.',
          'Please paste a free Groq API key (starts with gsk_ from console.groq.com/keys) or a Gemini / OpenRouter key first.'
        ),
      });
      return;
    }

    setGeminiTestStatus({
      loading: true,
      ok: false,
      msg: t(
        `جاري اختبار الاتصال الحي بمحرك (${liveAiStatus.providerLabel})...`,
        `Testing live (${liveAiStatus.providerLabel}) connection...`
      ),
    });

    const testPrompt =
      lang === 'ar'
        ? `رد بجملة ترحيبية قصيرة جداً تؤكد أن الاتصال الذكي بعيادة (${currentClinic?.name || 'العيادة'}) يعمل بنجاح.`
        : `Reply with one short sentence confirming that the live AI connection for (${currentClinic?.name || 'the clinic'}) is active.`;

    const res = await callLiveGeminiChat({
      systemInstruction: 'You are a helpful bilingual Iraqi dental clinic AI assistant. Keep your reply to 1 short sentence.',
      historyMessages: [],
      userText: testPrompt,
      apiKey: liveAiStatus.effectiveKey,
      modelId: liveAiStatus.model,
      proxyUrl: liveAiStatus.effectiveProxy,
    });

    if (res.ok) {
      setGeminiTestStatus({
        loading: false,
        ok: true,
        msg: `✓ (${liveAiStatus.providerLabel} • ${res.modelUsed || liveAiStatus.model}): ${res.text}`,
      });
      notify(
        `اتصال ${liveAiStatus.providerLabel} الحي يعمل بنجاح!`,
        `Live ${liveAiStatus.providerLabel} connection verified!`
      );
    } else {
      setGeminiTestStatus({
        loading: false,
        ok: false,
        msg:
          res.reason === 'AQ_AUTH_BUG'
            ? t(
                `رفض خادم Google مفتاح AQ المجاني (${res.error || 'HTTP 401'}) بسبب خلل مفاتيح AQ المجانية أو قيود المنطقة. الحل الأسرع في العراق: افتح console.groq.com/keys وأنشئ مفتاح Groq مجاني (يبدأ بـ gsk_) والصقه في نفس الحقل أعلاه!`,
                `Google rejected the free-tier AQ. key (${res.error || 'HTTP 401'}). Fastest fix in Iraq: create a free Groq key (starts with gsk_) at console.groq.com/keys and paste it into this exact same box!`
              )
            : res.reason === 'FORBIDDEN_403' || res.reason === 'NETWORK_BLOCKED'
            ? t(
                `خدمة Google Gemini محجوبة أو لا تستجيب على شبكتك الحالية (${res.error}). الصق مفتاح Groq مجاني (gsk_...) من console.groq.com/keys في نفس الخانة ليعمل الذكاء الاصطناعي فوراً في العراق بدون VPN!`,
                `Google Gemini is blocked on your current network (${res.error}). Paste a free Groq key (gsk_...) from console.groq.com/keys into this same box — works in Iraq without a VPN!`
              )
            : res.reason === 'INVALID_KEY'
            ? t(
                `المفتاح غير صالح (${res.error || '401'}) — تأكد من نسخ المفتاح الكامل بدون مسافات (مثل gsk_... من Groq أو AIza/AQ من Google).`,
                `Invalid API key (${res.error || '401'}) — make sure you copied the full key without spaces.`
              )
            : t(
                `تعذر الاتصال حالياً (${res.error || res.reason}) — يستمر منفذ أوامر العيادة المحلي بالعمل فوراً بدون توقف.`,
                `Could not connect (${res.error || res.reason}) — automatic local Clinic Action Agent remains active.`
              ),
      });
    }
  };

  // Initialize welcome message in Internal Doctor/Owner AI Action Co-Pilot when clinic loads
  useEffect(() => {
    if (!currentClinic?.id) return;
    setInternalAiMessages((prev) => {
      if (prev.length > 0) return prev;
      const welcomeAr = `مرحباً دكتور 👋 أنا المساعد الذكي التفاعلي (v19 Multi-AI) لـ (${currentClinic.name}).
أستطيع **تنفيذ الأوامر مباشرة في النظام** والإجابة عن إحصائيات الأسبوع والشهر والمرضى:
• 📅 **حجز ونقل المواعيد بالمحادثة:** "احجز لزهراء بعد يومين الساعة 4:30 تقويم" أو "Put Zahraa in the calendar two days later at 4:30 PM"
• 📊 **إحصائيات الأسبوع والشهر واليوم:** "كم مريض عدنا هذا الأسبوع؟" أو "How many patients do we have this week?"
• 💰 **تسجيل الدفعات والديون:** "سجل دفعة 50 الف لزهراء" أو "منو المرضى اللي ما دافعين كامل؟"`;
      const welcomeEn = `Hello Doctor 👋 I am the v19 Multi-AI Action Co-Pilot for (${currentClinic.name}).
I can **execute live database actions** and answer weekly, monthly, and daily clinic questions:
• 📅 **Book & Move Appointments (Arabic or English names):** "Put Zahraa in the calendar two days later at 4:30 PM for Ortho"
• 📊 **Weekly & Monthly Counts:** "How many patients do we have this week?" or "Tell me today's patient appointments"
• 💰 **Payments & Unpaid Balances:** "Record payment of 50,000 for Zahraa" or "Which patients have not paid fully?"`;
      return [{ id: 'welcome', sender: 'ai', text: lang === 'ar' ? welcomeAr : welcomeEn }];
    });
  }, [currentClinic?.id, currentClinic?.name, lang]);

  useEffect(() => {
    if (showInternalAiOpen) {
      internalAiEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [internalAiMessages, internalAiTyping, showInternalAiOpen]);

  // Normalize Arabic letters (أ/إ/آ -> ا, ة -> ه, ى -> ي) + Cross-Script Phonetic Matcher (Zahraa <-> زهراء)
  const normalizeArabicForSearch = useCallback((s) => {
    return normalizeDigits(String(s || ''))
      .trim()
      .toLowerCase()
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/\s+/g, ' ');
  }, []);

  const toPhoneticNameKeys = useCallback(
    (word, isAr = false) => {
      const arMap = {
        ا: 'a', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'dh',
        ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a',
        غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'u', ي: 'y', ء: '',
      };
      let w = '';
      if (isAr) {
        w = normalizeArabicForSearch(word);
        if (w.startsWith('ال') && w.length > 3) w = w.slice(2);
        if (w.endsWith('ه') && w.length >= 3) w = w.slice(0, -1) + 'ا';
        w = Array.from(w).map((ch) => (arMap[ch] !== undefined ? arMap[ch] : ch)).join('');
      } else {
        w = String(word || '').toLowerCase().trim();
        if ((w.startsWith('al-') || w.startsWith('al')) && w.length > 4) w = w.replace(/^al-?/, '');
        w = w.replace(/ah$/, 'a');
      }
      w = w
        .replace(/ph/g, 'f')
        .replace(/ch/g, 'sh')
        .replace(/gh/g, 'g')
        .replace(/kh/g, 'k')
        .replace(/dh/g, 'd')
        .replace(/th/g, 't')
        .replace(/qu|q|c/g, 'k')
        .replace(/y/g, 'i')
        .replace(/w/g, 'u')
        .replace(/(.)\1+/g, '$1');
      const soft = w.replace(/[aeiou]+/g, 'a');
      const cons = w.replace(/[aeiou]+/g, '');
      return { soft, cons };
    },
    [normalizeArabicForSearch]
  );

  const isCrossScriptNameMatch = useCallback(
    (ptPart, qToken) => {
      const ptIsAr = /[\u0600-\u06FF]/.test(ptPart);
      const qIsAr = /[\u0600-\u06FF]/.test(qToken);
      if (ptIsAr === qIsAr) return false;
      const arW = ptIsAr ? ptPart : qToken;
      const enW = ptIsAr ? qToken : ptPart;
      if (enW.length < 3 || arW.length < 2) return false;
      const ak = toPhoneticNameKeys(arW, true);
      const ek = toPhoneticNameKeys(enW, false);
      if (!ak.soft || !ek.soft) return false;
      if (ak.soft === ek.soft && ak.soft.length >= 2) return true;
      if (ak.cons.length >= 3 && ak.cons === ek.cons) return true;
      if (
        ak.cons.length === 2 &&
        ak.cons === ek.cons &&
        ak.soft[0] === ek.soft[0] &&
        Math.abs(ak.soft.length - ek.soft.length) <= 1
      ) {
        return true;
      }
      return false;
    },
    [toPhoneticNameKeys]
  );

  // Ranked Fuzzy & Cross-Script Patient Matcher (Arabic + English Transliteration + Phone)
  const findMatchingClinicPatients = useCallback(
    (rawQueryOrSentence) => {
      const qNorm = normalizeArabicForSearch(rawQueryOrSentence);
      const qDigits = qNorm.replace(/\D/g, '');
      if (!qNorm && !qDigits) return [];

      const stopTokens = new Set([
        'احجز', 'حجز', 'موعد', 'مواعيد', 'للمريض', 'للمريضه', 'المريض', 'المريضه', 'مريض', 'مريضه',
        'في', 'على', 'بالتقويم', 'التقويم', 'تقويم', 'جدول', 'اليوم', 'غدا', 'باجر', 'بكره', 'بعد',
        'يومين', 'ايام', 'اسبوع', 'شهر', 'الساعه', 'ساعه', 'العصر', 'الصبح', 'مساء', 'صباحا', 'مساءا',
        'انقل', 'نقل', 'اجل', 'تاجيل', 'تغيير', 'سجل', 'اضف', 'اضافه', 'جديد', 'دفعه', 'واصل', 'استلمت',
        'مبلغ', 'الف', 'دينار', 'حشوه', 'عصب', 'جذر', 'تنظيف', 'ليزر', 'فيلر', 'بوتوكس', 'زركون', 'تاج',
        'قلع', 'كشف', 'فحص', 'استشاره', 'تجميل', 'بشره', 'اعطني', 'عطني', 'منو', 'شنو', 'كم', 'شكد',
        'put', 'book', 'schedule', 'add', 'move', 'reschedule', 'transfer', 'patient', 'patients', 'appointment',
        'appointments', 'calendar', 'two', 'days', 'day', 'later', 'tomorrow', 'today', 'next', 'this', 'week',
        'month', 'for', 'ortho', 'laser', 'beauty', 'filler', 'botox', 'endo', 'crown', 'cleaning', 'many', 'how',
        'have', 'record', 'payment', 'paid', 'total', 'iqd', 'find', 'search', 'show', 'tell', 'list',
      ]);

      const queryTokens = qNorm
        .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2 && !stopTokens.has(w) && !/^\d+$/.test(w));

      const scored = [];
      clinicPatients.forEach((pt) => {
        const pNameNorm = normalizeArabicForSearch(pt.fullName);
        const pDigits = normalizeDigits(pt.phone || '').replace(/\D/g, '');
        if (!pNameNorm && !pDigits) return;

        let score = 0;
        if (qDigits.length >= 7 && pDigits && (pDigits.includes(qDigits) || qDigits.includes(pDigits))) {
          score = 98;
        } else if (pNameNorm === qNorm) {
          score = 100;
        } else if (pNameNorm.length >= 3 && qNorm.includes(pNameNorm)) {
          score = 90 + Math.min(9, Math.floor(pNameNorm.length / 3));
        } else if (qNorm.length >= 3 && pNameNorm.includes(qNorm)) {
          score = 84;
        } else {
          const ptParts = pNameNorm.split(/\s+/).filter((w) => w.length >= 2);
          const matchedParts = ptParts.filter((part) =>
            queryTokens.some(
              (qt) =>
                part === qt ||
                (qt.length >= 3 && part.startsWith(qt)) ||
                (part.length >= 3 && qt.startsWith(part)) ||
                isCrossScriptNameMatch(part, qt)
            )
          );
          if (ptParts.length >= 2 && matchedParts.length >= 2) {
            score = 88;
          } else if (matchedParts.length === 1 && ptParts[0] === matchedParts[0] && matchedParts[0].length >= 2) {
            score = 76;
          } else if (matchedParts.length === 1 && matchedParts[0].length >= 3) {
            score = 68;
          }
        }

        if (score > 0) {
          scored.push({ patient: pt, score });
        }
      });

      scored.sort((a, b) => b.score - a.score);
      return scored;
    },
    [clinicPatients, normalizeArabicForSearch, isCrossScriptNameMatch]
  );

  // Check if a date/time is free on the clinic calendar & find the closest open 30-min slot
  const checkCalendarSlotAndSuggest = useCallback(
    (targetDate, requestedTime = '', durationMins = 30, ignoreAptId = null) => {
      const dur = Number(durationMins) || Number(currentClinic?.defaultDuration) || 30;
      const openM = timeToMinutes(currentClinic?.openTime || '09:00');
      const closeM = timeToMinutes(currentClinic?.closeTime || '20:30');

      const dayActiveApts = clinicAppointments.filter(
        (a) =>
          a.date === targetDate &&
          a.id !== ignoreAptId &&
          a.status !== 'cancelled' &&
          a.status !== 'missed'
      );

      const isMinuteSlotFree = (startM) => {
        const endM = startM + dur;
        return !dayActiveApts.some((a) => {
          const aStart = timeToMinutes(a.time);
          const aEnd = aStart + (Number(a.duration) || 30);
          return startM < aEnd && endM > aStart;
        });
      };

      const minutesToHHMM = (mTotal) => {
        const hh = String(Math.floor(mTotal / 60)).padStart(2, '0');
        const mm = String(mTotal % 60).padStart(2, '0');
        return `${hh}:${mm}`;
      };

      const preferredStart = requestedTime
        ? timeToMinutes(requestedTime)
        : Math.max(openM, Math.min(closeM - dur, timeToMinutes('16:00')));

      if (requestedTime) {
        const reqEnd = preferredStart + dur;
        const conflictApt = dayActiveApts.find((a) => {
          const aStart = timeToMinutes(a.time);
          const aEnd = aStart + (Number(a.duration) || 30);
          return preferredStart < aEnd && reqEnd > aStart;
        });
        if (!conflictApt) {
          return { isFree: true, slot: requestedTime.slice(0, 5), conflictApt: null, suggestedSlot: requestedTime.slice(0, 5) };
        }

        let bestCandidateM = null;
        let bestDist = Infinity;
        for (let m = openM; m + dur <= Math.max(closeM, 21 * 60); m += 30) {
          if (isMinuteSlotFree(m)) {
            const dist = Math.abs(m - preferredStart);
            if (dist < bestDist) {
              bestDist = dist;
              bestCandidateM = m;
            }
          }
        }
        return {
          isFree: false,
          slot: requestedTime.slice(0, 5),
          conflictApt,
          suggestedSlot: bestCandidateM !== null ? minutesToHHMM(bestCandidateM) : null,
        };
      }

      for (let m = preferredStart; m + dur <= Math.max(closeM, 21 * 60); m += 30) {
        if (isMinuteSlotFree(m)) {
          const chosen = minutesToHHMM(m);
          return { isFree: true, slot: chosen, conflictApt: null, suggestedSlot: chosen };
        }
      }
      for (let m = openM; m < preferredStart; m += 30) {
        if (isMinuteSlotFree(m)) {
          const chosen = minutesToHHMM(m);
          return { isFree: true, slot: chosen, conflictApt: null, suggestedSlot: chosen };
        }
      }
      return { isFree: false, slot: '16:00', conflictApt: dayActiveApts[0] || null, suggestedSlot: null };
    },
    [clinicAppointments, currentClinic?.defaultDuration, currentClinic?.openTime, currentClinic?.closeTime]
  );

  // Execute interactive 1-tap action chip clicked inside an AI chat message bubble
  const handleExecuteAiChatChip = (chip) => {
    if (!chip) return;
    if (chip.kind === 'open_calendar_day') {
      setCalendarDate(chip.date || todayStr);
      setCalendarView('daily');
      setActiveTab('appointments');
      setShowInternalAiOpen(false);
      return;
    }
    if (chip.kind === 'open_patient_chart') {
      if (chip.patientId && patientMap[chip.patientId]) {
        openPatientChartTab(chip.patientId, chip.detailTab || null);
      }
      return;
    }
    if (chip.kind === 'open_whatsapp_apt') {
      const pt = patientMap[chip.patientId];
      const apt = clinicAppointments.find((a) => a.id === chip.appointmentId) || chip.appointmentFallback || null;
      if (pt) openWhatsAppReminder(pt, apt, 'appointment');
      return;
    }
    if (chip.kind === 'open_whatsapp_pay') {
      const pt = patientMap[chip.patientId];
      if (pt) openWhatsAppReminder(pt, null, 'payment');
      return;
    }
    if (chip.kind === 'open_add_patient_prefill') {
      setShowInternalAiOpen(false);
      setPatientModal({
        mode: 'add',
        aptConflictError: '',
        data: {
          department: chip.department || 'dental',
          doctorId: clinicDoctors[0]?.id || 'doc_owner',
          fullName: chip.fullName || '',
          phone: chip.phone || '',
          email: '',
          dob: '',
          gender: '',
          totalAmount: '',
          paidAmount: '',
          notes: '',
          scheduleNow: Boolean(chip.date),
          aptDate: chip.date || tomorrowDateStr,
          aptTime: chip.time || '16:00',
          aptDuration: currentClinic?.defaultDuration || 30,
          aptReason: chip.reason || 'كشف واستشارة',
        },
      });
      return;
    }
    if (chip.kind === 'open_tab') {
      setActiveTab(chip.tabId || 'dashboard');
      setShowInternalAiOpen(false);
      return;
    }
    if (chip.kind === 'run_ai_prompt' && chip.prompt) {
      handleSendInternalAiQuestion(chip.prompt);
    }
  };

  // =====================================================================
  // LIVE DATABASE ACTION EXECUTOR FOR AI CO-PILOT (SUPABASE + REACT STORE)
  // =====================================================================
  const executeInternalAiToolCall = useCallback(
    async (toolName, args = {}, rLang = lang) => {
      if (!currentClinic) return { text: '', actions: [] };
      const isAr = rLang === 'ar';

      // -----------------------------------------------------------------
      // ACTION 1: BOOK APPOINTMENT ON CALENDAR
      // -----------------------------------------------------------------
      if (toolName === 'book_appointment') {
        const rawPtName = String(args.patientName || '').trim();
        const rawPhone = normalizeDigits(String(args.patientPhone || '')).trim();
        const targetDate =
          parseNaturalDateFromText(args.date || '', todayStr) ||
          (/^\d{4}-\d{2}-\d{2}$/.test(String(args.date || '')) ? String(args.date) : tomorrowDateStr);
        const requestedTime =
          (/^\d{2}:\d{2}$/.test(String(args.time || '').trim())
            ? String(args.time).trim()
            : parseNaturalTimeFromText(args.time || '')) || '';
        const dur = Number(args.durationMinutes) || Number(currentClinic.defaultDuration) || 30;

        let targetPatient = null;
        const matches = findMatchingClinicPatients(rawPtName || rawPhone);

        if (matches.length > 1 && matches[0].score < 95 && matches[0].score - matches[1].score <= 8) {
          const timePartAr = requestedTime ? ` الساعة ${formatTime12h(requestedTime, 'ar')}` : '';
          const timePartEn = requestedTime ? ` at ${formatTime12h(requestedTime, 'en')}` : '';
          const reasonTxt = String(args.treatmentType || '').trim() || (isAr ? 'مراجعة وعلاج' : 'Checkup');
          return {
            text: isAr
              ? `وجدت أكثر من مريض مطابق للاسم (${rawPtName}). اختر المريض المطلوب لتثبيت موعده يوم ${targetDate}${timePartAr}:`
              : `Found multiple patients matching (${rawPtName}). Tap the exact patient to confirm booking on ${targetDate}${timePartEn}:`,
            actions: matches.slice(0, 4).map((m) => ({
              kind: 'run_ai_prompt',
              label: `📅 ${m.patient.fullName} (${m.patient.phone})`,
              prompt: isAr
                ? `احجز للمريض ${m.patient.fullName} بتاريخ ${targetDate} الساعة ${requestedTime || '16:00'} ${reasonTxt}`
                : `Book appointment for ${m.patient.fullName} on ${targetDate} at ${requestedTime || '16:00'} for ${reasonTxt}`,
            })),
          };
        }

        if (matches.length > 0) {
          targetPatient = matches[0].patient;
        } else if (rawPtName && rawPhone) {
          const chosenDoc = clinicDoctors[0] || { id: 'doc_owner', name: currentClinic.ownerName || 'الطبيب المالك' };
          const isBeautyProc = /(ليزر|فيلر|فلر|بوتوكس|هيدرا|بلازما|نضارة|تجميل|laser|filler|botox|hydra|beauty)/i.test(
            String(args.treatmentType || '')
          );
          const initChart = getEmptyClinicalChart(isBeautyProc ? 'beauty' : 'dental', chosenDoc.id, chosenDoc.name);

          if (supabase && !isDemoMode) {
            const { data: pRow, error: pErr } = await supabase
              .from('patients')
              .insert({
                clinic_id: currentClinic.id,
                full_name: rawPtName,
                phone: rawPhone,
                total_amount_iqd: 0,
                paid_amount_iqd: 0,
                notes: '',
                clinical_chart: initChart,
                registration_date: todayStr,
              })
              .select('*')
              .single();
            if (pErr) {
              return {
                text: isAr
                  ? `⚠️ تعذر إنشاء ملف المريض سحابياً: ${formatCloudErrorMessage(pErr, 'ar')}`
                  : `⚠️ Cloud error creating patient: ${formatCloudErrorMessage(pErr, 'en')}`,
                actions: [],
              };
            }
            targetPatient = mapPatientFromDb(pRow);
          } else {
            targetPatient = {
              id: 'p_' + Date.now(),
              clinicId: currentClinic.id,
              fullName: rawPtName,
              phone: rawPhone,
              email: '',
              dob: '',
              gender: '',
              registrationDate: todayStr,
              totalAmount: 0,
              paidAmount: 0,
              notes: '',
              clinicalChart: initChart,
            };
          }
          setStore((prev) => ({
            ...prev,
            patients: [targetPatient, ...prev.patients.filter((x) => x.id !== targetPatient.id)],
          }));
        } else {
          const reasonGuess =
            String(args.treatmentType || '').trim() ||
            extractProcedureFromCommand(rawPtName, rLang) ||
            (isAr ? 'كشف واستشارة' : 'Checkup & Consultation');
          return {
            text: isAr
              ? `لم أجد مريضاً مسجلاً باسم (${rawPtName || '—'}) في العيادة حالياً.\nاضغط الزر أدناه لإضافته كمريض جديد مع تثبيت موعده يوم (${targetDate}) مباشرة، أو اكتب الأمر مع رقم هاتفه.`
              : `Could not find a registered patient named (${rawPtName || '—'}).\nTap below to add them as a new patient with their ${targetDate} appointment pre-filled, or include their phone number in chat.`,
            actions: [
              {
                kind: 'open_add_patient_prefill',
                label: isAr ? `+ تسجيل (${rawPtName || 'مريض جديد'}) وحجز الموعد` : `+ Add (${rawPtName || 'New Patient'}) & Book`,
                fullName: rawPtName,
                date: targetDate,
                time: requestedTime || '16:00',
                reason: reasonGuess,
              },
            ],
          };
        }

        const ptChart = normalizeClinicalChart(targetPatient.clinicalChart);
        let finalReason = String(args.treatmentType || '').trim();
        if (!finalReason) {
          if (ptChart.department === 'beauty') finalReason = isAr ? 'جلسة تجميل / ليزر' : 'Beauty / Laser Session';
          else if (ptChart.ortho?.active) finalReason = isAr ? 'جلسة تقويم أسنان' : 'Orthodontic Adjustment';
          else if (ptChart.endoCases.length > 0) finalReason = isAr ? 'جلسة علاج عصب' : 'Root Canal Session';
          else if (ptChart.prosthoCases.length > 0) finalReason = isAr ? 'جلسة تركيبات / زركون' : 'Crown / Bridge Session';
          else finalReason = isAr ? 'كشف ومراجعة' : 'Dental Checkup';
        }

        const slotCheck = checkCalendarSlotAndSuggest(targetDate, requestedTime, dur, null);
        if (!slotCheck.isFree) {
          const conflictPtName = patientMap[slotCheck.conflictApt?.patientId]?.fullName || (isAr ? 'مريض آخر' : 'another patient');
          const conflictTimeFmt = formatTime12h(slotCheck.conflictApt?.time || slotCheck.slot, rLang);
          const chipActions = [];
          if (slotCheck.suggestedSlot) {
            chipActions.push({
              kind: 'run_ai_prompt',
              label: isAr
                ? `⚡ حجز الساعة ${formatTime12h(slotCheck.suggestedSlot, 'ar')} تلقائياً`
                : `⚡ Book ${formatTime12h(slotCheck.suggestedSlot, 'en')} Instead`,
              prompt: isAr
                ? `احجز للمريض ${targetPatient.fullName} بتاريخ ${targetDate} الساعة ${slotCheck.suggestedSlot} ${finalReason}`
                : `Book appointment for ${targetPatient.fullName} on ${targetDate} at ${slotCheck.suggestedSlot} for ${finalReason}`,
            });
          }
          chipActions.push({
            kind: 'open_calendar_day',
            label: isAr ? `📅 عرض جدول ${targetDate}` : `📅 View ${targetDate} Schedule`,
            date: targetDate,
          });

          return {
            text: isAr
              ? `⚠️ تعارض في الوقت! يوم ${formatReadableDayDate(targetDate, 'ar', todayStr)} الساعة ${formatTime12h(
                  slotCheck.slot,
                  'ar'
                )} محجوز مسبقاً للمريض (${conflictPtName} — ${conflictTimeFmt}).${
                  slotCheck.suggestedSlot
                    ? `\n💡 أقرب وقت متاح في نفس اليوم هو **${formatTime12h(slotCheck.suggestedSlot, 'ar')}** — اضغط الزر بالأسفل لتثبيته فوراً:`
                    : ''
                }`
              : `⚠️ Time conflict! ${targetDate} at ${formatTime12h(
                  slotCheck.slot,
                  'en'
                )} is already booked for (${conflictPtName} at ${conflictTimeFmt}).${
                  slotCheck.suggestedSlot
                    ? `\n💡 Nearest available slot on that day is **${formatTime12h(slotCheck.suggestedSlot, 'en')}** — tap below to book it:`
                    : ''
                }`,
            actions: chipActions,
          };
        }

        const chosenTime = slotCheck.slot;
        let savedApt = null;

        if (supabase && !isDemoMode) {
          const { data: aRow, error: aErr } = await supabase
            .from('appointments')
            .insert({
              clinic_id: currentClinic.id,
              patient_id: targetPatient.id,
              appointment_date: targetDate,
              appointment_time: chosenTime,
              duration_minutes: dur,
              appointment_type: finalReason,
              status: 'scheduled',
              notes: String(args.notes || '').trim(),
            })
            .select('*')
            .single();

          if (aErr) {
            return {
              text: isAr
                ? `⚠️ حدث خطأ أثناء حفظ الموعد سحابياً: ${formatCloudErrorMessage(aErr, 'ar')}`
                : `⚠️ Cloud error saving appointment: ${formatCloudErrorMessage(aErr, 'en')}`,
              actions: [],
            };
          }
          savedApt = mapAptFromDb(aRow);
        } else {
          savedApt = {
            id: 'apt_' + Date.now(),
            clinicId: currentClinic.id,
            patientId: targetPatient.id,
            date: targetDate,
            time: chosenTime,
            duration: dur,
            type: finalReason,
            status: 'scheduled',
            notes: String(args.notes || '').trim(),
          };
        }

        setStore((prev) => ({
          ...prev,
          appointments: [...prev.appointments.filter((x) => x.id !== savedApt.id), savedApt],
        }));
        setCalendarDate(targetDate);

        const docObj = resolvePatientDoctor(targetPatient, clinicDoctors);
        await logActivity(
          currentClinic.id,
          `حجز موعد عبر المساعد الذكي للمريض ${targetPatient.fullName} يوم ${targetDate} الساعة ${chosenTime}`,
          `AI Co-Pilot booked appointment for ${targetPatient.fullName} on ${targetDate} at ${chosenTime}`
        );
        notify(
          `تم حجز موعد (${targetPatient.fullName}) يوم ${targetDate} الساعة ${formatTime12h(chosenTime, 'ar')}`,
          `Booked (${targetPatient.fullName}) on ${targetDate} at ${formatTime12h(chosenTime, 'en')}`
        );

        return {
          text: isAr
            ? `✅ *تم تثبيت الموعد في تقويم العيادة بنجاح!*\n• المريض: *${targetPatient.fullName}* (${targetPatient.phone})\n• الطبيب المعالج: ${docObj.name}\n• التاريخ واليوم: *${formatReadableDayDate(
                targetDate,
                'ar',
                todayStr
              )}*\n• الوقت: *${formatTime12h(chosenTime, 'ar')}* (${dur} دقيقة)\n• الإجراء / السبب: *${finalReason}*`
            : `✅ *Appointment Booked on Clinic Calendar!*\n• Patient: *${targetPatient.fullName}* (${targetPatient.phone})\n• Treating Doctor: ${docObj.name}\n• Date: *${formatReadableDayDate(
                targetDate,
                'en',
                todayStr
              )}*\n• Time: *${formatTime12h(chosenTime, 'en')}* (${dur} min)\n• Procedure: *${finalReason}*`,
          actions: [
            {
              kind: 'open_calendar_day',
              label: isAr ? '📅 فتح اليوم بالتقويم' : '📅 View in Calendar',
              date: targetDate,
            },
            {
              kind: 'open_whatsapp_apt',
              label: isAr ? '💬 إرسال تأكيد واتساب' : '💬 WhatsApp Patient',
              patientId: targetPatient.id,
              appointmentId: savedApt.id,
              appointmentFallback: savedApt,
            },
            {
              kind: 'open_patient_chart',
              label: isAr ? '👤 ملف المريض' : '👤 Patient File',
              patientId: targetPatient.id,
            },
          ],
        };
      }

      // -----------------------------------------------------------------
      // ACTION 2: MOVE / RESCHEDULE EXISTING APPOINTMENT
      // -----------------------------------------------------------------
      if (toolName === 'reschedule_appointment') {
        const rawPtName = String(args.patientName || '').trim();
        const matches = findMatchingClinicPatients(rawPtName);
        if (matches.length === 0) {
          return {
            text: isAr
              ? `لم أجد مريضاً مسجلاً باسم (${rawPtName}) لنقل موعده.`
              : `Could not find a registered patient named (${rawPtName}) to reschedule.`,
            actions: [],
          };
        }
        const targetPatient = matches[0].patient;
        const newDate =
          parseNaturalDateFromText(args.newDate || '', todayStr) ||
          (/^\d{4}-\d{2}-\d{2}$/.test(String(args.newDate || '')) ? String(args.newDate) : tomorrowDateStr);

        const existingApt = clinicAppointments
          .filter(
            (a) =>
              a.patientId === targetPatient.id &&
              a.date >= todayStr &&
              a.status !== 'cancelled' &&
              a.status !== 'missed'
          )
          .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];

        if (!existingApt) {
          return executeInternalAiToolCall(
            'book_appointment',
            {
              patientName: targetPatient.fullName,
              date: newDate,
              time: args.newTime || '',
              treatmentType: args.newTreatmentType || '',
            },
            rLang
          );
        }

        const requestedTime =
          (/^\d{2}:\d{2}$/.test(String(args.newTime || '').trim())
            ? String(args.newTime).trim()
            : parseNaturalTimeFromText(args.newTime || '')) || existingApt.time;
        const dur = Number(existingApt.duration) || 30;
        const nextType = String(args.newTreatmentType || existingApt.type || 'مراجعة').trim();

        const slotCheck = checkCalendarSlotAndSuggest(newDate, requestedTime, dur, existingApt.id);
        if (!slotCheck.isFree) {
          const conflictPtName = patientMap[slotCheck.conflictApt?.patientId]?.fullName || (isAr ? 'مريض آخر' : 'another patient');
          const chipActions = [];
          if (slotCheck.suggestedSlot) {
            chipActions.push({
              kind: 'run_ai_prompt',
              label: isAr
                ? `⚡ نقل إلى الساعة ${formatTime12h(slotCheck.suggestedSlot, 'ar')}`
                : `⚡ Move to ${formatTime12h(slotCheck.suggestedSlot, 'en')}`,
              prompt: isAr
                ? `انقل موعد ${targetPatient.fullName} إلى تاريخ ${newDate} الساعة ${slotCheck.suggestedSlot}`
                : `Move ${targetPatient.fullName}'s appointment to ${newDate} at ${slotCheck.suggestedSlot}`,
            });
          }
          return {
            text: isAr
              ? `⚠️ الوقت ${formatTime12h(requestedTime, 'ar')} يوم ${newDate} محجوز للمريض (${conflictPtName}).${
                  slotCheck.suggestedSlot
                    ? ` أقرب وقت متاح هو **${formatTime12h(slotCheck.suggestedSlot, 'ar')}**:`
                    : ''
                }`
              : `⚠️ ${newDate} at ${formatTime12h(requestedTime, 'en')} is already booked for (${conflictPtName}).`,
            actions: chipActions,
          };
        }

        const oldDate = existingApt.date;
        const oldTime = existingApt.time;
        let updatedApt = {
          ...existingApt,
          date: newDate,
          time: slotCheck.slot,
          type: nextType,
        };

        if (supabase && !isDemoMode) {
          const { data: aRow, error: aErr } = await supabase
            .from('appointments')
            .update({
              appointment_date: newDate,
              appointment_time: slotCheck.slot,
              appointment_type: nextType,
            })
            .eq('id', existingApt.id)
            .select('*')
            .single();
          if (aErr) {
            return {
              text: isAr
                ? `⚠️ خطأ أثناء نقل الموعد سحابياً: ${formatCloudErrorMessage(aErr, 'ar')}`
                : `⚠️ Cloud error moving appointment: ${formatCloudErrorMessage(aErr, 'en')}`,
              actions: [],
            };
          }
          updatedApt = mapAptFromDb(aRow);
        }

        setStore((prev) => ({
          ...prev,
          appointments: prev.appointments.map((x) => (x.id === updatedApt.id ? updatedApt : x)),
        }));
        setCalendarDate(newDate);

        await logActivity(
          currentClinic.id,
          `نقل موعد ${targetPatient.fullName} عبر المساعد الذكي من ${oldDate} إلى ${newDate} الساعة ${slotCheck.slot}`,
          `AI Co-Pilot moved ${targetPatient.fullName} from ${oldDate} to ${newDate} at ${slotCheck.slot}`
        );
        notify(
          `تم نقل موعد (${targetPatient.fullName}) إلى ${newDate} الساعة ${formatTime12h(slotCheck.slot, 'ar')}`,
          `Moved (${targetPatient.fullName}) to ${newDate} at ${formatTime12h(slotCheck.slot, 'en')}`
        );

        return {
          text: isAr
            ? `✅ *تم نقل موعد المريض بنجاح!*\n• المريض: *${targetPatient.fullName}*\n• من: ${oldDate} (${formatTime12h(
                oldTime,
                'ar'
              )})\n• إلى الموعد الجديد: *${formatReadableDayDate(newDate, 'ar', todayStr)}* الساعة *${formatTime12h(
                slotCheck.slot,
                'ar'
              )}*\n• السبب: ${nextType}`
            : `✅ *Appointment Rescheduled!*\n• Patient: *${targetPatient.fullName}*\n• From: ${oldDate} (${formatTime12h(
                oldTime,
                'en'
              )})\n• New Slot: *${formatReadableDayDate(newDate, 'en', todayStr)}* at *${formatTime12h(
                slotCheck.slot,
                'en'
              )}*\n• Procedure: ${nextType}`,
          actions: [
            {
              kind: 'open_calendar_day',
              label: isAr ? '📅 فتح اليوم الجديد بالتقويم' : '📅 View New Day',
              date: newDate,
            },
            {
              kind: 'open_whatsapp_apt',
              label: isAr ? '💬 إبلاغ المريض واتساب' : '💬 Notify on WhatsApp',
              patientId: targetPatient.id,
              appointmentId: updatedApt.id,
              appointmentFallback: updatedApt,
            },
          ],
        };
      }

      // -----------------------------------------------------------------
      // ACTION 3: ADD NEW PATIENT (+ OPTIONAL APPOINTMENT & IQD BALANCE)
      // -----------------------------------------------------------------
      if (toolName === 'add_patient') {
        const cleanName = String(args.fullName || '').trim();
        if (!cleanName) {
          return {
            text: isAr ? 'يرجى ذكر اسم المريض الكامل لإضافته.' : 'Please provide the patient full name.',
            actions: [],
          };
        }
        const cleanPhone = normalizeDigits(String(args.phone || '')).trim() || '07700000000';
        const chosenDept =
          String(args.department || '').toLowerCase() === 'beauty' ||
          /(تجميل|ليزر|فيلر|بوتوكس|هيدرا|beauty|laser|filler|botox)/i.test(
            `${args.notes || ''} ${args.appointmentReason || ''}`
          )
            ? 'beauty'
            : 'dental';

        const matchedDoc =
          (args.doctorName &&
            clinicDoctors.find((d) =>
              normalizeArabicForSearch(d.name).includes(normalizeArabicForSearch(args.doctorName))
            )) ||
          clinicDoctors[0] || { id: 'doc_owner', name: currentClinic.ownerName || 'الطبيب المالك' };

        const totalIQD = parseIQDNumber(args.totalAmountIQD || 0);
        const paidIQD = parseIQDNumber(args.paidAmountIQD || 0);
        const initChart = {
          ...getEmptyClinicalChart(chosenDept, matchedDoc.id, matchedDoc.name),
          paymentLogs:
            paidIQD > 0
              ? [
                  {
                    id: 'pay_' + Date.now(),
                    date: todayStr,
                    amount: paidIQD,
                    doctorId: matchedDoc.id,
                    doctorName: matchedDoc.name,
                    note: 'دفعة أولى عند التسجيل',
                  },
                ]
              : [],
        };

        let createdPt = null;
        if (supabase && !isDemoMode) {
          const { data: pRow, error: pErr } = await supabase
            .from('patients')
            .insert({
              clinic_id: currentClinic.id,
              full_name: cleanName,
              phone: cleanPhone,
              total_amount_iqd: totalIQD,
              paid_amount_iqd: paidIQD,
              notes: String(args.notes || '').trim(),
              clinical_chart: initChart,
              registration_date: todayStr,
            })
            .select('*')
            .single();
          if (pErr) {
            return {
              text: isAr
                ? `⚠️ خطأ أثناء حفظ المريض سحابياً: ${formatCloudErrorMessage(pErr, 'ar')}`
                : `⚠️ Cloud error saving patient: ${formatCloudErrorMessage(pErr, 'en')}`,
              actions: [],
            };
          }
          createdPt = mapPatientFromDb(pRow);
        } else {
          createdPt = {
            id: 'p_' + Date.now(),
            clinicId: currentClinic.id,
            fullName: cleanName,
            phone: cleanPhone,
            email: '',
            dob: '',
            gender: '',
            registrationDate: todayStr,
            totalAmount: totalIQD,
            paidAmount: paidIQD,
            notes: String(args.notes || '').trim(),
            clinicalChart: initChart,
          };
        }

        setStore((prev) => ({
          ...prev,
          patients: [createdPt, ...prev.patients.filter((x) => x.id !== createdPt.id)],
        }));
        await logActivity(
          currentClinic.id,
          `إضافة مريض جديد عبر المساعد الذكي: ${createdPt.fullName} (${matchedDoc.name})`,
          `AI Co-Pilot added new patient: ${createdPt.fullName} (${matchedDoc.name})`
        );

        let aptExtraText = '';
        const chipActions = [
          {
            kind: 'open_patient_chart',
            label: isAr ? '👤 فتح ملف المريض' : '👤 Open Patient File',
            patientId: createdPt.id,
          },
        ];

        if (args.appointmentDate) {
          const parsedDate =
            parseNaturalDateFromText(args.appointmentDate, todayStr) ||
            (/^\d{4}-\d{2}-\d{2}$/.test(String(args.appointmentDate)) ? String(args.appointmentDate) : null);
          if (parsedDate) {
            const reqTime =
              (/^\d{2}:\d{2}$/.test(String(args.appointmentTime || '').trim())
                ? String(args.appointmentTime).trim()
                : parseNaturalTimeFromText(args.appointmentTime || '')) || '';
            const slotCheck = checkCalendarSlotAndSuggest(parsedDate, reqTime, 30, null);
            if (slotCheck.isFree) {
              const aptReason =
                String(args.appointmentReason || '').trim() ||
                (chosenDept === 'beauty'
                  ? isAr
                    ? 'جلسة تجميل / ليزر'
                    : 'Beauty / Laser Session'
                  : isAr
                  ? 'كشف واستشارة'
                  : 'Checkup & Consultation');
              let newAptObj = null;
              if (supabase && !isDemoMode) {
                const { data: aRow } = await supabase
                  .from('appointments')
                  .insert({
                    clinic_id: currentClinic.id,
                    patient_id: createdPt.id,
                    appointment_date: parsedDate,
                    appointment_time: slotCheck.slot,
                    duration_minutes: 30,
                    appointment_type: aptReason,
                    status: 'scheduled',
                    notes: '',
                  })
                  .select('*')
                  .single();
                if (aRow) newAptObj = mapAptFromDb(aRow);
              } else {
                newAptObj = {
                  id: 'apt_' + (Date.now() + 2),
                  clinicId: currentClinic.id,
                  patientId: createdPt.id,
                  date: parsedDate,
                  time: slotCheck.slot,
                  duration: 30,
                  type: aptReason,
                  status: 'scheduled',
                  notes: '',
                };
              }
              if (newAptObj) {
                setStore((prev) => ({
                  ...prev,
                  appointments: [...prev.appointments, newAptObj],
                }));
                aptExtraText = isAr
                  ? `\n• 📅 تم تثبيت موعده: *${formatReadableDayDate(parsedDate, 'ar', todayStr)}* الساعة *${formatTime12h(
                      slotCheck.slot,
                      'ar'
                    )}* (${aptReason})`
                  : `\n• 📅 Scheduled Appointment: *${parsedDate}* at *${formatTime12h(
                      slotCheck.slot,
                      'en'
                    )}* (${aptReason})`;
                chipActions.unshift({
                  kind: 'open_calendar_day',
                  label: isAr ? '📅 فتح اليوم بالتقويم' : '📅 View in Calendar',
                  date: parsedDate,
                });
              }
            }
          }
        }

        notify(`تمت إضافة المريض (${createdPt.fullName}) بنجاح!`, `Added patient (${createdPt.fullName})!`);

        return {
          text: isAr
            ? `✅ *تم تسجيل المريض الجديد في العيادة!*\n• الاسم: *${createdPt.fullName}* (${createdPt.phone})\n• القسم: ${
                chosenDept === 'beauty' ? 'التجميل والليزر' : 'طب الأسنان'
              } | الطبيب: ${matchedDoc.name}\n• الحساب المالي: الكلي ${formatIQD(
                totalIQD,
                'ar'
              )} | الواصل ${formatIQD(paidIQD, 'ar')} | المتبقي ${formatIQD(
                Math.max(0, totalIQD - paidIQD),
                'ar'
              )}${aptExtraText}`
            : `✅ *New Patient Added & Synced!*\n• Name: *${createdPt.fullName}* (${createdPt.phone})\n• Dept: ${
                chosenDept === 'beauty' ? 'Beauty & Laser' : 'Dental'
              } | Doctor: ${matchedDoc.name}\n• Balance: Total ${formatIQD(
                totalIQD,
                'en'
              )} | Paid ${formatIQD(paidIQD, 'en')} | Remaining ${formatIQD(
                Math.max(0, totalIQD - paidIQD),
                'en'
              )}${aptExtraText}`,
          actions: chipActions,
        };
      }

      // -----------------------------------------------------------------
      // ACTION 4: RECORD IQD INSTALLMENT PAYMENT
      // -----------------------------------------------------------------
      if (toolName === 'record_payment') {
        const rawPtName = String(args.patientName || '').trim();
        let amount = parseIQDNumber(args.amountIQD);
        if (amount > 0 && amount < 1000) amount = amount * 1000;

        if (!amount || amount <= 0) {
          return {
            text: isAr
              ? 'يرجى تحديد مبلغ الدفعة بالدينار العراقي (مثال: "سجل دفعة 50 الف لزهراء").'
              : 'Please specify the payment amount in IQD (e.g. "Record payment of 50,000 for Zahraa").',
            actions: [],
          };
        }

        const matches = findMatchingClinicPatients(rawPtName);
        if (matches.length === 0) {
          return {
            text: isAr
              ? `لم أجد مريضاً مسجلاً باسم (${rawPtName}) لتسجيل الدفعة.`
              : `Could not find a registered patient named (${rawPtName}) to record payment.`,
            actions: [],
          };
        }
        const targetPatient = matches[0].patient;
        const assignedDoc = resolvePatientDoctor(targetPatient, clinicDoctors);
        const baseChart = normalizeClinicalChart(targetPatient.clinicalChart);
        const newPaid = (Number(targetPatient.paidAmount) || 0) + amount;
        const total = Number(targetPatient.totalAmount) || 0;
        const newRem = Math.max(0, total - newPaid);

        const nextChart = {
          ...baseChart,
          doctorId: assignedDoc.id,
          doctorName: assignedDoc.name,
          paymentLogs: [
            ...(baseChart.paymentLogs || []),
            {
              id: 'pay_' + Date.now(),
              date: todayStr,
              amount,
              doctorId: assignedDoc.id,
              doctorName: assignedDoc.name,
              note: String(args.note || '').trim() || 'دفعة مسجلة عبر المساعد الذكي',
            },
          ],
        };

        if (supabase && !isDemoMode) {
          const { error: pErr } = await supabase
            .from('patients')
            .update({
              paid_amount_iqd: newPaid,
              clinical_chart: nextChart,
            })
            .eq('id', targetPatient.id);
          if (pErr) {
            return {
              text: isAr
                ? `⚠️ خطأ أثناء حفظ الدفعة سحابياً: ${formatCloudErrorMessage(pErr, 'ar')}`
                : `⚠️ Cloud error recording payment: ${formatCloudErrorMessage(pErr, 'en')}`,
              actions: [],
            };
          }
        }

        setStore((prev) => ({
          ...prev,
          patients: prev.patients.map((p) =>
            p.id === targetPatient.id ? { ...p, paidAmount: newPaid, clinicalChart: nextChart } : p
          ),
        }));

        await logActivity(
          currentClinic.id,
          `استلام دفعة ${formatIQD(amount, 'ar')} من ${targetPatient.fullName} عبر المساعد الذكي (${assignedDoc.name})`,
          `AI Co-Pilot recorded ${formatIQD(amount, 'en')} payment from ${targetPatient.fullName} (${assignedDoc.name})`
        );
        notify(
          `تم تسجيل دفعة ${formatIQD(amount, 'ar')} للمريض (${targetPatient.fullName})`,
          `Recorded ${formatIQD(amount, 'en')} for (${targetPatient.fullName})`
        );

        return {
          text: isAr
            ? `✅ *تم تسجيل الدفعة المالية وإضافتها لإيرادات الطبيب!*\n• المريض: *${targetPatient.fullName}*\n• الطبيب المعالج: ${assignedDoc.name}\n• الدفعة المستلمة الآن: *+${formatIQD(
                amount,
                'ar'
              )}*\n• إجمالي المدفوع الجديد: *${formatIQD(newPaid, 'ar')}* (من أصل ${formatIQD(
                total,
                'ar'
              )})\n• المتبقي بذمة المريض: *${formatIQD(newRem, 'ar')}*`
            : `✅ *Payment Recorded & Added to Doctor Revenues!*\n• Patient: *${targetPatient.fullName}*\n• Treating Doctor: ${assignedDoc.name}\n• New Payment: *+${formatIQD(
                amount,
                'en'
              )}*\n• Total Paid Now: *${formatIQD(newPaid, 'en')}* (of ${formatIQD(
                total,
                'en'
              )})\n• Remaining Balance: *${formatIQD(newRem, 'en')}*`,
          actions: [
            {
              kind: 'open_whatsapp_pay',
              label: isAr ? '💬 إرسال كشف الحساب واتساب' : '💬 WhatsApp Receipt',
              patientId: targetPatient.id,
            },
            {
              kind: 'open_patient_chart',
              label: isAr ? '👤 فتح الدفعات والملف' : '👤 Open Payments',
              patientId: targetPatient.id,
              detailTab: 'payments',
            },
          ],
        };
      }

      // -----------------------------------------------------------------
      // ACTION 5: GET SCHEDULE FOR ANY SINGLE DATE (TODAY / TOMORROW / DATE)
      // -----------------------------------------------------------------
      if (toolName === 'get_schedule_for_date') {
        const targetDate =
          parseNaturalDateFromText(args.date || '', todayStr) ||
          (/^\d{4}-\d{2}-\d{2}$/.test(String(args.date || '')) ? String(args.date) : todayStr);

        const dayList = clinicAppointments
          .filter((a) => a.date === targetDate && a.status !== 'cancelled' && a.status !== 'missed')
          .sort((a, b) => a.time.localeCompare(b.time));

        if (dayList.length === 0) {
          return {
            text: isAr
              ? `📅 لا توجد مواعيد مسجلة ليوم *${formatReadableDayDate(targetDate, 'ar', todayStr)}*.`
              : `📅 No appointments scheduled on *${formatReadableDayDate(targetDate, 'en', todayStr)}*.`,
            actions: [
              {
                kind: 'open_calendar_day',
                label: isAr ? `📅 فتح يوم ${targetDate} بالتقويم` : `📅 Open ${targetDate} in Calendar`,
                date: targetDate,
              },
            ],
          };
        }

        const rowsTxt = dayList
          .map((a, i) => {
            const pt = patientMap[a.patientId];
            const doc = resolvePatientDoctor(pt, clinicDoctors);
            const spec = getAppointmentSpecialtyDetails(pt, a, rLang);
            const pay = pt ? getPaymentMeta(pt) : null;
            const remBit =
              pay && pay.remaining > 0
                ? isAr
                  ? ` | متبقي: ${formatIQD(pay.remaining, 'ar')}`
                  : ` | Due: ${formatIQD(pay.remaining, 'en')}`
                : '';
            return `${i + 1}. ⏰ *${formatTime12h(a.time, rLang)}* — *${pt?.fullName || '—'}* (${pt?.phone || ''})\n   ${
              spec.badgeLabel
            } • ${a.type} | 👨‍⚕️ ${doc.name}${remBit}`;
          })
          .join('\n');

        return {
          text: isAr
            ? `📅 *جدول مواعيد ${formatReadableDayDate(targetDate, 'ar', todayStr)} — الإجمالي (${dayList.length}) مراجعين:*\n\n${rowsTxt}`
            : `📅 *Schedule for ${formatReadableDayDate(targetDate, 'en', todayStr)} — Total (${dayList.length}) patient(s):*\n\n${rowsTxt}`,
          actions: [
            {
              kind: 'open_calendar_day',
              label: isAr ? '📅 فتح هذا اليوم بالتقويم' : '📅 Open Day in Calendar',
              date: targetDate,
            },
          ],
        };
      }

      // -----------------------------------------------------------------
      // ACTION 6: WEEKLY / MONTHLY / MULTI-DAY SCHEDULE & PATIENT STATS
      // -----------------------------------------------------------------
      if (toolName === 'get_period_schedule_stats') {
        const pKey = String(args.period || 'this_week').toLowerCase();
        const [ty, tm, td] = todayStr.split('-').map(Number);
        const curDow = new Date(Date.UTC(ty, tm - 1, td)).getUTCDay(); // 0=Sun..6=Sat
        const satOffset = (curDow + 1) % 7; // Iraqi clinic week starts Saturday
        const thisWeekStart = addDaysStr(todayStr, -satOffset);
        const thisWeekEnd = addDaysStr(thisWeekStart, 6);

        let startD = thisWeekStart;
        let endD = thisWeekEnd;
        let labelAr = `هذا الأسبوع (${thisWeekStart} إلى ${thisWeekEnd})`;
        let labelEn = `This Week (Sat ${thisWeekStart} to Fri ${thisWeekEnd})`;

        if (pKey === 'next_7_days') {
          startD = todayStr;
          endD = addDaysStr(todayStr, 6);
          labelAr = `الأيام الـ 7 القادمة (${startD} إلى ${endD})`;
          labelEn = `Next 7 Days (${startD} to ${endD})`;
        } else if (pKey === 'next_week') {
          startD = addDaysStr(thisWeekStart, 7);
          endD = addDaysStr(thisWeekEnd, 7);
          labelAr = `الأسبوع القادم (${startD} إلى ${endD})`;
          labelEn = `Next Week (Sat ${startD} to Fri ${endD})`;
        } else if (pKey === 'last_7_days') {
          startD = addDaysStr(todayStr, -6);
          endD = todayStr;
          labelAr = `آخر 7 أيام (${startD} إلى ${endD})`;
          labelEn = `Last 7 Days (${startD} to ${endD})`;
        } else if (pKey === 'this_month') {
          const ym = todayStr.slice(0, 7);
          const lastDay = new Date(Date.UTC(ty, tm, 0)).getUTCDate();
          startD = `${ym}-01`;
          endD = `${ym}-${String(lastDay).padStart(2, '0')}`;
          labelAr = `هذا الشهر (${ym})`;
          labelEn = `This Month (${ym})`;
        } else if (args.startDate && args.endDate) {
          startD = args.startDate;
          endD = args.endDate;
          labelAr = `الفترة (${startD} إلى ${endD})`;
          labelEn = `Period (${startD} to ${endD})`;
        }

        const rangeApts = clinicAppointments
          .filter((a) => a.date >= startD && a.date <= endD && a.status !== 'cancelled' && a.status !== 'missed')
          .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

        const uniquePatientIds = new Set(rangeApts.map((a) => a.patientId));
        const newRegPts = clinicPatients.filter((p) => p.registrationDate >= startD && p.registrationDate <= endD);

        let dentalCnt = 0;
        let orthoCnt = 0;
        let beautyCnt = 0;
        let completedCnt = 0;
        rangeApts.forEach((a) => {
          if (a.status === 'completed') completedCnt++;
          const sp = getAppointmentSpecialtyDetails(patientMap[a.patientId], a, rLang);
          if (sp.categoryId === 'beauty' || sp.categoryId === 'laser') beautyCnt++;
          else if (sp.categoryId === 'ortho') orthoCnt++;
          else dentalCnt++;
        });

        const dayPreviewLines = rangeApts.slice(0, 18).map((a, idx) => {
          const pt = patientMap[a.patientId];
          const doc = resolvePatientDoctor(pt, clinicDoctors);
          return `${idx + 1}. *${getWeekdayName(a.date, rLang, false)} ${a.date}* (${formatTime12h(a.time, rLang)}) — *${
            pt?.fullName || '—'
          }* | ${a.type} | 👨‍⚕️ ${doc.name}`;
        });

        return {
          text: isAr
            ? `📊 *إحصائية المواعيد والمرضى — ${labelAr}:*\n• عدد المرضى المجدولين (بدون تكرار): *${uniquePatientIds.size} مريض*\n• إجمالي الجلسات والمواعيد: *${rangeApts.length} موعد* (مكتمل: ${completedCnt} | قادم/مؤكد: ${
                rangeApts.length - completedCnt
              })\n• التوزيع التخصصي: أسنان (${dentalCnt}) • تقويم (${orthoCnt}) • تجميل وليزر (${beautyCnt})\n• مرضى جدد مسجلون بهذه الفترة: *${
                newRegPts.length
              }* (إجمالي مرضى العيادة النشطين: ${clinicPatients.length})${
                dayPreviewLines.length > 0
                  ? `\n\n📅 *قائمة المواعيد:*\n${dayPreviewLines.join('\n')}`
                  : '\n\nلا توجد مواعيد مسجلة في هذه الفترة.'
              }`
            : `📊 *Patients & Schedule Summary — ${labelEn}:*\n• Unique Scheduled Patients: *${uniquePatientIds.size} patient(s)*\n• Total Appointments: *${rangeApts.length} visit(s)* (Completed: ${completedCnt} | Upcoming: ${
                rangeApts.length - completedCnt
              })\n• Breakdown: Dental (${dentalCnt}) • Ortho (${orthoCnt}) • Beauty & Laser (${beautyCnt})\n• Newly Registered Patients: *${
                newRegPts.length
              }* (Total Active Clinic Patients: ${clinicPatients.length})${
                dayPreviewLines.length > 0
                  ? `\n\n📅 *Scheduled Visits:*\n${dayPreviewLines.join('\n')}`
                  : '\n\nNo appointments scheduled in this window.'
              }`,
          actions: [
            { kind: 'open_calendar_day', label: isAr ? '📅 فتح التقويم' : '📅 Open Calendar', date: startD },
            { kind: 'open_tab', label: isAr ? '💰 الإيرادات والأطباء' : '💰 Revenues', tabId: 'revenues' },
          ],
        };
      }

      // -----------------------------------------------------------------
      // ACTION 7: FIND PATIENT(S) BY NAME OR PHONE
      // -----------------------------------------------------------------
      if (toolName === 'find_patient') {
        const matches = findMatchingClinicPatients(args.query || '');
        if (matches.length === 0) {
          return {
            text: isAr
              ? `لم أجد مريضاً مسجلاً يطابق (${args.query || '—'}).`
              : `No registered patient found matching (${args.query || '—'}).`,
            actions: [],
          };
        }

        const topMatches = matches.slice(0, 5);
        const cardsTxt = topMatches
          .map(({ patient: pt }) => {
            const pay = getPaymentMeta(pt);
            const doc = resolvePatientDoctor(pt, clinicDoctors);
            const cases = buildPatientWorkingCasesList(pt).map((c) => c.label).join(' ، ');
            const nextA = patientScheduleMap[pt.id]?.nextApt;
            return isAr
              ? `📋 *${pt.fullName}* (${pt.phone})\n• الطبيب المعالج: ${doc.name}\n• الحالات المسجلة: ${
                  cases || pt.notes || 'لا توجد حالة تخصصية بعد'
                }\n• الحساب المالي: الكلي ${formatIQD(pay.total, 'ar')} | الواصل ${formatIQD(
                  pay.paid,
                  'ar'
                )} | المتبقي *${formatIQD(pay.remaining, 'ar')}*\n• الموعد القادم: ${
                  nextA
                    ? `${formatReadableDayDate(nextA.date, 'ar', todayStr)} الساعة ${formatTime12h(
                        nextA.time,
                        'ar'
                      )} (${nextA.type})`
                    : 'لا يوجد موعد قادم محدد'
                }`
              : `📋 *${pt.fullName}* (${pt.phone})\n• Treating Doctor: ${doc.name}\n• Working Cases: ${
                  cases || pt.notes || 'None logged'
                }\n• Balance: Total ${formatIQD(pay.total, 'en')} | Paid ${formatIQD(
                  pay.paid,
                  'en'
                )} | Remaining *${formatIQD(pay.remaining, 'en')}*\n• Next Appt: ${
                  nextA
                    ? `${nextA.date} at ${formatTime12h(nextA.time, 'en')} (${nextA.type})`
                    : 'None scheduled'
                }`;
          })
          .join('\n\n');

        const chipActions = [];
        topMatches.slice(0, 3).forEach(({ patient: pt }) => {
          chipActions.push({
            kind: 'open_patient_chart',
            label: isAr ? `👤 ملف ${pt.fullName}` : `👤 ${pt.fullName} Chart`,
            patientId: pt.id,
          });
        });
        if (topMatches.length === 1) {
          chipActions.push({
            kind: 'open_whatsapp_pay',
            label: isAr ? '💬 كشف حساب واتساب' : '💬 WhatsApp Balance',
            patientId: topMatches[0].patient.id,
          });
        }

        return { text: cardsTxt, actions: chipActions };
      }

      // -----------------------------------------------------------------
      // ACTION 8: LIST PATIENTS WHO HAVE NOT PAID FULLY (UNPAID BALANCES)
      // -----------------------------------------------------------------
      if (toolName === 'list_unpaid_patients') {
        const docFilterNorm = normalizeArabicForSearch(args.doctorName || '');
        const debtors = clinicPatients
          .map((p) => ({ p, pay: getPaymentMeta(p), doc: resolvePatientDoctor(p, clinicDoctors) }))
          .filter((x) => {
            if (x.pay.remaining <= 0) return false;
            if (!docFilterNorm) return true;
            return normalizeArabicForSearch(x.doc.name).includes(docFilterNorm);
          })
          .sort((a, b) => b.pay.remaining - a.pay.remaining);

        if (debtors.length === 0) {
          return {
            text: isAr
              ? '✓ ممتاز! لا يوجد أي مرضى عليهم ديون أو أقساط متبقية حالياً — جميع الحسابات مسددة بالكامل.'
              : '✓ Great news! No patients have unpaid remaining balances right now.',
            actions: [],
          };
        }

        const totalOwed = debtors.reduce((s, x) => s + x.pay.remaining, 0);
        const topLines = debtors
          .slice(0, 15)
          .map(
            (x, i) =>
              `${i + 1}. *${x.p.fullName}* (${x.p.phone}) — المتبقي: *${formatIQD(
                x.pay.remaining,
                rLang
              )}* (${isAr ? 'الواصل' : 'Paid'}: ${formatIQD(x.pay.paid, rLang)} / ${formatIQD(
                x.pay.total,
                rLang
              )}) | 👨‍⚕️ ${x.doc.name}`
          )
          .join('\n');

        const chips = debtors.slice(0, 3).map((x) => ({
          kind: 'open_patient_chart',
          label: `💰 ${x.p.fullName}`,
          patientId: x.p.id,
          detailTab: 'payments',
        }));
        chips.push({
          kind: 'open_tab',
          label: isAr ? '📊 فتح الإيرادات والأطباء' : '📊 Open Revenues Tab',
          tabId: 'revenues',
        });

        return {
          text: isAr
            ? `🧾 *المرضى الذين لم يسددوا المبلغ بالكامل (${debtors.length} مريض — إجمالي المتبقي ${formatIQD(
                totalOwed,
                'ar'
              )}):*\n\n${topLines}`
            : `🧾 *Patients Not Paid in Full (${debtors.length} patients — Total Remaining ${formatIQD(
                totalOwed,
                'en'
              )}):*\n\n${topLines}`,
          actions: chips,
        };
      }

      return { text: '', actions: [] };
    },
    [
      currentClinic,
      lang,
      todayStr,
      tomorrowDateStr,
      findMatchingClinicPatients,
      clinicDoctors,
      supabase,
      isDemoMode,
      checkCalendarSlotAndSuggest,
      patientMap,
      clinicAppointments,
      clinicPatients,
      buildPatientWorkingCasesList,
      patientScheduleMap,
      normalizeArabicForSearch,
      notify,
    ]
  );

  // Build rich live clinic context snapshot (including Weekly & Monthly stats) + Action Tool instructions
  const buildInternalClinicSystemPrompt = useCallback(
    (userQuestion = '') => {
      if (!currentClinic) return '';
      const [ty, tm, td] = todayStr.split('-').map(Number);
      const curDow = new Date(Date.UTC(ty, tm - 1, td)).getUTCDay();
      const satOffset = (curDow + 1) % 7;
      const weekStart = addDaysStr(todayStr, -satOffset);
      const weekEnd = addDaysStr(weekStart, 6);
      const monthPrefix = todayStr.slice(0, 7);

      const weekApts = clinicAppointments
        .filter((a) => a.date >= weekStart && a.date <= weekEnd && a.status !== 'cancelled' && a.status !== 'missed')
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      const weekUniquePts = new Set(weekApts.map((a) => a.patientId)).size;

      const monthApts = clinicAppointments.filter(
        (a) => a.date.startsWith(monthPrefix) && a.status !== 'cancelled' && a.status !== 'missed'
      );
      const monthUniquePts = new Set(monthApts.map((a) => a.patientId)).size;

      const formatAptBrief = (list) =>
        list.length === 0
          ? 'None'
          : list
              .slice(0, 25)
              .map((a) => {
                const pt = patientMap[a.patientId];
                const doc = resolvePatientDoctor(pt, clinicDoctors);
                const spec = getAppointmentSpecialtyDetails(pt, a, lang);
                const pay = pt ? getPaymentMeta(pt) : null;
                return `- ${a.date} ${formatTime12h(a.time, lang)} (24h: ${a.time}) | Patient: ${
                  pt?.fullName || 'Unknown'
                } (${pt?.phone || ''}) | Doctor: ${doc.name} | Category: ${spec.badgeLabel} | For: ${a.type} | Status: ${
                  a.status
                }${pay && pay.remaining > 0 ? ` | Remaining Due: ${formatIQD(pay.remaining, lang)}` : ''}`;
              })
              .join('\n');

      const doctorsSummaryTxt = doctorRevenueAnalytics.doctorSummaries
        .map(
          (ds) =>
            `- ${ds.doctor.name} (${ds.doctor.specialty}, Share ${ds.doctor.sharePercent}%): ${ds.patientsCount} patients, ${
              ds.totalWorkingCases
            } active cases [Endo:${ds.endoCount}, Crown:${ds.prosthoCount}, Ortho:${ds.orthoCount}, Beauty:${
              ds.beautyCount
            }], Contracted Total: ${formatIQD(ds.totalTreatmentIQD, lang)}, All-Time Collected: ${formatIQD(
              ds.allTimePaidIQD,
              lang
            )}, Remaining Patient Debt: ${formatIQD(ds.remainingDebtIQD, lang)}`
        )
        .join('\n');

      const allPatientsRosterTxt = clinicPatients
        .slice(0, 80)
        .map((p) => {
          const pay = getPaymentMeta(p);
          const doc = resolvePatientDoctor(p, clinicDoctors);
          const nextA = patientScheduleMap[p.id]?.nextApt;
          return `- ${p.fullName} | Phone: ${p.phone} | Doctor: ${doc.name} | Total: ${pay.total} IQD, Paid: ${pay.paid} IQD, Remaining: ${
            pay.remaining
          } IQD${nextA ? ` | Next Appt: ${nextA.date} ${nextA.time} (${nextA.type})` : ''}`;
        })
        .join('\n');

      return `You are the v19 Action AI Co-Pilot for the clinic owner, doctors, and assistant at "${currentClinic.name}" (${currentClinic.city}, Iraq).
Current Baghdad Date (Today): ${todayStr} (${getWeekdayName(todayStr, 'en', true)} / ${getWeekdayName(todayStr, 'ar', true)})
Tomorrow (1 Day Later): ${tomorrowDateStr} (${getWeekdayName(tomorrowDateStr, 'en', true)})
2 Days Later: ${twoDaysDateStr} (${getWeekdayName(twoDaysDateStr, 'en', true)})
Current Iraqi Clinic Week (Sat-Fri): ${weekStart} to ${weekEnd}
Clinic Hours: ${currentClinic.openTime || '09:00'} to ${currentClinic.closeTime || '20:30'}

OVERALL CLINIC SNAPSHOT:
- Total Registered Active Patients: ${clinicPatients.length} (Dental: ${dentalPatientsCount}, Beauty & Laser: ${beautyPatientsCount})
- THIS WEEK (${weekStart} to ${weekEnd}): ${weekUniquePts} unique scheduled patients across ${weekApts.length} appointments
- THIS MONTH (${monthPrefix}): ${monthUniquePts} unique scheduled patients across ${monthApts.length} appointments
- Total Collected Cash (All-Time): ${formatIQD(stats.totalCollected, lang)}
- Total Remaining Unpaid Receivables (Debts): ${formatIQD(stats.totalReceivables, lang)}

PER-DOCTOR REVENUES & WORKING CASES (${clinicDoctors.length} DOCTORS):
${doctorsSummaryTxt || 'No doctors'}

TODAY'S SCHEDULE (${todayStr} — ${stats.todayApts.length} appointments):
${formatAptBrief(stats.todayApts)}

THIS WEEK'S FULL SCHEDULE (${weekStart}..${weekEnd} — ${weekApts.length} appointments):
${formatAptBrief(weekApts)}

REGISTERED CLINIC PATIENTS ROSTER (Match English names like "Zahraa" to Arabic "زهراء" when calling tools):
${allPatientsRosterTxt || 'No registered patients yet'}

ACTION & TOOL CALLING RULES:
1. Whenever asked to BOOK/PUT a patient on the calendar (e.g. "put Zahraa in calendar two days later at 4:30 PM", "احجز لمصطفى بعد يومين الساعة 5"), call \`book_appointment\` with the computed YYYY-MM-DD \`date\` (relative to Today ${todayStr}) and 24-hour HH:MM \`time\`. If the user writes an English name (e.g. Zahraa) that matches an Arabic patient in the roster (e.g. زهراء عبد الكريم), pass their exact fullName from the roster.
2. Whenever asked to MOVE / RESCHEDULE an appointment, call \`reschedule_appointment\`.
3. Whenever asked to ADD / CREATE a new patient, call \`add_patient\`.
4. Whenever asked to RECORD / ADD an IQD payment received from a patient, call \`record_payment\`.
5. Whenever asked how many patients or appointments we have this week, next week, or this month, call \`get_period_schedule_stats\`. For a single date, call \`get_schedule_for_date\`. For patient lookup, call \`find_patient\`. For unpaid debts, call \`list_unpaid_patients\`.
6. Reply in the same language as the user's message (English if asked in English, Arabic if asked in Arabic).`;
    },
    [
      currentClinic,
      todayStr,
      tomorrowDateStr,
      twoDaysDateStr,
      lang,
      clinicPatients,
      clinicAppointments,
      dentalPatientsCount,
      beautyPatientsCount,
      stats,
      clinicDoctors,
      doctorRevenueAnalytics.doctorSummaries,
      patientMap,
      patientScheduleMap,
    ]
  );

  // =====================================================================
  // DETERMINISTIC BILINGUAL LOCAL ACTION & ANALYTICS AGENT (NO API KEY NEEDED!)
  // =====================================================================
  const runLocalClinicSmartAgent = useCallback(
    async (rawQ) => {
      const rawTrim = String(rawQ || '').trim();
      const q = normalizeDigits(rawTrim).toLowerCase();
      const isEn = /[a-z]{3,}/i.test(q) && !/[\u0600-\u06FF]/.test(q);
      const rLang = isEn ? 'en' : lang;
      const isAr = rLang === 'ar';

      const parsedDate = parseNaturalDateFromText(rawTrim, todayStr);
      const parsedTime = parseNaturalTimeFromText(rawTrim);
      const parsedProc = extractProcedureFromCommand(rawTrim, rLang);
      const phoneMatch = normalizeDigits(rawTrim).match(/\b((?:00964|964|07)\d{8,10})\b/);

      // 1. DETECT "RECORD PAYMENT" COMMAND
      const isPaymentAction =
        /(?:سجل|اضف|أضف|إضافة|اضافة|استلمت|استلام|دفع|دفعت|تسديد)\s*(?:دفعة|دفعه|قسط|واصل|مبلغ)/i.test(q) ||
        /(?:record|add|log|received)\s+(?:a\s+)?(?:payment|installment)/i.test(q) ||
        (/^(?:دفعة|دفعه|payment)\b/i.test(q) && parseNaturalIQDFromText(rawTrim) > 0);

      if (isPaymentAction) {
        const amt = parseNaturalIQDFromText(rawTrim);
        return executeInternalAiToolCall(
          'record_payment',
          { patientName: rawTrim, amountIQD: amt },
          rLang
        );
      }

      // 2. DETECT "MOVE / RESCHEDULE APPOINTMENT" COMMAND
      const isRescheduleAction =
        /(?:انقل|نقل|أجل|اجل|تأجيل|تاجيل|غير|تغيير|حول)\s+(?:موعد|جلسة|جلسه)?/i.test(q) ||
        /(?:move|reschedule|postpone|shift|change)\s+(?:appointment|apt|visit|for)?/i.test(q);

      if (isRescheduleAction && (parsedDate || parsedTime)) {
        return executeInternalAiToolCall(
          'reschedule_appointment',
          {
            patientName: rawTrim,
            newDate: parsedDate || tomorrowDateStr,
            newTime: parsedTime || '',
            newTreatmentType: parsedProc || '',
          },
          rLang
        );
      }

      // 3. DETECT "ADD NEW PATIENT" COMMAND
      const isAddPatientAction =
        /(?:اضف|أضف|إضافة|اضافة|سجل|تسجيل|انشئ|أنشئ)\s+(?:مريض|مريضة|مراجع|مراجعة)(?:\s+جديد(?:ة)?)?/i.test(q) ||
        /(?:add|create|register)\s+(?:a\s+)?(?:new\s+)?(?:patient|client)/i.test(q);

      if (isAddPatientAction) {
        let extractedName = rawTrim
          .replace(/(?:اضف|أضف|إضافة|اضافة|سجل|تسجيل|انشئ|أنشئ)\s+(?:مريض|مريضة|مراجع|مراجعة)(?:\s+جديد(?:ة)?)?\s*(?:باسم|اسمه|اسمها)?/i, '')
          .replace(/(?:add|create|register)\s+(?:a\s+)?(?:new\s+)?(?:patient|client)\s*(?:named)?/i, '')
          .replace(/\b(?:00964|964|07)\d{8,10}\b/g, ' ')
          .split(/(?:الكلي|الواصل|المبلغ|بمبلغ|موعد|بعد|يوم|بتاريخ|الساعة|total|paid|on|at|tomorrow|in\s+\d)/i)[0]
          .replace(/[^\u0600-\u06FFa-zA-Z\s]/g, ' ')
          .trim();

        const totalMatch = normalizeDigits(rawTrim).match(/(?:الكلي|كلي|total)\s*[:=]?\s*(\d[\d,\.]*\s*(?:الف|ألف|مليون|k)?)/i);
        const paidMatch = normalizeDigits(rawTrim).match(/(?:الواصل|واصل|المدفوع|مدفوع|دفعة|paid)\s*[:=]?\s*(\d[\d,\.]*\s*(?:الف|ألف|مليون|k)?)/i);

        return executeInternalAiToolCall(
          'add_patient',
          {
            fullName: extractedName,
            phone: phoneMatch ? phoneMatch[1] : '',
            totalAmountIQD: totalMatch ? parseNaturalIQDFromText(totalMatch[1]) : 0,
            paidAmountIQD: paidMatch ? parseNaturalIQDFromText(paidMatch[1]) : 0,
            appointmentDate: parsedDate || '',
            appointmentTime: parsedTime || '',
            appointmentReason: parsedProc || '',
          },
          rLang
        );
      }

      // 4. DETECT "BOOK / PUT IN CALENDAR" COMMAND
      const isBookAction =
        /(?:احجز|حجز|ثبت|تثبيت|خل|خلي|ضع|حط|جدول\s+موعد|اضف\s+موعد|أضف\s+موعد|سجل\s+موعد)/i.test(q) ||
        /(?:\bput\b|\bbook\b|\bschedule\b|\bset\s+up\b|\badd\s+appointment\b)/i.test(q);

      if (isBookAction) {
        let candidateName = rawTrim;
        const ptMatches = findMatchingClinicPatients(rawTrim);
        if (ptMatches.length === 0) {
          candidateName = rawTrim
            .replace(/(?:احجز|حجز|ثبت|خلي|خل|ضع|حط|اضف|أضف|سجل)\s*(?:موعد)?\s*(?:للمريض|للمريضة|لـ|ل|الى|إلى)?/i, '')
            .replace(/(?:put|book|schedule|add)\s*(?:an?\s+)?(?:appointment)?\s*(?:for)?/i, '')
            .replace(/\b(?:00964|964|07)\d{8,10}\b/g, ' ')
            .split(/(?:في\s+التقويم|بالتقويم|بعد|يوم|بتاريخ|غداً|غدا|باجر|اليوم|الساعة|ساعة|\bin\s+(?:the\s+)?(?:appointment\s+)?calendar|\bon\b|\bat\b|\btwo\b|\btomorrow\b|\btoday\b|\bin\s+\d|\d+\s+days?)/i)[0]
            .replace(/[^\u0600-\u06FFa-zA-Z\s]/g, ' ')
            .trim();
        }

        return executeInternalAiToolCall(
          'book_appointment',
          {
            patientName: ptMatches.length > 0 ? ptMatches[0].patient.fullName : candidateName || rawTrim,
            patientPhone: phoneMatch ? phoneMatch[1] : '',
            date: parsedDate || tomorrowDateStr,
            time: parsedTime || '',
            treatmentType: parsedProc || '',
          },
          rLang
        );
      }

      // 5. DETECT "UNPAID / NOT PAID FULLY / DEBTS" QUERY
      if (/(دين|ديون|متبقي|اقساط|أقساط|ذمة|بذمته|غير\s*مدفوع|ما\s*دافع|لم\s*يسدد|مو\s*مسدد|not\s+paid|unpaid|debt|remain|owe|balance)/i.test(q)) {
        return executeInternalAiToolCall('list_unpaid_patients', {}, rLang);
      }

      // 6. DETECT WEEKLY / MONTHLY / "HOW MANY PATIENTS" QUERIES
      if (
        /(هذا\s*الأسبوع|هذا\s*الاسبوع|هالأسبوع|هالاسبوع|الأسبوع\s*الحالي|الاسبوع\s*الحالي|الأسبوع\s*القادم|الاسبوع\s*القادم|الأسبوع\s*الجاي|الاسبوع\s*الجاي|الأسبوع\s*الماضي|الاسبوع\s*الماضي|هذا\s*الشهر|هالشهر|الشهر\s*الحالي|كم\s*مريض|كم\s*مراجع|عدد\s*المرضى|عدد\s*المواعيد|this\s+week|current\s+week|next\s+week|last\s+week|past\s+week|this\s+month|current\s+month|how\s+many\s+(?:patients?|appointments?))/i.test(
          q
        )
      ) {
        if (parsedDate && !/(week|month|أسبوع|اسبوع|شهر)/i.test(q)) {
          return executeInternalAiToolCall('get_schedule_for_date', { date: parsedDate }, rLang);
        }
        let periodId = 'this_week';
        if (/(الأسبوع\s*القادم|الاسبوع\s*القادم|الأسبوع\s*الجاي|الاسبوع\s*الجاي|next\s+week)/i.test(q)) {
          periodId = 'next_week';
        } else if (/(last\s+week|past\s+week|الأسبوع\s*الماضي|الاسبوع\s*الماضي)/i.test(q)) {
          periodId = 'last_7_days';
        } else if (/(هذا\s*الشهر|هالشهر|الشهر\s*الحالي|this\s+month|current\s+month)/i.test(q)) {
          periodId = 'this_month';
        }
        return executeInternalAiToolCall('get_period_schedule_stats', { period: periodId }, rLang);
      }

      // 7. DETECT SINGLE-DAY SCHEDULE / APPOINTMENTS LIST QUERY
      const asksForSchedule = /(مواعيد|جدول|قائمة\s*مرضى|مراجعين|منو\s*عدنا|منو\s*عندنا|تنبيه|schedule|appointments?|patient\s*lists?|who\s+is\s+(?:coming|scheduled))/i.test(q);
      if (asksForSchedule) {
        if (/(غداً\s*وبعد|غدا\s*وبعد|tomorrow\s*(?:and|&)\s*(?:in\s*)?2|تنبيهات)/i.test(q)) {
          return {
            text: buildStaffBriefingText('both'),
            actions: [
              { kind: 'open_tab', label: isAr ? '🔔 فتح مركز التنبيهات' : '🔔 Open Alerts Tab', tabId: 'alerts' },
            ],
          };
        }
        if (parsedDate) {
          return executeInternalAiToolCall('get_schedule_for_date', { date: parsedDate }, rLang);
        }
        return executeInternalAiToolCall('get_schedule_for_date', { date: todayStr }, rLang);
      }

      // 8. DETECT REVENUES & PER-DOCTOR EARNINGS QUERY
      if (/(ايراد|إيراد|دخل|ارباح|أرباح|مقبوض|فلوس|طبيب|أطباء|اطباء|نسب|حصة|حصص|revenue|earn|money|doctor|share|collect)/i.test(q)) {
        const docLines = doctorRevenueAnalytics.doctorSummaries.map((ds) => {
          const pct = Number(ds.doctor.sharePercent) || 100;
          const netAll = Math.round((ds.allTimePaidIQD * pct) / 100);
          return isAr
            ? `• *${ds.doctor.name}* (${ds.doctor.specialty}): ${ds.patientsCount} مريض (${ds.totalWorkingCases} حالة) | المقبوض: ${formatIQD(
                ds.allTimePaidIQD,
                'ar'
              )}${pct < 100 ? ` | صافي الطبيب (${pct}%): ${formatIQD(netAll, 'ar')}` : ''} | المتبقي عند مرضاه: ${formatIQD(
                ds.remainingDebtIQD,
                'ar'
              )}`
            : `• *${ds.doctor.name}* (${ds.doctor.specialty}): ${ds.patientsCount} pts (${ds.totalWorkingCases} cases) | Collected: ${formatIQD(
                ds.allTimePaidIQD,
                'en'
              )}${pct < 100 ? ` | Net (${pct}%): ${formatIQD(netAll, 'en')}` : ''} | Remaining: ${formatIQD(
                ds.remainingDebtIQD,
                'en'
              )}`;
        });
        return {
          text: isAr
            ? `💰 *ملخص إيرادات العيادة والأطباء:*\n• إجمالي المقبوض الكلي: ${formatIQD(
                stats.totalCollected,
                'ar'
              )}\n• إجمالي المبالغ المتبقية (الديون): ${formatIQD(
                stats.totalReceivables,
                'ar'
              )}\n\n*تفصيل كل طبيب:*\n${docLines.join('\n')}`
            : `💰 *Clinic & Per-Doctor Revenues:*\n• Total Collected: ${formatIQD(
                stats.totalCollected,
                'en'
              )}\n• Total Remaining Receivables: ${formatIQD(
                stats.totalReceivables,
                'en'
              )}\n\n*By Doctor:*\n${docLines.join('\n')}`,
          actions: [
            { kind: 'open_tab', label: isAr ? '📊 فتح الإيرادات والأطباء' : '📊 Open Revenues Tab', tabId: 'revenues' },
          ],
        };
      }

      // 9. DETECT PATIENT SEARCH BY NAME (ARABIC OR ENGLISH) OR PHONE
      const ptMatches = findMatchingClinicPatients(rawTrim);
      if (ptMatches.length > 0) {
        return executeInternalAiToolCall('find_patient', { query: rawTrim }, rLang);
      }

      // 10. DETECT ACTIVE CLINICAL CASES SUMMARY
      if (/(حالات|عصب|جذر|زركون|تاج|جسر|تركيب|تقويم|تجميل|فيلر|بوتوكس|ليزر|هيدرا|case|endo|crown|bridge|ortho|beauty|laser|filler|botox)/i.test(q)) {
        const tTotals = doctorRevenueAnalytics.totals;
        return {
          text: isAr
            ? `🦷 *ملخص الحالات العلاجية الشغالة في العيادة (${tTotals.totalWorkingCases} حالة):*\n• علاج العصب وحشوات الجذور: ${tTotals.endoCount}\n• التيجان والجسور والزركون: ${tTotals.prosthoCount}\n• حالات تقويم الأسنان الفعالة: ${tTotals.orthoCount}\n• جلسات التجميل والفيلر والليزر: ${tTotals.beautyCount}`
            : `🦷 *Active Working Clinical Cases (${tTotals.totalWorkingCases} total):*\n• Endodontics (Root Canal): ${tTotals.endoCount}\n• Crown & Bridge / Zirconia: ${tTotals.prosthoCount}\n• Active Orthodontics: ${tTotals.orthoCount}\n• Beauty, Filler & Laser: ${tTotals.beautyCount}`,
          actions: [
            { kind: 'open_tab', label: isAr ? '📊 تفصيل حالات كل طبيب' : '📊 Per-Doctor Cases', tabId: 'revenues' },
          ],
        };
      }

      // 11. DEFAULT EXECUTIVE SUMMARY + ACTION EXAMPLES
      return {
        text: isAr
          ? `📊 *الملخص الفوري لـ (${currentClinic?.name}):*\n• مواعيد اليوم (${todayStr}): ${stats.todayApts.length} مراجعين\n• تنبيهات غداً (${tomorrowDateStr}): ${advanceAlerts.tomorrowApts.length} مراجعين | بعد يومين: ${advanceAlerts.twoDaysApts.length} مراجعين\n• إجمالي المرضى النشطين: ${clinicPatients.length} (أطباء العيادة: ${clinicDoctors.length})\n• إجمالي المقبوض: ${formatIQD(
              stats.totalCollected,
              'ar'
            )} | المتبقي (ديون): ${formatIQD(
              stats.totalReceivables,
              'ar'
            )}\n\n💡 *جرّب كتابة أمر مباشر مثل:*\n• "كم مريض عدنا هذا الأسبوع؟"\n• "احجز لزهراء بعد يومين الساعة 4:30 تقويم"\n• "سجل دفعة 50 الف لزهراء"\n• "منو المرضى اللي ما دافعين كامل؟"`
          : `📊 *Live Snapshot for (${currentClinic?.name}):*\n• Today's Appointments (${todayStr}): ${stats.todayApts.length}\n• Tomorrow (${tomorrowDateStr}): ${advanceAlerts.tomorrowApts.length} | In 2 Days: ${advanceAlerts.twoDaysApts.length}\n• Active Patients: ${clinicPatients.length} (${clinicDoctors.length} doctors)\n• Total Collected: ${formatIQD(
              stats.totalCollected,
              'en'
            )} | Remaining Receivables: ${formatIQD(
              stats.totalReceivables,
              'en'
            )}\n\n💡 *Try an action command:*\n• "How many patients do we have this week?"\n• "Put Zahraa in the calendar two days later at 4:30 PM for Ortho"\n• "Record payment of 50,000 for Zahraa"\n• "Which patients have not paid fully?"`,
        actions: [
          { kind: 'open_calendar_day', label: isAr ? '📅 جدول اليوم' : '📅 Today Schedule', date: todayStr },
          { kind: 'open_tab', label: isAr ? '💰 الإيرادات والأطباء' : '💰 Revenues', tabId: 'revenues' },
        ],
      };
    },
    [
      lang,
      todayStr,
      tomorrowDateStr,
      executeInternalAiToolCall,
      findMatchingClinicPatients,
      buildStaffBriefingText,
      doctorRevenueAnalytics,
      stats,
      advanceAlerts,
      clinicPatients.length,
      clinicDoctors.length,
      currentClinic?.name,
    ]
  );

  const handleSendInternalAiQuestion = async (presetText = null) => {
    const clean = String(presetText ?? internalAiInput).trim();
    if (!clean || !currentClinic || internalAiTyping) return;

    const historySnap = internalAiMessages;
    const userMsg = { id: 'iu_' + Date.now(), sender: 'user', text: clean };
    setInternalAiMessages((prev) => [...prev, userMsg]);
    if (presetText === null) setInternalAiInput('');

    const isEnQuery = /[a-z]{3,}/i.test(clean) && !/[\u0600-\u06FF]/.test(clean);
    const replyLang = isEnQuery ? 'en' : lang;

    setInternalAiTyping(true);
    try {
      let liveFailedNote = '';
      if (liveAiStatus.isLive) {
        const res = await callLiveGeminiChat({
          systemInstruction: buildInternalClinicSystemPrompt(clean),
          historyMessages: historySnap,
          userText: clean,
          apiKey: liveAiStatus.effectiveKey,
          modelId: liveAiStatus.model,
          proxyUrl: liveAiStatus.effectiveProxy,
          tools: INTERNAL_CLINIC_AI_TOOLS,
        });

        if (res.ok) {
          if (Array.isArray(res.functionCalls) && res.functionCalls.length > 0) {
            const combinedTexts = [];
            const combinedActions = [];
            for (const fc of res.functionCalls) {
              const execRes = await executeInternalAiToolCall(fc.name, fc.args || {}, replyLang);
              if (execRes?.text) combinedTexts.push(execRes.text);
              if (Array.isArray(execRes?.actions)) combinedActions.push(...execRes.actions);
            }
            if (res.text && combinedTexts.length === 0) {
              combinedTexts.push(res.text);
            }
            setInternalAiMessages((prev) => [
              ...prev,
              {
                id: 'ia_' + Date.now(),
                sender: 'ai',
                text: combinedTexts.join('\n\n'),
                actions: combinedActions,
                engine: 'live',
                providerLabel: liveAiStatus.providerLabel,
                modelUsed: res.modelUsed,
              },
            ]);
            return;
          }

          if (res.text) {
            setInternalAiMessages((prev) => [
              ...prev,
              {
                id: 'ia_' + Date.now(),
                sender: 'ai',
                text: res.text,
                actions: [],
                engine: 'live',
                providerLabel: liveAiStatus.providerLabel,
                modelUsed: res.modelUsed,
              },
            ]);
            return;
          }
        } else if (res.reason === 'AQ_AUTH_BUG' || res.reason === 'FORBIDDEN_403' || res.reason === 'NETWORK_BLOCKED') {
          liveFailedNote =
            replyLang === 'ar'
              ? `\n\n_(ملاحظة: تعذر الوصول لخادم Google بمفتاحك الحالي — استبدله بمفتاح Groq مجاني يبدأ بـ gsk_ من console.groq.com/keys ليعمل الذكاء الحي في العراق فوراً)_`
              : `\n\n_(Note: Google API rejected or blocked the current key — paste a free Groq key starting with gsk_ from console.groq.com/keys for instant live AI in Iraq)_`;
        }
      }

      // Automatic zero-downtime fallback to Local Action & Analytics Smart Agent
      const localRes = await runLocalClinicSmartAgent(clean);
      setInternalAiMessages((prev) => [
        ...prev,
        {
          id: 'ia_' + (Date.now() + 1),
          sender: 'ai',
          text: localRes.text + liveFailedNote,
          actions: localRes.actions || [],
          engine: 'rules',
        },
      ]);
    } finally {
      setInternalAiTyping(false);
    }
  };

  // Export Per-Doctor Revenues, Working Cases & Patient Money Ledger to Excel CSV
  const handleExportDoctorRevenuesCsv = () => {
    if (!currentClinic) return;
    const headers =
      lang === 'ar'
        ? [
            'الطبيب المعالج',
            'تخصص الطبيب',
            'نسبة الطبيب %',
            'اسم المريض',
            'رقم الهاتف',
            'الحالات العلاجية للطبيب',
            'المبلغ الكلي للعلاج (د.ع)',
            'إجمالي المدفوع (د.ع)',
            'المقبوض بالفترة المحددة (د.ع)',
            'حصة الطبيب الصافية (د.ع)',
            'حصة العيادة (د.ع)',
            'المتبقي بذمة المريض (د.ع)',
            'الموعد القادم / الأخير',
          ]
        : [
            'Doctor Name',
            'Specialty',
            'Doctor Share %',
            'Patient Name',
            'Phone',
            'Working Cases',
            'Total Treatment IQD',
            'All-Time Paid IQD',
            'Period Collected IQD',
            'Doctor Net Share IQD',
            'Clinic Share IQD',
            'Remaining Debt IQD',
            'Next / Last Appointment',
          ];

    const rows = doctorRevenueAnalytics.allLedgerRows.map((item) => {
      const sharePct = Number(item.doctor.sharePercent) || 100;
      const docNet = Math.round((item.periodPaid * sharePct) / 100);
      const clinicNet = Math.max(0, item.periodPaid - docNet);
      const casesTxt =
        item.casesList.length > 0
          ? item.casesList.map((c) => c.label).join(' | ')
          : (item.patient.notes || '').replace(/\s+/g, ' ') || '—';
      const aptObj = item.nextApt || item.lastApt;
      const aptTxt = aptObj ? `${aptObj.date} ${aptObj.time} (${aptObj.type})` : '—';

      return [
        item.doctor.name,
        item.doctor.specialty || '',
        `${sharePct}%`,
        item.patient.fullName || '',
        item.patient.phone || '',
        casesTxt,
        item.pay.total,
        item.pay.paid,
        item.periodPaid,
        docNet,
        clinicNet,
        item.pay.remaining,
        aptTxt,
      ]
        .map(csvEscapeCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(csvEscapeCell).join(','), ...rows].join('\r\n');
    const fileName = `ClinicFlow-Doctor-Revenues-${getSafeClinicFileSlug()}-${todayStr}.csv`;
    triggerBrowserFileDownload(csvContent, fileName, 'text/csv;charset=utf-8');
    notify(
      'تم تنزيل تقرير إيرادات وحالات الأطباء بصيغة Excel (CSV)!',
      'Exported Doctor Revenues & Cases Excel (CSV)!'
    );
  };

  // Send Complete Doctor Revenue & Working Cases Statement to that Doctor via WhatsApp
  const handleSendDoctorRevenueWhatsApp = (docSummary) => {
    if (!currentClinic || !docSummary) return;
    const doc = docSummary.doctor;
    const sharePct = Number(doc.sharePercent) || 100;
    const periodLabelAr =
      revenuePeriod === 'today'
        ? `اليوم (${todayStr})`
        : revenuePeriod === 'month'
        ? `هذا الشهر (${currentMonthPrefix})`
        : revenuePeriod === 'custom_month'
        ? `شهر (${revenueCustomMonth})`
        : 'الإجمالي الكلي';
    const periodLabelEn =
      revenuePeriod === 'today'
        ? `Today (${todayStr})`
        : revenuePeriod === 'month'
        ? `This Month (${currentMonthPrefix})`
        : revenuePeriod === 'custom_month'
        ? `Month (${revenueCustomMonth})`
        : 'All-Time Total';

    const topPatientsLines = docSummary.patients
      .slice(0, 15)
      .map(
        (item, i) =>
          `${i + 1}. ${item.patient.fullName} — المقبوض: ${formatIQD(item.periodPaid, lang)} (المتبقي: ${formatIQD(
            item.pay.remaining,
            lang
          )})`
      )
      .join('\n');

    const msg =
      lang === 'ar'
        ? `📊 *كشف الإيرادات والحالات العلاجية — ${currentClinic.name}*\n👨‍⚕️ *الطبيب:* ${doc.name} (${doc.specialty})\n🗓️ *الفترة:* ${periodLabelAr}\n\n• عدد المرضى المسجلين: ${docSummary.patientsCount}\n• الحالات العلاجية الشغالة: (${docSummary.totalWorkingCases}) حالة [عصب: ${docSummary.endoCount} | تركيبات: ${docSummary.prosthoCount} | تقويم: ${docSummary.orthoCount} | تجميل/ليزر: ${docSummary.beautyCount}]\n• إجمالي قيمة العلاجات: ${formatIQD(
            docSummary.totalTreatmentIQD,
            'ar'
          )}\n• *المبالغ المقبوضة من المرضى:* ${formatIQD(docSummary.periodCollectedIQD, 'ar')}${
            sharePct < 100
              ? `\n• *صافي حصة الطبيب (${sharePct}%):* ${formatIQD(
                  docSummary.doctorNetShareIQD,
                  'ar'
                )}\n• حصة العيادة (${100 - sharePct}%): ${formatIQD(docSummary.clinicNetShareIQD, 'ar')}`
              : ''
          }\n• الديون المتبقية عند المرضى: ${formatIQD(docSummary.remainingDebtIQD, 'ar')}${
            topPatientsLines ? `\n\n📋 *تفاصيل المرضى:*\n${topPatientsLines}` : ''
          }`
        : `📊 *Doctor Revenue & Working Cases Statement — ${currentClinic.name}*\n👨‍⚕️ *Doctor:* ${doc.name} (${doc.specialty})\n🗓️ *Period:* ${periodLabelEn}\n\n• Patients: ${docSummary.patientsCount}\n• Working Cases: ${docSummary.totalWorkingCases}\n• Total Treatments: ${formatIQD(
            docSummary.totalTreatmentIQD,
            'en'
          )}\n• *Collected from Patients:* ${formatIQD(docSummary.periodCollectedIQD, 'en')}${
            sharePct < 100
              ? `\n• *Doctor Net Share (${sharePct}%):* ${formatIQD(docSummary.doctorNetShareIQD, 'en')}`
              : ''
          }\n• Remaining Patient Balances: ${formatIQD(docSummary.remainingDebtIQD, 'en')}${
            topPatientsLines ? `\n\n📋 *Patients:*\n${topPatientsLines}` : ''
          }`;

    const cleanPhone = formatIraqiWhatsAppPhone(doc.phone || currentClinic.phone);
    if (cleanPhone) {
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    } else {
      navigator.clipboard?.writeText(msg);
      notify('تم نسخ كشف إيرادات الطبيب إلى الحافظة!', 'Copied doctor revenue statement!');
    }
  };

  const filteredAppointments = useMemo(() => {
    const q = normalizeDigits(aptSearch).trim().toLowerCase();
    return clinicAppointments
      .filter((a) => {
        if (!matchesAptDeptFilter(a)) return false;
        if (aptStatusFilter !== 'all' && a.status !== aptStatusFilter) return false;
        if (aptDateFilter && a.date !== aptDateFilter) return false;
        if (!q) return true;
        const p = patientMap[a.patientId];
        return (
          (p?.fullName || '').toLowerCase().includes(q) ||
          normalizeDigits(p?.phone || '').includes(q) ||
          (a.type || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }, [clinicAppointments, matchesAptDeptFilter, aptStatusFilter, aptDateFilter, aptSearch, patientMap]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => addDaysStr(calendarDate, idx));
  }, [calendarDate]);

  const monthGridData = useMemo(() => getMonthCalendarCells(calendarDate), [calendarDate]);

  const filteredFollowUps = useMemo(() => {
    return clinicFollowUps
      .filter((f) => {
        if (followUpFilter === 'completed') return f.completed;
        if (followUpFilter === 'overdue') return !f.completed && f.dueDate < todayStr;
        if (followUpFilter === 'today') return !f.completed && f.dueDate === todayStr;
        if (followUpFilter === 'upcoming') return !f.completed && f.dueDate > todayStr;
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [clinicFollowUps, followUpFilter, todayStr]);

  // =====================================================================
  // PUBLIC PATIENT AI RECEPTIONIST & BOOKING ROUTE (?clinic=<clinic_id>)
  // =====================================================================
  if (publicClinicIdParam) {
    return <PublicClinicPatientPortal clinicIdParam={publicClinicIdParam} />;
  }

  if (previewPatientPortal && currentClinic) {
    return (
      <PublicClinicPatientPortal
        clinicIdParam={currentClinic.id}
        demoClinicFallback={currentClinic}
        onExitPreview={() => setPreviewPatientPortal(false)}
      />
    );
  }

  // =====================================================================
  // LOADING SCREEN WHILE CHECKING CLOUD SESSION
  // =====================================================================
  if (cloudBooting) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="w-14 h-14 rounded-2xl bg-[#0f2942] text-white flex items-center justify-center text-2xl shadow-lg mb-4 animate-pulse">
          🦷
        </div>
        <h2 className="text-lg font-bold text-[#0f2942]">ClinicFlow Iraq</h2>
        <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
          <span>{t('جاري الاتصال بقاعدة البيانات السحابية...', 'Connecting to live cloud database...')}</span>
        </p>
      </div>
    );
  }

  // =====================================================================
  // AUTHENTICATION SCREEN (CLOUD LOGIN / REGISTER / DEMO)
  // =====================================================================
  if (!currentClinic) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-slate-100 flex flex-col justify-between p-4 sm:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
        {toast && (
          <div
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-[#0f2942]'
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Top Bar */}
        <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#0f2942] text-white flex items-center justify-center text-xl shadow-sm">
              🦷
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg text-[#0f2942]">ClinicFlow Iraq</h1>
              <p className="text-[11px] text-slate-500">
                {t('منصة إدارة عيادات الأسنان في العراق', 'Iraqi Dental Clinic Cloud Platform')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <Cloud className="w-3.5 h-3.5" />
              {t('مزامنة سحابية فورية', 'Cloud Sync Active')}
            </span>
            <button
              type="button"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>

        {/* Center Auth Card */}
        <div className="max-w-md w-full mx-auto my-8 bg-white rounded-3xl border border-slate-200/80 shadow-xl p-6 sm:p-8">
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              {t('مخصص للعيادات العراقية • هاتف وحاسوب معاً', 'Built for Iraqi Clinics • Phone & PC Live Sync')}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0f2942]">
              {authMode === 'login' && t('تسجيل الدخول إلى عيادتك', 'Sign In to Your Clinic')}
              {authMode === 'register' && t('تسجيل عيادة جديدة سحابياً', 'Register Your Cloud Clinic')}
              {authMode === 'forgot' && t('استعادة كلمة المرور', 'Reset Clinic Password')}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {t(
                'استخدم نفس البريد وكلمة المرور على الهاتف والحاسوب لمزامنة المرضى والمواعيد فوراً',
                'Sign in with the same email & password on any phone or computer for instant sync'
              )}
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {authSuccess && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authSuccess}</span>
            </div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('البريد الإلكتروني للعيادة', 'Clinic Email')}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  placeholder="clinic@example.com"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    {t('كلمة المرور', 'Password')}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthSuccess('');
                      setAuthMode('forgot');
                    }}
                    className="text-xs text-teal-700 hover:underline font-medium"
                  >
                    {t('نسيت كلمة المرور؟', 'Forgot password?')}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] disabled:opacity-60 text-white font-bold text-sm transition shadow-sm"
              >
                {authBusy ? t('جاري تسجيل الدخول...', 'Signing in...') : t('تسجيل الدخول', 'Sign In')}
              </button>

              <button
                type="button"
                onClick={handleDemoLogin}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
              >
                {t('تجربة فورية بالحساب التجريبي للعيادة (بدون تسجيل)', 'Instant Demo Clinic Trial (Offline Preview)')}
              </button>

              <p className="text-center text-xs text-slate-600 pt-2">
                {t('ليس لديك حساب عيادة سحابي؟', "Don't have a cloud clinic account?")}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthSuccess('');
                    setAuthMode('register');
                  }}
                  className="text-teal-700 font-bold hover:underline"
                >
                  {t('سجل عيادتك مجاناً', 'Register Free')}
                </button>
              </p>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('اسم العيادة / المركز', 'Clinic Name')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('مثال: عيادة الابتسامة لطب الأسنان', 'e.g. Smile Dental Clinic')}
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('اسم الطبيب / المدير', 'Dentist / Owner Name')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t('د. أسامة...', 'Dr. Osama...')}
                    value={regForm.ownerName}
                    onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('المحافظة', 'Governorate / City')}
                  </label>
                  <select
                    value={regForm.city}
                    onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {IRAQI_CITIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {lang === 'ar' ? c.ar : c.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('رقم هاتف العيادة (واتساب)', 'Clinic Phone (WhatsApp)')}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  placeholder="0770 000 0000"
                  value={regForm.phone}
                  onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('البريد الإلكتروني (لتسجيل الدخول من أي جهاز)', 'Email (Used on Phone & PC)')}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  placeholder="doctor@clinic.com"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('كلمة المرور (6 أحرف أو أكثر)', 'Password (6+ characters)')}
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-sm transition shadow-sm"
              >
                {authBusy
                  ? t('جاري إنشاء العيادة السحابية...', 'Creating cloud clinic...')
                  : t('إنشاء حساب العيادة والبدء مجاناً', 'Create Cloud Clinic (14-Day Free Trial)')}
              </button>

              <p className="text-center text-xs text-slate-600 pt-1">
                {t('لديك حساب بالفعل؟', 'Already registered?')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthMode('login');
                  }}
                  className="text-[#0f2942] font-bold hover:underline"
                >
                  {t('تسجيل الدخول', 'Sign In')}
                </button>
              </p>
            </form>
          )}

          {authMode === 'forgot' && (
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('أدخل البريد الإلكتروني المسجل للعيادة', 'Registered Clinic Email')}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  placeholder="doctor@clinic.com"
                  value={resetForm.email}
                  onChange={(e) => setResetForm({ email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-xl bg-[#0f2942] text-white font-bold text-sm"
              >
                {authBusy ? t('جاري الإرسال...', 'Sending...') : t('إرسال رابط الاستعادة', 'Send Reset Email')}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="w-full py-2 text-xs text-slate-600 hover:underline"
              >
                {t('العودة لتسجيل الدخول', 'Back to Sign In')}
              </button>
            </form>
          )}
        </div>

        <div className="text-center text-[11px] text-slate-400">
          ClinicFlow Iraq • Asia/Baghdad • IQD • Supabase Cloud RLS
        </div>
      </div>
    );
  }

  // =====================================================================
  // AUTHENTICATED CLINIC WORKSPACE
  // =====================================================================
  const navItems = [
    { id: 'dashboard', ar: 'لوحة التحكم', en: 'Dashboard', icon: Activity },
    {
      id: 'revenues',
      ar: 'الإيرادات والأطباء',
      en: 'Revenues & Doctors',
      icon: Wallet,
      badge: clinicDoctors.length > 1 ? clinicDoctors.length : 0,
    },
    { id: 'patients', ar: 'مرضى الأسنان', en: 'Dental Patients', icon: Users, badge: dentalPatientsCount },
    { id: 'beauty_patients', ar: 'مرضى التجميل والليزر', en: 'Beauty & Laser', icon: Sparkles, badge: beautyPatientsCount },
    { id: 'appointments', ar: 'المواعيد والتقويم', en: 'Appointments', icon: Calendar, badge: stats.todayApts.length },
    {
      id: 'alerts',
      ar: 'تنبيهات الغد وبعد غد',
      en: '1d & 2d Alerts',
      icon: Bell,
      badge: advanceAlerts.totalAlertsCount,
    },
    { id: 'followups', ar: 'متابعة المراجعين', en: 'Follow-Ups', icon: Clock, badge: stats.pendingFollowUps.length },
    { id: 'ai_receptionist', ar: 'المساعد الذكي للمرضى', en: 'Patient AI Bot', icon: Bot },
    { id: 'billing', ar: 'الباقات والاشتراك', en: 'Subscription', icon: CreditCard },
    { id: 'settings', ar: 'إعدادات العيادة', en: 'Settings', icon: Settings },
    ...(isOwnerAdmin
      ? [
          {
            id: 'owner_admin',
            ar: 'إدارة العيادات (المالك)',
            en: 'Clinics Admin (Owner)',
            icon: Sparkles,
            badge: adminClinics.length,
          },
        ]
      : []),
    ...(isOwnerAdmin || isDemoMode || dbSchemaMissing
      ? [{ id: 'admin', ar: 'السحابة & SQL', en: 'Cloud & SQL', icon: Shield }]
      : []),
  ];

  const handleSelectNavTab = (tabId) => {
    if (subscriptionMeta.isExpired && tabId !== 'billing') {
      setActiveTab('billing');
      notify(
        'انتهت صلاحية الاشتراك — بياناتك محفوظة بأمان، يرجى التجديد عبر سوبر كي لفتح النظام',
        'Subscription expired — your data is safe, please renew via SuperQi to unlock',
        'error'
      );
      return;
    }
    setActiveTab(tabId);
  };

  const selectedPatient = selectedPatientId ? patientMap[selectedPatientId] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row" style={{ colorScheme: 'light' }} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-[#0f2942]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#0f2942] text-white shrink-0 min-h-screen">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-xl">
            🦷
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base truncate">ClinicFlow Iraq</h1>
            <p className="text-xs text-teal-300 truncate">{currentClinic.name}</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectNavTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active ? 'bg-teal-500 text-white shadow-sm' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{lang === 'ar' ? item.ar : item.en}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      active ? 'bg-white text-teal-700' : 'bg-teal-500/30 text-teal-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-2.5 rounded-xl bg-white/5 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 truncate font-medium">{currentClinic.ownerName}</span>
              {isDemoMode ? (
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                  <CloudOff className="w-3 h-3" />
                  {t('تجريبي', 'Demo')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  <Cloud className="w-3 h-3" />
                  {t('سحابي مباشر', 'Live Sync')}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 truncate">{currentClinic.email}</p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('تسجيل الخروج', 'Sign Out')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[#0f2942] truncate">{currentClinic.name}</h2>
                {!isDemoMode && (
                  <button
                    type="button"
                    onClick={() => authUser && loadCloudClinicData(authUser)}
                    title={t('مزامنة الآن', 'Sync Now')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold hover:bg-emerald-100"
                  >
                    <RefreshCw className={`w-3 h-3 ${cloudSyncing ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">{t('متزامن', 'Synced')}</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {t('توقيت بغداد', 'Baghdad Time')} • {todayStr}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Internal Doctor & Owner AI Co-Pilot Button */}
            <button
              type="button"
              onClick={() => setShowInternalAiOpen(true)}
              title={t('افتح المساعد الذكي للطبيب ومالك العيادة', 'Open Doctor & Clinic Owner AI Assistant')}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-gradient-to-r from-[#0f2942] to-teal-700 hover:opacity-95 text-white text-xs font-extrabold shadow-sm transition"
            >
              <Bot className="w-4 h-4 text-teal-200" />
              <span className="hidden xl:inline">{t('مساعد الطبيب AI', 'Ask AI')}</span>
            </button>

            {/* Live 1-Day & 2-Day Advance Notification Bell */}
            <button
              type="button"
              onClick={() => handleSelectNavTab('alerts')}
              title={t(
                `تنبيهات المواعيد القادمة: غداً (${advanceAlerts.tomorrowApts.length}) • بعد يومين (${advanceAlerts.twoDaysApts.length})`,
                `Upcoming Alerts: Tomorrow (${advanceAlerts.tomorrowApts.length}) • In 2 Days (${advanceAlerts.twoDaysApts.length})`
              )}
              className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-extrabold transition ${
                advanceAlerts.totalAlertsCount > 0
                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 shadow-sm'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <Bell className={`w-4 h-4 ${advanceAlerts.totalAlertsCount > 0 ? 'text-amber-600' : 'text-slate-500'}`} />
              <span className="hidden md:inline">{t('تنبيهات الغد', 'Alerts')}</span>
              {advanceAlerts.totalAlertsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-extrabold leading-tight">
                  {advanceAlerts.totalAlertsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => openBookAppointment()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition shadow-sm"
            >
              <CalendarPlus className="w-4 h-4" />
              <span className="hidden sm:inline">{t('حجز موعد', 'Book Appointment')}</span>
            </button>
            <button
              onClick={() => openAddPatient()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-semibold transition"
            >
              <UserPlus className="w-4 h-4" />
              <span className="hidden sm:inline">{t('إضافة مريض', 'Add Patient')}</span>
            </button>
            <button
              onClick={async () => {
                const next = lang === 'ar' ? 'en' : 'ar';
                setLang(next);
                setStore((prev) => ({
                  ...prev,
                  clinics: prev.clinics.map((c) => (c.id === currentClinic.id ? { ...c, language: next } : c)),
                }));
                if (supabase && !isDemoMode) {
                  await supabase.from('clinics').update({ preferred_language: next }).eq('id', currentClinic.id);
                }
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
          </div>
        </header>

        {/* Database SQL Warning Banner if SQL wasn't executed yet */}
        {dbSchemaMissing && !isDemoMode && (
          <div className="mx-4 sm:mx-6 mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="font-bold text-sm">
                {t('تنبيه: جداول قاعدة البيانات غير منشأة بعد في Supabase', 'Action Needed: Run the SQL Schema in Supabase')}
              </p>
              <p className="mt-0.5">
                {t(
                  'افتح تبويب (السحابة & SQL) وانسخ الكود والصقه في Supabase SQL Editor ثم اضغط Run.',
                  'Open the "Cloud & SQL" tab, copy the SQL script, paste it into Supabase SQL Editor, and click Run.'
                )}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('admin')}
              className="px-3.5 py-2 rounded-xl bg-amber-700 text-white font-semibold shrink-0"
            >
              {t('فتح كود SQL', 'Open SQL Tab')}
            </button>
          </div>
        )}

        {/* Expiring Soon Reminder Banner (<= 5 days left) */}
        {subscriptionMeta.isExpiringSoon && activeTab !== 'billing' && (
          <div className="mx-4 sm:mx-6 mt-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {subscriptionMeta.daysLeft === 0
                  ? t('ينتهي اشتراك عيادتك اليوم — جدد الآن عبر سوبر كي لضمان استمرار العمل بدون توقف.', 'Your clinic subscription expires today — renew now via SuperQi.')
                  : t(
                      `متبقي ${subscriptionMeta.daysLeft} أيام على انتهاء اشتراك العيادة (${currentClinic.subscriptionEnd}).`,
                      `${subscriptionMeta.daysLeft} days remaining on your clinic subscription (${currentClinic.subscriptionEnd}).`
                    )}
              </span>
            </div>
            <button
              onClick={() => setActiveTab('billing')}
              className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shrink-0"
            >
              {t('تجديد عبر سوبر كي', 'Renew via SuperQi')}
            </button>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileNavOpen(false)} />
            <div className="relative w-72 max-w-full bg-[#0f2942] text-white flex flex-col z-10">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <span className="font-bold">ClinicFlow Iraq</span>
                <button onClick={() => setMobileNavOpen(false)} className="p-1 text-slate-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        handleSelectNavTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium ${
                        activeTab === item.id ? 'bg-teal-500 text-white' : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{lang === 'ar' ? item.ar : item.en}</span>
                      </span>
                      {item.badge > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/20">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
              <div className="p-4 border-t border-white/10">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-rose-300 hover:bg-rose-500/10 text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{t('تسجيل الخروج', 'Sign Out')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Workspace Tabs */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Smart 1-Day & 2-Day Advance Appointment Notification Strip */}
              {advanceAlerts.totalAlertsCount > 0 && (
                <div className="bg-gradient-to-r from-[#0f2942] via-[#153859] to-teal-800 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0 mt-0.5">
                      <Bell className="w-5 h-5 text-amber-300" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-sm sm:text-base">
                          {t(
                            `تنبيه المواعيد القادمة: غداً (${advanceAlerts.tomorrowApts.length}) مراجعين • بعد يومين (${advanceAlerts.twoDaysApts.length}) مراجعين`,
                            `Upcoming Schedule Alert: Tomorrow (${advanceAlerts.tomorrowApts.length}) • In 2 Days (${advanceAlerts.twoDaysApts.length})`
                          )}
                        </h3>
                      </div>
                      <p className="text-xs text-teal-100 leading-relaxed">
                        {advanceAlerts.tomorrowApts.length > 0
                          ? t(
                              `مواعيد غداً (${getWeekdayName(tomorrowDateStr, 'ar', true)}): أسنان (${advanceAlerts.tomorrowBreakdown.dental}) • تقويم (${advanceAlerts.tomorrowBreakdown.ortho}) • تجميل (${advanceAlerts.tomorrowBreakdown.beauty}) • ليزر (${advanceAlerts.tomorrowBreakdown.laser})`,
                              `Tomorrow (${getWeekdayName(tomorrowDateStr, 'en', true)}): Dental (${advanceAlerts.tomorrowBreakdown.dental}) • Ortho (${advanceAlerts.tomorrowBreakdown.ortho}) • Beauty (${advanceAlerts.tomorrowBreakdown.beauty}) • Laser (${advanceAlerts.tomorrowBreakdown.laser})`
                            )
                          : t(
                              `لديك (${advanceAlerts.twoDaysApts.length}) مواعيد قادمة بعد يومين (${getWeekdayName(twoDaysDateStr, 'ar', true)} ${twoDaysDateStr}) جاهزة للتأكيد المبكر.`,
                              `You have (${advanceAlerts.twoDaysApts.length}) appointments in 2 days (${twoDaysDateStr}) ready for early confirmation.`
                            )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('alerts')}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0f2942] text-xs font-extrabold shadow-sm"
                    >
                      {t('عرض تفاصيل كل مريض وتنبيه السكرتير', 'View Patient Details & Notify Staff')}
                    </button>
                  </div>
                </div>
              )}

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                    <span>{t('مواعيد اليوم', "Today's Appointments")}</span>
                    <Calendar className="w-4 h-4 text-teal-600" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold text-[#0f2942] mt-2">{stats.todayApts.length}</p>
                  <p className="text-[11px] text-teal-700 mt-1">
                    {t(`${stats.waitingCount} مؤكد / بالانتظار`, `${stats.waitingCount} confirmed / waiting`)}
                  </p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                    <span>{t('إجمالي المرضى', 'Total Patients')}</span>
                    <Users className="w-4 h-4 text-sky-600" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold text-[#0f2942] mt-2">{clinicPatients.length}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {t(`${stats.completedCount} جلسة مكتملة`, `${stats.completedCount} completed visits`)}
                  </p>
                </div>

                <div
                  onClick={() => setActiveTab('revenues')}
                  title={t('اضغط لفتح إيرادات وحسابات كل طبيب', 'Click to open Revenues & Per-Doctor Earnings')}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 hover:border-teal-400 cursor-pointer transition shadow-sm"
                >
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                    <span>{t('الإيرادات والديون (حسب الطبيب) ↗', 'Revenues & Balances ↗')}</span>
                    <Wallet className="w-4 h-4 text-amber-600" />
                  </div>
                  <p className="text-lg sm:text-xl font-bold text-amber-700 mt-2">
                    {formatIQD(stats.totalReceivables, lang)}
                  </p>
                  <p className="text-[11px] text-emerald-700 mt-1">
                    {t(`المقبوض: ${formatIQD(stats.totalCollected, 'ar')}`, `Collected: ${formatIQD(stats.totalCollected, 'en')}`)}
                  </p>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
                    <span>{t('متابعات معلقة', 'Pending Follow-Ups')}</span>
                    <Bell className="w-4 h-4 text-rose-600" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold text-[#0f2942] mt-2">{stats.pendingFollowUps.length}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {t('مراجعات ما بعد العلاج', 'Post-treatment checks')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Today's Appointments Table */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-base text-[#0f2942]">
                        {t('جدول مواعيد اليوم', "Today's Clinic Schedule")}
                      </h3>
                      <p className="text-xs text-slate-500">{todayStr}</p>
                    </div>
                    <button
                      onClick={() => openBookAppointment({ date: todayStr })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t('موعد جديد', 'Add')}
                    </button>
                  </div>

                  {stats.todayApts.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-sm">
                      {t('لا توجد مواعيد مسجلة لهذا اليوم بعد', 'No appointments scheduled for today yet')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {stats.todayApts.map((apt) => {
                        const pt = patientMap[apt.patientId];
                        const st = STATUS_META[apt.status] || STATUS_META.scheduled;
                        const isBeauty = isBeautyAppointment(pt, apt);
                        return (
                          <div
                            key={apt.id}
                            className={`p-3.5 rounded-xl border-2 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              isBeauty
                                ? 'bg-purple-50/80 border-purple-300 hover:border-purple-500'
                                : 'bg-emerald-50/75 border-emerald-300 hover:border-emerald-500'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`px-2.5 py-1.5 rounded-lg text-white text-xs font-extrabold shrink-0 shadow-sm ${
                                  isBeauty ? 'bg-purple-700' : 'bg-emerald-700'
                                }`}
                                dir="ltr"
                              >
                                {formatTime12h(apt.time, lang)}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => pt && openPatientChartTab(pt.id)}
                                    className="font-extrabold text-sm text-slate-900 hover:underline text-right"
                                    style={{ color: '#0f2942' }}
                                  >
                                    {pt?.fullName || t('مريض محذوف', 'Unknown Patient')}
                                  </button>
                                  <span
                                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                      isBeauty
                                        ? 'bg-purple-100 text-purple-900 border-purple-300'
                                        : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                    }`}
                                  >
                                    {isBeauty ? `💆‍♀️ ${t('تجميل', 'Beauty')}` : `🦷 ${t('أسنان', 'Dental')}`}
                                  </span>
                                  {pt && (
                                    <span className="text-[11px] font-mono text-slate-600" dir="ltr">
                                      {pt.phone}
                                    </span>
                                  )}
                                </div>
                                <p className={`text-xs font-bold mt-0.5 ${isBeauty ? 'text-purple-900' : 'text-emerald-900'}`}>
                                  {apt.type} • {apt.duration} {t('دقيقة', 'min')}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {renderQuickPatientControls(pt, apt)}

                              <select
                                value={apt.status}
                                onChange={(e) => updateAppointmentStatus(apt.id, e.target.value)}
                                className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${st.cls}`}
                              >
                                {Object.entries(STATUS_META).map(([k, v]) => (
                                  <option key={k} value={k}>
                                    {lang === 'ar' ? v.ar : v.en}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() => openTransferAppointment(apt, 'move')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold border border-indigo-200"
                                title={t('نقل المريض ليوم آخر أو حجز جلسة قادمة', 'Transfer patient to another day or book next session')}
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5" />
                                <span>{t('نقل', 'Move')}</span>
                              </button>

                              {pt && (
                                <button
                                  type="button"
                                  onClick={() => openWhatsAppReminder(pt, apt, 'appointment')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold border border-emerald-200"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{t('واتساب', 'WhatsApp')}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Recent Activity & Pending Follow-Ups */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <h3 className="font-bold text-base text-[#0f2942]">
                    {t('آخر التحديثات المباشرة', 'Live Clinic Activity')}
                  </h3>
                  {clinicActivities.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4">
                      {t('لا توجد نشاطات مسجلة بعد', 'No activity recorded yet')}
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-80 overflow-y-auto">
                      {clinicActivities.slice(0, 12).map((act) => (
                        <div key={act.id} className="p-2.5 rounded-xl bg-slate-50 text-xs text-slate-700 border border-slate-100">
                          <p className="font-medium">{lang === 'ar' ? act.textAr : act.textEn}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 1.5 MULTI-DOCTOR REVENUES, WORKING CASES & CLINIC OWNER LEDGER */}
          {activeTab === 'revenues' && (() => {
            const { doctorSummaries, totals, allLedgerRows } = doctorRevenueAnalytics;
            const q = normalizeDigits(revenueCaseSearch).trim().toLowerCase();
            const filteredLedgerRows = allLedgerRows.filter((item) => {
              if (revenuePayFilter === 'remaining' && item.pay.remaining <= 0) return false;
              if (revenuePayFilter === 'paid' && !(item.pay.total > 0 && item.pay.remaining === 0)) return false;
              if (!q) return true;
              const casesBlob = item.casesList.map((c) => c.label).join(' ').toLowerCase();
              return (
                (item.patient.fullName || '').toLowerCase().includes(q) ||
                normalizeDigits(item.patient.phone || '').includes(q) ||
                (item.doctor.name || '').toLowerCase().includes(q) ||
                (item.patient.notes || '').toLowerCase().includes(q) ||
                casesBlob.includes(q)
              );
            });

            const selectedDocObj =
              revenueSelectedDoctorId !== 'all' ? doctorMap[revenueSelectedDoctorId] || null : null;
            const hasAnySplitShare = clinicDoctors.some((d) => Number(d.sharePercent) < 100);

            return (
              <div className="space-y-6">
                {/* Executive Header: Manage Clinic Doctors + Period Selector + Excel Export */}
                <div className="bg-gradient-to-r from-[#0f2942] via-[#153859] to-teal-900 text-white rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-400/20 text-teal-200 text-xs font-extrabold">
                        <Wallet className="w-3.5 h-3.5" />
                        {t('لوحة إيرادات الأطباء ومالك العيادة', 'Clinic Owner & Multi-Doctor Revenue Center')}
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold">
                        {selectedDocObj
                          ? t(
                              `حسابات وحالات الطبيب: ${selectedDocObj.name} (${selectedDocObj.specialty})`,
                              `Doctor Cases & Earnings: ${selectedDocObj.name} (${selectedDocObj.specialty})`
                            )
                          : t(
                              `إيرادات العيادة وحالات كل طبيب (${clinicDoctors.length} أطباء)`,
                              `All Clinic Doctors Revenues & Working Cases (${clinicDoctors.length} Doctors)`
                            )}
                      </h3>
                      <p className="text-xs text-teal-100 leading-relaxed max-w-3xl">
                        {t(
                          'اختر أي طبيب بالأسفل لمعرفة مرضاه، الحالات التي يشتغلها حالياً (عصب، تركيبات، تقويم، تجميل/ليزر)، المبالغ المقبوضة من مرضاه، حصته الصافية، والديون المتبقية.',
                          'Select any doctor below to inspect their assigned patients, active clinical cases (Endo, Crown, Ortho, Beauty/Laser), money collected, net doctor share, and remaining balances.'
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setDoctorFormDraft({
                            id: '',
                            name: '',
                            specialty: 'طب أسنان عام وعصب',
                            sharePercent: '100',
                            phone: '',
                            color: Object.keys(DOCTOR_COLOR_THEMES)[clinicDoctors.length % Object.keys(DOCTOR_COLOR_THEMES).length],
                          });
                          setShowDoctorsModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0f2942] text-xs font-extrabold shadow-sm"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>
                          {t(`+ إضافة / إدارة أطباء العيادة (${clinicDoctors.length})`, `+ Manage Clinic Doctors (${clinicDoctors.length})`)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExportDoctorRevenuesCsv}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-extrabold"
                      >
                        <Download className="w-4 h-4 text-teal-200" />
                        <span>{t('تصدير Excel (CSV)', 'Export Excel CSV')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Period Filter Strip (All-Time | This Month | Today | Specific Month) */}
                  <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-teal-200 ml-1">
                        {t('فترة احتساب المقبوضات:', 'Revenue Period:')}
                      </span>
                      {[
                        { id: 'all', ar: 'الإجمالي الكلي', en: 'All-Time Total' },
                        { id: 'month', ar: `هذا الشهر (${currentMonthPrefix})`, en: `This Month (${currentMonthPrefix})` },
                        { id: 'today', ar: `اليوم (${todayStr})`, en: `Today (${todayStr})` },
                        { id: 'custom_month', ar: 'اختيار شهر محدد', en: 'Specific Month' },
                      ].map((prd) => (
                        <button
                          key={prd.id}
                          type="button"
                          onClick={() => setRevenuePeriod(prd.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                            revenuePeriod === prd.id
                              ? 'bg-white text-[#0f2942] shadow-sm'
                              : 'bg-white/10 text-teal-100 hover:bg-white/20'
                          }`}
                        >
                          {lang === 'ar' ? prd.ar : prd.en}
                        </button>
                      ))}

                      {revenuePeriod === 'custom_month' && (
                        <input
                          type="month"
                          dir="ltr"
                          value={revenueCustomMonth}
                          onChange={(e) => setRevenueCustomMonth(e.target.value || currentMonthPrefix)}
                          className="px-3 py-1.5 rounded-xl bg-white text-[#0f2942] text-xs font-extrabold border border-teal-300"
                        />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openAddPatient(
                          'dental',
                          selectedDocObj ? selectedDocObj.id : clinicDoctors[0]?.id || 'doc_owner'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {selectedDocObj
                          ? t(`+ تسجيل مريض جديد لـ (${selectedDocObj.name})`, `+ Add Patient for (${selectedDocObj.name})`)
                          : t('+ تسجيل مريض جديد وتحديد طبيبه', '+ Add Patient & Assign Doctor')}
                      </span>
                    </button>
                  </div>
                </div>

                {/* 1-TAP DOCTOR SELECTOR BAR (ALL DOCTORS | DOCTOR 1 | DOCTOR 2 | DOCTOR 3 ...) */}
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-slate-500 px-1">
                    {t('اختر الطبيب للعرض:', 'Filter by Doctor:')}
                  </span>

                  <button
                    type="button"
                    onClick={() => setRevenueSelectedDoctorId('all')}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                      revenueSelectedDoctorId === 'all'
                        ? 'bg-[#0f2942] text-white border-[#0f2942] shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>🏥 {t('كل أطباء العيادة', 'All Clinic Doctors')}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-[11px]">
                      {clinicPatients.length}
                    </span>
                  </button>

                  {doctorSummaries.map((ds) => {
                    const doc = ds.doctor;
                    const theme = DOCTOR_COLOR_THEMES[doc.color] || DOCTOR_COLOR_THEMES.teal;
                    const active = revenueSelectedDoctorId === doc.id;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() =>
                          setRevenueSelectedDoctorId(active ? 'all' : doc.id)
                        }
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition ${
                          active ? `${theme.activePill} shadow-sm` : `${theme.badge} hover:opacity-90`
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-white' : theme.dot}`} />
                        <span>👨‍⚕️ {doc.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            active ? 'bg-white/25 text-white' : 'bg-white text-slate-800 border border-slate-200'
                          }`}
                        >
                          {ds.patientsCount} {t('مريض', 'pts')} • {formatIQD(ds.periodCollectedIQD, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* 4 EXECUTIVE FINANCIAL & CASES KPI CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border-2 border-emerald-300 shadow-sm">
                    <span className="text-xs font-bold text-emerald-800 block">
                      {t('المبالغ المقبوضة (الواصل الفعلي)', 'Collected Cash (Received)')}
                    </span>
                    <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-1.5">
                      {formatIQD(totals.periodCollectedIQD, lang)}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {t(
                        `إجمالي عقود العلاج الكلي: ${formatIQD(totals.totalTreatmentIQD, 'ar')}`,
                        `Total Contracted Treatments: ${formatIQD(totals.totalTreatmentIQD, 'en')}`
                      )}
                    </p>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs font-bold text-teal-800 block">
                      {selectedDocObj
                        ? t(`صافي حصة (${selectedDocObj.name}) (${selectedDocObj.sharePercent}%)`, `Doctor Net Share (${selectedDocObj.sharePercent}%)`)
                        : t('صافي حصص الأطباء من المقبوض', 'Doctors Net Payout Share')}
                    </span>
                    <p className="text-xl sm:text-2xl font-extrabold text-[#0f2942] mt-1.5">
                      {formatIQD(totals.doctorNetShareIQD, lang)}
                    </p>
                    <p className="text-[11px] text-teal-700 font-bold mt-1">
                      {hasAnySplitShare || totals.clinicNetShareIQD > 0
                        ? t(
                            `حصة العيادة الصافية: ${formatIQD(totals.clinicNetShareIQD, 'ar')}`,
                            `Clinic Owner Retained Share: ${formatIQD(totals.clinicNetShareIQD, 'en')}`
                          )
                        : t('نسبة الطبيب 100% (يمكن تعديل النسب من إدارة الأطباء)', '100% Doctor Share (Editable in Manage Doctors)')}
                    </p>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200 shadow-sm">
                    <span className="text-xs font-bold text-amber-800 block">
                      {t('المبالغ المتبقية عند المرضى (الديون)', 'Remaining Unpaid Patient Balances')}
                    </span>
                    <p className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-1.5">
                      {formatIQD(totals.remainingDebtIQD, lang)}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {t('أقساط متبقية قيد التحصيل', 'Pending installments to collect')}
                    </p>
                  </div>

                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs font-bold text-slate-600 block">
                      {t('المرضى والحالات الشغالة', 'Patients & Working Cases')}
                    </span>
                    <p className="text-xl sm:text-2xl font-extrabold text-[#0f2942] mt-1.5">
                      {totals.patientsCount} {t('مريض', 'Patients')}{' '}
                      <span className="text-sm font-bold text-teal-700">
                        ({totals.totalWorkingCases} {t('حالة', 'Cases')})
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1 font-semibold">
                      {t(
                        `عصب: ${totals.endoCount} • تركيبات: ${totals.prosthoCount} • تقويم: ${totals.orthoCount} • تجميل: ${totals.beautyCount}`,
                        `Endo: ${totals.endoCount} • Crown: ${totals.prosthoCount} • Ortho: ${totals.orthoCount} • Beauty: ${totals.beautyCount}`
                      )}
                    </p>
                  </div>
                </div>

                {/* ========================================================= */}
                {/* SIDE-BY-SIDE PER-DOCTOR BREAKDOWN CARDS                   */}
                {/* ========================================================= */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-extrabold text-base text-[#0f2942]">
                      {t('ملخص أداء وإيرادات كل طبيب في العيادة:', 'Each Doctor’s Working Cases, Patients & Money Breakdown:')}
                    </h4>
                    {clinicDoctors.length === 1 && (
                      <button
                        type="button"
                        onClick={() => setShowDoctorsModal(true)}
                        className="text-xs font-extrabold text-teal-700 hover:underline"
                      >
                        {t('+ هل يعمل معك أطباء آخرون بالعيادة؟ اضغط لإضافة الطبيب الثاني والثالث', '+ Have multiple doctors in your clinic? Tap to add Doctor 2 & 3')}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {doctorSummaries.map((ds) => {
                      const doc = ds.doctor;
                      const theme = DOCTOR_COLOR_THEMES[doc.color] || DOCTOR_COLOR_THEMES.teal;
                      const isFocused = revenueSelectedDoctorId === doc.id;
                      const sharePct = Number(doc.sharePercent) || 100;

                      return (
                        <div
                          key={doc.id}
                          className={`bg-white rounded-3xl border-2 p-5 shadow-sm flex flex-col justify-between gap-4 transition ${
                            isFocused
                              ? `${theme.cardBorder} ring-2 ring-[#0f2942]/15`
                              : 'border-slate-200 hover:border-teal-300'
                          }`}
                        >
                          <div className="space-y-3.5">
                            {/* Doctor Name, Specialty & Share Badge */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className={`w-3 h-3 rounded-full shrink-0 ${theme.dot}`} />
                                  <h5 className="font-extrabold text-base text-[#0f2942] break-words">
                                    {doc.name}
                                  </h5>
                                  {doc.isOwner && (
                                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                      {t('المالك', 'Owner')}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500 mt-0.5">{doc.specialty}</p>
                              </div>

                              <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xl border shrink-0 ${theme.badge}`}>
                                {t(`نسبة الطبيب ${sharePct}%`, `${sharePct}% Share`)}
                              </span>
                            </div>

                            {/* Doctor's Working Cases Breakdown Pills */}
                            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-slate-600">
                                  {t('المرضى والحالات الشغالة:', 'Patients & Active Cases:')}
                                </span>
                                <span className="font-extrabold text-[#0f2942]">
                                  {ds.patientsCount} {t('مريض', 'pts')} • {ds.totalWorkingCases} {t('حالة', 'cases')}
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                                <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200">
                                  🦷 {t('عصب:', 'Endo:')} {ds.endoCount}
                                </span>
                                <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200">
                                  👑 {t('تركيبات:', 'Crown:')} {ds.prosthoCount}
                                </span>
                                <span className="px-2 py-0.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200">
                                  ✨ {t('تقويم:', 'Ortho:')} {ds.orthoCount}
                                </span>
                                <span className="px-2 py-0.5 rounded-lg bg-purple-50 text-purple-800 border border-purple-200">
                                  💆‍♀️ {t('تجميل:', 'Beauty:')} {ds.beautyCount}
                                </span>
                              </div>

                              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/70">
                                <span>
                                  {t('مواعيد قادمة:', 'Upcoming Appts:')} <strong className="text-teal-700">{ds.upcomingAptsCount}</strong>
                                </span>
                                <span>
                                  {t('جلسات مكتملة:', 'Completed Visits:')} <strong className="text-emerald-700">{ds.completedAptsCount}</strong>
                                </span>
                              </div>
                            </div>

                            {/* Doctor's Money Breakdown */}
                            <div className="space-y-1.5 text-xs">
                              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                                <span className="text-slate-500">{t('إجمالي قيمة العلاجات (الكلي):', 'Total Treatments Value:')}</span>
                                <strong className="text-slate-800">{formatIQD(ds.totalTreatmentIQD, lang)}</strong>
                              </div>
                              <div className="flex items-center justify-between py-1.5 px-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                                <span className="font-extrabold text-emerald-900">
                                  {t('المقبوض من مرضاه:', 'Collected from Patients:')}
                                </span>
                                <strong className="text-sm font-extrabold text-emerald-700">
                                  {formatIQD(ds.periodCollectedIQD, lang)}
                                </strong>
                              </div>
                              {sharePct < 100 && (
                                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                                  <div className="p-2 rounded-xl bg-teal-50/70 border border-teal-200 text-center">
                                    <span className="block text-[10px] text-teal-700 font-bold">
                                      {t(`صافي الطبيب (${sharePct}%)`, `Doctor Net (${sharePct}%)`)}
                                    </span>
                                    <strong className="text-xs font-extrabold text-[#0f2942]">
                                      {formatIQD(ds.doctorNetShareIQD, lang)}
                                    </strong>
                                  </div>
                                  <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-center">
                                    <span className="block text-[10px] text-slate-600 font-bold">
                                      {t(`حصة العيادة (${100 - sharePct}%)`, `Clinic (${100 - sharePct}%)`)}
                                    </span>
                                    <strong className="text-xs font-extrabold text-slate-800">
                                      {formatIQD(ds.clinicNetShareIQD, lang)}
                                    </strong>
                                  </div>
                                </div>
                              )}
                              <div className="flex items-center justify-between pt-1">
                                <span className="text-amber-800 font-semibold">
                                  {t('المتبقي بذمة مرضاه:', 'Remaining Unpaid:')}
                                </span>
                                <strong className="text-amber-700 font-extrabold">
                                  {formatIQD(ds.remainingDebtIQD, lang)}
                                </strong>
                              </div>
                            </div>
                          </div>

                          {/* Card Footer Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-3 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() =>
                                setRevenueSelectedDoctorId(isFocused ? 'all' : doc.id)
                              }
                              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-extrabold border transition ${
                                isFocused
                                  ? 'bg-[#0f2942] text-white border-[#0f2942]'
                                  : 'bg-slate-100 hover:bg-slate-200 text-[#0f2942] border-slate-200'
                              }`}
                            >
                              {isFocused
                                ? t('✓ معروض بالجدول أدناه (إظهار الكل)', '✓ Viewing Below (Show All)')
                                : t('عرض مرضى وحالات الطبيب', 'View Doctor’s Patients')}
                            </button>

                            <button
                              type="button"
                              onClick={() => openAddPatient('dental', doc.id)}
                              className="p-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200"
                              title={t(`إضافة مريض جديد لـ ${doc.name}`, `Add new patient for ${doc.name}`)}
                            >
                              <UserPlus className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSendDoctorRevenueWhatsApp(ds)}
                              className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                              title={t('إرسال كشف الإيرادات والحالات للطبيب عبر واتساب', 'Send Revenue & Cases Report via WhatsApp')}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* DETAILED PATIENT-BY-PATIENT WORKING CASES & MONEY LEDGER  */}
                {/* ========================================================= */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div>
                      <h4 className="font-extrabold text-base text-[#0f2942]">
                        {selectedDocObj
                          ? t(
                              `سجل مرضى وحالات ومقبوضات (${selectedDocObj.name}) (${filteredLedgerRows.length})`,
                              `${selectedDocObj.name}’s Patients, Working Cases & Payments (${filteredLedgerRows.length})`
                            )
                          : t(
                              `سجل كافة المرضى والحالات وتوزيعهم على الأطباء (${filteredLedgerRows.length})`,
                              `Complete Patient Working Cases & Per-Doctor Money Ledger (${filteredLedgerRows.length})`
                            )}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {t(
                          'يمكنك تغيير الطبيب المسؤول عن أي مريض مباشرة من القائمة المنسدلة بجانب اسمه، أو فتح ملفه لتسجيل دفعة جديدة.',
                          'Reassign any patient to another doctor directly from the dropdown, or open their file to record a payment.'
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3" />
                        <input
                          type="text"
                          value={revenueCaseSearch}
                          onChange={(e) => setRevenueCaseSearch(e.target.value)}
                          placeholder={t('ابحث بمريض، حالة، أو طبيب...', 'Search patient, case, or doctor...')}
                          className="pr-8 pl-3 py-1.5 rounded-xl border border-slate-300 text-xs min-w-[190px]"
                        />
                      </div>

                      <select
                        value={revenuePayFilter}
                        onChange={(e) => setRevenuePayFilter(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      >
                        <option value="all">{t('كل المرضى', 'All Patients')}</option>
                        <option value="remaining">{t('عليه أقساط متبقية', 'Has Remaining Balance')}</option>
                        <option value="paid">{t('مسدد بالكامل', 'Paid in Full')}</option>
                      </select>
                    </div>
                  </div>

                  {filteredLedgerRows.length === 0 ? (
                    <div className="text-center py-10 text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      {t('لا توجد سجلات مطابقة للفلتر الحالي', 'No patient records match the current filter')}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredLedgerRows.map((item) => {
                        const pt = item.patient;
                        const doc = item.doctor;
                        const theme = DOCTOR_COLOR_THEMES[doc.color] || DOCTOR_COLOR_THEMES.teal;
                        const sharePct = Number(doc.sharePercent) || 100;
                        const docNet = Math.round((item.periodPaid * sharePct) / 100);

                        return (
                          <div
                            key={pt.id}
                            className="p-4 rounded-2xl border border-slate-200 hover:border-teal-300 bg-slate-50/50 transition flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
                          >
                            {/* Left: Patient Info + Doctor Reassign Selector + Working Cases Badges */}
                            <div className="space-y-2 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPatientId(pt.id)}
                                  className="font-extrabold text-sm sm:text-base text-[#0f2942] hover:text-teal-700 hover:underline text-right break-words"
                                >
                                  {pt.fullName}
                                </button>
                                <span className="text-xs font-mono text-slate-500" dir="ltr">
                                  {pt.phone}
                                </span>

                                {/* 1-Click Inline Doctor Assignment Dropdown */}
                                <select
                                  value={doc.id}
                                  onChange={(e) => handleQuickAssignPatientDoctor(pt, e.target.value)}
                                  title={t('تحديد أو تغيير الطبيب المعالج لهذا المريض', 'Assign or switch treating doctor')}
                                  className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border cursor-pointer ${theme.badge}`}
                                >
                                  {clinicDoctors.map((dOpt) => (
                                    <option key={dOpt.id} value={dOpt.id}>
                                      👨‍⚕️ {dOpt.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Working Cases Pills */}
                              {item.casesList.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {item.casesList.map((cs, cIdx) => (
                                    <span
                                      key={cIdx}
                                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${cs.cls}`}
                                    >
                                      {cs.label}
                                    </span>
                                  ))}
                                </div>
                              ) : pt.notes ? (
                                <p className="text-xs text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200 inline-block">
                                  📋 {pt.notes}
                                </p>
                              ) : (
                                <p className="text-[11px] text-slate-400">
                                  {t('لم تسجل تفاصيل حالة سريرية بعد', 'No specialty case logged yet')}
                                </p>
                              )}

                              {item.nextApt && (
                                <p className="text-[11px] text-teal-800 font-bold">
                                  📅 {t('الموعد القادم:', 'Next Appt:')} {item.nextApt.date} •{' '}
                                  <span dir="ltr">{formatTime12h(item.nextApt.time, lang)}</span> ({item.nextApt.type})
                                </p>
                              )}
                            </div>

                            {/* Right: Patient Money Summary (Tap to Edit) + Edit Info + Payments + Print Receipt */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <div
                                onClick={() => openPatientChartTab(pt.id, 'payments')}
                                title={t('اضغط لتعديل المبلغ الكلي والمدفوع', 'Tap to edit Total & Paid IQD')}
                                className="grid grid-cols-3 gap-2 text-center bg-white hover:bg-teal-50/50 cursor-pointer px-3 py-2 rounded-xl border border-slate-200 hover:border-teal-400 transition text-xs min-w-[245px]"
                              >
                                <div>
                                  <span className="block text-[10px] text-slate-500">{t('الكلي ✎', 'Total ✎')}</span>
                                  <strong className="font-extrabold text-slate-800">
                                    {formatIQD(item.pay.total, lang)}
                                  </strong>
                                </div>
                                <div>
                                  <span className="block text-[10px] text-emerald-700">
                                    {revenuePeriod === 'all' ? t('المدفوع ✎', 'Paid ✎') : t('مقبوض الفترة', 'Collected')}
                                  </span>
                                  <strong className="font-extrabold text-emerald-700">
                                    {formatIQD(item.periodPaid, lang)}
                                  </strong>
                                  {sharePct < 100 && item.periodPaid > 0 && (
                                    <span className="block text-[9px] text-teal-700 font-bold">
                                      ({t('للطبيب:', 'Doc:')} {formatIQD(docNet, lang)})
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <span className="block text-[10px] text-amber-700">{t('المتبقي', 'Due')}</span>
                                  <strong className="font-extrabold text-amber-700">
                                    {formatIQD(item.pay.remaining, lang)}
                                  </strong>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditPatient(pt)}
                                  className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300"
                                  title={t('تعديل بيانات المريض', 'Edit Patient Info')}
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openPatientChartTab(pt.id, 'payments')}
                                  className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold shrink-0 shadow-sm"
                                >
                                  {t('الدفعات', 'Pay')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openPrintReceipt(pt, item.nextApt || item.lastApt)}
                                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold shrink-0 shadow-sm"
                                  title={t('طباعة وصل قبض', 'Print Receipt')}
                                >
                                  <Printer className="w-3.5 h-3.5 text-teal-300" />
                                  <span>{t('وصل', 'Receipt')}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* 2. PATIENTS & IQD PAYMENTS (SEPARATED DENTAL vs BEAUTY + CLEAR APPOINTMENT TIME & PURPOSE) */}
          {(activeTab === 'patients' || activeTab === 'beauty_patients') && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3.5" />
                  <input
                    type="text"
                    placeholder={t(
                      'بحث باسم المريض، رقم الهاتف، أو نوع الموعد...',
                      'Search by patient name, phone, or appointment reason...'
                    )}
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={patientDoctorFilter}
                    onChange={(e) => setPatientDoctorFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-teal-300 text-xs font-extrabold bg-teal-50/50 text-[#0f2942]"
                  >
                    <option value="all">{t('👨‍⚕️ كل أطباء العيادة', '👨‍⚕️ All Doctors')}</option>
                    {clinicDoctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        👨‍⚕️ {doc.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={patientPayFilter}
                    onChange={(e) => setPatientPayFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="all">{t('كل الحالات المالية', 'All Payment Statuses')}</option>
                    <option value="remaining">{t('عليه مبلغ متبقي', 'Has Remaining Balance')}</option>
                    <option value="paid">{t('مدفوع بالكامل', 'Paid in Full')}</option>
                    <option value="unpaid">{t('غير مدفوع', 'Unpaid')}</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => {
                      setTrashSearch('');
                      setShowTrashBinModal(true);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold shrink-0 transition ${
                      trashedPatients.length > 0
                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                    title={t('سلة المحذوفات واستعادة المرضى المحذوفين بالخطأ', 'Trash Bin & Recover Deleted Patients')}
                  >
                    <Archive className="w-4 h-4" />
                    <span>
                      {t('سلة المحذوفات', 'Trash Bin')} ({trashedPatients.length})
                    </span>
                  </button>

                  <button
                    onClick={() => openAddPatient(activeTab === 'beauty_patients' ? 'beauty' : 'dental')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold shrink-0 shadow-sm ${
                      activeTab === 'beauty_patients' ? 'bg-fuchsia-600 hover:bg-fuchsia-700' : 'bg-[#0f2942] hover:bg-[#163a5c]'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>
                      {activeTab === 'beauty_patients'
                        ? t('+ إضافة مراجع تجميل وموعده', '+ Add Beauty Client & Appt')
                        : t('+ إضافة مريض أسنان وموعده', '+ Add Dental Patient & Appt')}
                    </span>
                  </button>
                </div>
              </div>

              {filteredPatients.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
                  {t('لا يوجد مرضى مطابقون للبحث', 'No matching patient records found')}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPatients.map((pt) => {
                    const pay = getPaymentMeta(pt);
                    return (
                      <div
                        key={pt.id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between gap-4 hover:border-teal-300 transition"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h4
                                className="font-extrabold text-base sm:text-lg text-slate-900 leading-snug break-words"
                                style={{ color: '#0f2942' }}
                              >
                                {pt.fullName || pt.phone || t('مريض بدون اسم', 'Unnamed Patient')}
                              </h4>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <p className="text-xs text-slate-600 flex items-center gap-1" dir="ltr">
                                  <Phone className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                  <span className="font-mono">{pt.phone}</span>
                                </p>
                                {(() => {
                                  const ptDoc = resolvePatientDoctor(pt, clinicDoctors);
                                  const dTheme = DOCTOR_COLOR_THEMES[ptDoc.color] || DOCTOR_COLOR_THEMES.teal;
                                  return (
                                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${dTheme.badge}`}>
                                      👨‍⚕️ {ptDoc.name}
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>
                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 whitespace-nowrap ${pay.cls}`}>
                              {lang === 'ar' ? pay.ar : pay.en}
                            </span>
                          </div>

                          {/* CLEAR PATIENT APPOINTMENT BOX: DAY + TIME + WHAT THE APPOINTMENT IS FOR */}
                          {(() => {
                            const sched = patientScheduleMap[pt.id];
                            const nextApt = sched?.nextApt;
                            const lastApt = sched?.lastApt;
                            const extraUpcomingCount = Math.max(0, (sched?.upcoming?.length || 0) - 1);

                            if (nextApt) {
                              const stMeta = STATUS_META[nextApt.status] || STATUS_META.scheduled;
                              const isBeautyCard = isBeautyAppointment(pt, nextApt);
                              return (
                                <div
                                  className={`mt-3 p-3 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                                    isBeautyCard
                                      ? 'bg-purple-50/85 border-purple-300'
                                      : 'bg-emerald-50/80 border-emerald-300'
                                  }`}
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-white text-[11px] font-extrabold ${
                                          isBeautyCard ? 'bg-purple-700' : 'bg-emerald-700'
                                        }`}
                                      >
                                        <Clock className="w-3 h-3 text-white/80" />
                                        <span dir="ltr">{formatTime12h(nextApt.time, lang)}</span>
                                      </span>
                                      <span className="text-xs font-extrabold text-[#0f2942]">
                                        {formatReadableDayDate(nextApt.date, lang, todayStr)}
                                      </span>
                                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${stMeta.cls}`}>
                                        {lang === 'ar' ? stMeta.ar : stMeta.en}
                                      </span>
                                    </div>
                                    <p className="text-xs font-bold text-teal-900">
                                      {t('سبب الموعد:', 'For:')}{' '}
                                      <span className="text-[#0f2942]">{nextApt.type}</span>
                                      {extraUpcomingCount > 0 && (
                                        <span className="text-[11px] font-normal text-slate-500">
                                          {' '}
                                          ({t(`+${extraUpcomingCount} مواعيد أخرى`, `+${extraUpcomingCount} more`)})
                                        </span>
                                      )}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => openWhatsAppReminder(pt, nextApt, 'appointment')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-sm"
                                      title={t('تذكير بالموعد عبر واتساب', 'Send WhatsApp Appointment Reminder')}
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                      <span>{t('تذكير', 'Remind')}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => openBookAppointment(nextApt)}
                                      className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
                                      title={t('تعديل وقت أو سبب الموعد', 'Edit Appointment Time / Reason')}
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex items-center justify-between gap-2">
                                <div className="text-xs text-slate-500">
                                  {lastApt ? (
                                    <span>
                                      {t('لا يوجد موعد قادم • آخر زيارة:', 'No upcoming appt • Last:')}{' '}
                                      <strong className="text-slate-700">{lastApt.type}</strong> ({lastApt.date})
                                    </span>
                                  ) : (
                                    <span>{t('لا يوجد موعد محدد لهذا المريض حالياً', 'No appointment scheduled yet')}</span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => openBookAppointment({ patientId: pt.id })}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold shrink-0"
                                >
                                  <CalendarPlus className="w-3 h-3" />
                                  <span>{t('تحديد موعد', 'Set Time')}</span>
                                </button>
                              </div>
                            );
                          })()}

                          {/* Quick Specialty Clinical Summary Badges on Patient Card */}
                          {(() => {
                            const cc = normalizeClinicalChart(pt.clinicalChart);
                            const hasEndo = cc.endoCases.length > 0;
                            const hasProstho = cc.prosthoCases.length > 0;
                            const hasOrtho = cc.ortho?.active;
                            const hasBeauty = cc.beautyCases.length > 0 || Boolean((cc.beautyParagraph || '').trim());
                            if (!hasEndo && !hasProstho && !hasOrtho && !hasBeauty) return null;
                            return (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {cc.endoCases.map((ec) => {
                                  const stObj = ENDO_STEPS.find((s) => s.id === ec.step);
                                  return (
                                    <span
                                      key={ec.id}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-bold"
                                    >
                                      🦷 {t('عصب', 'Endo')} [{formatPalmerShort(ec.tooth)}] •{' '}
                                      {lang === 'ar' ? stObj?.ar?.split(' (')[0] : stObj?.en}
                                    </span>
                                  );
                                })}
                                {cc.prosthoCases.map((pc) => {
                                  const crObj = PROSTHO_CROWN_TYPES.find((c) => c.id === pc.crownType);
                                  return (
                                    <span
                                      key={pc.id}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-bold"
                                    >
                                      👑 {pc.restorationKind === 'bridge' ? t('جسر', 'Bridge') : t('تاج', 'Crown')} [
                                      {(pc.abutmentTeeth || []).map(formatPalmerShort).join(', ')}] •{' '}
                                      {lang === 'ar' ? crObj?.ar?.split(' (')[0] : crObj?.en}
                                    </span>
                                  );
                                })}
                                {hasOrtho && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-bold">
                                    ✨ {t(`تقويم شهر ${cc.ortho.monthNumber}`, `Ortho M${cc.ortho.monthNumber}`)} • U:{' '}
                                    <span dir="ltr">{cc.ortho.upperWire}</span> | L:{' '}
                                    <span dir="ltr">{cc.ortho.lowerWire}</span>
                                  </span>
                                )}
                                {cc.beautyCases.map((bc) => {
                                  const btObj = BEAUTY_TREATMENT_TYPES.find((b) => b.id === bc.treatmentType);
                                  return (
                                    <span
                                      key={bc.id}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200 text-[11px] font-bold"
                                    >
                                      💆‍♀️ {lang === 'ar' ? btObj?.ar?.split(' (')[0] : btObj?.en}
                                      {bc.area ? ` • ${bc.area.split(' (')[0]}` : ''}
                                      {bc.doseOrSession ? ` (${bc.doseOrSession})` : ''}
                                    </span>
                                  );
                                })}
                                {cc.beautyCases.length === 0 && Boolean((cc.beautyParagraph || '').trim()) && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200 text-[11px] font-bold">
                                    💆‍♀️ {t('سجل تجميل وبشرة', 'Beauty & Aesthetics Note')}
                                  </span>
                                )}
                              </div>
                            );
                          })()}

                          {pt.notes && (
                            <p className="mt-2.5 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                              {pt.notes}
                            </p>
                          )}

                          {/* IQD Financial Bar (Tap to Edit Total & Paid Directly) */}
                          <div
                            onClick={() => openPatientChartTab(pt.id, 'payments')}
                            title={t('اضغط لتعديل المبلغ الكلي أو المدفوع', 'Tap to edit Total or Paid amount')}
                            className="mt-3 grid grid-cols-3 gap-2 text-center bg-slate-50 hover:bg-teal-50/50 cursor-pointer p-2.5 rounded-xl border border-slate-200 hover:border-teal-300 transition text-xs"
                          >
                            <div>
                              <span className="text-[10px] text-slate-500 block">{t('الكلي ✎', 'Total ✎')}</span>
                              <span className="font-bold text-slate-800">{formatIQD(pay.total, lang)}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block">{t('المدفوع ✎', 'Paid ✎')}</span>
                              <span className="font-bold text-emerald-700">{formatIQD(pay.paid, lang)}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block">{t('المتبقي', 'Remaining')}</span>
                              <span className="font-bold text-amber-700">{formatIQD(pay.remaining, lang)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              onClick={() => setSelectedPatientId(pt.id)}
                              className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 text-xs font-bold"
                            >
                              {t('الملف السريري والدفعات', 'Clinical Chart & IQD')}
                            </button>
                            <button
                              onClick={() => openBookAppointment({ patientId: pt.id })}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
                            >
                              {t('+ موعد', '+ Appt')}
                            </button>
                            <button
                              type="button"
                              onClick={() => openPatientChartTab(pt.id, 'payments')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 text-xs font-extrabold"
                            >
                              <Wallet className="w-3.5 h-3.5 text-amber-700" />
                              <span>{t('الدفعات', 'Payments')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openPrintReceipt(pt)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0f2942] text-white hover:bg-[#163a5c] text-xs font-extrabold shadow-sm"
                            >
                              <Printer className="w-3.5 h-3.5 text-teal-300" />
                              <span>{t('طباعة وصل', 'Print Receipt')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openWhatsAppReminder(pt, null, 'payment')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{t('واتساب', 'WhatsApp')}</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditPatient(pt)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                              title={t('تعديل', 'Edit')}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm({ patient: pt, permanent: false })}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                              title={t('نقل إلى سلة المحذوفات', 'Move to Trash Bin')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. APPOINTMENTS & CALENDAR (GREEN = DENTAL • PURPLE = BEAUTY) */}
          {activeTab === 'appointments' && (
            <div className="space-y-4">
              {/* Top Navigation & View Switcher */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                  {/* 5 Clear Views: Daily | Weekly | Monthly | By Patient | All List */}
                  <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                    {[
                      { id: 'daily', ar: 'يومي', en: 'Daily' },
                      { id: 'weekly', ar: 'أسبوعي', en: 'Weekly' },
                      { id: 'monthly', ar: 'شهري', en: 'Monthly' },
                      { id: 'patients_schedule', ar: 'مواعيد كل مريض', en: 'By Patient' },
                      { id: 'list', ar: 'كل المواعيد', en: 'All List' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setCalendarView(v.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          calendarView === v.id ? 'bg-[#0f2942] text-white shadow-sm' : 'text-slate-600 hover:bg-white/60'
                        }`}
                      >
                        {lang === 'ar' ? v.ar : v.en}
                      </button>
                    ))}
                  </div>

                  {/* Date / Month Controls OR Search Bar */}
                  {calendarView === 'daily' || calendarView === 'weekly' || calendarView === 'monthly' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarDate(
                            calendarView === 'monthly'
                              ? addMonthsStr(calendarDate, -1)
                              : addDaysStr(calendarDate, calendarView === 'weekly' ? -7 : -1)
                          )
                        }
                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                        title={t('السابق', 'Previous')}
                      >
                        {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                      </button>

                      {calendarView === 'monthly' ? (
                        <div className="px-3.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-extrabold text-[#0f2942]">
                          {lang === 'ar'
                            ? `${MONTH_NAMES_AR[monthGridData.monthIdx]} ${monthGridData.year}`
                            : `${MONTH_NAMES_EN[monthGridData.monthIdx]} ${monthGridData.year}`}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <input
                            type="date"
                            value={calendarDate}
                            onChange={(e) => setCalendarDate(e.target.value || todayStr)}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold"
                          />
                          <span className="hidden sm:inline-block text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                            {getWeekdayName(calendarDate, lang, true)}
                          </span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setCalendarDate(todayStr)}
                        className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-xs font-bold text-teal-800 border border-teal-200"
                      >
                        {t('اليوم', 'Today')}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setCalendarDate(
                            calendarView === 'monthly'
                              ? addMonthsStr(calendarDate, 1)
                              : addDaysStr(calendarDate, calendarView === 'weekly' ? 7 : 1)
                          )
                        }
                        className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50"
                        title={t('التالي', 'Next')}
                      >
                        {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 flex-1 lg:justify-end">
                      <input
                        type="text"
                        placeholder={t('ابحث باسم المريض أو سبب الموعد...', 'Search patient or appointment reason...')}
                        value={aptSearch}
                        onChange={(e) => setAptSearch(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs min-w-[200px]"
                      />
                      <select
                        value={aptStatusFilter}
                        onChange={(e) => setAptStatusFilter(e.target.value)}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                      >
                        <option value="all">{t('كل الحالات', 'All Statuses')}</option>
                        {Object.entries(STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>
                            {lang === 'ar' ? v.ar : v.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => openBookAppointment({ date: calendarDate })}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm shrink-0"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>{t('+ حجز موعد جديد', '+ Book Appointment')}</span>
                  </button>
                </div>

                {/* COLOR KEY & 1-TAP DEPARTMENT FILTER: GREEN = DENTAL | PURPLE = BEAUTY */}
                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500">
                      {t('تمييز ألوان المواعيد:', 'Color Key & Filter:')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAptDeptFilter('all')}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border transition ${
                        aptDeptFilter === 'all'
                          ? 'bg-[#0f2942] text-white border-[#0f2942] shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t('الكل (أسنان + تجميل)', 'All (Dental + Beauty)')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAptDeptFilter(aptDeptFilter === 'dental' ? 'all' : 'dental')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border-2 transition ${
                        aptDeptFilter === 'dental'
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                          : 'bg-emerald-50 text-emerald-900 border-emerald-400 hover:bg-emerald-100'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block ring-2 ring-white" />
                      <span>🦷 {t('مرضى الأسنان (بالأخضر)', 'Dental Patients (Green)')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAptDeptFilter(aptDeptFilter === 'beauty' ? 'all' : 'beauty')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border-2 transition ${
                        aptDeptFilter === 'beauty'
                          ? 'bg-purple-700 text-white border-purple-800 shadow-sm'
                          : 'bg-purple-50 text-purple-900 border-purple-400 hover:bg-purple-100'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block ring-2 ring-white" />
                      <span>💆‍♀️ {t('مرضى التجميل والليزر (بالبنفسجي)', 'Beauty & Laser (Purple)')}</span>
                    </button>
                  </div>

                  {/* Filter Calendar Schedule by Specific Doctor */}
                  <div className="flex items-center gap-2">
                    <select
                      value={aptDoctorFilter}
                      onChange={(e) => setAptDoctorFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-teal-300 text-xs font-extrabold bg-teal-50/60 text-[#0f2942]"
                    >
                      <option value="all">{t('👨‍⚕️ مواعيد كل الأطباء', '👨‍⚕️ All Doctors Schedules')}</option>
                      {clinicDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          👨‍⚕️ {doc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* ========================================================= */}
              {/* VIEW 1: DAILY SCHEDULE (GREEN = DENTAL, PURPLE = BEAUTY)  */}
              {/* ========================================================= */}
              {calendarView === 'daily' && (() => {
                const dayApts = clinicAppointments
                  .filter((a) => a.date === calendarDate && matchesAptDeptFilter(a))
                  .sort((a, b) => a.time.localeCompare(b.time));

                return (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="font-extrabold text-base text-[#0f2942]">
                          {formatReadableDayDate(calendarDate, lang, todayStr)}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {t(`إجمالي مواعيد هذا اليوم: ${dayApts.length}`, `Total appointments for this day: ${dayApts.length}`)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openBookAppointment({ date: calendarDate })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold border border-teal-200"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t('إضافة موعد في هذا اليوم', 'Add to This Day')}</span>
                      </button>
                    </div>

                    {dayApts.length === 0 ? (
                      <div className="text-center py-10 text-xs text-slate-400 space-y-2">
                        <p>{t('لا توجد مواعيد مسجلة في هذا اليوم', 'No appointments scheduled on this day')}</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {dayApts.map((apt) => {
                          const pt = patientMap[apt.patientId];
                          const st = STATUS_META[apt.status] || STATUS_META.scheduled;
                          const isBeautyPt = isBeautyAppointment(pt, apt);

                          return (
                            <div
                              key={apt.id}
                              className={`p-4 rounded-2xl border-2 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                isBeautyPt
                                  ? 'bg-purple-50/85 border-purple-300 hover:border-purple-500'
                                  : 'bg-emerald-50/75 border-emerald-300 hover:border-emerald-500'
                              }`}
                            >
                              <div className="flex items-start gap-3.5">
                                {/* Big Clear Colored Time Box (Green = Dental, Purple = Beauty) */}
                                <div
                                  className={`px-3 py-2 rounded-xl text-white text-center min-w-[90px] shrink-0 shadow-sm ${
                                    isBeautyPt ? 'bg-purple-700' : 'bg-emerald-700'
                                  }`}
                                >
                                  <p className="text-xs sm:text-sm font-extrabold" dir="ltr">
                                    {formatTime12h(apt.time, lang)}
                                  </p>
                                  <p className={`text-[10px] mt-0.5 ${isBeautyPt ? 'text-purple-100' : 'text-emerald-100'}`}>
                                    {apt.duration} {t('دقيقة', 'min')}
                                  </p>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => pt && setSelectedPatientId(pt.id)}
                                      className="font-extrabold text-sm sm:text-base text-slate-900 hover:underline text-right break-words"
                                      style={{ color: isBeautyPt ? '#581c87' : '#064e3b' }}
                                    >
                                      {pt?.fullName || '—'}
                                    </button>
                                    {isBeautyPt ? (
                                      <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-purple-200/80 text-purple-950 border border-purple-400">
                                        💆‍♀️ {t('تجميل وليزر', 'Beauty')}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-200/80 text-emerald-950 border border-emerald-400">
                                        🦷 {t('طب أسنان', 'Dental')}
                                      </span>
                                    )}
                                    {pt && (
                                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/90 text-slate-800 border border-slate-300">
                                        👨‍⚕️ {resolvePatientDoctor(pt, clinicDoctors).name}
                                      </span>
                                    )}
                                    {pt?.phone && (
                                      <span className="text-xs text-slate-600 font-mono" dir="ltr">
                                        {pt.phone}
                                      </span>
                                    )}
                                  </div>

                                  <p className={`text-xs font-extrabold ${isBeautyPt ? 'text-purple-900' : 'text-emerald-900'}`}>
                                    {t('الإجراء / السبب:', 'Treatment:')}{' '}
                                    <span>{apt.type}</span>
                                  </p>
                                  {apt.notes && <p className="text-xs text-slate-600">{apt.notes}</p>}
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {renderQuickPatientControls(pt, apt)}

                                <select
                                  value={apt.status}
                                  onChange={(e) => updateAppointmentStatus(apt.id, e.target.value)}
                                  className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border ${st.cls}`}
                                >
                                  {Object.entries(STATUS_META).map(([k, v]) => (
                                    <option key={k} value={k}>
                                      {lang === 'ar' ? v.ar : v.en}
                                    </option>
                                  ))}
                                </select>

                                {pt && (
                                  <button
                                    type="button"
                                    onClick={() => openWhatsAppReminder(pt, apt, 'appointment')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    <span>{t('واتساب', 'Remind')}</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => openTransferAppointment(apt, 'move')}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-bold"
                                  title={t('نقل الموعد ليوم آخر أو حجز موعد جديد للمريض', 'Transfer to another day or book next session')}
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5" />
                                  <span>{t('نقل ليوم آخر', 'Transfer Day')}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openBookAppointment(apt)}
                                  className="p-1.5 bg-white/80 text-slate-600 hover:bg-white rounded-lg border border-slate-200"
                                  title={t('تعديل الموعد', 'Edit')}
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAppointment(apt.id)}
                                  className="p-1.5 bg-white/80 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200"
                                  title={t('حذف الموعد', 'Delete')}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ========================================================= */}
              {/* VIEW 2: WEEKLY VIEW (GREEN = DENTAL, PURPLE = BEAUTY)     */}
              {/* ========================================================= */}
              {calendarView === 'weekly' && (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-500 px-1">
                    💡{' '}
                    {t(
                      'الأخضر = مريض أسنان • البنفسجي = مراجع تجميل وليزر. لنقل الموعد ليوم آخر اضغط (نقل) أو اسحب البطاقة لليوم الجديد.',
                      'Green = Dental • Purple = Beauty & Laser. Tap "Move" or drag & drop any card to another day.'
                    )}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                    {weekDays.map((day) => {
                      const dayApts = clinicAppointments
                        .filter((a) => a.date === day && matchesAptDeptFilter(a))
                        .sort((a, b) => a.time.localeCompare(b.time));
                      const isToday = day === todayStr;
                      return (
                        <div
                          key={day}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (!draggedAptId) return;
                            const draggedApt = clinicAppointments.find((x) => x.id === draggedAptId);
                            setDraggedAptId(null);
                            if (draggedApt && draggedApt.date !== day) {
                              openTransferAppointment(draggedApt, 'move', day);
                            }
                          }}
                          className={`bg-white rounded-2xl border p-3 space-y-2.5 flex flex-col transition ${
                            isToday ? 'border-teal-500 ring-2 ring-teal-500/30 shadow-sm' : 'border-slate-200'
                          } ${draggedAptId ? 'hover:border-indigo-500 hover:bg-indigo-50/20' : ''}`}
                        >
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <div>
                              <p className={`text-xs font-extrabold ${isToday ? 'text-teal-700' : 'text-[#0f2942]'}`}>
                                {getWeekdayName(day, lang, true)}
                              </p>
                              <span className="text-[11px] text-slate-500 font-mono" dir="ltr">
                                {day.slice(5)} ({dayApts.length})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => openBookAppointment({ date: day })}
                              className="text-teal-700 bg-teal-50 hover:bg-teal-100 p-1.5 rounded-lg"
                              title={t('إضافة موعد', 'Add Appointment')}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {dayApts.length === 0 ? (
                            <p className="text-[11px] text-slate-300 text-center py-6">—</p>
                          ) : (
                            <div className="space-y-2">
                              {dayApts.map((apt) => {
                                const pt = patientMap[apt.patientId];
                                const st = STATUS_META[apt.status] || STATUS_META.scheduled;
                                const isBeautyPt = isBeautyAppointment(pt, apt);
                                return (
                                  <div
                                    key={apt.id}
                                    draggable
                                    onDragStart={() => setDraggedAptId(apt.id)}
                                    onDragEnd={() => setDraggedAptId(null)}
                                    onClick={() => openBookAppointment(apt)}
                                    className={`p-2.5 rounded-xl border-2 cursor-pointer text-xs space-y-1 transition shadow-sm ${
                                      isBeautyPt
                                        ? 'bg-purple-50/90 hover:bg-purple-100/80 border-purple-300'
                                        : 'bg-emerald-50/85 hover:bg-emerald-100/80 border-emerald-300'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span
                                        className={`font-extrabold text-white px-1.5 py-0.5 rounded text-[10px] ${
                                          isBeautyPt ? 'bg-purple-700' : 'bg-emerald-700'
                                        }`}
                                        dir="ltr"
                                      >
                                        {formatTime12h(apt.time, lang)}
                                      </span>
                                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${st.cls}`}>
                                        {lang === 'ar' ? st.ar : st.en}
                                      </span>
                                    </div>
                                    <p
                                      className="font-extrabold truncate"
                                      style={{ color: isBeautyPt ? '#581c87' : '#064e3b' }}
                                    >
                                      {isBeautyPt ? '💆‍♀️ ' : '🦷 '}
                                      {pt?.fullName || '—'}
                                    </p>
                                    <p
                                      className={`text-[11px] font-bold truncate ${
                                        isBeautyPt ? 'text-purple-800' : 'text-emerald-800'
                                      }`}
                                    >
                                      {apt.type}
                                    </p>

                                    <div className="grid grid-cols-2 gap-1 pt-1">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          openTransferAppointment(apt, 'move');
                                        }}
                                        className="inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded-lg bg-white/90 hover:bg-white text-indigo-700 text-[10px] font-bold border border-indigo-200"
                                        title={t('نقل ليوم آخر أو جلسة جديدة', 'Transfer to another day')}
                                      >
                                        <ArrowRightLeft className="w-3 h-3 shrink-0" />
                                        <span>{t('نقل', 'Move')}</span>
                                      </button>

                                      {pt && (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            openWhatsAppReminder(pt, apt, 'appointment');
                                          }}
                                          className="inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded-lg bg-white/90 hover:bg-white text-emerald-700 text-[10px] font-bold border border-emerald-300"
                                        >
                                          <MessageCircle className="w-3 h-3 shrink-0" />
                                          <span>{t('واتساب', 'WA')}</span>
                                        </button>
                                      )}
                                    </div>
                                    {pt && (
                                      <div
                                        className="grid grid-cols-3 gap-1 pt-1"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => openEditPatient(pt)}
                                          className="py-1 rounded-lg bg-white/95 hover:bg-white text-slate-700 text-[9.5px] font-extrabold border border-slate-300 text-center"
                                          title={t('تعديل بيانات المريض', 'Edit Patient Info')}
                                        >
                                          ✎ {t('بيانات', 'Info')}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openPatientChartTab(pt.id, 'payments')}
                                          className="py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 text-[9.5px] font-extrabold border border-amber-300 text-center"
                                          title={t('تعديل الدفعات', 'Payments')}
                                        >
                                          💰 {t('الدفعات', 'Pay')}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openPrintReceipt(pt, apt)}
                                          className="py-1 rounded-lg bg-[#0f2942] hover:bg-[#163a5c] text-white text-[9.5px] font-extrabold text-center"
                                          title={t('طباعة وصل', 'Print Receipt')}
                                        >
                                          🖨️ {t('وصل', 'Receipt')}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* VIEW 3: MONTHLY CALENDAR GRID (GREEN vs PURPLE PILLS)     */}
              {/* ========================================================= */}
              {calendarView === 'monthly' && (() => {
                const weekHeaderAr = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
                const weekHeaderEn = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
                const headers = lang === 'ar' ? weekHeaderAr : weekHeaderEn;

                const selectedDayApts = clinicAppointments
                  .filter((a) => a.date === calendarDate && matchesAptDeptFilter(a))
                  .sort((a, b) => a.time.localeCompare(b.time));

                return (
                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-3 sm:p-5">
                      {/* Weekday Header Row (Sat -> Fri) */}
                      <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
                        {headers.map((h, i) => (
                          <div key={i} className="py-1.5 text-[11px] sm:text-xs font-extrabold text-slate-600 bg-slate-100 rounded-lg">
                            {h}
                          </div>
                        ))}
                      </div>

                      {/* 35/42 Month Days Grid */}
                      <div className="grid grid-cols-7 gap-1.5">
                        {monthGridData.cells.map((cell, idx) => {
                          if (!cell) {
                            return <div key={`empty_${idx}`} className="min-h-[84px] sm:min-h-[112px] rounded-xl bg-slate-50/50" />;
                          }
                          const dayApts = clinicAppointments
                            .filter((a) => a.date === cell.dateStr && a.status !== 'cancelled' && matchesAptDeptFilter(a))
                            .sort((a, b) => a.time.localeCompare(b.time));
                          const dentalDayCount = dayApts.filter((a) => !isBeautyAppointment(patientMap[a.patientId], a)).length;
                          const beautyDayCount = dayApts.length - dentalDayCount;
                          const isToday = cell.dateStr === todayStr;
                          const isSelected = cell.dateStr === calendarDate;

                          return (
                            <div
                              key={cell.dateStr}
                              onClick={() => setCalendarDate(cell.dateStr)}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => {
                                e.preventDefault();
                                if (!draggedAptId) return;
                                const draggedApt = clinicAppointments.find((x) => x.id === draggedAptId);
                                setDraggedAptId(null);
                                if (draggedApt && draggedApt.date !== cell.dateStr) {
                                  openTransferAppointment(draggedApt, 'move', cell.dateStr);
                                }
                              }}
                              className={`min-h-[84px] sm:min-h-[112px] rounded-xl border p-1.5 sm:p-2 flex flex-col justify-between cursor-pointer transition ${
                                isSelected
                                  ? 'border-[#0f2942] ring-2 ring-[#0f2942]/20 bg-slate-50'
                                  : isToday
                                  ? 'border-teal-500 bg-teal-50/20'
                                  : 'border-slate-200 hover:border-teal-300 bg-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-0.5">
                                <span
                                  className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                    isToday
                                      ? 'bg-teal-600 text-white'
                                      : isSelected
                                      ? 'bg-[#0f2942] text-white'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  {cell.dayNum}
                                </span>

                                {/* Green Count Badge (Dental) + Purple Count Badge (Beauty) */}
                                <div className="flex items-center gap-0.5">
                                  {dentalDayCount > 0 && (
                                    <span
                                      className="text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-600 text-white"
                                      title={t(`مواعيد أسنان: ${dentalDayCount}`, `Dental: ${dentalDayCount}`)}
                                    >
                                      {dentalDayCount}
                                    </span>
                                  )}
                                  {beautyDayCount > 0 && (
                                    <span
                                      className="text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-purple-600 text-white"
                                      title={t(`مواعيد تجميل: ${beautyDayCount}`, `Beauty: ${beautyDayCount}`)}
                                    >
                                      {beautyDayCount}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Preview up to 2 patient appointments directly inside the month cell (Green vs Purple) */}
                              <div className="space-y-1 mt-1 overflow-hidden">
                                {dayApts.slice(0, 2).map((apt) => {
                                  const pt = patientMap[apt.patientId];
                                  const isBeautyPt = isBeautyAppointment(pt, apt);
                                  return (
                                    <div
                                      key={apt.id}
                                      draggable
                                      onDragStart={(e) => {
                                        e.stopPropagation();
                                        setDraggedAptId(apt.id);
                                      }}
                                      onDragEnd={() => setDraggedAptId(null)}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setCalendarDate(cell.dateStr);
                                      }}
                                      className={`px-1 py-0.5 rounded text-[9px] sm:text-[10px] leading-tight font-bold border overflow-hidden ${
                                        isBeautyPt
                                          ? 'bg-purple-100 text-purple-950 border-purple-300'
                                          : 'bg-emerald-100 text-emerald-950 border-emerald-300'
                                      }`}
                                      title={`${formatTime12h(apt.time, lang)} - ${pt?.fullName || ''} (${apt.type})`}
                                    >
                                      <span
                                        className={`block sm:inline font-extrabold ${
                                          isBeautyPt ? 'text-purple-800' : 'text-emerald-800'
                                        }`}
                                        dir="ltr"
                                      >
                                        {apt.time}
                                      </span>{' '}
                                      <span
                                        className="block sm:inline truncate"
                                        style={{ color: isBeautyPt ? '#581c87' : '#064e3b' }}
                                      >
                                        {pt?.fullName || '—'}
                                      </span>
                                    </div>
                                  );
                                })}
                                {dayApts.length > 2 && (
                                  <p className="text-[10px] font-bold text-slate-600 text-center">
                                    +{dayApts.length - 2} {t('أخرى', 'more')}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Selected Day Drawer Below Month Grid (Green = Dental, Purple = Beauty) */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                        <div>
                          <h4 className="font-extrabold text-sm sm:text-base text-[#0f2942]">
                            {t('تفاصيل مواعيد اليوم المحدد:', 'Selected Day Schedule:')}{' '}
                            <span className="text-teal-700">{formatReadableDayDate(calendarDate, lang, todayStr)}</span>
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => openBookAppointment({ date: calendarDate })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0f2942] text-white text-xs font-bold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t('حجز موعد في هذا اليوم', 'Book on This Day')}</span>
                        </button>
                      </div>

                      {selectedDayApts.length === 0 ? (
                        <p className="text-xs text-slate-400 py-4 text-center">
                          {t('لا توجد مواعيد في هذا اليوم — اضغط (حجز موعد في هذا اليوم) للإضافة.', 'No appointments on this date.')}
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {selectedDayApts.map((apt) => {
                            const pt = patientMap[apt.patientId];
                            const st = STATUS_META[apt.status] || STATUS_META.scheduled;
                            const isBeautyPt = isBeautyAppointment(pt, apt);
                            return (
                              <div
                                key={apt.id}
                                className={`p-3.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                                  isBeautyPt
                                    ? 'bg-purple-50/85 border-purple-300'
                                    : 'bg-emerald-50/80 border-emerald-300'
                                }`}
                              >
                                <div className="flex items-start gap-3 min-w-0 flex-1">
                                  <span
                                    className={`px-2.5 py-1.5 rounded-lg text-white text-xs font-extrabold shrink-0 shadow-sm ${
                                      isBeautyPt ? 'bg-purple-700' : 'bg-emerald-700'
                                    }`}
                                    dir="ltr"
                                  >
                                    {formatTime12h(apt.time, lang)}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <p
                                        className="font-extrabold text-sm break-words"
                                        style={{ color: isBeautyPt ? '#581c87' : '#064e3b' }}
                                      >
                                        {pt?.fullName || '—'}
                                      </p>
                                      <span
                                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                                          isBeautyPt
                                            ? 'bg-purple-200/80 text-purple-950 border-purple-400'
                                            : 'bg-emerald-200/80 text-emerald-950 border-emerald-400'
                                        }`}
                                      >
                                        {isBeautyPt ? `💆‍♀️ ${t('تجميل', 'Beauty')}` : `🦷 ${t('أسنان', 'Dental')}`}
                                      </span>
                                    </div>
                                    {pt?.phone && (
                                      <p className="text-[11px] text-slate-600 font-mono" dir="ltr">
                                        {pt.phone}
                                      </p>
                                    )}
                                    <p
                                      className={`text-xs font-extrabold break-words mt-0.5 ${
                                        isBeautyPt ? 'text-purple-900' : 'text-emerald-900'
                                      }`}
                                    >
                                      {apt.type}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  {renderQuickPatientControls(pt, apt, true)}
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${st.cls}`}>
                                    {lang === 'ar' ? st.ar : st.en}
                                  </span>
                                  {pt && (
                                    <button
                                      type="button"
                                      onClick={() => openWhatsAppReminder(pt, apt, 'appointment')}
                                      className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                                      title={t('تذكير واتساب', 'WhatsApp Reminder')}
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => openTransferAppointment(apt, 'move')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold"
                                    title={t('نقل ليوم آخر أو حجز جلسة جديدة', 'Transfer to another day')}
                                  >
                                    <ArrowRightLeft className="w-3.5 h-3.5" />
                                    <span>{t('نقل', 'Move')}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openBookAppointment(apt)}
                                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* ========================================================= */}
              {/* VIEW 4: EACH PATIENT'S APPOINTMENTS (GREEN vs PURPLE)     */}
              {/* ========================================================= */}
              {calendarView === 'patients_schedule' && (() => {
                const q = normalizeDigits(aptSearch).trim().toLowerCase();
                const patientsWithApts = clinicPatients
                  .map((pt) => ({
                    patient: pt,
                    apts: (patientScheduleMap[pt.id]?.all || []).filter(
                      (a) =>
                        matchesAptDeptFilter(a) &&
                        (aptStatusFilter === 'all' || a.status === aptStatusFilter)
                    ),
                  }))
                  .filter((item) => {
                    if (item.apts.length === 0) return false;
                    if (!q) return true;
                    return (
                      (item.patient.fullName || '').toLowerCase().includes(q) ||
                      normalizeDigits(item.patient.phone || '').includes(q) ||
                      item.apts.some((a) => (a.type || '').toLowerCase().includes(q))
                    );
                  });

                return (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                    <div>
                      <h3 className="font-extrabold text-base text-[#0f2942]">
                        {t('جدول مواعيد كل مريض (الأخضر للأسنان • البنفسجي للتجميل)', 'Each Patient’s Appointments (Green = Dental • Purple = Beauty)')}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {t('يعرض كل مريض وجميع أيام وأوقات مواعيده المسجلة بوضوح في بطاقة واحدة.', 'Shows every scheduled patient with all of their appointment days, times, and treatments.')}
                      </p>
                    </div>

                    {patientsWithApts.length === 0 ? (
                      <p className="text-center py-8 text-xs text-slate-400">
                        {t('لا توجد مواعيد مسجلة للمرضى بعد', 'No patient appointments found')}
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {patientsWithApts.map(({ patient: pt, apts }) => {
                          const isBeautyPt = isBeautyAppointment(pt, apts[0]);
                          return (
                            <div
                              key={pt.id}
                              className={`p-4 rounded-2xl border-2 space-y-3 ${
                                isBeautyPt
                                  ? 'bg-purple-50/40 border-purple-300'
                                  : 'bg-emerald-50/40 border-emerald-300'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4
                                    className="font-extrabold text-sm sm:text-base break-words"
                                    style={{ color: isBeautyPt ? '#581c87' : '#064e3b' }}
                                  >
                                    {pt.fullName}
                                  </h4>
                                  <span
                                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                                      isBeautyPt
                                        ? 'bg-purple-200/80 text-purple-950 border-purple-400'
                                        : 'bg-emerald-200/80 text-emerald-950 border-emerald-400'
                                    }`}
                                  >
                                    {isBeautyPt ? `💆‍♀️ ${t('تجميل', 'Beauty')}` : `🦷 ${t('أسنان', 'Dental')}`}
                                  </span>
                                  <span className="text-xs text-slate-600 font-mono" dir="ltr">
                                    ({pt.phone})
                                  </span>
                                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">
                                    {apts.length} {t('مواعيد', 'appts')}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {renderQuickPatientControls(pt, apts[0])}
                                  <button
                                    type="button"
                                    onClick={() => openBookAppointment({ patientId: pt.id })}
                                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-white text-xs font-bold ${
                                      isBeautyPt ? 'bg-purple-600 hover:bg-purple-700' : 'bg-emerald-600 hover:bg-emerald-700'
                                    }`}
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>{t('+ موعد جديد', '+ New Appt')}</span>
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {apts.map((apt) => {
                                  const st = STATUS_META[apt.status] || STATUS_META.scheduled;
                                  const aptBeauty = isBeautyAppointment(pt, apt);
                                  return (
                                    <div
                                      key={apt.id}
                                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                                        aptBeauty
                                          ? 'bg-purple-100/60 border-purple-300'
                                          : 'bg-emerald-100/60 border-emerald-300'
                                      }`}
                                    >
                                      <div className="space-y-0.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span
                                            className={`px-2 py-0.5 rounded text-white text-[11px] font-extrabold ${
                                              aptBeauty ? 'bg-purple-700' : 'bg-emerald-700'
                                            }`}
                                            dir="ltr"
                                          >
                                            {formatTime12h(apt.time, lang)}
                                          </span>
                                          <span className="text-xs font-bold text-[#0f2942]">
                                            {formatReadableDayDate(apt.date, lang, todayStr)}
                                          </span>
                                        </div>
                                        <p
                                          className={`text-xs font-extrabold truncate ${
                                            aptBeauty ? 'text-purple-900' : 'text-emerald-900'
                                          }`}
                                        >
                                          {apt.type}
                                        </p>
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${st.cls}`}>
                                          {lang === 'ar' ? st.ar : st.en}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => openWhatsAppReminder(pt, apt, 'appointment')}
                                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                                          title={t('واتساب', 'WhatsApp')}
                                        >
                                          <MessageCircle className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openTransferAppointment(apt, 'move')}
                                          className="p-1.5 rounded-lg bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-700"
                                          title={t('نقل ليوم آخر', 'Transfer to another day')}
                                        >
                                          <ArrowRightLeft className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => openBookAppointment(apt)}
                                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600"
                                        >
                                          <Edit3 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ========================================================= */}
              {/* VIEW 5: ALL CHRONOLOGICAL APPOINTMENTS LIST               */}
              {/* ========================================================= */}
              {calendarView === 'list' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                  {filteredAppointments.length === 0 ? (
                    <p className="text-center py-8 text-xs text-slate-400">
                      {t('لا توجد مواعيد مطابقة', 'No matching appointments')}
                    </p>
                  ) : (
                    filteredAppointments.map((apt) => {
                      const pt = patientMap[apt.patientId];
                      const st = STATUS_META[apt.status] || STATUS_META.scheduled;
                      const isBeautyPt = isBeautyAppointment(pt, apt);
                      return (
                        <div
                          key={apt.id}
                          className={`p-3.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                            isBeautyPt
                              ? 'bg-purple-50/85 border-purple-300 hover:border-purple-500'
                              : 'bg-emerald-50/75 border-emerald-300 hover:border-emerald-500'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`px-3 py-1.5 rounded-xl text-white text-xs font-extrabold text-center shrink-0 shadow-sm ${
                                isBeautyPt ? 'bg-purple-700' : 'bg-emerald-700'
                              }`}
                              dir="ltr"
                            >
                              {formatTime12h(apt.time, lang)}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p
                                  className="font-extrabold text-sm"
                                  style={{ color: isBeautyPt ? '#581c87' : '#064e3b' }}
                                >
                                  {pt?.fullName || '—'}
                                </p>
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                    isBeautyPt
                                      ? 'bg-purple-200/80 text-purple-950 border-purple-400'
                                      : 'bg-emerald-200/80 text-emerald-950 border-emerald-400'
                                  }`}
                                >
                                  {isBeautyPt ? `💆‍♀️ ${t('تجميل', 'Beauty')}` : `🦷 ${t('أسنان', 'Dental')}`}
                                </span>
                                <span className="text-xs font-bold text-slate-700">
                                  • {formatReadableDayDate(apt.date, lang, todayStr)}
                                </span>
                              </div>
                              <p
                                className={`text-xs font-bold mt-0.5 ${
                                  isBeautyPt ? 'text-purple-900' : 'text-emerald-900'
                                }`}
                              >
                                {t('الإجراء:', 'For:')} {apt.type} ({apt.duration} {t('دقيقة', 'min')})
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {renderQuickPatientControls(pt, apt)}
                            <select
                              value={apt.status}
                              onChange={(e) => updateAppointmentStatus(apt.id, e.target.value)}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${st.cls}`}
                            >
                              {Object.entries(STATUS_META).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {lang === 'ar' ? v.ar : v.en}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => openTransferAppointment(apt, 'move')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200"
                            >
                              <ArrowRightLeft className="w-3.5 h-3.5" />
                              {t('نقل', 'Move')}
                            </button>
                            {pt && (
                              <button
                                type="button"
                                onClick={() => openWhatsAppReminder(pt, apt, 'appointment')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                {t('واتساب', 'WhatsApp')}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openBookAppointment(apt)}
                              className="p-1.5 bg-white text-slate-600 hover:bg-slate-100 rounded-lg border border-slate-200"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3.5 SMART 1-DAY & 2-DAY ADVANCE APPOINTMENT NOTIFICATION CENTER */}
          {activeTab === 'alerts' && (() => {
            const renderAlertAppointmentCard = (apt, dayLabelAr, dayLabelEn) => {
              const pt = patientMap[apt.patientId];
              const spec = getAppointmentSpecialtyDetails(pt, apt, lang);
              const st = STATUS_META[apt.status] || STATUS_META.scheduled;
              const pay = pt ? getPaymentMeta(pt) : null;

              return (
                <div
                  key={apt.id}
                  className={`p-4 rounded-2xl border-2 transition flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 ${
                    spec.isBeauty
                      ? 'bg-purple-50/80 border-purple-300 hover:border-purple-500'
                      : 'bg-emerald-50/75 border-emerald-300 hover:border-emerald-500'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    {/* Clear Colored Time Box */}
                    <div
                      className={`px-3 py-2.5 rounded-xl text-white text-center min-w-[92px] shrink-0 shadow-sm ${
                        spec.isBeauty ? 'bg-purple-700' : 'bg-emerald-700'
                      }`}
                    >
                      <p className="text-xs sm:text-sm font-extrabold" dir="ltr">
                        {formatTime12h(apt.time, lang)}
                      </p>
                      <p className="text-[10px] text-white/85 mt-0.5">
                        {apt.duration} {t('دقيقة', 'min')}
                      </p>
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => pt && setSelectedPatientId(pt.id)}
                          className="font-extrabold text-sm sm:text-base hover:underline text-right break-words"
                          style={{ color: spec.isBeauty ? '#581c87' : '#064e3b' }}
                        >
                          {pt?.fullName || t('مريض غير معروف', 'Unknown Patient')}
                        </button>

                        {/* Exact Specialty Badge: Ortho / Laser / Beauty / Endo / Crown / Dental */}
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${spec.badgeCls}`}>
                          {spec.badgeLabel}
                        </span>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${st.cls}`}>
                          {lang === 'ar' ? st.ar : st.en}
                        </span>

                        {pt?.phone && (
                          <span className="text-xs text-slate-600 font-mono" dir="ltr">
                            {pt.phone}
                          </span>
                        )}
                      </div>

                      {/* Exact Reason / Procedure */}
                      <p className={`text-xs sm:text-sm font-extrabold ${spec.isBeauty ? 'text-purple-950' : 'text-emerald-950'}`}>
                        {t('سبب المراجعة / الجلسة:', 'Coming For:')}{' '}
                        <span className="underline decoration-dotted underline-offset-4">{apt.type}</span>
                      </p>

                      {/* Clinical Chart Context (So Doctor remembers even if booked 1 month ago!) */}
                      {spec.clinicalPrepSummary && (
                        <p className="text-xs text-slate-700 bg-white/85 px-3 py-1.5 rounded-xl border border-slate-200/90 leading-relaxed">
                          📋 <strong>{t('تفاصيل الملف السريري:', 'Chart Details:')}</strong> {spec.clinicalPrepSummary}
                        </p>
                      )}

                      {/* Remaining Balance Reminder for Receptionist / Doctor */}
                      {pay && (pay.total > 0 || pay.paid > 0) && (
                        <div className="flex flex-wrap items-center gap-3 text-[11px] pt-0.5">
                          <span className="text-slate-600">
                            {t('الكلي:', 'Total:')} <strong>{formatIQD(pay.total, lang)}</strong>
                          </span>
                          <span className="text-emerald-700">
                            {t('الواصل:', 'Paid:')} <strong>{formatIQD(pay.paid, lang)}</strong>
                          </span>
                          {pay.remaining > 0 ? (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-extrabold border border-amber-300">
                              {t('متبقي بذمته:', 'Remaining Due:')} {formatIQD(pay.remaining, lang)}
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-bold">✓ {t('مسدد بالكامل', 'Paid in Full')}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Confirmation, Edit Info/Payments, Print Receipt & Patient Reminder Controls */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {renderQuickPatientControls(pt, apt, true)}
                    {apt.status !== 'confirmed' ? (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-teal-50 text-teal-800 border border-teal-300 text-xs font-extrabold"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t('تثبيت كمؤكد', 'Mark Confirmed')}</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-extrabold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t('تم التأكيد', 'Confirmed')}</span>
                      </span>
                    )}

                    {pt && (
                      <button
                        type="button"
                        onClick={() => {
                          const customReminder =
                            lang === 'ar'
                              ? `مرحباً ${pt.fullName}،\nنود تذكيركم بموعدكم (${dayLabelAr} • ${getWeekdayName(
                                  apt.date,
                                  'ar',
                                  true
                                )} ${apt.date}) في ${currentClinic.name} الساعة ${formatTime12h(
                                  apt.time,
                                  'ar'
                                )} بخصوص (${apt.type}).\nيرجى الرد لتأكيد الحضور، ونتمنى لكم دوام الصحة والعافية!`
                              : `Hello ${pt.fullName},\nThis is a reminder of your appointment (${dayLabelEn}, ${
                                  apt.date
                                }) at ${currentClinic.name} at ${formatTime12h(apt.time, 'en')} for (${
                                  apt.type
                                }).\nPlease reply to confirm your attendance!`;
                          setCopiedText(false);
                          setWhatsAppModal({
                            patient: pt,
                            appointment: apt,
                            mode: 'appointment',
                            phone: formatIraqiWhatsAppPhone(pt.phone),
                            message: customReminder,
                          });
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{t('تذكير المريض واتساب', 'Remind Patient')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openTransferAppointment(apt, 'move')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold"
                      title={t('تأجيل أو نقل الموعد ليوم آخر', 'Reschedule to another day')}
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      <span>{t('تأجيل', 'Move')}</span>
                    </button>
                  </div>
                </div>
              );
            };

            return (
              <div className="space-y-6">
                {/* Top Control Panel: Device Push Alert Toggle + Doctor/Assistant WhatsApp Daily Briefing */}
                <div className="bg-gradient-to-r from-[#0f2942] to-teal-900 text-white rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-extrabold">
                        <Bell className="w-3.5 h-3.5" />
                        {t('نظام التنبيه المبكر (قبل يومين + قبل يوم واحد)', '2-Day & 1-Day Advance Appointment Alerts')}
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold">
                        {t(
                          'تنبيهات مواعيد الطبيب والمساعد — حتى للمواعيد المحجوزة قبل شهر أو أكثر',
                          'Doctor & Assistant Schedule Briefing — Never Forget Long-Term Bookings'
                        )}
                      </h3>
                      <p className="text-xs text-teal-100 leading-relaxed max-w-3xl">
                        {t(
                          'يجمع النظام تلقائياً كل المواعيد القادمة غداً (قبل ٢٤ ساعة) وبعد يومين (قبل ٤٨ ساعة) مع عدد المراجعين وتفاصيل كل مريض (تقويم، ليزر، تجميل، عصب، تركيبات) لتنبيه الطبيب والسكرتير وتأكيد حضور المرضى.',
                          'Automatically compiles every appointment scheduled Tomorrow (24h ahead) and In 2 Days (48h ahead) with total patient counts and exact specialty/chart details (Ortho, Laser, Beauty, Endo, Crown).'
                        )}
                      </p>
                    </div>

                    {/* Device Browser Notification Permission Button */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {browserNotifPerm === 'granted' ? (
                        <button
                          type="button"
                          onClick={() => fireDeviceBrowserNotification(true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/40 text-emerald-100 text-xs font-extrabold"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                          <span>{t('إشعارات الجهاز مفعلة (اضغط للتجربة)', 'Device Alerts ON (Tap to Test)')}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRequestBrowserNotifPermission}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0f2942] text-xs font-extrabold shadow-sm"
                        >
                          <Bell className="w-4 h-4" />
                          <span>{t('تفعيل إشعارات الموبايل / الحاسبة المنبثقة', 'Enable Device Pop-up Alerts')}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Send Complete Schedule Briefing to Doctor or Assistant WhatsApp */}
                  <div className="pt-3 border-t border-white/15 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1">
                      <label className="text-xs font-bold text-teal-200 shrink-0">
                        {t('رقم واتساب الطبيب أو المساعد لاستلام جدول المواعيد:', 'Doctor / Assistant WhatsApp for Daily Briefing:')}
                      </label>
                      <input
                        type="tel"
                        dir="ltr"
                        placeholder="0770..."
                        value={staffAlertPhone}
                        onChange={(e) => {
                          setStaffAlertPhone(e.target.value);
                          if (currentClinic?.id) {
                            try {
                              localStorage.setItem(`clinicflow_staff_alert_phone_${currentClinic.id}`, e.target.value);
                            } catch (err) {
                              // ignore
                            }
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-white/10 border border-white/25 text-white placeholder:text-slate-300 text-xs font-mono max-w-[200px] focus:outline-none focus:border-amber-300"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => sendStaffScheduleToWhatsApp('tomorrow')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-sm"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{t('إرسال جدول غداً للطبيب/المساعد', 'Send Tomorrow Briefing (WA)')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => sendStaffScheduleToWhatsApp('both')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{t('إرسال ملخص (غداً + بعد يومين)', 'Send Full 2-Day Report')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(buildStaffBriefingText('both'));
                          notify('تم نسخ تقرير مواعيد الغد وبعد غد بالكامل!', 'Copied full 1-day & 2-day briefing!');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-teal-100 text-xs font-bold"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t('نسخ التقرير', 'Copy')}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ========================================================= */}
                {/* SECTION 1: TOMORROW'S SCHEDULE (1 DAY BEFORE ALERT)       */}
                {/* ========================================================= */}
                <div className="bg-white rounded-3xl border-2 border-teal-500/40 shadow-sm p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-extrabold">
                          {t('تنبيه قبل يوم واحد (غداً)', '1-Day Before Alert (Tomorrow)')}
                        </span>
                        <h4 className="font-extrabold text-base sm:text-lg text-[#0f2942]">
                          {getWeekdayName(tomorrowDateStr, lang, true)} • {tomorrowDateStr}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {t(
                          `إجمالي مراجعي يوم غد: (${advanceAlerts.tomorrowApts.length}) مراجعين — أسنان (${advanceAlerts.tomorrowBreakdown.dental}) • تقويم (${advanceAlerts.tomorrowBreakdown.ortho}) • تجميل (${advanceAlerts.tomorrowBreakdown.beauty}) • ليزر (${advanceAlerts.tomorrowBreakdown.laser})`,
                          `Total patients tomorrow: (${advanceAlerts.tomorrowApts.length}) — Dental (${advanceAlerts.tomorrowBreakdown.dental}) • Ortho (${advanceAlerts.tomorrowBreakdown.ortho}) • Beauty (${advanceAlerts.tomorrowBreakdown.beauty}) • Laser (${advanceAlerts.tomorrowBreakdown.laser})`
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBookAppointment({ date: tomorrowDateStr })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-extrabold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('+ حجز موعد ليوم غد', '+ Add Tomorrow Appt')}</span>
                    </button>
                  </div>

                  {advanceAlerts.tomorrowApts.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400">
                      {t('لا توجد مواعيد مسجلة ليوم غد حتى الآن', 'No appointments scheduled for tomorrow yet')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {advanceAlerts.tomorrowApts.map((apt) =>
                        renderAlertAppointmentCard(apt, 'غداً', 'Tomorrow')
                      )}
                    </div>
                  )}
                </div>

                {/* ========================================================= */}
                {/* SECTION 2: 2 DAYS BEFORE ALERT (48-HOUR ADVANCE NOTICE)   */}
                {/* ========================================================= */}
                <div className="bg-white rounded-3xl border-2 border-indigo-400/40 shadow-sm p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">
                          {t('تنبيه مبكر قبل يومين (بعد غد)', '2-Days Before Alert (48h Ahead)')}
                        </span>
                        <h4 className="font-extrabold text-base sm:text-lg text-[#0f2942]">
                          {getWeekdayName(twoDaysDateStr, lang, true)} • {twoDaysDateStr}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {t(
                          `إجمالي المراجعين بعد يومين: (${advanceAlerts.twoDaysApts.length}) مراجعين — أسنان (${advanceAlerts.twoDaysBreakdown.dental}) • تقويم (${advanceAlerts.twoDaysBreakdown.ortho}) • تجميل (${advanceAlerts.twoDaysBreakdown.beauty}) • ليزر (${advanceAlerts.twoDaysBreakdown.laser})`,
                          `Total patients in 2 days: (${advanceAlerts.twoDaysApts.length}) — Dental (${advanceAlerts.twoDaysBreakdown.dental}) • Ortho (${advanceAlerts.twoDaysBreakdown.ortho}) • Beauty (${advanceAlerts.twoDaysBreakdown.beauty}) • Laser (${advanceAlerts.twoDaysBreakdown.laser})`
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBookAppointment({ date: twoDaysDateStr })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-extrabold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('+ حجز موعد بعد يومين', '+ Add Appt in 2 Days')}</span>
                    </button>
                  </div>

                  {advanceAlerts.twoDaysApts.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400">
                      {t('لا توجد مواعيد مسجلة لبعد يومين حالياً', 'No appointments scheduled 2 days from today')}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {advanceAlerts.twoDaysApts.map((apt) =>
                        renderAlertAppointmentCard(apt, 'بعد يومين', 'In 2 Days')
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* 4. FOLLOW-UPS */}
          {activeTab === 'followups' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', ar: 'الكل', en: 'All' },
                    { id: 'overdue', ar: 'متأخرة', en: 'Overdue' },
                    { id: 'today', ar: 'اليوم', en: 'Today' },
                    { id: 'upcoming', ar: 'قادمة', en: 'Upcoming' },
                    { id: 'completed', ar: 'مكتملة', en: 'Completed' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFollowUpFilter(f.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                        followUpFilter === f.id ? 'bg-[#0f2942] text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {lang === 'ar' ? f.ar : f.en}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setFollowUpForm({
                      patientId: clinicPatients[0]?.id || '',
                      dueDate: addDaysStr(todayStr, 1),
                      note: '',
                    });
                    setFollowUpModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t('إضافة متابعة مريض', 'Add Follow-Up')}</span>
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                {filteredFollowUps.length === 0 ? (
                  <p className="text-center py-8 text-xs text-slate-400">
                    {t('لا توجد متابعات في هذا القسم', 'No follow-up reminders here')}
                  </p>
                ) : (
                  filteredFollowUps.map((fu) => {
                    const pt = patientMap[fu.patientId];
                    const isOverdue = !fu.completed && fu.dueDate < todayStr;
                    return (
                      <div
                        key={fu.id}
                        className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className={`font-bold text-sm ${fu.completed ? 'line-through text-slate-400' : 'text-[#0f2942]'}`}>
                              {pt?.fullName || '—'}
                            </p>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                                fu.completed
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : isOverdue
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {fu.completed
                                ? t('تمت المتابعة', 'Completed')
                                : isOverdue
                                ? t('متأخرة • ', 'Overdue • ') + fu.dueDate
                                : fu.dueDate}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{fu.note}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {renderQuickPatientControls(pt, null, true)}
                          <button
                            type="button"
                            onClick={() => toggleFollowUpComplete(fu.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              fu.completed ? 'bg-slate-100 text-slate-600' : 'bg-teal-600 text-white'
                            }`}
                          >
                            {fu.completed ? t('إعادة فتح', 'Reopen') : t('تم الاتصال', 'Mark Done')}
                          </button>
                          {pt && (
                            <button
                              onClick={() => openWhatsAppReminder(pt, null, 'appointment')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              {t('واتساب', 'WhatsApp')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* 4.5 PER-CLINIC AI RECEPTIONIST & WHATSAPP AUTO-GREETING SETUP */}
          {activeTab === 'ai_receptionist' && (() => {
            const originUrl =
              typeof window !== 'undefined' ? window.location.origin : 'https://clinicflow-iraq.iraqclinic.workers.dev';
            const clinicPublicLink = `${originUrl}/?clinic=${currentClinic.id}`;
            const whatsappAutoGreetingAr = `مرحباً بكم في ${currentClinic.name} 🦷\nللإجابة الفورية على استفساراتكم ومعرفة الأسعار وأوقات الدوام أو حجز موعد أونلاين، تفضلوا بالضغط على رابط المساعد الذكي الخاص بعيادتنا:\n${clinicPublicLink}`;

            return (
              <div className="space-y-6 max-w-4xl">
                {/* Hero Banner */}
                <div className="bg-gradient-to-r from-[#0f2942] to-teal-800 text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-400/20 text-teal-200 text-xs font-bold">
                      <Bot className="w-3.5 h-3.5" />
                      {t('مرتبط برقم هاتف عيادتك حصراً', 'Connected Strictly to Your Clinic Phone')}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold">
                      {t('المساعد الذكي للرد التلقائي على المرضى + الحجز الإلكتروني', 'Patient AI Receptionist & Online Booking Link')}
                    </h3>
                    <p className="text-xs text-teal-100 leading-relaxed">
                      {t(
                        `يرد تلقائياً على أسئلة مراجعي (${currentClinic.name}) حول الأسعار والدوام والعنوان، ويستقبل حجوزاتهم مباشرة في جدول مواعيدك، ويحولهم لواتساب عيادتك (${currentClinic.phone}) فقط.`,
                        `Automatically answers (${currentClinic.name}) patients about prices, hours & location, books directly into your schedule, and links strictly to your clinic WhatsApp (${currentClinic.phone}).`
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewPatientPortal(true)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-[#0f2942] font-extrabold text-xs shrink-0 shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>{t('معاينة وتجربة المساعد الآن', 'Test Live AI Page')}</span>
                  </button>
                </div>

                {/* MULTI-AI ENGINE CONFIGURATION (GROQ FREE AI / GEMINI AQ / OPENROUTER / OPENAI) */}
                <div className="bg-white rounded-3xl border-2 border-teal-500/40 shadow-sm p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                            liveAiStatus.isLive
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-amber-50 text-amber-900 border-amber-300'
                          }`}
                        >
                          ●{' '}
                          {liveAiStatus.isLive
                            ? t(`محرك ${liveAiStatus.providerLabel} الحي مفعل ✨`, `Live ${liveAiStatus.providerLabel} Active ✨`)
                            : t('وضع الأوامر الذكي التلقائي (أضف مفتاح Groq أو Gemini للذكاء الحي)', 'Built-In Smart Agent Active (Add Groq or Gemini Key)')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowInternalAiOpen(true)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold"
                        >
                          <Bot className="w-3.5 h-3.5 text-teal-300" />
                          <span>{t('فتح مساعد الطبيب والمالك الذكي', 'Open Internal Doctor AI')}</span>
                        </button>
                      </div>
                      <h4 className="font-extrabold text-base text-[#0f2942] mt-2">
                        {t(
                          'تفعيل الذكاء الاصطناعي الحي (Groq المجاني السريع في العراق أو Gemini / OpenRouter)',
                          'Connect Live AI Engine (Free Groq AI — Recommended in Iraq — or Gemini / OpenRouter)'
                        )}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {t(
                          'لأفضل سرعة في العراق بدون حظر وبدون بطاقة دفع: افتح (console.groq.com/keys) وأنشئ مفتاحاً مجانياً يبدأ بـ (gsk_) والصقه بالأسفل! يدعم الحقل أيضاً مفاتيح Gemini (AQ. / AIza) و OpenRouter (sk-or-) و OpenAI (sk-) تلقائياً.',
                          'For instant responses in Iraq with no regional blocks or credit card: get a free key starting with gsk_ from console.groq.com/keys and paste it below! Also auto-detects Gemini (AQ. / AIza), OpenRouter (sk-or-), and OpenAI (sk-) keys.'
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t(
                          'مفتاح الذكاء الاصطناعي API Key (Groq gsk_... أو Gemini AQ/AIza أو OpenRouter):',
                          'AI API Key (Groq gsk_... or Gemini AQ/AIza or OpenRouter sk-or-...):'
                        )}
                      </label>
                      <div className="relative">
                        <input
                          type={showGeminiKey ? 'text' : 'password'}
                          dir="ltr"
                          placeholder={
                            liveAiStatus.usingEnvKey
                              ? `Configured via Cloudflare Env (${liveAiStatus.providerLabel}) ✓`
                              : 'gsk_...  or  AQ....  or  AIzaSy...'
                          }
                          value={geminiKeyInput}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setGeminiKeyInput(nextVal);
                            const det = detectAiProviderFromKey(nextVal, geminiModelChoice);
                            setGeminiModelChoice(resolveModelForProvider(det, geminiModelChoice));
                          }}
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-xs font-mono bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowGeminiKey(!showGeminiKey)}
                          className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-700"
                        >
                          {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t('الموديل الذكي المفضل:', 'AI Model:')}
                      </label>
                      <select
                        value={geminiModelChoice}
                        onChange={(e) => setGeminiModelChoice(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      >
                        {GEMINI_MODEL_OPTIONS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {lang === 'ar' ? m.ar : m.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      {t(
                        'للتفعيل على كل هواتف وحاسبات العيادة: أضف VITE_GROQ_API_KEY أو VITE_GEMINI_API_KEY في Cloudflare Variables & Secrets (أو رابط Proxy اختياري أدناه):',
                        'For all clinic devices: add VITE_GROQ_API_KEY or VITE_GEMINI_API_KEY in Cloudflare Variables & Secrets (or optional Proxy URL below):'
                      )}
                    </label>
                    <input
                      type="url"
                      dir="ltr"
                      placeholder="https://<project>.supabase.co/functions/v1/clinic-ai (Optional — leave blank)"
                      value={aiProxyInput}
                      onChange={(e) => setAiProxyInput(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono bg-slate-50"
                    />
                  </div>

                  {geminiTestStatus && (
                    <div
                      className={`p-3 rounded-2xl border text-xs font-bold leading-relaxed ${
                        geminiTestStatus.loading
                          ? 'bg-sky-50 border-sky-200 text-sky-900'
                          : geminiTestStatus.ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      {geminiTestStatus.msg}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveGeminiConfig}
                        className="px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold shadow-sm"
                      >
                        {t('حفظ مفتاح وإعدادات الذكاء الاصطناعي', 'Save AI Key & Settings')}
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(geminiTestStatus?.loading)}
                        onClick={handleTestLiveGeminiConnection}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-extrabold shadow-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          {geminiTestStatus?.loading
                            ? t('جاري الفحص السريع...', 'Testing...')
                            : t('اختبار الاتصال الحي الآن', 'Test Live AI Now')}
                        </span>
                      </button>
                    </div>

                    {(geminiKeyInput || aiProxyInput) && (
                      <button
                        type="button"
                        onClick={() => {
                          setGeminiKeyInput('');
                          setAiProxyInput('');
                          try {
                            localStorage.removeItem(LOCAL_GEMINI_KEY_STORAGE);
                            localStorage.removeItem(LOCAL_AI_PROXY_STORAGE);
                          } catch (e) {
                            // ignore
                          }
                          setGeminiTestStatus(null);
                          notify('تم مسح المفتاح المحفوظ', 'Cleared saved key');
                        }}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        {t('مسح المفتاح المحفوظ', 'Clear Saved Key')}
                      </button>
                    )}
                  </div>
                </div>

                {/* Step 1 & Step 2: Shareable Link + WhatsApp Business Auto-Greeting */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                    <h4 className="font-bold text-sm text-[#0f2942]">
                      {t('1. الرابط الذكي الخاص بعيادتك (للواتساب وإنستغرام):', '1. Your Unique Clinic AI & Booking Link:')}
                    </h4>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-teal-800 break-all" dir="ltr">
                      {clinicPublicLink}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(clinicPublicLink);
                          notify('تم نسخ رابط المساعد الذكي لعيادتك!', 'Clinic AI link copied!');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f2942] text-white text-xs font-bold"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t('نسخ رابط العيادة', 'Copy Clinic Link')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewPatientPortal(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 text-xs font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t('تجربة كأنك مريض', 'Preview as Patient')}</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                    <h4 className="font-bold text-sm text-[#0f2942]">
                      {t('2. ربطه بالرد التلقائي في واتساب هاتف العيادة:', '2. Connect to Your Clinic WhatsApp Auto-Reply:')}
                    </h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      {t(
                        'افتح تطبيق (WhatsApp Business) على هاتف العيادة -> أدوات الأعمال -> رسالة الترحيب (Greeting Message) -> الصق هذا النص الجاهز:',
                        'Open WhatsApp Business on your clinic phone -> Business Tools -> Greeting Message -> paste this text:'
                      )}
                    </p>
                    <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-[11px] text-slate-700 whitespace-pre-line">
                      {whatsappAutoGreetingAr}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(whatsappAutoGreetingAr);
                        notify('تم نسخ رسالة الترحيب التلقائية لواتساب العيادة!', 'WhatsApp auto-greeting copied!');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t('نسخ رسالة الرد التلقائي لواتساب', 'Copy WhatsApp Greeting')}</span>
                    </button>
                  </div>
                </div>

                {/* Step 3: Dentist Customizes Clinic Hours, Prices & Services for the AI */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
                  <div>
                    <h4 className="font-bold text-base text-[#0f2942]">
                      {t('3. درب المساعد الذكي على أسعار وخدمات وأوقات دوام عيادتك:', '3. Customize Your Clinic Hours, Services & Prices for the AI:')}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t(
                        'يقرأ المساعد الذكي هذه المعلومات للإجابة على أسئلة مرضاك بدقة (عدّل الأسعار وأوقات الدوام كما يناسب عيادتك ثم اضغط حفظ).',
                        'Your clinic AI reads these exact lines to answer patient inquiries about fees and working hours.'
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('بداية الدوام (يفتح)', 'Opening Time')}
                      </label>
                      <input
                        type="time"
                        value={currentClinic.openTime || '09:00'}
                        onChange={(e) =>
                          setStore((prev) => ({
                            ...prev,
                            clinics: prev.clinics.map((c) =>
                              c.id === currentClinic.id ? { ...c, openTime: e.target.value } : c
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('نهاية الدوام (يغلق)', 'Closing Time')}
                      </label>
                      <input
                        type="time"
                        value={currentClinic.closeTime || '20:00'}
                        onChange={(e) =>
                          setStore((prev) => ({
                            ...prev,
                            clinics: prev.clinics.map((c) =>
                              c.id === currentClinic.id ? { ...c, closeTime: e.target.value } : c
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('رقم واتساب العيادة للمرضى', 'Clinic Patient WhatsApp')}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={currentClinic.phone}
                        onChange={(e) =>
                          setStore((prev) => ({
                            ...prev,
                            clinics: prev.clinics.map((c) =>
                              c.id === currentClinic.id ? { ...c, phone: e.target.value } : c
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('قائمة خدمات وأسعار العيادة وملاحظات الدوام (يجيب بها المساعد تلقائياً):', 'Clinic Services, IQD Fees & Schedule Notes (Used by AI):')}
                    </label>
                    <textarea
                      rows={8}
                      value={currentClinic.aiServicesInfo || DEFAULT_AI_SERVICES_AR}
                      onChange={(e) =>
                        setStore((prev) => ({
                          ...prev,
                          clinics: prev.clinics.map((c) =>
                            c.id === currentClinic.id ? { ...c, aiServicesInfo: e.target.value } : c
                          ),
                        }))
                      }
                      className="w-full p-3.5 rounded-xl border border-slate-300 text-xs leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('رسالة الترحيب الأولى في المساعد الذكي (اختياري):', 'Custom First AI Greeting Message (Optional):')}
                    </label>
                    <input
                      type="text"
                      placeholder={t(
                        `مثال: أهلاً بك في ${currentClinic.name}! كيف يمكنني مساعدتك اليوم؟`,
                        `e.g. Welcome to ${currentClinic.name}! How can I help you today?`
                      )}
                      value={currentClinic.aiWelcomeMsg || ''}
                      onChange={(e) =>
                        setStore((prev) => ({
                          ...prev,
                          clinics: prev.clinics.map((c) =>
                            c.id === currentClinic.id ? { ...c, aiWelcomeMsg: e.target.value } : c
                          ),
                        }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleSaveClinicSettings}
                      disabled={savingBusy}
                      className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm"
                    >
                      {savingBusy
                        ? t('جاري حفظ معلومات المساعد...', 'Saving...')
                        : t('حفظ وتحديث معلومات المساعد الذكي', 'Save & Update AI Receptionist')}
                    </button>

                    {isOwnerAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(PATIENT_AI_PORTAL_SQL);
                          notify('تم نسخ كود SQL المساعد الذكي والحجز الإلكتروني', 'Copied AI Portal SQL script');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                      >
                        <Database className="w-3.5 h-3.5 text-teal-600" />
                        <span>{t('نسخ SQL المساعد الذكي (للمالك)', 'Copy AI Portal SQL')}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 5. SUBSCRIPTION PLANS & SUPERQI CHECKOUT (IQD) */}
          {activeTab === 'billing' && (() => {
            const activeCycle = BILLING_CYCLES.find((c) => c.id === selectedBillingCycle) || BILLING_CYCLES[0];
            const chosenPlanObj = PLANS[selectedBillingPlan] || PLANS.professional;
            const totalDueIQD = chosenPlanObj.priceIQD * activeCycle.months;

            return (
              <div className="space-y-6">
                {/* Expired Lock Notice */}
                {subscriptionMeta.isExpired && (
                  <div className="p-5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 space-y-2 shadow-sm">
                    <div className="flex items-center gap-2 font-bold text-base">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>
                        {subscriptionMeta.statusCode === 'suspended'
                          ? t('تم إيقاف اشتراك العيادة مؤقتاً', 'Clinic Subscription Paused')
                          : t('انتهت فترة الاشتراك الحالي للعيادة', 'Your Clinic Subscription Has Expired')}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-rose-800">
                      {t(
                        'اطمئن: جميع ملفات المرضى والمواعيد والحسابات المالية الخاصة بعيادتك محفوظة بأمان تام 100% في السحابة. يرجى تحويل مبلغ الباقة عبر سوبر كي (SuperQi) وإرسال الإيصال عبر واتساب ليتم تفعيل وتمديد اشتراكك فوراً.',
                        'Rest assured: 100% of your patients, appointments, and financial records are safely preserved in the cloud. Transfer your chosen plan fee via SuperQi and send the receipt on WhatsApp for instant reactivation.'
                      )}
                    </p>
                  </div>
                )}

                {/* Current Clinic Subscription Summary */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                          subscriptionMeta.statusCode === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : subscriptionMeta.statusCode === 'trial'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {subscriptionMeta.statusCode === 'active'
                          ? t('اشتراك مدفوع فعال', 'Active Paid Subscription')
                          : subscriptionMeta.statusCode === 'trial'
                          ? t('فترة تجريبية مجانية (14 يوم)', '14-Day Free Trial')
                          : subscriptionMeta.statusCode === 'suspended'
                          ? t('متوقف مؤقتاً', 'Suspended')
                          : t('منتهي الصلاحية', 'Expired')}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        {subscriptionMeta.daysLeft >= 0
                          ? t(`متبقي ${subscriptionMeta.daysLeft} يوم`, `${subscriptionMeta.daysLeft} days left`)
                          : t(`منتهي منذ ${Math.abs(subscriptionMeta.daysLeft)} يوم`, `Expired ${Math.abs(subscriptionMeta.daysLeft)}d ago`)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0f2942] mt-2">
                      {lang === 'ar' ? (PLANS[currentClinic.plan] || PLANS.professional).nameAr : (PLANS[currentClinic.plan] || PLANS.professional).nameEn}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t('صالح لغاية تاريخ:', 'Valid until:')} <span dir="ltr" className="font-semibold text-slate-700">{currentClinic.subscriptionEnd}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#0f2942]">
                      {formatIQD(PLANS[currentClinic.plan]?.priceIQD || 20000, lang)}
                      <span className="text-xs font-normal text-slate-500"> / {t('شهرياً', 'month')}</span>
                    </p>
                  </div>
                </div>

                {/* Duration / Cycle Selector */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#0f2942]">
                      {t('1. اختر مدة الاشتراك أو التجديد:', '1. Choose Renewal Duration:')}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t('يمكنك التجديد شهرياً أو لعدة أشهر مقدماً عبر سوبر كي', 'Renew monthly or for multiple months via SuperQi')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl">
                    {BILLING_CYCLES.map((cyc) => (
                      <button
                        key={cyc.id}
                        type="button"
                        onClick={() => setSelectedBillingCycle(cyc.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                          selectedBillingCycle === cyc.id
                            ? 'bg-[#0f2942] text-white shadow-sm'
                            : 'text-slate-600 hover:bg-white/60'
                        }`}
                      >
                        {lang === 'ar' ? cyc.ar : cyc.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Single All-Inclusive Plan Card (20,000 IQD / Month) */}
                {(() => {
                  const plan = PLANS.professional;
                  const cycleTotal = plan.priceIQD * activeCycle.months;
                  return (
                    <div className="bg-white rounded-2xl border-2 border-teal-600 shadow-md p-6 sm:p-7 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 mb-1.5">
                            <Sparkles className="w-3 h-3" />
                            {t('باقة موحدة شاملة لكل المميزات بدون قيود', 'One Simple All-Inclusive Plan • No Limits')}
                          </span>
                          <h4 className="font-bold text-lg text-[#0f2942]">
                            {lang === 'ar' ? plan.nameAr : plan.nameEn}
                          </h4>
                        </div>
                        <div className="sm:text-right">
                          <p className="text-3xl font-extrabold text-teal-700">
                            {formatIQD(cycleTotal, lang)}
                            <span className="text-xs font-normal text-slate-500">
                              {' '}
                              / {lang === 'ar' ? activeCycle.ar : activeCycle.en}
                            </span>
                          </p>
                          {activeCycle.months > 1 && (
                            <p className="text-xs text-slate-400 mt-0.5">
                              ({formatIQD(plan.priceIQD, lang)} / {t('شهرياً فقط', 'per month')})
                            </p>
                          )}
                        </div>
                      </div>

                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
                        {(lang === 'ar' ? plan.featuresAr : plan.featuresEn).map((feat, i) => (
                          <li key={i} className="flex items-center gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}

                {/* SuperQi Payment & Instant WhatsApp Activation Box */}
                <div className="bg-gradient-to-br from-[#0f2942] to-[#163a5c] text-white rounded-3xl p-6 sm:p-7 shadow-lg space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold mb-2">
                        <Wallet className="w-3.5 h-3.5" />
                        {t('الدفع المباشر عبر تطبيق سوبر كي • SuperQi / Qi Card', 'Direct Payment via SuperQi / Qi Card')}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold">
                        {t('2. حوّل مبلغ الاشتراك وأرسل الإيصال للتفعيل الفوري', '2. Transfer via SuperQi & Send Receipt for Instant Activation')}
                      </h3>
                    </div>
                    <div className="bg-white/10 rounded-2xl px-4 py-3 text-right shrink-0">
                      <span className="text-[11px] text-teal-200 block">
                        {t('المبلغ المطلوب تحويله:', 'Amount to Transfer:')}
                      </span>
                      <span className="text-xl font-extrabold text-amber-300">
                        {formatIQD(totalDueIQD, lang)}
                      </span>
                      <span className="text-[11px] text-slate-300 block">
                        {lang === 'ar' ? `${chosenPlanObj.nameAr} • ${activeCycle.ar}` : `${chosenPlanObj.nameEn} • ${activeCycle.en}`}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* SuperQi Account Number */}
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-teal-200 block">
                          {t('رقم حساب كي كارد / سوبر كي (Qi Card Account):', 'SuperQi / Qi Card Account Number:')}
                        </span>
                        <span className="text-lg sm:text-xl font-mono font-bold tracking-wider mt-1 block" dir="ltr">
                          {SUPER_QI_PAYMENT.qiCardAccount}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(SUPER_QI_PAYMENT.qiCardAccount);
                          notify('تم نسخ رقم حساب كي كارد (1913436042)', 'Qi Card number copied (1913436042)');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0f2942] hover:bg-teal-50 text-xs font-bold shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t('نسخ الحساب', 'Copy')}</span>
                      </button>
                    </div>

                    {/* SuperQi Phone Number */}
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-teal-200 block">
                          {t('أو التحويل لرقم هاتف سوبر كي / واتساب:', 'Or Transfer to SuperQi Phone / WhatsApp:')}
                        </span>
                        <span className="text-lg sm:text-xl font-mono font-bold tracking-wider mt-1 block" dir="ltr">
                          {SUPER_QI_PAYMENT.superQiPhone}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(SUPER_QI_PAYMENT.superQiPhone);
                          notify('تم نسخ رقم الهاتف (07730477014)', 'Phone number copied (07730477014)');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0f2942] hover:bg-teal-50 text-xs font-bold shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{t('نسخ الرقم', 'Copy')}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {t(
                        'بعد إتمام التحويل في تطبيق SuperQi، التقط صورة للشاشة (Screenshot) واضغط الزر لإرسالها عبر واتساب مع بريد عيادتك ليتم التمديد خلال دقائق.',
                        'After transferring in the SuperQi app, take a screenshot and tap the button to send it via WhatsApp with your clinic email for rapid activation.'
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => sendSuperQiRenewalWhatsApp(selectedBillingPlan, selectedBillingCycle)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-md transition shrink-0"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>{t('إرسال إيصال سوبر كي عبر واتساب للتفعيل', 'Send SuperQi Receipt via WhatsApp')}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* OWNER SUPER-ADMIN PANEL (ONLY VISIBLE TO placeyorgan@gmail.com) */}
          {activeTab === 'owner_admin' && isOwnerAdmin && (() => {
            const q = normalizeDigits(adminSearch).trim().toLowerCase();
            const filteredAdminClinics = adminClinics.filter((c) => {
              const dLeft = diffDaysStr(todayStr, c.subscriptionEnd);
              const effectiveStatus =
                c.subscriptionStatus === 'suspended'
                  ? 'suspended'
                  : dLeft < 0 || c.subscriptionStatus === 'expired'
                  ? 'expired'
                  : c.subscriptionStatus;

              if (adminStatusFilter === 'active' && effectiveStatus !== 'active') return false;
              if (adminStatusFilter === 'trial' && effectiveStatus !== 'trial') return false;
              if (adminStatusFilter === 'expired' && effectiveStatus !== 'expired' && effectiveStatus !== 'suspended') {
                return false;
              }
              if (!q) return true;
              return (
                (c.name || '').toLowerCase().includes(q) ||
                (c.ownerName || '').toLowerCase().includes(q) ||
                (c.email || '').toLowerCase().includes(q) ||
                normalizeDigits(c.phone || '').includes(q)
              );
            });

            const activePaidClinics = adminClinics.filter(
              (c) => c.subscriptionStatus === 'active' && diffDaysStr(todayStr, c.subscriptionEnd) >= 0
            );
            const trialClinicsCount = adminClinics.filter(
              (c) => c.subscriptionStatus === 'trial' && diffDaysStr(todayStr, c.subscriptionEnd) >= 0
            ).length;
            const monthlyRecurringIQD = activePaidClinics.reduce(
              (sum, c) => sum + (PLANS[c.plan]?.priceIQD || 20000),
              0
            );

            return (
              <div className="space-y-6">
                {/* Top Owner Banner */}
                <div className="bg-gradient-to-r from-[#0f2942] to-teal-800 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                  <div>
                    <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                      {t('لوحة تحكم المالك • Super-Admin', 'Platform Owner • Super-Admin')}
                    </span>
                    <h3 className="text-lg font-bold mt-1.5">
                      {t('إدارة اشتراكات العيادات وتفعيلات سوبر كي', 'Clinics Subscription & SuperQi Activation Manager')}
                    </h3>
                    <p className="text-xs text-teal-100 mt-0.5">
                      {t(
                        'مدد اشتراك أي عيادة بضغطة زر واحدة (+شهر / +3 أشهر / +سنة) بعد استلام إشعار سوبر كي على واتساب.',
                        'Extend any clinic in 1 tap (+1M / +3M / +1Y) right after receiving their SuperQi receipt on WhatsApp.'
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(OWNER_ADMIN_SQL_UPGRADE);
                        notify('تم نسخ كود صلاحيات المالك (SQL)', 'Copied Owner Admin SQL script');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t('نسخ SQL المالك', 'Copy Admin SQL')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={loadOwnerClinics}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0f2942] text-xs font-bold"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${adminLoading ? 'animate-spin' : ''}`} />
                      <span>{t('تحديث القائمة', 'Refresh')}</span>
                    </button>
                  </div>
                </div>

                {/* Owner Revenue & Clinic KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs text-slate-500">{t('إجمالي العيادات المسجلة', 'Total Registered Clinics')}</span>
                    <p className="text-2xl font-bold text-[#0f2942] mt-1">{adminClinics.length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs text-slate-500">{t('اشتراكات مدفوعة فعالة', 'Active Paid Clinics')}</span>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">{activePaidClinics.length}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs text-slate-500">{t('عيادات بالفترة التجريبية', 'Active Free Trials')}</span>
                    <p className="text-2xl font-bold text-teal-700 mt-1">{trialClinicsCount}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs text-slate-500">{t('الدخل الشهري الفعال', 'Monthly Active Revenue')}</span>
                    <p className="text-lg sm:text-xl font-bold text-amber-700 mt-1">
                      {formatIQD(monthlyRecurringIQD, lang)}
                    </p>
                  </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3.5" />
                    <input
                      type="text"
                      placeholder={t('ابحث باسم العيادة، الطبيب، الإيميل، أو الهاتف...', 'Search clinic, doctor, email, or phone...')}
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'all', ar: 'الكل', en: 'All' },
                      { id: 'active', ar: 'مدفوع فعال', en: 'Active Paid' },
                      { id: 'trial', ar: 'تجريبي', en: 'Trial' },
                      { id: 'expired', ar: 'منتهي / متوقف', en: 'Expired / Paused' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAdminStatusFilter(f.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                          adminStatusFilter === f.id ? 'bg-[#0f2942] text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {lang === 'ar' ? f.ar : f.en}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clinics List */}
                <div className="space-y-3">
                  {filteredAdminClinics.map((clinic) => {
                    const dLeft = diffDaysStr(todayStr, clinic.subscriptionEnd);
                    const isSusp = clinic.subscriptionStatus === 'suspended';
                    const isExp = !isSusp && (dLeft < 0 || clinic.subscriptionStatus === 'expired');
                    const draftPlan = PLANS[adminPlanDrafts[clinic.id]] ? adminPlanDrafts[clinic.id] : (PLANS[clinic.plan] ? clinic.plan : 'professional');
                    const customDateVal =
                      adminCustomDates[clinic.id] !== undefined ? adminCustomDates[clinic.id] : clinic.subscriptionEnd;
                    const isBusy = adminBusyId === clinic.id;

                    return (
                      <div
                        key={clinic.id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 hover:border-teal-300 transition"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-base text-[#0f2942]">{clinic.name}</h4>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                  isSusp
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : isExp
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : clinic.subscriptionStatus === 'active'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-sky-50 text-sky-700 border-sky-200'
                                }`}
                              >
                                {isSusp
                                  ? t('متوقف', 'Suspended')
                                  : isExp
                                  ? t('منتهي', 'Expired')
                                  : clinic.subscriptionStatus === 'active'
                                  ? t('مدفوع فعال', 'Active Paid')
                                  : t('تجريبي', 'Free Trial')}
                              </span>
                              <span className="text-xs text-slate-500">
                                ({dLeft >= 0 ? t(`متبقي ${dLeft} يوم`, `${dLeft}d left`) : t(`منتهي منذ ${Math.abs(dLeft)} يوم`, `${Math.abs(dLeft)}d ago`)})
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              {clinic.ownerName} • {clinic.city} •{' '}
                              <span dir="ltr" className="font-mono">{clinic.phone}</span> •{' '}
                              <span dir="ltr" className="font-mono text-teal-700">{clinic.email}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 text-[#0f2942]">
                              {formatIQD(PLANS.professional.priceIQD, lang)} / {t('شهرياً', 'mo')}
                            </span>

                            <button
                              type="button"
                              onClick={() => sendOwnerConfirmationToDoctor(clinic)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{t('إرسال تأكيد واتساب للطبيب', 'WhatsApp Receipt')}</span>
                            </button>
                          </div>
                        </div>

                        {/* Quick Extension Controls */}
                        <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleOwnerExtendClinic(clinic, 30)}
                              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
                            >
                              {t('+ تفعيل شهر (30 يوم)', '+1 Month (30d)')}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleOwnerExtendClinic(clinic, 90)}
                              className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold"
                            >
                              {t('+ 3 أشهر (90 يوم)', '+3 Months')}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleOwnerExtendClinic(clinic, 180)}
                              className="px-3 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] disabled:opacity-50 text-white text-xs font-bold"
                            >
                              {t('+ 6 أشهر', '+6 Months')}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleOwnerExtendClinic(clinic, 365)}
                              className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold"
                            >
                              {t('+ سنة كاملة', '+1 Year')}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] text-slate-500">{t('تاريخ الانتهاء:', 'End Date:')}</span>
                            <input
                              type="date"
                              value={customDateVal}
                              onChange={(e) =>
                                setAdminCustomDates({ ...adminCustomDates, [clinic.id]: e.target.value })
                              }
                              className="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleOwnerSetCustomDate(clinic)}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                            >
                              {t('حفظ التاريخ', 'Set Date')}
                            </button>
                            {!OWNER_ADMIN_EMAILS.includes((clinic.email || '').toLowerCase()) && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleOwnerToggleSuspend(clinic)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                                  isSusp
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {isSusp ? t('إلغاء الإيقاف', 'Unpause') : t('إيقاف مؤقت', 'Suspend')}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* 6. CLINIC SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-lg text-[#0f2942]">
                    {t('إعدادات العيادة والأطباء وقوالب واتساب', 'Clinic, Doctors & WhatsApp Settings')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t(
                      `عدد الأطباء المسجلين في العيادة حالياً: (${clinicDoctors.length})`,
                      `Registered doctors in this clinic: (${clinicDoctors.length})`
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDoctorsModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-sm"
                >
                  <Users className="w-4 h-4" />
                  <span>{t('إدارة أطباء العيادة ونسبهم', 'Manage Clinic Doctors & Shares')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('اسم العيادة', 'Clinic Name')}
                  </label>
                  <input
                    type="text"
                    value={currentClinic.name}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) => (c.id === currentClinic.id ? { ...c, name: e.target.value } : c)),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('اسم الطبيب / المدير', 'Owner / Dentist Name')}
                  </label>
                  <input
                    type="text"
                    value={currentClinic.ownerName}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) =>
                          c.id === currentClinic.id ? { ...c, ownerName: e.target.value } : c
                        ),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('رقم هاتف العيادة', 'Clinic Phone')}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={currentClinic.phone}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) => (c.id === currentClinic.id ? { ...c, phone: e.target.value } : c)),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('المحافظة', 'Governorate')}
                  </label>
                  <select
                    value={currentClinic.city}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) => (c.id === currentClinic.id ? { ...c, city: e.target.value } : c)),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {IRAQI_CITIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {lang === 'ar' ? c.ar : c.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('عنوان العيادة التفصيلي', 'Clinic Street Address')}
                  </label>
                  <input
                    type="text"
                    value={currentClinic.address || ''}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) =>
                          c.id === currentClinic.id ? { ...c, address: e.target.value } : c
                        ),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('مدة الموعد الافتراضية (دقيقة)', 'Default Duration (mins)')}
                  </label>
                  <select
                    value={currentClinic.defaultDuration || 30}
                    onChange={(e) =>
                      setStore((prev) => ({
                        ...prev,
                        clinics: prev.clinics.map((c) =>
                          c.id === currentClinic.id ? { ...c, defaultDuration: Number(e.target.value) } : c
                        ),
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                    <option value={45}>45</option>
                    <option value={60}>60</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t(
                    'قالب تذكير واتساب (العربية) — المتغيرات: {patientName}, {clinicName}, {date}, {time}',
                    'Arabic WhatsApp Template — Variables: {patientName}, {clinicName}, {date}, {time}'
                  )}
                </label>
                <textarea
                  rows={4}
                  dir="rtl"
                  value={currentClinic.templateAr || DEFAULT_TEMPLATE_AR}
                  onChange={(e) =>
                    setStore((prev) => ({
                      ...prev,
                      clinics: prev.clinics.map((c) =>
                        c.id === currentClinic.id ? { ...c, templateAr: e.target.value } : c
                      ),
                    }))
                  }
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('قالب تذكير واتساب (English)', 'English WhatsApp Template')}
                </label>
                <textarea
                  rows={4}
                  dir="ltr"
                  value={currentClinic.templateEn || DEFAULT_TEMPLATE_EN}
                  onChange={(e) =>
                    setStore((prev) => ({
                      ...prev,
                      clinics: prev.clinics.map((c) =>
                        c.id === currentClinic.id ? { ...c, templateEn: e.target.value } : c
                      ),
                    }))
                  }
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <button
                onClick={handleSaveClinicSettings}
                disabled={savingBusy}
                className="px-6 py-2.5 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] disabled:opacity-60 text-white text-sm font-bold"
              >
                {savingBusy ? t('جاري الحفظ...', 'Saving...') : t('حفظ ومزامنة الإعدادات', 'Save & Sync Settings')}
              </button>

              {/* DATA PROTECTION: 1-CLICK BACKUP (JSON + EXCEL CSV), RESTORE & SOFT-DELETE TRASH BIN */}
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-extrabold mb-1">
                      <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      {t('حماية بيانات العيادة والنسخ الاحتياطي', 'Clinic Data Protection & Offline Backup')}
                    </span>
                    <h4 className="font-extrabold text-base text-[#0f2942]">
                      {t(
                        'نسخة احتياطية بضغطة زر (Excel + JSON) واستعادة البيانات وسلة المحذوفات',
                        '1-Click Clinic Backup (Excel + JSON), Restore & Trash Bin'
                      )}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {t(
                        'احتفظ بنسخة احتياطية كاملة على حاسبتك أو موبايلك في أي وقت (تشمل المرضى، الأقساط، المواعيد، ومخططات الأسنان والتجميل)، أو استعد أي ملف محذوف بالخطأ.',
                        'Download a complete offline copy to your PC or phone anytime (patients, IQD balances, appointments, and clinical charts), or restore accidentally deleted records.'
                      )}
                    </p>
                  </div>
                  {lastBackupAt && (
                    <span className="text-[11px] font-bold px-3 py-1 rounded-xl bg-slate-100 text-slate-700 border border-slate-200" dir="ltr">
                      {t('آخر نسخة:', 'Last backup:')} {lastBackupAt}
                    </span>
                  )}
                </div>

                {/* Hidden File Input for JSON Restore */}
                <input
                  ref={backupFileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleSelectBackupFile}
                  className="hidden"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Card A: Full Restorable JSON Backup */}
                  <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-2.5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-extrabold text-[#0f2942]">
                        1. {t('النسخة الشاملة للاستعادة الكاملة (JSON)', 'Full Restorable Clinic Backup (JSON)')}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {t(
                          `يحفظ جميع المرضى (${allClinicPatients.length}) والمواعيد (${allClinicAppointments.length}) والسجلات السريرية التخصصية بملف واحد قابل للاستعادة.`,
                          `Saves all patients (${allClinicPatients.length}), appointments (${allClinicAppointments.length}), and specialty charts into one restorable file.`
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadJsonBackup}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Download className="w-4 h-4 text-teal-300" />
                      <span>{t('تنزيل النسخة الاحتياطية الكاملة (JSON)', 'Download Full Backup (.json)')}</span>
                    </button>
                  </div>

                  {/* Card B: Arabic-Safe Excel CSV Exports */}
                  <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2.5 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-extrabold text-emerald-950">
                        2. {t('تصدير الجداول لبرنامج إكسل (Excel CSV)', 'Export Spreadsheets for Excel (CSV)')}
                      </p>
                      <p className="text-[11px] text-emerald-900/80 mt-0.5">
                        {t(
                          'يدعم اللغة العربية بالكامل داخل Microsoft Excel لمراجعة حسابات المرضى والأقساط وجدول المواعيد أو طباعتها.',
                          'Arabic-ready UTF-8 CSV files that open cleanly in Microsoft Excel for accounting review or printing.'
                        )}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadExcelCsvBackup}
                        className="py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('المرضى والحسابات CSV', 'Patients & IQD CSV')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadAppointmentsCsvBackup}
                        className="py-2 px-2.5 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('جدول المواعيد CSV', 'Appointments CSV')}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card C: Restore from Backup + Open Soft-Delete Trash Bin */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold text-[#0f2942]">
                        3. {t('استعادة البيانات من ملف نسخة احتياطية', 'Restore from Backup File')}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {t('يدمج ويعيد أي مرضى أو مواعيد مفقودة بدون تكرار', 'Safely restores missing records without duplicates')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => backupFileInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#0f2942] border border-slate-300 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 shadow-sm"
                    >
                      <Upload className="w-4 h-4 text-teal-600" />
                      <span>{t('رفع ملف (.json)', 'Restore .json')}</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold text-amber-950">
                        4. {t('سلة المحذوفات (استعادة المرضى)', 'Trash Bin (Recover Patients)')}
                      </p>
                      <p className="text-[11px] text-amber-900/80 mt-0.5">
                        {t(
                          `يوجد حالياً (${trashedPatients.length}) ملف في سلة المحذوفات قابل للاستعادة الفورية`,
                          `${trashedPatients.length} deleted patient record(s) ready for 1-tap recovery`
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTrashSearch('');
                        setShowTrashBinModal(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 shadow-sm"
                    >
                      <Archive className="w-4 h-4" />
                      <span>{t('فتح السلة', 'Open Trash')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 7. CLOUD DIAGNOSTICS & SUPABASE SQL */}
          {activeTab === 'admin' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-[#0f2942] flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-teal-600" />
                    <span>{t('حالة المزامنة السحابية عبر الأجهزة', 'Multi-Device Cloud Sync Status')}</span>
                  </h3>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      isDemoMode ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {isDemoMode
                      ? t('الوضع التجريبي المحلي', 'Local Demo Mode')
                      : t('متصل بـ Supabase Cloud مباشر', 'Connected to Supabase Live')}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {t(
                    'لفتح نفس بيانات العيادة على هاتفك أو حاسوب السكرتارية، افتح رابط موقعك وسجل الدخول بنفس البريد الإلكتروني وكلمة المرور.',
                    'To view and edit the same live clinic data on your phone or reception PC, open your site link and sign in with the exact same email & password.'
                  )}
                </p>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700" dir="ltr">
                  Project URL: {SUPABASE_URL}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-sm text-[#0f2942] flex items-center gap-2">
                      <Database className="w-4 h-4 text-teal-600" />
                      <span>Supabase PostgreSQL + RLS Schema</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      {t(
                        'كود الجداول وعزل العيادات والمزامنة الفورية (في حال احتجت تشغيله في SQL Editor)',
                        'Complete RLS & Realtime SQL script for Supabase SQL Editor'
                      )}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(SUPABASE_SQL_SCHEMA);
                      notify('تم نسخ كود SQL بالكامل', 'SQL Schema copied to clipboard');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {t('نسخ SQL', 'Copy SQL')}
                  </button>
                </div>
                <pre dir="ltr" className="p-4 rounded-xl bg-slate-900 text-teal-300 text-xs overflow-x-auto max-h-72">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: ADD / EDIT PATIENT (WITH BUILT-IN APPOINTMENT TIME & REASON) */}
      {patientModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <form
            onSubmit={handleSavePatient}
            className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-xl space-y-4 my-3 sm:my-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0f2942]">
                {patientModal.mode === 'add'
                  ? t('إضافة مريض جديد وتحديد موعده', 'Add New Patient & Appointment')
                  : t('تعديل بيانات المريض أو إضافة موعد', 'Edit Patient & Schedule')}
              </h3>
              <button type="button" onClick={() => setPatientModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Department Switcher: Dental vs Beauty */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-xl">
              <button
                type="button"
                onClick={() =>
                  setPatientModal({
                    ...patientModal,
                    data: {
                      ...patientModal.data,
                      department: 'dental',
                      aptReason:
                        patientModal.data.aptReason === 'جلسة فيلر / بوتوكس'
                          ? 'كشف واستشارة'
                          : patientModal.data.aptReason,
                    },
                  })
                }
                className={`py-2 rounded-lg text-xs font-bold transition ${
                  (patientModal.data.department || 'dental') === 'dental'
                    ? 'bg-[#0f2942] text-white shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                🦷 {t('قسم طب الأسنان', 'Dental Patient')}
              </button>
              <button
                type="button"
                onClick={() =>
                  setPatientModal({
                    ...patientModal,
                    data: {
                      ...patientModal.data,
                      department: 'beauty',
                      aptReason:
                        patientModal.data.aptReason === 'كشف واستشارة'
                          ? 'جلسة فيلر / بوتوكس'
                          : patientModal.data.aptReason,
                    },
                  })
                }
                className={`py-2 rounded-lg text-xs font-bold transition ${
                  patientModal.data.department === 'beauty'
                    ? 'bg-fuchsia-600 text-white shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                💆‍♀️ {t('قسم التجميل والليزر', 'Beauty & Laser Patient')}
              </button>
            </div>

            {/* Treating Doctor Selector (Assigns Patient, Working Cases & Payments to This Doctor) */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-extrabold text-[#0f2942]">
                  {t('الطبيب المعالج المسؤول عن المريض والحساب *', 'Assigned Treating Doctor *')}
                </label>
                <button
                  type="button"
                  onClick={() => setShowDoctorsModal(true)}
                  className="text-[11px] font-extrabold text-teal-700 hover:underline"
                >
                  {t('+ إضافة / تعديل الأطباء', '+ Manage Doctors')}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {clinicDoctors.map((doc) => {
                  const selected = (patientModal.data.doctorId || clinicDoctors[0]?.id) === doc.id;
                  const theme = DOCTOR_COLOR_THEMES[doc.color] || DOCTOR_COLOR_THEMES.teal;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() =>
                        setPatientModal({
                          ...patientModal,
                          data: { ...patientModal.data, doctorId: doc.id },
                        })
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        selected
                          ? `${theme.activePill} shadow-sm`
                          : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${selected ? 'bg-white' : theme.dot}`} />
                      <span>👨‍⚕️ {doc.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('اسم المريض الكامل *', 'Full Name *')}
                </label>
                <input
                  type="text"
                  required
                  value={patientModal.data.fullName}
                  onChange={(e) =>
                    setPatientModal({ ...patientModal, data: { ...patientModal.data, fullName: e.target.value } })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('رقم الهاتف (واتساب) *', 'Phone (WhatsApp) *')}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  placeholder="0770..."
                  value={patientModal.data.phone}
                  onChange={(e) =>
                    setPatientModal({ ...patientModal, data: { ...patientModal.data, phone: e.target.value } })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            {/* SIMPLE & CLEAR APPOINTMENT SECTION INSIDE PATIENT FORM */}
            <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(patientModal.data.scheduleNow)}
                    onChange={(e) =>
                      setPatientModal({
                        ...patientModal,
                        aptConflictError: '',
                        data: { ...patientModal.data, scheduleNow: e.target.checked },
                      })
                    }
                    className="w-4 h-4 accent-teal-600"
                  />
                  <span className="text-xs font-extrabold text-[#0f2942]">
                    {patientModal.mode === 'add'
                      ? t('تحديد يوم ووقت الموعد وسبب المراجعة الآن', 'Set Appointment Day, Time & Reason Now')
                      : t('إضافة موعد جديد لهذا المريض الآن', 'Schedule a New Appointment for This Patient')}
                  </span>
                </label>

                {patientModal.data.existingNextApt && !patientModal.data.scheduleNow && (
                  <span className="text-[11px] font-bold text-teal-800">
                    {t('الموعد القادم:', 'Next:')} {patientModal.data.existingNextApt.date} •{' '}
                    {formatTime12h(patientModal.data.existingNextApt.time, lang)}
                  </span>
                )}
              </div>

              {patientModal.aptConflictError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{patientModal.aptConflictError}</span>
                </div>
              )}

              {patientModal.data.scheduleNow && (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        {t('يوم وتاريخ الموعد', 'Appointment Day')}
                      </label>
                      <input
                        type="date"
                        value={patientModal.data.aptDate}
                        onChange={(e) =>
                          setPatientModal({
                            ...patientModal,
                            aptConflictError: '',
                            data: { ...patientModal.data, aptDate: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        {t('وقت الموعد (الساعة)', 'Appointment Time')}
                      </label>
                      <input
                        type="time"
                        value={patientModal.data.aptTime}
                        onChange={(e) =>
                          setPatientModal({
                            ...patientModal,
                            aptConflictError: '',
                            data: { ...patientModal.data, aptTime: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        {t('المدة (دقيقة)', 'Duration')}
                      </label>
                      <select
                        value={patientModal.data.aptDuration || 30}
                        onChange={(e) =>
                          setPatientModal({
                            ...patientModal,
                            data: { ...patientModal.data, aptDuration: Number(e.target.value) },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                      >
                        <option value={15}>15 {t('دقيقة', 'min')}</option>
                        <option value={30}>30 {t('دقيقة', 'min')}</option>
                        <option value={45}>45 {t('دقيقة', 'min')}</option>
                        <option value={60}>60 {t('دقيقة', 'min')}</option>
                        <option value={90}>90 {t('دقيقة', 'min')}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {t('ما هو سبب الموعد / نوع العلاج؟ *', 'What is the appointment for? *')}
                    </label>
                    <input
                      type="text"
                      placeholder={t(
                        'مثال: سحب عصب، حشوة، تقويم، زركون، فيلر، هيدرافيشل...',
                        'e.g. Root canal, Filling, Crown, Ortho, Filler, Laser...'
                      )}
                      value={patientModal.data.aptReason || ''}
                      onChange={(e) =>
                        setPatientModal({
                          ...patientModal,
                          data: { ...patientModal.data, aptReason: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-teal-400 text-xs font-bold bg-white mb-1.5"
                    />
                    {/* 1-Tap Quick Reason Pills */}
                    <div className="flex flex-wrap gap-1">
                      {COMMON_TREATMENT_REASONS.map((rs, rIdx) => {
                        const label = lang === 'ar' ? rs.ar : rs.en;
                        const active = patientModal.data.aptReason === label;
                        return (
                          <button
                            key={rIdx}
                            type="button"
                            onClick={() =>
                              setPatientModal({
                                ...patientModal,
                                data: { ...patientModal.data, aptReason: label },
                              })
                            }
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                              active
                                ? 'bg-[#0f2942] text-white border-[#0f2942]'
                                : 'bg-white text-slate-700 border-slate-300 hover:border-teal-500'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* IQD Financial Box (Zero-Free Tap Buttons +25,000 / +50,000 + ',000' Short Input) */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#0f2942]">
                  {t('الحساب المالي السريع (اضغط +25,000 أو +50,000 بدون قلق من الأصفار)', 'Quick IQD Builder (Tap +25,000 / +50,000 — No Zero Mistakes)')}
                </p>
                {parseIQDNumber(patientModal.data.totalAmount) > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPatientModal({
                        ...patientModal,
                        data: { ...patientModal.data, paidAmount: String(parseIQDNumber(patientModal.data.totalAmount)) },
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-extrabold"
                  >
                    ✓ {t('مدفوع بالكامل', 'Paid in Full')}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SmartIQDInput
                  label={t('المبلغ الكلي للعلاج', 'Total Cost')}
                  value={patientModal.data.totalAmount}
                  onChange={(val) =>
                    setPatientModal({ ...patientModal, data: { ...patientModal.data, totalAmount: val } })
                  }
                  accent={patientModal.data.department === 'beauty' ? 'purple' : 'navy'}
                  lang={lang}
                />
                <SmartIQDInput
                  label={t('المبلغ المدفوع (الواصل)', 'Paid Amount')}
                  value={patientModal.data.paidAmount}
                  onChange={(val) =>
                    setPatientModal({ ...patientModal, data: { ...patientModal.data, paidAmount: val } })
                  }
                  accent="emerald"
                  lang={lang}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('ملاحظات طبية / خطة العلاج', 'Clinical Notes / Treatment Plan')}
              </label>
              <textarea
                rows={3}
                value={patientModal.data.notes}
                onChange={(e) =>
                  setPatientModal({ ...patientModal, data: { ...patientModal.data, notes: e.target.value } })
                }
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPatientModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                {t('إلغاء', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={savingBusy}
                className="px-5 py-2 rounded-xl bg-[#0f2942] text-white text-xs font-bold disabled:opacity-60"
              >
                {savingBusy ? t('جاري الحفظ...', 'Saving...') : t('حفظ المريض', 'Save Patient')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: SPECIALTY CLINICAL DENTAL CHART (ENDO / CROWN & BRIDGE / ORTHO) + IQD PAYMENTS */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-start justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl space-y-4 my-2 sm:my-auto max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 shrink-0">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-lg text-slate-900 break-words" style={{ color: '#0f2942' }}>{selectedPatient.fullName}</h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono" dir="ltr">
                    {selectedPatient.phone}
                  </span>
                  {(() => {
                    const activeDoc =
                      doctorMap[clinicalDraft.doctorId] || resolvePatientDoctor(selectedPatient, clinicDoctors);
                    const dTheme = DOCTOR_COLOR_THEMES[activeDoc?.color] || DOCTOR_COLOR_THEMES.teal;
                    return (
                      <select
                        value={activeDoc?.id || 'doc_owner'}
                        onChange={(e) => handleQuickAssignPatientDoctor(selectedPatient, e.target.value)}
                        title={t('الطبيب المعالج المسؤول عن إيرادات وحالات هذا المريض', 'Treating Doctor for this patient')}
                        className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border cursor-pointer ${dTheme.badge}`}
                      >
                        {clinicDoctors.map((dOpt) => (
                          <option key={dOpt.id} value={dOpt.id}>
                            👨‍⚕️ {dOpt.name}
                          </option>
                        ))}
                      </select>
                    );
                  })()}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(
                    'السجل السريري والتجميلي (علاج العصب • التيجان والجسور • التقويم • التجميل والفيلر والليزر • الدفعات)',
                    'Clinical & Aesthetic Record (Endo • Crown & Bridge • Ortho • Beauty/Filler/Botox/Laser • IQD)'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditPatient(selectedPatient)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold border border-slate-200"
                >
                  <Edit3 className="w-3.5 h-3.5 text-teal-700" />
                  <span>{t('تعديل معلومات المريض', 'Edit Info')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openPrintReceipt(selectedPatient, null, null, {
                      total: parseIQDNumber(financialEditDraft.totalAmount),
                      paid: parseIQDNumber(financialEditDraft.paidAmount),
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5 text-teal-300" />
                  <span>{t('طباعة وصل', 'Print Receipt')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPatientId(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Patient Appointments Strip Inside Patient File */}
            {(() => {
              const pSched = patientScheduleMap[selectedPatient.id];
              const nextApt = pSched?.nextApt;
              return (
                <div className="px-3.5 py-2.5 rounded-2xl bg-teal-50/70 border border-teal-200 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
                  {nextApt ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#0f2942] text-white font-extrabold" dir="ltr">
                        {formatTime12h(nextApt.time, lang)}
                      </span>
                      <span className="font-extrabold text-[#0f2942]">
                        {formatReadableDayDate(nextApt.date, lang, todayStr)}
                      </span>
                      <span className="font-bold text-teal-900">• {nextApt.type}</span>
                    </div>
                  ) : (
                    <span className="text-slate-600 font-semibold">
                      {t('لا يوجد موعد قادم محدد لهذا المريض', 'No upcoming appointment scheduled')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openBookAppointment({ patientId: selectedPatient.id })}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-[11px]"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>{t('+ موعد جديد', '+ Book Time')}</span>
                  </button>
                </div>
              );
            })()}

            {/* Department-Filtered Specialty Switcher (Dental vs Beauty) */}
            <div
              className={`grid gap-1.5 bg-slate-100 p-1.5 rounded-2xl shrink-0 ${
                clinicalDraft.department === 'beauty' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {(clinicalDraft.department === 'beauty'
                ? [
                    {
                      id: 'beauty',
                      ar: `التجميل والليزر (${clinicalDraft.beautyCases.length})`,
                      en: `Beauty & Laser (${clinicalDraft.beautyCases.length})`,
                    },
                    {
                      id: 'payments',
                      ar: 'الدفعات والملاحظات',
                      en: 'IQD & Notes',
                    },
                  ]
                : [
                    {
                      id: 'endo',
                      ar: `علاج العصب (${clinicalDraft.endoCases.length})`,
                      en: `Endo (${clinicalDraft.endoCases.length})`,
                    },
                    {
                      id: 'prostho',
                      ar: `التيجان والجسور (${clinicalDraft.prosthoCases.length})`,
                      en: `Crown/Bridge (${clinicalDraft.prosthoCases.length})`,
                    },
                    {
                      id: 'ortho',
                      ar: clinicalDraft.ortho?.active
                        ? `التقويم (شهر ${clinicalDraft.ortho.monthNumber})`
                        : 'تقويم الأسنان',
                      en: clinicalDraft.ortho?.active
                        ? `Ortho (M${clinicalDraft.ortho.monthNumber})`
                        : 'Orthodontics',
                    },
                    {
                      id: 'payments',
                      ar: 'الدفعات والملاحظات',
                      en: 'IQD & Notes',
                    },
                  ]
              ).map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => setPatientDetailTab(tb.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition ${
                    patientDetailTab === tb.id
                      ? clinicalDraft.department === 'beauty'
                        ? 'bg-fuchsia-700 text-white shadow-sm'
                        : 'bg-[#0f2942] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  {lang === 'ar' ? tb.ar : tb.en}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* ========================================================= */}
              {/* TAB 1: ENDODONTICS (TOOTH, ARCH, STEP, CANAL LENGTHS mm)  */}
              {/* ========================================================= */}
              {patientDetailTab === 'endo' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50/70 border border-rose-200 p-3.5 rounded-2xl">
                    <div>
                      <h4 className="font-bold text-sm text-rose-950">
                        {t('سجل علاج العصب وحشوات الجذور (Endodontics)', 'Endodontic Root Canal Tracking')}
                      </h4>
                      <p className="text-[11px] text-rose-800">
                        {t(
                          'حدد الفك ورقم السن (FDI)، المرحلة الحالية، وأطوال القنوات بالمليمتر (Working Length mm) وحجم الفايل.',
                          'Select arch, FDI tooth number, current treatment step, and individual canal working lengths (mm).'
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newCase = {
                          id: 'endo_' + Date.now(),
                          tooth: '36',
                          arch: 'Lower',
                          step: 'access_wl',
                          canals: DEFAULT_ENDO_CANALS.map((c) => ({ ...c })),
                          irrigantNotes: '',
                          updatedAt: todayStr,
                        };
                        setClinicalDraft((prev) => ({
                          ...prev,
                          endoCases: [newCase, ...prev.endoCases],
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t('+ إضافة سن لعلاج العصب', '+ Add Endo Tooth')}</span>
                    </button>
                  </div>

                  {clinicalDraft.endoCases.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                      {t(
                        'لا توجد أسنان مسجلة لعلاج العصب لهذا المريض بعد — اضغط (+ إضافة سن لعلاج العصب) بالأعلى.',
                        'No endodontic teeth recorded yet — click "+ Add Endo Tooth" above.'
                      )}
                    </div>
                  ) : (
                    clinicalDraft.endoCases.map((ec, idx) => (
                      <div
                        key={ec.id}
                        className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                          <span className="text-xs font-extrabold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                            🦷 {t(`علاج عصب #${idx + 1} — السن:`, `Endo #${idx + 1} — Tooth:`)}{' '}
                            {formatPalmerTooth(ec.tooth, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                endoCases: prev.endoCases.filter((x) => x.id !== ec.id),
                              }))
                            }
                            className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t('حذف السن', 'Remove')}</span>
                          </button>
                        </div>

                        {/* Top-Down Occlusal View Tooth Selector (Quadrants 1 to 8, 16 Teeth per Arch) */}
                        <OcclusalQuadrantToothPicker
                          selectedTeeth={ec.tooth ? [ec.tooth] : []}
                          accent="rose"
                          multiSelect={false}
                          lang={lang}
                          onSelectTooth={(fdiVal) => {
                            const autoArch = getToothArchFromFdi(fdiVal);
                            setClinicalDraft((prev) => ({
                              ...prev,
                              endoCases: prev.endoCases.map((x) =>
                                x.id === ec.id ? { ...x, tooth: fdiVal, arch: autoArch } : x
                              ),
                            }));
                          }}
                        />

                        {/* Tooth (Quadrant 1-8), Arch, Current Step */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('الربع ورقم السن (1 إلى 8)', 'Quadrant & Tooth (1 to 8)')}
                            </label>
                            <select
                              value={ec.tooth}
                              onChange={(e) => {
                                const val = e.target.value;
                                const autoArch = getToothArchFromFdi(val);
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  endoCases: prev.endoCases.map((x) =>
                                    x.id === ec.id ? { ...x, tooth: val, arch: autoArch } : x
                                  ),
                                }));
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                            >
                              <optgroup label={t('علوي يمين • Upper Right (UR 8–1)', 'Upper Right (UR 8–1)')}>
                                {FDI_UPPER_RIGHT.map((tn) => (
                                  <option key={tn} value={tn}>UR {tn[1]} (علوي يمين {tn[1]})</option>
                                ))}
                              </optgroup>
                              <optgroup label={t('علوي يسار • Upper Left (UL 1–8)', 'Upper Left (UL 1–8)')}>
                                {FDI_UPPER_LEFT.map((tn) => (
                                  <option key={tn} value={tn}>UL {tn[1]} (علوي يسار {tn[1]})</option>
                                ))}
                              </optgroup>
                              <optgroup label={t('سفلي يسار • Lower Left (LL 1–8)', 'Lower Left (LL 1–8)')}>
                                {FDI_LOWER_LEFT.map((tn) => (
                                  <option key={tn} value={tn}>LL {tn[1]} (سفلي يسار {tn[1]})</option>
                                ))}
                              </optgroup>
                              <optgroup label={t('سفلي يمين • Lower Right (LR 8–1)', 'Lower Right (LR 8–1)')}>
                                {FDI_LOWER_RIGHT.map((tn) => (
                                  <option key={tn} value={tn}>LR {tn[1]} (سفلي يمين {tn[1]})</option>
                                ))}
                              </optgroup>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('الفك (Arch)', 'Dental Arch')}
                            </label>
                            <select
                              value={ec.arch}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  endoCases: prev.endoCases.map((x) =>
                                    x.id === ec.id ? { ...x, arch: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                            >
                              <option value="Upper">{t('الفك العلوي (Maxillary / Upper)', 'Upper Arch (Maxillary)')}</option>
                              <option value="Lower">{t('الفك السفلي (Mandibular / Lower)', 'Lower Arch (Mandibular)')}</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('الخطوة / الجلسة الحالية', 'Current Endo Step')}
                            </label>
                            <select
                              value={ec.step}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  endoCases: prev.endoCases.map((x) =>
                                    x.id === ec.id ? { ...x, step: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-rose-300 text-xs font-bold bg-rose-50/40 text-rose-950"
                            >
                              {ENDO_STEPS.map((st) => (
                                <option key={st.id} value={st.id}>
                                  {lang === 'ar' ? st.ar : st.en}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Root Canal Working Lengths Table */}
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#0f2942]">
                              {t('أطوال القنوات الجذرية (Root Canal Working Lengths - mm):', 'Root Canal Working Lengths (mm):')}
                            </span>
                            <div className="flex flex-wrap items-center gap-1">
                              {['MB', 'MB2', 'ML', 'DB', 'DL', 'D', 'P', 'B', 'L', 'Single'].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() =>
                                    setClinicalDraft((prev) => ({
                                      ...prev,
                                      endoCases: prev.endoCases.map((x) =>
                                        x.id === ec.id
                                          ? {
                                              ...x,
                                              canals: [
                                                ...(x.canals || []),
                                                { name: preset, lengthMm: '', mafSize: '', refPoint: '' },
                                              ],
                                            }
                                          : x
                                      ),
                                    }))
                                  }
                                  className="px-2 py-0.5 rounded-md bg-white hover:bg-teal-50 border border-slate-300 text-[10px] font-bold text-slate-700"
                                >
                                  +{preset}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2">
                            {(ec.canals || []).map((cn, cIdx) => (
                              <div key={cIdx} className="grid grid-cols-12 gap-2 items-center">
                                <input
                                  type="text"
                                  dir="ltr"
                                  placeholder={t('القناة (MB)', 'Canal (MB)')}
                                  value={cn.name}
                                  onChange={(e) =>
                                    setClinicalDraft((prev) => ({
                                      ...prev,
                                      endoCases: prev.endoCases.map((x) =>
                                        x.id === ec.id
                                          ? {
                                              ...x,
                                              canals: x.canals.map((c, i) =>
                                                i === cIdx ? { ...c, name: e.target.value } : c
                                              ),
                                            }
                                          : x
                                      ),
                                    }))
                                  }
                                  className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                                />
                                <input
                                  type="text"
                                  dir="ltr"
                                  placeholder={t('الطول mm (21.5)', 'WL mm (21.5)')}
                                  value={cn.lengthMm}
                                  onChange={(e) =>
                                    setClinicalDraft((prev) => ({
                                      ...prev,
                                      endoCases: prev.endoCases.map((x) =>
                                        x.id === ec.id
                                          ? {
                                              ...x,
                                              canals: x.canals.map((c, i) =>
                                                i === cIdx ? { ...c, lengthMm: e.target.value } : c
                                              ),
                                            }
                                          : x
                                      ),
                                    }))
                                  }
                                  className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                                />
                                <input
                                  type="text"
                                  dir="ltr"
                                  placeholder={t('الفايل/القمع (F2 / 25.06)', 'MAF / Cone (F2)')}
                                  value={cn.mafSize || ''}
                                  onChange={(e) =>
                                    setClinicalDraft((prev) => ({
                                      ...prev,
                                      endoCases: prev.endoCases.map((x) =>
                                        x.id === ec.id
                                          ? {
                                              ...x,
                                              canals: x.canals.map((c, i) =>
                                                i === cIdx ? { ...c, mafSize: e.target.value } : c
                                              ),
                                            }
                                          : x
                                      ),
                                    }))
                                  }
                                  className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                                />
                                <div className="col-span-3 flex items-center gap-1">
                                  <input
                                    type="text"
                                    placeholder={t('نقطة المرجع (Cusp)', 'Ref Point')}
                                    value={cn.refPoint || ''}
                                    onChange={(e) =>
                                      setClinicalDraft((prev) => ({
                                        ...prev,
                                        endoCases: prev.endoCases.map((x) =>
                                          x.id === ec.id
                                            ? {
                                                ...x,
                                                canals: x.canals.map((c, i) =>
                                                  i === cIdx ? { ...c, refPoint: e.target.value } : c
                                                ),
                                              }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setClinicalDraft((prev) => ({
                                        ...prev,
                                        endoCases: prev.endoCases.map((x) =>
                                          x.id === ec.id
                                            ? { ...x, canals: x.canals.filter((_, i) => i !== cIdx) }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <input
                            type="text"
                            placeholder={t(
                              'ملاحظات العصب / الإرواء / السيلر (مثال: NaOCl 5.25% + Bioceramic Sealer)...',
                              'Endo notes / Irrigation / Sealer (e.g. NaOCl 5.25% + Bioceramic Sealer)...'
                            )}
                            value={ec.irrigantNotes || ''}
                            onChange={(e) =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                endoCases: prev.endoCases.map((x) =>
                                  x.id === ec.id ? { ...x, irrigantNotes: e.target.value } : x
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 2: CROWN & BRIDGE (PREPARED TEETH, TYPE, SHADE, STEP) */}
              {/* ========================================================= */}
              {patientDetailTab === 'prostho' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50/70 border border-indigo-200 p-3.5 rounded-2xl">
                    <div>
                      <h4 className="font-bold text-sm text-indigo-950">
                        {t('سجل التيجان والجسور والتركيبات الثابتة (Crown & Bridge)', 'Crown & Bridge Prosthodontics')}
                      </h4>
                      <p className="text-[11px] text-indigo-800">
                        {t(
                          'اضغط على أرقام الأسنان المراد تحضيرها (Prepared Abutments)، اختر نوع التاج/المادة، اللون (Shade)، والمرحلة الحالية.',
                          'Click the prepared teeth numbers on the FDI chart, select crown material, shade, and lab/cementation stage.'
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newPros = {
                          id: 'pros_' + Date.now(),
                          restorationKind: 'crown', // crown | bridge | veneer
                          arch: 'Upper',
                          abutmentTeeth: [],
                          ponticTeeth: [],
                          crownType: 'zirconia_ml',
                          shade: 'A2',
                          step: 'prep_imp',
                          notes: '',
                          updatedAt: todayStr,
                        };
                        setClinicalDraft((prev) => ({
                          ...prev,
                          prosthoCases: [newPros, ...prev.prosthoCases],
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t('+ إضافة خطة تاج / جسر', '+ Add Crown / Bridge')}</span>
                    </button>
                  </div>

                  {clinicalDraft.prosthoCases.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                      {t(
                        'لا توجد تيجان أو جسور مسجلة لهذا المريض بعد — اضغط (+ إضافة خطة تاج / جسر) بالأعلى.',
                        'No crown or bridge cases recorded yet — click "+ Add Crown / Bridge" above.'
                      )}
                    </div>
                  ) : (
                    clinicalDraft.prosthoCases.map((pc, idx) => {
                      const togglePreparedTooth = (tNum) => {
                        const exists = (pc.abutmentTeeth || []).includes(tNum);
                        const nextTeeth = exists
                          ? pc.abutmentTeeth.filter((x) => x !== tNum)
                          : [...(pc.abutmentTeeth || []), tNum];
                        const autoArch = nextTeeth.length > 0 ? getToothArchFromFdi(nextTeeth[0]) : pc.arch;
                        setClinicalDraft((prev) => ({
                          ...prev,
                          prosthoCases: prev.prosthoCases.map((x) =>
                            x.id === pc.id ? { ...x, abutmentTeeth: nextTeeth, arch: autoArch } : x
                          ),
                        }));
                      };

                      return (
                        <div
                          key={pc.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                            <span className="text-xs font-extrabold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                              👑 {pc.restorationKind === 'bridge' ? t('جسر (Bridge)', 'Bridge') : t('تاج (Crown)', 'Crown')} #{idx + 1} —{' '}
                              {(pc.abutmentTeeth || []).length > 0
                                ? t(
                                    `الأسنان المحضرة: ${(pc.abutmentTeeth || []).map(formatPalmerShort).join(' , ')}`,
                                    `Prepared Teeth: ${(pc.abutmentTeeth || []).map(formatPalmerShort).join(', ')}`
                                  )
                                : t('اضغط على الأسنان المحضرة في المخطط أدناه', 'Tap prepared teeth on the arch below')}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  prosthoCases: prev.prosthoCases.filter((x) => x.id !== pc.id),
                                }))
                              }
                              className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t('حذف', 'Remove')}</span>
                            </button>
                          </div>

                          {/* Top-Down Occlusal View Multi-Tooth Selector (Quadrants 1 to 8, 16 Teeth per Arch) */}
                          <OcclusalQuadrantToothPicker
                            selectedTeeth={pc.abutmentTeeth || []}
                            ponticTeeth={pc.ponticTeeth || []}
                            accent="indigo"
                            multiSelect={true}
                            lang={lang}
                            onSelectTooth={togglePreparedTooth}
                          />

                          {/* Restoration Type, Crown Material, Shade, Step */}
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                {t('نوع التعويض', 'Restoration')}
                              </label>
                              <select
                                value={pc.restorationKind}
                                onChange={(e) =>
                                  setClinicalDraft((prev) => ({
                                    ...prev,
                                    prosthoCases: prev.prosthoCases.map((x) =>
                                      x.id === pc.id ? { ...x, restorationKind: e.target.value } : x
                                    ),
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                              >
                                <option value="crown">{t('تاج مفرد / تيجان (Crown)', 'Single / Multiple Crowns')}</option>
                                <option value="bridge">{t('جسر ثابت (Fixed Bridge)', 'Fixed Bridge')}</option>
                                <option value="veneer">{t('فينير تجميلي (Veneers)', 'Ceramic Veneers')}</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                {t('نوع ومادة التاج (Crown Type)', 'Crown Material Used')}
                              </label>
                              <select
                                value={pc.crownType}
                                onChange={(e) =>
                                  setClinicalDraft((prev) => ({
                                    ...prev,
                                    prosthoCases: prev.prosthoCases.map((x) =>
                                      x.id === pc.id ? { ...x, crownType: e.target.value } : x
                                    ),
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-xl border border-indigo-300 text-xs font-bold bg-indigo-50/40 text-indigo-950"
                              >
                                {PROSTHO_CROWN_TYPES.map((ct) => (
                                  <option key={ct.id} value={ct.id}>
                                    {lang === 'ar' ? ct.ar : ct.en}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                {t('اللون (Shade)', 'Tooth Shade')}
                              </label>
                              <input
                                type="text"
                                dir="ltr"
                                placeholder="A1 / A2 / BL2"
                                value={pc.shade || ''}
                                onChange={(e) =>
                                  setClinicalDraft((prev) => ({
                                    ...prev,
                                    prosthoCases: prev.prosthoCases.map((x) =>
                                      x.id === pc.id ? { ...x, shade: e.target.value } : x
                                    ),
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                {t('المرحلة الحالية', 'Current Step')}
                              </label>
                              <select
                                value={pc.step}
                                onChange={(e) =>
                                  setClinicalDraft((prev) => ({
                                    ...prev,
                                    prosthoCases: prev.prosthoCases.map((x) =>
                                      x.id === pc.id ? { ...x, step: e.target.value } : x
                                    ),
                                  }))
                                }
                                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                              >
                                {PROSTHO_STEPS.map((ps) => (
                                  <option key={ps.id} value={ps.id}>
                                    {lang === 'ar' ? ps.ar : ps.en}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              placeholder={t(
                                'الأسنان المفقودة التعويضية للجسر (Pontics مثال: 35, 36) اختياري...',
                                'Missing Pontic teeth for Bridge (e.g. 35, 36) optional...'
                              )}
                              value={(pc.ponticTeeth || []).join(', ')}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  prosthoCases: prev.prosthoCases.map((x) =>
                                    x.id === pc.id
                                      ? {
                                          ...x,
                                          ponticTeeth: e.target.value
                                            .split(',')
                                            .map((s) => s.trim())
                                            .filter(Boolean),
                                        }
                                      : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                            />
                            <input
                              type="text"
                              placeholder={t(
                                'اسم المختبر / نوع الإسمنت / ملاحظات التحضير...',
                                'Dental lab name / Cement type / Prep notes...'
                              )}
                              value={pc.notes || ''}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  prosthoCases: prev.prosthoCases.map((x) =>
                                    x.id === pc.id ? { ...x, notes: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 3: ORTHODONTICS (MONTH #, UPPER & LOWER WIRE + STAGE) */}
              {/* ========================================================= */}
              {patientDetailTab === 'ortho' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-teal-50/80 border border-teal-200 p-3.5 rounded-2xl">
                    <div>
                      <h4 className="font-bold text-sm text-teal-950">
                        {t('سجل متابعة تقويم الأسنان الشهري (Orthodontics Progress)', 'Orthodontic Monthly Progress & Archwires')}
                      </h4>
                      <p className="text-[11px] text-teal-800">
                        {t(
                          'تتبع رقم الشهر الحالي في العلاج، المرحلة، ونوع وحجم السلك (Wire) لكل فك (العلوي والسفلي) بشكل منفصل.',
                          'Track active treatment month, overall stage, and individual Upper & Lower archwires and stages.'
                        )}
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-teal-300 text-xs font-bold text-teal-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(clinicalDraft.ortho?.active)}
                        onChange={(e) =>
                          setClinicalDraft((prev) => ({
                            ...prev,
                            ortho: { ...prev.ortho, active: e.target.checked },
                          }))
                        }
                        className="w-4 h-4 accent-teal-600"
                      />
                      <span>{t('تفعيل ملف تقويم لهذا المريض', 'Active Ortho Patient')}</span>
                    </label>
                  </div>

                  {!clinicalDraft.ortho?.active ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                      {t(
                        'فعّل خيار (تفعيل ملف تقويم لهذا المريض) بالأعلى لتسجيل الشهر الحالي والأسلاك ومراحل الفكين.',
                        'Check "Active Ortho Patient" above to track monthly visits, archwires, and Upper/Lower stages.'
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Current Month & Overall Stage */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {t('الشهر الحالي من التقويم (Month #)', 'Current Treatment Month')}
                          </label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  ortho: {
                                    ...prev.ortho,
                                    monthNumber: Math.max(1, (Number(prev.ortho.monthNumber) || 1) - 1),
                                  },
                                }))
                              }
                              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-sm"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={60}
                              value={clinicalDraft.ortho.monthNumber || 1}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  ortho: { ...prev.ortho, monthNumber: Math.max(1, Number(e.target.value) || 1) },
                                }))
                              }
                              className="w-full text-center px-2 py-1.5 rounded-xl border border-teal-400 text-sm font-extrabold text-teal-900 bg-teal-50/40"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  ortho: {
                                    ...prev.ortho,
                                    monthNumber: (Number(prev.ortho.monthNumber) || 1) + 1,
                                  },
                                }))
                              }
                              className="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-bold text-sm"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {t('تاريخ بدء التقويم (اختياري)', 'Bonding / Start Date')}
                          </label>
                          <input
                            type="date"
                            value={clinicalDraft.ortho.startDate || ''}
                            onChange={(e) =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                ortho: { ...prev.ortho, startDate: e.target.value },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {t('المرحلة العامة للعلاج', 'Overall Ortho Stage')}
                          </label>
                          <select
                            value={clinicalDraft.ortho.overallStage || 'bonding_leveling'}
                            onChange={(e) =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                ortho: { ...prev.ortho, overallStage: e.target.value },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                          >
                            {ORTHO_STAGES.map((st) => (
                              <option key={st.id} value={st.id}>
                                {lang === 'ar' ? st.ar : st.en}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Separate Upper Arch & Lower Arch Cards (Stage + Wire Used) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* UPPER ARCH */}
                        <div className="p-4 rounded-2xl border-2 border-teal-500/40 bg-teal-50/20 space-y-3">
                          <span className="inline-block text-xs font-extrabold text-teal-900 bg-teal-100 px-3 py-1 rounded-lg">
                            ⬆️ {t('الفك العلوي (Upper Arch / Maxilla)', 'Upper Arch (Maxilla)')}
                          </span>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('مرحلة الفك العلوي الحالية', 'Upper Arch Stage')}
                            </label>
                            <select
                              value={clinicalDraft.ortho.upperStage || 'bonding_leveling'}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  ortho: { ...prev.ortho, upperStage: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                            >
                              {ORTHO_STAGES.map((st) => (
                                <option key={st.id} value={st.id}>
                                  {lang === 'ar' ? st.ar : st.en}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('السلك المستخدم للعلوي (Upper Wire)', 'Upper Archwire Used')}
                            </label>
                            <select
                              value={
                                ORTHO_WIRES.includes(clinicalDraft.ortho.upperWire)
                                  ? clinicalDraft.ortho.upperWire
                                  : '__custom__'
                              }
                              onChange={(e) => {
                                if (e.target.value !== '__custom__') {
                                  setClinicalDraft((prev) => ({
                                    ...prev,
                                    ortho: { ...prev.ortho, upperWire: e.target.value },
                                  }));
                                }
                              }}
                              dir="ltr"
                              className="w-full px-3 py-2 rounded-xl border border-teal-400 text-xs font-bold bg-white mb-1.5"
                            >
                              {ORTHO_WIRES.map((w) => (
                                <option key={w} value={w}>{w}</option>
                              ))}
                              <option value="__custom__">Custom Wire...</option>
                            </select>
                            <input
                              type="text"
                              dir="ltr"
                              placeholder={t('أو اكتب قياس السلك العلوي يدوياً...', 'Or type custom Upper wire...')}
                              value={clinicalDraft.ortho.upperWire || ''}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  ortho: { ...prev.ortho, upperWire: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white"
                            />
                          </div>
                        </div>

                        {/* LOWER ARCH */}
                        <div className="p-4 rounded-2xl border-2 border-sky-500/40 bg-sky-50/20 space-y-3">
                          <span className="inline-block text-xs font-extrabold text-sky-900 bg-sky-100 px-3 py-1 rounded-lg">
                            ⬇️ {t('الفك السفلي (Lower Arch / Mandible)', 'Lower Arch (Mandible)')}
                          </span>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('مرحلة الفك السفلي الحالية', 'Lower Arch Stage')}
                            </label>
                            <select
                              value={clinicalDraft.ortho.lowerStage || 'bonding_leveling'}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  ortho: { ...prev.ortho, lowerStage: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                            >
                              {ORTHO_STAGES.map((st) => (
                                <option key={st.id} value={st.id}>
                                  {lang === 'ar' ? st.ar : st.en}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('السلك المستخدم للسفلي (Lower Wire)', 'Lower Archwire Used')}
                            </label>
                            <select
                              value={
                                ORTHO_WIRES.includes(clinicalDraft.ortho.lowerWire)
                                  ? clinicalDraft.ortho.lowerWire
                                  : '__custom__'
                              }
                              onChange={(e) => {
                                if (e.target.value !== '__custom__') {
                                  setClinicalDraft((prev) => ({
                                    ...prev,
                                    ortho: { ...prev.ortho, lowerWire: e.target.value },
                                  }));
                                }
                              }}
                              dir="ltr"
                              className="w-full px-3 py-2 rounded-xl border border-sky-400 text-xs font-bold bg-white mb-1.5"
                            >
                              {ORTHO_WIRES.map((w) => (
                                <option key={w} value={w}>{w}</option>
                              ))}
                              <option value="__custom__">Custom Wire...</option>
                            </select>
                            <input
                              type="text"
                              dir="ltr"
                              placeholder={t('أو اكتب قياس السلك السفلي يدوياً...', 'Or type custom Lower wire...')}
                              value={clinicalDraft.ortho.lowerWire || ''}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  ortho: { ...prev.ortho, lowerWire: e.target.value },
                                }))
                              }
                              className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Elastics / Power Chain / Next Visit Plan */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            {t('المطاطات / الباور تشين / IPR (Elastics & Mechanics)', 'Elastics / Power Chain / Coil / IPR')}
                          </label>
                          <input
                            type="text"
                            placeholder={t(
                              'مثال: Power Chain U3-3 + Class II Elastics...',
                              'e.g. Power Chain U3-3 + Class II Elastics...'
                            )}
                            value={clinicalDraft.ortho.elasticsChainNotes || ''}
                            onChange={(e) =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                ortho: { ...prev.ortho, elasticsChainNotes: e.target.value },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            {t('خطة الجلسة القادمة', 'Next Visit Plan')}
                          </label>
                          <input
                            type="text"
                            placeholder={t(
                              'مثال: الترقية إلى سلك 19x25 SS وأخذ أشعة...',
                              'e.g. Upgrade to 19x25 SS & check space closure...'
                            )}
                            value={clinicalDraft.ortho.nextVisitPlan || ''}
                            onChange={(e) =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                ortho: { ...prev.ortho, nextVisitPlan: e.target.value },
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 3.5: BEAUTY & AESTHETICS (FILLER, BOTOX, HYDRAFACIAL, LASER + BEAUTY PARAGRAPH) */}
              {/* ========================================================= */}
              {patientDetailTab === 'beauty' && (
                <div className="space-y-4">
                  {/* Top Header & Add Session Button */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-fuchsia-50/80 border border-fuchsia-200 p-3.5 rounded-2xl">
                    <div>
                      <h4 className="font-bold text-sm text-fuchsia-950">
                        {t(
                          'قسم التجميل والعناية بالبشرة والليزر (Filler • Botox • HydraFacial • Laser)',
                          'Beauty, Aesthetics & Laser Record (Filler • Botox • HydraFacial • Laser)'
                        )}
                      </h4>
                      <p className="text-[11px] text-fuchsia-800">
                        {t(
                          'اكتب فقرة التجميل الشاملة للمراجع أو وثّق جلسات الفيلر والبوتوكس والهيدرافيشل والليزر (المادة، الكمية ml/Units، المنطقة، ورقم الجلسة).',
                          'Write a detailed Beauty & Aesthetic paragraph and log Filler, Botox, HydraFacial, Laser, or Skin Booster sessions.'
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newBeauty = {
                          id: 'bty_' + Date.now(),
                          treatmentType: 'filler',
                          customTypeName: '',
                          area: '',
                          productDevice: '',
                          doseOrSession: '',
                          sessionDate: todayStr,
                          nextRetouchDate: '',
                          notes: '',
                        };
                        setClinicalDraft((prev) => ({
                          ...prev,
                          beautyCases: [newBeauty, ...(prev.beautyCases || [])],
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white text-xs font-bold shrink-0 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t('+ إضافة جلسة تجميل / ليزر', '+ Add Beauty / Laser Session')}</span>
                    </button>
                  </div>

                  {/* Dedicated Beauty & Aesthetic Clinical Paragraph (Free-Form Detailed Summary) */}
                  <div className="bg-white rounded-2xl border-2 border-fuchsia-200 p-4 space-y-2.5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-extrabold text-fuchsia-950 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-fuchsia-600" />
                        <span>
                          {t(
                            'فقرة التجميل والعلاجات التجميلية الخاصة بالمريض (Beauty & Aesthetic Paragraph):',
                            'Patient Beauty & Aesthetic Treatment Paragraph:'
                          )}
                        </span>
                      </label>
                      {/* 1-Tap Quick Insert Tags for Fast Charting */}
                      <div className="flex flex-wrap items-center gap-1">
                        {[
                          { ar: '+ فيلر', en: '+ Filler', txtAr: '• فيلر (المنطقة / النوع / الكمية ml): ', txtEn: '• Filler (Zone / Brand / ml): ' },
                          { ar: '+ بوتوكس', en: '+ Botox', txtAr: '• بوتوكس (المنطقة / عدد الوحدات Units): ', txtEn: '• Botox (Zone / Units): ' },
                          { ar: '+ هيدرافيشل', en: '+ HydraFacial', txtAr: '• جلسة هيدرافيشل وتنظيف بشرة (السيروم / الملاحظات): ', txtEn: '• HydraFacial Session (Serums / Notes): ' },
                          { ar: '+ ليزر', en: '+ Laser', txtAr: '• جلسة ليزر (الجهاز / الدرجة J/cm2 / رقم الجلسة): ', txtEn: '• Laser Session (Device / Fluence / Session #): ' },
                          { ar: '+ إبر نضارة/بلازما', en: '+ PRP/Booster', txtAr: '• إبر نضارة / بلازما (المادة / الجلسة): ', txtEn: '• Skin Booster / PRP: ' },
                        ].map((chip, cIdx) => (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => {
                              const snippet = lang === 'ar' ? chip.txtAr : chip.txtEn;
                              setClinicalDraft((prev) => {
                                const cur = (prev.beautyParagraph || '').trim();
                                return {
                                  ...prev,
                                  beautyParagraph: cur ? `${cur}
${snippet}` : snippet,
                                };
                              });
                            }}
                            className="px-2 py-0.5 rounded-lg bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-200 text-[10px] font-bold"
                          >
                            {lang === 'ar' ? chip.ar : chip.en}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={5}
                      value={clinicalDraft.beautyParagraph || ''}
                      onChange={(e) =>
                        setClinicalDraft((prev) => ({
                          ...prev,
                          beautyParagraph: e.target.value,
                        }))
                      }
                      placeholder={t(
                        'اكتب هنا تفاصيل الإجراءات التجميلية للمريض بحرية (مثال: تم حقن 1ml فيلر شفة نوع Stylage M مع بوتوكس جبهة وعبسة 45 وحدة، أو جلسة هيدرافيشل عميق / ليزر الجلسة الثالثة، نوع البشرة، الحساسية، وتعليمات ما بعد الجلسة أو موعد الرتوش)...',
                        'Write full aesthetic notes here (e.g. 1ml lip filler Stylage M, 45U forehead/glabella Botox, HydraFacial protocol, Laser settings & session #, skin sensitivity, aftercare & retouch plan)...'
                      )}
                      className="w-full p-3.5 rounded-xl border border-slate-300 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
                    />
                  </div>

                  {/* Structured Beauty / Filler / Botox / HydraFacial / Laser Sessions List */}
                  {(clinicalDraft.beautyCases || []).length === 0 ? (
                    <div className="text-center py-6 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                      {t(
                        'يمكنك الاكتفاء بكتابة فقرة التجميل بالأعلى، أو الضغط على (+ إضافة جلسة تجميل / ليزر) لتوثيق كل جلسة وتاريخ الرتوش بشكل منفصل.',
                        'You can use the Beauty Paragraph above or click "+ Add Beauty / Laser Session" to log individual procedures and retouch dates.'
                      )}
                    </div>
                  ) : (
                    (clinicalDraft.beautyCases || []).map((bc, idx) => (
                      <div
                        key={bc.id}
                        className="p-4 rounded-2xl border border-fuchsia-200 bg-white shadow-sm space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                          <span className="text-xs font-extrabold text-fuchsia-800 bg-fuchsia-50 px-2.5 py-1 rounded-lg border border-fuchsia-200">
                            💆‍♀️ {t(`جلسة تجميل #${idx + 1}`, `Aesthetic Session #${idx + 1}`)} —{' '}
                            {lang === 'ar'
                              ? BEAUTY_TREATMENT_TYPES.find((b) => b.id === bc.treatmentType)?.ar
                              : BEAUTY_TREATMENT_TYPES.find((b) => b.id === bc.treatmentType)?.en}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                beautyCases: prev.beautyCases.filter((x) => x.id !== bc.id),
                              }))
                            }
                            className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{t('حذف الجلسة', 'Remove')}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('نوع الإجراء التجميلي', 'Treatment Type')}
                            </label>
                            <select
                              value={bc.treatmentType}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  beautyCases: prev.beautyCases.map((x) =>
                                    x.id === bc.id ? { ...x, treatmentType: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-fuchsia-300 text-xs font-bold bg-fuchsia-50/40 text-fuchsia-950"
                            >
                              {BEAUTY_TREATMENT_TYPES.map((bt) => (
                                <option key={bt.id} value={bt.id}>
                                  {lang === 'ar' ? bt.ar : bt.en}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('المنطقة المعالجة (Zone / Area)', 'Treated Zone / Area')}
                            </label>
                            <input
                              type="text"
                              list={`beauty-zones-${bc.id}`}
                              placeholder={t('مثال: الشفاه، الجبهة، كامل الوجه...', 'e.g. Lips, Forehead, Full Face...')}
                              value={bc.area || ''}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  beautyCases: prev.beautyCases.map((x) =>
                                    x.id === bc.id ? { ...x, area: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                            />
                            <datalist id={`beauty-zones-${bc.id}`}>
                              {BEAUTY_ZONE_PRESETS.map((zp, zIdx) => (
                                <option key={zIdx} value={lang === 'ar' ? zp.ar : zp.en} />
                              ))}
                            </datalist>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('المادة / البراند / جهاز الليزر', 'Brand / Product / Laser Device')}
                            </label>
                            <input
                              type="text"
                              placeholder={t('مثال: Juvederm, Dysport, Candela...', 'e.g. Juvederm, Dysport, Candela...')}
                              value={bc.productDevice || ''}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  beautyCases: prev.beautyCases.map((x) =>
                                    x.id === bc.id ? { ...x, productDevice: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('الكمية (ml / Units) أو رقم الجلسة', 'Dose (ml / Units) or Session #')}
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              placeholder={t('1.0 ml / 50 Units / Session 3', '1.0 ml / 50 Units / Session 3')}
                              value={bc.doseOrSession || ''}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  beautyCases: prev.beautyCases.map((x) =>
                                    x.id === bc.id ? { ...x, doseOrSession: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('تاريخ الجلسة', 'Session Date')}
                            </label>
                            <input
                              type="date"
                              value={bc.sessionDate || todayStr}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  beautyCases: prev.beautyCases.map((x) =>
                                    x.id === bc.id ? { ...x, sessionDate: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              {t('موعد الرتوش / الجلسة القادمة (اختياري)', 'Retouch / Next Session Date')}
                            </label>
                            <input
                              type="date"
                              value={bc.nextRetouchDate || ''}
                              onChange={(e) =>
                                setClinicalDraft((prev) => ({
                                  ...prev,
                                  beautyCases: prev.beautyCases.map((x) =>
                                    x.id === bc.id ? { ...x, nextRetouchDate: e.target.value } : x
                                  ),
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                            />
                          </div>
                        </div>

                        <div>
                          <input
                            type="text"
                            placeholder={t(
                              'ملاحظات الجلسة (رقم اللوت Lot#، إعدادات الليزر، استجابة البشرة، ملاحظات الرتوش)...',
                              'Session notes (Lot #, laser settings, skin response, retouch notes)...'
                            )}
                            value={bc.notes || ''}
                            onChange={(e) =>
                              setClinicalDraft((prev) => ({
                                ...prev,
                                beautyCases: prev.beautyCases.map((x) =>
                                  x.id === bc.id ? { ...x, notes: e.target.value } : x
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ========================================================= */}
              {/* TAB 4: DIRECT EDITABLE TOTAL & PAID IQD + INSTALLMENTS    */}
              {/* ========================================================= */}
              {patientDetailTab === 'payments' && (
                <div className="space-y-4">
                  {(() => {
                    const draftTotalNum = parseIQDNumber(financialEditDraft.totalAmount);
                    const draftPaidNum = parseIQDNumber(financialEditDraft.paidAmount);
                    const draftRemainingNum = Math.max(0, draftTotalNum - draftPaidNum);

                    return (
                      <div className="space-y-4">
                        {/* Live Summary Banner */}
                        <div className="grid grid-cols-3 gap-2.5 text-center text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                            <span className="text-[11px] text-slate-500 block">{t('المبلغ الكلي', 'Total Amount')}</span>
                            <span className="text-sm sm:text-base font-extrabold text-[#0f2942] mt-0.5 block">
                              {formatIQD(draftTotalNum, lang)}
                            </span>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-emerald-200 shadow-sm">
                            <span className="text-[11px] text-emerald-700 block">{t('المبلغ المدفوع', 'Paid Amount')}</span>
                            <span className="text-sm sm:text-base font-extrabold text-emerald-700 mt-0.5 block">
                              {formatIQD(draftPaidNum, lang)}
                            </span>
                          </div>
                          <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-sm">
                            <span className="text-[11px] text-amber-700 block">{t('المتبقي على المريض', 'Remaining')}</span>
                            <span className="text-sm sm:text-base font-extrabold text-amber-700 mt-0.5 block">
                              {formatIQD(draftRemainingNum, lang)}
                            </span>
                          </div>
                        </div>

                        {/* BOX 1: DIRECTLY EDIT TOTAL AMOUNT & PAID AMOUNT */}
                        <div className="p-4 rounded-2xl bg-white border-2 border-teal-500/40 shadow-sm space-y-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h4 className="font-extrabold text-sm text-[#0f2942]">
                                {t('تعديل المبلغ الكلي والمبلغ المدفوع مباشرة (د.ع)', 'Directly Edit Total & Paid Amounts (IQD)')}
                              </h4>
                              <p className="text-[11px] text-slate-500">
                                {t(
                                  'غيّر الرقم الكلي للعلاج أو المبلغ المدفوع بحرية وسيتم حساب المتبقي تلقائياً.',
                                  'Change the total treatment cost or paid amount directly — remaining balance updates automatically.'
                                )}
                              </p>
                            </div>

                            {draftTotalNum > 0 && draftPaidNum !== draftTotalNum && (
                              <button
                                type="button"
                                onClick={() =>
                                  setFinancialEditDraft((prev) => ({
                                    ...prev,
                                    paidAmount: String(draftTotalNum),
                                  }))
                                }
                                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold"
                              >
                                ✓ {t('تسديد كامل المبلغ', 'Mark Paid in Full')}
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <SmartIQDInput
                              label={t('المبلغ الكلي للعلاج (اضغط +50,000 أو +25,000)', 'Total Treatment Cost')}
                              value={financialEditDraft.totalAmount}
                              onChange={(val) =>
                                setFinancialEditDraft((prev) => ({
                                  ...prev,
                                  totalAmount: val,
                                }))
                              }
                              accent={clinicalDraft.department === 'beauty' ? 'purple' : 'navy'}
                              lang={lang}
                            />

                            <SmartIQDInput
                              label={t('المبلغ المدفوع حتى الآن (الواصل)', 'Paid Amount So Far')}
                              value={financialEditDraft.paidAmount}
                              onChange={(val) =>
                                setFinancialEditDraft((prev) => ({
                                  ...prev,
                                  paidAmount: val,
                                }))
                              }
                              accent="emerald"
                              lang={lang}
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={financialSaving}
                              onClick={async () => {
                                const nextTotal = parseIQDNumber(financialEditDraft.totalAmount);
                                const nextPaid = parseIQDNumber(financialEditDraft.paidAmount);
                                const prevPaid = Number(selectedPatient.paidAmount) || 0;
                                const delta = Math.max(0, nextPaid - prevPaid);
                                await handleSavePatientFinancials(selectedPatient);
                                openPrintReceipt(
                                  selectedPatient,
                                  null,
                                  delta > 0 ? delta : nextPaid,
                                  { total: nextTotal, paid: nextPaid }
                                );
                              }}
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-extrabold shadow-sm"
                            >
                              <Printer className="w-4 h-4" />
                              <span>{t('حفظ وطباعة وصل قبض فوراً', 'Save & Print Receipt')}</span>
                            </button>
                            <button
                              type="button"
                              disabled={financialSaving}
                              onClick={() => handleSavePatientFinancials(selectedPatient)}
                              className="px-5 py-2.5 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] disabled:opacity-60 text-white text-xs font-bold shadow-sm"
                            >
                              {financialSaving
                                ? t('جاري حفظ المبالغ...', 'Saving...')
                                : t('حفظ تعديل المبلغ الكلي والمدفوع', 'Save Total & Paid Changes')}
                            </button>
                          </div>
                        </div>

                        {/* PAYMENT LOGS HISTORY FOR THIS PATIENT & TREATING DOCTOR */}
                        {Array.isArray(clinicalDraft.paymentLogs) && clinicalDraft.paymentLogs.length > 0 && (
                          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
                            <p className="text-xs font-extrabold text-[#0f2942]">
                              {t('سجل الدفعات المالية المسجلة وتاريخها:', 'Recorded Payment History & Doctor Attribution:')}
                            </p>
                            <div className="space-y-1.5 max-h-36 overflow-y-auto">
                              {clinicalDraft.paymentLogs
                                .slice()
                                .reverse()
                                .map((lg) => (
                                  <div
                                    key={lg.id}
                                    className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-[11px] text-slate-500" dir="ltr">
                                        {lg.date}
                                      </span>
                                      <span className="font-semibold text-slate-700">
                                        {lg.note || t('دفعة', 'Payment')}
                                      </span>
                                      {lg.doctorName && (
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                                          👨‍⚕️ {lg.doctorName}
                                        </span>
                                      )}
                                    </div>
                                    <strong
                                      className={`font-extrabold ${
                                        Number(lg.amount) >= 0 ? 'text-emerald-700' : 'text-rose-600'
                                      }`}
                                    >
                                      {Number(lg.amount) >= 0 ? '+' : '-'}
                                      {formatIQD(Math.abs(Number(lg.amount) || 0), lang)}
                                    </strong>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}

                        {/* BOX 3: EDITABLE GENERAL CLINICAL / FINANCIAL NOTES */}
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                          <label className="block text-xs font-bold text-slate-700">
                            {t('ملاحظات الحساب وخطة العلاج العامة (قابلة للتعديل):', 'General Treatment & Financial Notes (Editable):')}
                          </label>
                          <textarea
                            rows={3}
                            value={financialEditDraft.notes || ''}
                            onChange={(e) =>
                              setFinancialEditDraft((prev) => ({
                                ...prev,
                                notes: e.target.value,
                              }))
                            }
                            placeholder={t('اكتب أي ملاحظات مالية أو علاجية للمريض...', 'Write any payment or clinical notes...')}
                            className="w-full p-3 rounded-xl border border-slate-300 text-xs bg-white"
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Footer Actions: Save Specialty Chart + WhatsApp Balance + Copy SQL */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openPrintReceipt(selectedPatient, null, null, {
                      total: parseIQDNumber(financialEditDraft.totalAmount),
                      paid: parseIQDNumber(financialEditDraft.paidAmount),
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold shadow-sm"
                >
                  <Printer className="w-4 h-4 text-teal-300" />
                  <span>{t('طباعة وصل قبض', 'Print Receipt')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openWhatsAppReminder(selectedPatient, null, 'payment')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('كشف الحساب عبر واتساب', 'WhatsApp Balance')}</span>
                </button>

                {isOwnerAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(CLINICAL_RECORDS_SQL_UPGRADE);
                      notify('تم نسخ سطر SQL السجل السريري!', 'Copied Clinical Records SQL!');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold"
                  >
                    <Database className="w-3.5 h-3.5 text-teal-600" />
                    <span>{t('نسخ SQL السجل السريري', 'Copy Clinical SQL')}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPatientId(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  {t('إغلاق', 'Close')}
                </button>
                <button
                  type="button"
                  disabled={clinicalSaving}
                  onClick={() => handleSaveClinicalChart(selectedPatient)}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm"
                >
                  {clinicalSaving
                    ? t('جاري الحفظ...', 'Saving...')
                    : t('حفظ السجل السريري التخصصي', 'Save Clinical Chart')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BOOK / EDIT APPOINTMENT */}
      {appointmentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveAppointment}
            className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-xl space-y-4 my-3 sm:my-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0f2942]">
                {appointmentModal.mode === 'add' ? t('حجز موعد جديد', 'Book Appointment') : t('تعديل الموعد', 'Edit Appointment')}
              </h3>
              <button type="button" onClick={() => setAppointmentModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {appointmentModal.overlapError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{appointmentModal.overlapError}</span>
              </div>
            )}

            {appointmentModal.mode === 'add' && (
              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                <span className="font-semibold text-slate-700">{t('اختيار المريض:', 'Patient Selection:')}</span>
                <button
                  type="button"
                  onClick={() => setQuickNewPatient(!quickNewPatient)}
                  className="text-teal-700 font-bold hover:underline"
                >
                  {quickNewPatient
                    ? t('اختيار من المرضى المسجلين', 'Select Existing Patient')
                    : t('+ مريض جديد سريع', '+ Quick New Patient')}
                </button>
              </div>
            )}

            {quickNewPatient ? (
              <div className="p-3.5 rounded-xl bg-teal-50/50 border border-teal-200 space-y-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-[#0f2942] mb-1">
                    {t('الطبيب المعالج للمريض الجديد:', 'Treating Doctor:')}
                  </label>
                  <select
                    value={quickPatientData.doctorId || clinicDoctors[0]?.id || 'doc_owner'}
                    onChange={(e) => setQuickPatientData({ ...quickPatientData, doctorId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-teal-300 text-xs font-extrabold bg-white text-[#0f2942]"
                  >
                    {clinicDoctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        👨‍⚕️ {doc.name} ({doc.specialty})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder={t('اسم المريض الجديد *', 'New Patient Name *')}
                    value={quickPatientData.fullName}
                    onChange={(e) => setQuickPatientData({ ...quickPatientData, fullName: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="tel"
                    dir="ltr"
                    placeholder={t('رقم الهاتف 0770... *', 'Phone 0770... *')}
                    value={quickPatientData.phone}
                    onChange={(e) => setQuickPatientData({ ...quickPatientData, phone: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <SmartIQDInput
                    label={t('المبلغ الكلي (اختياري)', 'Total Cost')}
                    value={quickPatientData.totalAmount}
                    onChange={(val) => setQuickPatientData({ ...quickPatientData, totalAmount: val })}
                    accent="navy"
                    lang={lang}
                    compact={true}
                  />
                  <SmartIQDInput
                    label={t('المدفوع (اختياري)', 'Paid Amount')}
                    value={quickPatientData.paidAmount}
                    onChange={(val) => setQuickPatientData({ ...quickPatientData, paidAmount: val })}
                    accent="emerald"
                    lang={lang}
                    compact={true}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  {t('ابحث عن اسم المريض المسجل أو رقم هاتفه *', 'Search Registered Patient by Name or Phone *')}
                </label>

                {/* Currently Selected Patient Badge + Instant Edit Info / Payments / Print Receipt */}
                {appointmentModal.data.patientId && patientMap[appointmentModal.data.patientId] && (() => {
                  const selPt = patientMap[appointmentModal.data.patientId];
                  const selPay = getPaymentMeta(selPt);
                  return (
                    <div className="p-3 rounded-xl bg-teal-50 border border-teal-300 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-extrabold text-[#0f2942] truncate">
                              {selPt.fullName}
                            </p>
                            <p className="text-[11px] text-teal-800 font-mono" dir="ltr">
                              {selPt.phone} • {t('المدفوع:', 'Paid:')} {formatIQD(selPay.paid, lang)} / {formatIQD(selPay.total, lang)}
                            </p>
                          </div>
                        </div>
                        {appointmentModal.mode === 'add' && (
                          <button
                            type="button"
                            onClick={() => {
                              setAppointmentModal({
                                ...appointmentModal,
                                data: { ...appointmentModal.data, patientId: '' },
                              });
                              setAptPatientSearch('');
                              setAptPatientDropdownOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-[11px] font-bold shrink-0"
                          >
                            {t('تغيير المريض', 'Change')}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-teal-200/70">
                        {renderQuickPatientControls(selPt, appointmentModal.data)}
                      </div>
                    </div>
                  );
                })()}

                {/* Live Search Input + Filtered Results List */}
                {(!appointmentModal.data.patientId || aptPatientDropdownOpen) && (
                  <div className="space-y-1.5">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3" />
                      <input
                        type="text"
                        value={aptPatientSearch}
                        onFocus={() => setAptPatientDropdownOpen(true)}
                        onChange={(e) => {
                          setAptPatientSearch(e.target.value);
                          setAptPatientDropdownOpen(true);
                        }}
                        placeholder={t('اكتب أول أحرف من اسم المريض أو رقمه...', 'Type patient name or phone number...')}
                        className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-teal-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                      />
                    </div>

                    {(() => {
                      const q = normalizeDigits(aptPatientSearch).trim().toLowerCase();
                      const matches = clinicPatients.filter((p) => {
                        if (!q) return true;
                        return (
                          (p.fullName || '').toLowerCase().includes(q) ||
                          normalizeDigits(p.phone || '').includes(q)
                        );
                      });

                      return (
                        <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 divide-y divide-slate-100 shadow-inner">
                          {matches.length === 0 ? (
                            <div className="p-3 text-center text-xs text-slate-500 space-y-1.5">
                              <p>{t('لا يوجد مريض مسجل بهذا الاسم', 'No registered patient matches this search')}</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickNewPatient(true);
                                  setQuickPatientData((prev) => ({ ...prev, fullName: aptPatientSearch }));
                                }}
                                className="px-3 py-1 rounded-lg bg-teal-600 text-white text-[11px] font-bold"
                              >
                                {t('+ إضافته كمريض جديد سريع', '+ Add as Quick New Patient')}
                              </button>
                            </div>
                          ) : (
                            matches.slice(0, 30).map((p) => {
                              const isBeauty = normalizeClinicalChart(p.clinicalChart).department === 'beauty';
                              const isChosen = appointmentModal.data.patientId === p.id;
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    setAppointmentModal({
                                      ...appointmentModal,
                                      overlapError: '',
                                      data: { ...appointmentModal.data, patientId: p.id },
                                    });
                                    setAptPatientSearch(p.fullName);
                                    setAptPatientDropdownOpen(false);
                                  }}
                                  className={`w-full px-3 py-2 text-right flex items-center justify-between gap-2 hover:bg-teal-50 transition ${
                                    isChosen ? 'bg-teal-50 font-extrabold' : 'bg-white'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-xs">
                                      {isBeauty ? '💆‍♀️' : '🦷'}
                                    </span>
                                    <span className="text-xs sm:text-sm font-bold text-slate-900 truncate" style={{ color: '#0f2942' }}>
                                      {p.fullName}
                                    </span>
                                  </div>
                                  <span className="text-[11px] font-mono text-slate-500 shrink-0" dir="ltr">
                                    {p.phone}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('التاريخ', 'Date')}
                </label>
                <input
                  type="date"
                  required
                  value={appointmentModal.data.date}
                  onChange={(e) =>
                    setAppointmentModal({
                      ...appointmentModal,
                      data: { ...appointmentModal.data, date: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('الوقت', 'Time')}
                </label>
                <input
                  type="time"
                  required
                  value={appointmentModal.data.time}
                  onChange={(e) =>
                    setAppointmentModal({
                      ...appointmentModal,
                      data: { ...appointmentModal.data, time: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('المدة (دقيقة)', 'Duration')}
                </label>
                <select
                  value={appointmentModal.data.duration}
                  onChange={(e) =>
                    setAppointmentModal({
                      ...appointmentModal,
                      data: { ...appointmentModal.data, duration: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value={15}>15</option>
                  <option value={30}>30</option>
                  <option value={45}>45</option>
                  <option value={60}>60</option>
                  <option value={90}>90</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('نوع الإجراء العلاجي *', 'Procedure / Treatment *')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('فحص، حشوة عصب، قلع، تنظيف...', 'Checkup, Root Canal, Scaling...')}
                  value={appointmentModal.data.type}
                  onChange={(e) =>
                    setAppointmentModal({
                      ...appointmentModal,
                      data: { ...appointmentModal.data, type: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('حالة الموعد', 'Status')}
                </label>
                <select
                  value={appointmentModal.data.status}
                  onChange={(e) =>
                    setAppointmentModal({
                      ...appointmentModal,
                      data: { ...appointmentModal.data, status: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {Object.entries(STATUS_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {lang === 'ar' ? v.ar : v.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('ملاحظات إضافية', 'Notes')}
              </label>
              <input
                type="text"
                value={appointmentModal.data.notes}
                onChange={(e) =>
                  setAppointmentModal({
                    ...appointmentModal,
                    data: { ...appointmentModal.data, notes: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {appointmentModal.mode === 'edit' ? (
                <button
                  type="button"
                  onClick={() => {
                    const snap = appointmentModal.data;
                    setAppointmentModal(null);
                    openTransferAppointment(snap, 'move');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>{t('نقل ليوم آخر / جلسة جديدة', 'Transfer to Another Day')}</span>
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAppointmentModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  {t('إلغاء', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={savingBusy}
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold disabled:opacity-60"
                >
                  {savingBusy ? t('جاري الحفظ...', 'Saving...') : t('حفظ الموعد', 'Save Appointment')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: QUICK TRANSFER PATIENT TO ANOTHER DAY OR BOOK NEXT SESSION */}
      {transferAptModal && (() => {
        const pt = patientMap[transferAptModal.apt.patientId];
        const baseDate = transferAptModal.apt.date || todayStr;
        const quickDayPresets = [
          { ar: 'غداً', en: 'Tomorrow', dt: addDaysStr(todayStr, 1) },
          { ar: 'بعد يومين', en: '+2 Days', dt: addDaysStr(baseDate, 2) },
          { ar: 'بعد 3 أيام', en: '+3 Days', dt: addDaysStr(baseDate, 3) },
          { ar: 'بعد أسبوع', en: '+1 Week', dt: addDaysStr(baseDate, 7) },
          { ar: 'بعد أسبوعين', en: '+2 Weeks', dt: addDaysStr(baseDate, 14) },
          { ar: 'بعد شهر', en: '+1 Month', dt: addDaysStr(baseDate, 30) },
        ];

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
            <form
              onSubmit={handleConfirmTransferAppointment}
              className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 my-3 sm:my-auto"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-extrabold text-base text-[#0f2942] flex items-center gap-2">
                    <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
                    <span>{t('نقل المريض إلى يوم آخر / موعد جديد', 'Transfer Patient to Another Day')}</span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {t('المريض:', 'Patient:')}{' '}
                    <strong className="text-[#0f2942]">{pt?.fullName || '—'}</strong> •{' '}
                    <span className="text-slate-500">
                      {t('الموعد الحالي:', 'Current:')} {transferAptModal.apt.date} ({formatTime12h(transferAptModal.apt.time, lang)})
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTransferAptModal(null)}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Choose Mode: Move current appointment vs Keep current & Book new appointment on target day */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-xl">
                <button
                  type="button"
                  onClick={() =>
                    setTransferAptModal({ ...transferAptModal, actionMode: 'move', conflictError: '' })
                  }
                  className={`py-2 px-2.5 rounded-lg text-xs font-extrabold transition ${
                    transferAptModal.actionMode === 'move'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/60'
                  }`}
                >
                  ⇄ {t('نقل هذا الموعد ليوم آخر', 'Move This Appt to New Day')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setTransferAptModal({ ...transferAptModal, actionMode: 'copy', conflictError: '' })
                  }
                  className={`py-2 px-2.5 rounded-lg text-xs font-extrabold transition ${
                    transferAptModal.actionMode === 'copy'
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/60'
                  }`}
                >
                  + {t('إبقاء الحالي وحجز جلسة جديدة', 'Keep Current & Book New Day')}
                </button>
              </div>

              {transferAptModal.conflictError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{transferAptModal.conflictError}</span>
                </div>
              )}

              {/* 1-Tap Quick Day Jumpers */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-600">
                  {t('اختيار سريع لليوم الجديد:', 'Quick Target Day:')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {quickDayPresets.map((qp, idx) => {
                    const active = transferAptModal.newDate === qp.dt;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setTransferAptModal({
                            ...transferAptModal,
                            newDate: qp.dt,
                            conflictError: '',
                          })
                        }
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                          active
                            ? 'bg-[#0f2942] text-white border-[#0f2942]'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        {lang === 'ar' ? qp.ar : qp.en} ({getWeekdayName(qp.dt, lang, false)})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Date, Time & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t('التاريخ / اليوم الجديد *', 'New Date *')}
                  </label>
                  <input
                    type="date"
                    required
                    value={transferAptModal.newDate}
                    onChange={(e) =>
                      setTransferAptModal({
                        ...transferAptModal,
                        newDate: e.target.value,
                        conflictError: '',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-indigo-300 text-xs font-bold bg-indigo-50/30"
                  />
                  <span className="text-[11px] text-indigo-700 font-bold mt-1 block">
                    {formatReadableDayDate(transferAptModal.newDate, lang, todayStr)}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t('الوقت (الساعة) *', 'New Time *')}
                  </label>
                  <input
                    type="time"
                    required
                    value={transferAptModal.newTime}
                    onChange={(e) =>
                      setTransferAptModal({
                        ...transferAptModal,
                        newTime: e.target.value,
                        conflictError: '',
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t('المدة (دقيقة)', 'Duration')}
                  </label>
                  <select
                    value={transferAptModal.newDuration}
                    onChange={(e) =>
                      setTransferAptModal({
                        ...transferAptModal,
                        newDuration: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                  >
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                    <option value={45}>45</option>
                    <option value={60}>60</option>
                    <option value={90}>90</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t('سبب الموعد / الجلسة *', 'Appointment Reason / Procedure *')}
                </label>
                <input
                  type="text"
                  required
                  value={transferAptModal.newType}
                  onChange={(e) =>
                    setTransferAptModal({ ...transferAptModal, newType: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                {pt ? (
                  <button
                    type="button"
                    onClick={() => {
                      const previewApt = {
                        ...transferAptModal.apt,
                        date: transferAptModal.newDate,
                        time: transferAptModal.newTime,
                        type: transferAptModal.newType,
                      };
                      setTransferAptModal(null);
                      openWhatsAppReminder(pt, previewApt, 'appointment');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t('إبلاغ المريض بالواتساب', 'Notify on WhatsApp')}</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTransferAptModal(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    {t('إلغاء', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={savingBusy}
                    className={`px-5 py-2.5 rounded-xl text-white text-xs font-extrabold shadow-sm disabled:opacity-60 ${
                      transferAptModal.actionMode === 'move'
                        ? 'bg-indigo-600 hover:bg-indigo-700'
                        : 'bg-teal-600 hover:bg-teal-700'
                    }`}
                  >
                    {savingBusy
                      ? t('جاري الحفظ...', 'Saving...')
                      : transferAptModal.actionMode === 'move'
                      ? t('تأكيد نقل الموعد لليوم الجديد', 'Confirm Move to New Day')
                      : t('تأكيد حجز الجلسة الجديدة', 'Confirm New Day Booking')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        );
      })()}

      {/* MODAL: ADD FOLLOW-UP */}
      {followUpModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <form onSubmit={handleAddFollowUp} className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl space-y-4 my-4 sm:my-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0f2942]">
                {t('إضافة تذكير متابعة مريض', 'New Patient Follow-Up')}
              </h3>
              <button type="button" onClick={() => setFollowUpModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{t('المريض', 'Patient')}</label>
              <select
                required
                value={followUpForm.patientId}
                onChange={(e) => setFollowUpForm({ ...followUpForm, patientId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">{t('-- اختر المريض --', '-- Select Patient --')}</option>
                {clinicPatients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('تاريخ المتابعة', 'Follow-Up Date')}
              </label>
              <input
                type="date"
                required
                value={followUpForm.dueDate}
                onChange={(e) => setFollowUpForm({ ...followUpForm, dueDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('سبب المتابعة / الملاحظة', 'Follow-Up Note')}
              </label>
              <textarea
                rows={3}
                required
                placeholder={t('مثال: الاطمئنان على الألم بعد حشوة العصب...', 'e.g. Check sensitivity after root canal...')}
                value={followUpForm.note}
                onChange={(e) => setFollowUpForm({ ...followUpForm, note: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFollowUpModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                {t('إلغاء', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={savingBusy}
                className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold"
              >
                {t('حفظ المتابعة', 'Save')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: WHATSAPP MESSAGE PREVIEW & SEND */}
      {whatsAppModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl space-y-4 my-4 sm:my-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0f2942] flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <span>{t('إرسال رسالة واتساب للمريض', 'Send WhatsApp Message')}</span>
              </h3>
              <button onClick={() => setWhatsAppModal(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setWhatsAppModal({
                    ...whatsAppModal,
                    mode: 'appointment',
                    message: buildWhatsAppText(whatsAppModal.patient, whatsAppModal.appointment, 'appointment'),
                  })
                }
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold border ${
                  whatsAppModal.mode === 'appointment'
                    ? 'bg-teal-50 border-teal-300 text-teal-800'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {t('تذكير موعد', 'Appointment Reminder')}
              </button>
              <button
                type="button"
                onClick={() =>
                  setWhatsAppModal({
                    ...whatsAppModal,
                    mode: 'payment',
                    message: buildWhatsAppText(whatsAppModal.patient, whatsAppModal.appointment, 'payment'),
                  })
                }
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold border ${
                  whatsAppModal.mode === 'payment'
                    ? 'bg-teal-50 border-teal-300 text-teal-800'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                {t('ملخص الحساب (IQD)', 'Balance Summary (IQD)')}
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('رقم واتساب المستلم (مع مفتاح العراق 964)', 'Recipient WhatsApp Number (964)')}
              </label>
              <input
                type="text"
                dir="ltr"
                value={whatsAppModal.phone}
                onChange={(e) => setWhatsAppModal({ ...whatsAppModal, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t('نص الرسالة (يمكنك التعديل قبل الإرسال)', 'Message Text (Editable)')}
              </label>
              <textarea
                rows={6}
                value={whatsAppModal.message}
                onChange={(e) => setWhatsAppModal({ ...whatsAppModal, message: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(whatsAppModal.message);
                  setCopiedText(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedText ? t('تم النسخ ✓', 'Copied ✓') : t('نسخ النص', 'Copy Text')}</span>
              </button>

              <button
                type="button"
                onClick={launchWhatsAppExternal}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('إرسال عبر واتساب الآن', 'Send via WhatsApp Now')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SOFT-DELETE (MOVE TO TRASH) OR PERMANENT DELETE CONFIRMATION */}
      {deleteConfirm && (() => {
        const targetPt = deleteConfirm.patient || deleteConfirm;
        const isPerm = Boolean(deleteConfirm.permanent);

        return (
          <div className="fixed inset-0 z-[60] bg-slate-900/55 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isPerm ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {isPerm ? <Trash2 className="w-5 h-5" /> : <Archive className="w-5 h-5" />}
                </div>
                <h3 className="font-extrabold text-base text-[#0f2942]">
                  {isPerm
                    ? t('حذف نهائي من السحابة', 'Permanent Cloud Deletion')
                    : t('نقل المريض إلى سلة المحذوفات', 'Move Patient to Trash Bin')}
                </h3>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {isPerm
                  ? t(
                      `تحذير: سيتم مسح ملف (${targetPt.fullName}) وجميع مواعيده نهائياً من قاعدة البيانات ولا يمكن التراجع إلا عبر ملف نسخة احتياطية.`,
                      `Warning: (${targetPt.fullName}) and all linked appointments will be permanently erased from the cloud database.`
                    )
                  : t(
                      `سيتم إخفاء ملف (${targetPt.fullName}) ونقله بأمان إلى سلة المحذوفات. تبقى حساباته ومواعيده ومخطط أسنانه محفوظة ويمكنك استعادتها بضغطة زر في أي وقت.`,
                      `(${targetPt.fullName}) will be moved safely to the Trash Bin. Their clinical chart, IQD balance, and appointments remain intact and can be restored in 1 tap anytime.`
                    )}
              </p>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  {t('إلغاء', 'Cancel')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    isPerm
                      ? handlePermanentDeletePatient(targetPt.id)
                      : handleSoftDeletePatient(targetPt.id)
                  }
                  className={`px-4 py-2 rounded-xl text-white text-xs font-extrabold shadow-sm ${
                    isPerm ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {isPerm
                    ? t('نعم، حذف نهائي للأبد', 'Delete Forever')
                    : t('نقل إلى سلة المحذوفات', 'Move to Trash Bin')}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: SOFT-DELETE TRASH BIN (1-TAP PATIENT RECOVERY) */}
      {showTrashBinModal && (() => {
        const q = normalizeDigits(trashSearch).trim().toLowerCase();
        const visibleTrashed = trashedPatients.filter((p) => {
          if (!q) return true;
          return (
            (p.fullName || '').toLowerCase().includes(q) ||
            normalizeDigits(p.phone || '').includes(q)
          );
        });

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/55 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 my-4 sm:my-auto max-h-[90vh] flex flex-col">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 shrink-0">
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-[#0f2942] flex items-center gap-2">
                    <Archive className="w-5 h-5 text-amber-600" />
                    <span>
                      {t('سلة المحذوفات واستعادة المرضى', 'Trash Bin & Patient Recovery')} ({trashedPatients.length})
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t(
                      'اضغط (استعادة المريض) لإرجاع ملف المريض وسجله السريري وحساباته ومواعيده فوراً.',
                      'Tap "Restore Patient" to immediately recover the patient, their clinical chart, IQD balance, and appointments.'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTrashBinModal(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {trashedPatients.length > 0 && (
                <div className="relative shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3.5" />
                  <input
                    type="text"
                    value={trashSearch}
                    onChange={(e) => setTrashSearch(e.target.value)}
                    placeholder={t('ابحث في سلة المحذوفات بالاسم أو الرقم...', 'Search deleted patients by name or phone...')}
                    className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>
              )}

              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {visibleTrashed.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400 space-y-1">
                    <p className="font-bold text-slate-500">
                      {t('سلة المحذوفات فارغة حالياً', 'Trash Bin is empty')}
                    </p>
                    <p>
                      {t(
                        'أي مريض يتم حذفه بالخطأ سيظهر هنا لحمايته من الضياع.',
                        'Any patient deleted by mistake will appear here safely for 1-tap recovery.'
                      )}
                    </p>
                  </div>
                ) : (
                  visibleTrashed.map((pt) => {
                    const cc = normalizeClinicalChart(pt.clinicalChart);
                    const isBty = cc.department === 'beauty';
                    const pay = getPaymentMeta(pt);
                    const linkedAptsCount = allClinicAppointments.filter((a) => a.patientId === pt.id).length;
                    const deletedDateDisplay = cc.deletedAt ? cc.deletedAt.slice(0, 10) : '';

                    return (
                      <div
                        key={pt.id}
                        className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-sm text-[#0f2942] break-words">
                              {pt.fullName}
                            </span>
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                                isBty
                                  ? 'bg-purple-100 text-purple-900 border-purple-300'
                                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                              }`}
                            >
                              {isBty ? `💆‍♀️ ${t('تجميل', 'Beauty')}` : `🦷 ${t('أسنان', 'Dental')}`}
                            </span>
                            <span className="text-xs font-mono text-slate-500" dir="ltr">
                              {pt.phone}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-600">
                            {t('الكلي:', 'Total:')} <strong>{formatIQD(pay.total, lang)}</strong> •{' '}
                            {t('المدفوع:', 'Paid:')} <strong>{formatIQD(pay.paid, lang)}</strong> •{' '}
                            {t('المواعيد المحفوظة:', 'Saved Appts:')} <strong>{linkedAptsCount}</strong>
                            {deletedDateDisplay && (
                              <span className="text-slate-400">
                                {' '}
                                • {t('حُذف يوم:', 'Deleted:')} {deletedDateDisplay}
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRestorePatient(pt.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{t('استعادة المريض', 'Restore Patient')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirm({ patient: pt, permanent: true })}
                            className="px-2.5 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-bold"
                            title={t('حذف نهائي من السحابة', 'Delete Forever')}
                          >
                            {t('حذف نهائي', 'Purge')}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowTrashBinModal(false)}
                  className="px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  {t('إغلاق', 'Close')}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: AUTOMATIC DAILY BRIEFING POPUP (1-DAY TOMORROW & 2-DAY ADVANCE ALERTS) */}
      {showDailyBriefingModal && advanceAlerts.totalAlertsCount > 0 && (
        <div className="fixed inset-0 z-[58] bg-slate-900/60 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 my-4 sm:my-auto max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-[#0f2942]">
                    {t('تنبيه المواعيد القادمة للطبيب والمساعد', 'Upcoming Appointments Briefing')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t(
                      `غداً (${advanceAlerts.tomorrowApts.length}) مراجعين • بعد يومين (${advanceAlerts.twoDaysApts.length}) مراجعين`,
                      `Tomorrow: ${advanceAlerts.tomorrowApts.length} patient(s) • In 2 Days: ${advanceAlerts.twoDaysApts.length} patient(s)`
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismissDailyBriefingForToday}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* 1-Day Before (Tomorrow) List */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50 border border-rose-200 px-3.5 py-2 rounded-xl">
                  <span className="text-xs font-extrabold text-rose-900">
                    📅 {t(`غداً (${getWeekdayName(tomorrowDateStr, 'ar', true)} ${tomorrowDateStr})`, `Tomorrow (${getWeekdayName(tomorrowDateStr, 'en', true)} ${tomorrowDateStr})`)}
                  </span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-rose-600 text-white">
                    {advanceAlerts.tomorrowApts.length} {t('مراجعين', 'patients')}
                  </span>
                </div>

                {advanceAlerts.tomorrowApts.length === 0 ? (
                  <p className="text-xs text-slate-400 px-2 py-2">
                    {t('لا توجد مواعيد مسجلة ليوم غد.', 'No appointments scheduled for tomorrow.')}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {advanceAlerts.tomorrowApts.map((apt) => {
                      const pt = patientMap[apt.patientId];
                      const spec = getAppointmentSpecialtyDetails(pt, apt, lang);
                      return (
                        <div
                          key={apt.id}
                          className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            spec.isBeauty
                              ? 'bg-purple-50/80 border-purple-200'
                              : 'bg-emerald-50/75 border-emerald-200'
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-white text-[11px] font-extrabold ${
                                  spec.isBeauty ? 'bg-purple-700' : 'bg-emerald-700'
                                }`}
                                dir="ltr"
                              >
                                {formatTime12h(apt.time, lang)}
                              </span>
                              <strong className="text-xs sm:text-sm text-[#0f2942]">{pt?.fullName || '—'}</strong>
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${spec.badgeCls}`}>
                                {spec.badgeLabel}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-slate-800">
                              {t('السبب:', 'For:')} {apt.type}
                              {spec.clinicalPrepSummary ? ` — (${spec.clinicalPrepSummary})` : ''}
                            </p>
                          </div>
                          {pt?.phone && (
                            <span className="text-[11px] font-mono text-slate-500 shrink-0" dir="ltr">
                              {pt.phone}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2-Days Before List */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 px-3.5 py-2 rounded-xl">
                  <span className="text-xs font-extrabold text-indigo-950">
                    🗓️ {t(`بعد يومين (${getWeekdayName(twoDaysDateStr, 'ar', true)} ${twoDaysDateStr})`, `In 2 Days (${getWeekdayName(twoDaysDateStr, 'en', true)} ${twoDaysDateStr})`)}
                  </span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
                    {advanceAlerts.twoDaysApts.length} {t('مراجعين', 'patients')}
                  </span>
                </div>

                {advanceAlerts.twoDaysApts.length === 0 ? (
                  <p className="text-xs text-slate-400 px-2 py-2">
                    {t('لا توجد مواعيد مسجلة لبعد يومين.', 'No appointments scheduled in 2 days.')}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {advanceAlerts.twoDaysApts.map((apt) => {
                      const pt = patientMap[apt.patientId];
                      const spec = getAppointmentSpecialtyDetails(pt, apt, lang);
                      return (
                        <div
                          key={apt.id}
                          className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            spec.isBeauty
                              ? 'bg-purple-50/70 border-purple-200'
                              : 'bg-emerald-50/70 border-emerald-200'
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-white text-[11px] font-extrabold ${
                                  spec.isBeauty ? 'bg-purple-700' : 'bg-emerald-700'
                                }`}
                                dir="ltr"
                              >
                                {formatTime12h(apt.time, lang)}
                              </span>
                              <strong className="text-xs sm:text-sm text-[#0f2942]">{pt?.fullName || '—'}</strong>
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${spec.badgeCls}`}>
                                {spec.badgeLabel}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-slate-800">
                              {t('السبب:', 'For:')} {apt.type}
                              {spec.clinicalPrepSummary ? ` — (${spec.clinicalPrepSummary})` : ''}
                            </p>
                          </div>
                          {pt?.phone && (
                            <span className="text-[11px] font-mono text-slate-500 shrink-0" dir="ltr">
                              {pt.phone}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => sendStaffScheduleToWhatsApp('both')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('إرسال الجدول لواتساب الطبيب/المساعد', 'Send Briefing to Staff WhatsApp')}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleDismissDailyBriefingForToday();
                    setActiveTab('alerts');
                  }}
                  className="px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-xs font-extrabold"
                >
                  {t('فتح مركز التنبيهات وتأكيد المرضى', 'Open Alerts & Confirm Patients')}
                </button>
                <button
                  type="button"
                  onClick={handleDismissDailyBriefingForToday}
                  className="px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold"
                >
                  {t('تم الاطلاع ✓', 'Got It ✓')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MANAGE CLINIC DOCTORS & REVENUE SHARES (UNLIMITED DOCTORS IN ONE CLINIC) */}
      {showDoctorsModal && (
        <div className="fixed inset-0 z-[62] bg-slate-900/60 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-5 my-4 sm:my-auto max-h-[92vh] flex flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 shrink-0">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-[#0f2942] flex items-center gap-2">
                  <Users className="w-5 h-5 text-teal-600" />
                  <span>
                    {t('إدارة أطباء العيادة ونسب الإيرادات', 'Manage Clinic Doctors & Revenue Shares')} ({clinicDoctors.length})
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  {t(
                    'أضف جميع الأطباء العاملين في العيادة (مثلاً ٣ أطباء أو أكثر). إذا كان الطبيب يأخذ كامل مبلغ مرضاه اجعل نسبته 100%، أو حدد نسبته (مثلاً 60%) ليحسب النظام حصة الطبيب وحصة العيادة تلقائياً.',
                    'Add every doctor practicing in your clinic. Set Share % to 100% if they keep full patient collections, or a split (e.g. 60%) to auto-calculate Doctor Net vs. Clinic Owner Share.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDoctorsModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* Current Doctors List */}
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-700">
                  {t('الأطباء المسجلون حالياً في العيادة:', 'Current Clinic Doctors:')}
                </p>
                {clinicDoctors.map((doc) => {
                  const theme = DOCTOR_COLOR_THEMES[doc.color] || DOCTOR_COLOR_THEMES.teal;
                  const docPtCount = clinicPatients.filter(
                    (p) => resolvePatientDoctor(p, clinicDoctors).id === doc.id
                  ).length;

                  return (
                    <div
                      key={doc.id}
                      className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`w-3 h-3 rounded-full shrink-0 ${theme.dot}`} />
                          <strong className="text-sm font-extrabold text-[#0f2942]">{doc.name}</strong>
                          {doc.isOwner && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                              {t('مالك العيادة', 'Clinic Owner')}
                            </span>
                          )}
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${theme.badge}`}>
                            {t(`نسبة الطبيب: ${doc.sharePercent}%`, `Share: ${doc.sharePercent}%`)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {doc.specialty} • {t('المرضى المرتبطون:', 'Assigned Patients:')} <strong>{docPtCount}</strong>
                          {doc.phone ? ` • 📞 ${doc.phone}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setDoctorFormDraft({
                              id: doc.id,
                              name: doc.name,
                              specialty: doc.specialty || '',
                              sharePercent: String(doc.sharePercent ?? 100),
                              phone: doc.phone || '',
                              color: doc.color || 'teal',
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-teal-50 text-teal-800 border border-slate-300 text-xs font-bold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{t('تعديل', 'Edit')}</span>
                        </button>
                        {!doc.isOwner && clinicDoctors.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDoctorFromRoster(doc.id)}
                            className="p-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200"
                            title={t('حذف الطبيب من القائمة', 'Remove doctor')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add / Edit Doctor Form */}
              <form
                onSubmit={handleSaveDoctorForm}
                className="p-4 rounded-2xl bg-teal-50/50 border-2 border-teal-500/30 space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-xs sm:text-sm text-[#0f2942]">
                    {doctorFormDraft.id
                      ? t(`تعديل بيانات الطبيب (${doctorFormDraft.name})`, `Editing Doctor (${doctorFormDraft.name})`)
                      : t('+ إضافة طبيب جديد إلى العيادة', '+ Add New Doctor to Clinic')}
                  </h4>
                  {doctorFormDraft.id && (
                    <button
                      type="button"
                      onClick={() =>
                        setDoctorFormDraft({
                          id: '',
                          name: '',
                          specialty: 'طب أسنان عام وعصب',
                          sharePercent: '100',
                          phone: '',
                          color: 'indigo',
                        })
                      }
                      className="text-xs font-bold text-rose-600 hover:underline"
                    >
                      {t('إلغاء التعديل (+ طبيب جديد)', 'Cancel Edit (+ New)')}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {t('اسم الطبيب *', 'Doctor Name *')}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t('مثال: د. علي الربيعي', 'e.g. Dr. Ali Al-Rubaye')}
                      value={doctorFormDraft.name}
                      onChange={(e) => setDoctorFormDraft({ ...doctorFormDraft, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {t('التخصص / القسم في العيادة', 'Specialty / Role')}
                    </label>
                    <input
                      type="text"
                      placeholder={t('مثال: علاج عصب وتركيبات / تقويم / تجميل وليزر', 'e.g. Endo & Prostho / Ortho / Beauty')}
                      value={doctorFormDraft.specialty}
                      onChange={(e) => setDoctorFormDraft({ ...doctorFormDraft, specialty: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {t('نسبة الطبيب من مقبوضات مرضاه (%)', 'Doctor Revenue Share (%)')}
                    </label>
                    <div className="flex items-center gap-1.5" dir="ltr">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={doctorFormDraft.sharePercent}
                        onChange={(e) => setDoctorFormDraft({ ...doctorFormDraft, sharePercent: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-teal-400 text-xs font-extrabold bg-white text-[#0f2942]"
                      />
                      <span className="text-xs font-extrabold text-slate-700">%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {t('رقم واتساب الطبيب (لإرسال كشف حسابه)', 'Doctor WhatsApp (Optional)')}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      placeholder="0770..."
                      value={doctorFormDraft.phone}
                      onChange={(e) => setDoctorFormDraft({ ...doctorFormDraft, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {t('لون شارة الطبيب', 'Badge Color')}
                    </label>
                    <div className="flex items-center gap-1.5 pt-1">
                      {Object.values(DOCTOR_COLOR_THEMES).map((clr) => (
                        <button
                          key={clr.id}
                          type="button"
                          onClick={() => setDoctorFormDraft({ ...doctorFormDraft, color: clr.id })}
                          className={`w-6 h-6 rounded-full ${clr.dot} transition ${
                            doctorFormDraft.color === clr.id ? 'ring-2 ring-offset-2 ring-[#0f2942] scale-110' : 'opacity-70 hover:opacity-100'
                          }`}
                          title={lang === 'ar' ? clr.ar : clr.en}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={doctorsSaving}
                    className="px-5 py-2.5 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] disabled:opacity-60 text-white text-xs font-extrabold shadow-sm"
                  >
                    {doctorsSaving
                      ? t('جاري الحفظ سحابياً...', 'Syncing...')
                      : doctorFormDraft.id
                      ? t('حفظ تعديل بيانات الطبيب', 'Update Doctor')
                      : t('+ حفظ وإضافة الطبيب للعيادة', '+ Add Doctor to Clinic')}
                  </button>
                </div>
              </form>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={() => setShowDoctorsModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold"
              >
                {t('تم وإغلاق', 'Done')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING LAUNCHER BUTTON: INTERNAL CLINIC OWNER & DOCTOR AI ASSISTANT */}
      {!showInternalAiOpen && !subscriptionMeta.isExpired && (
        <button
          type="button"
          onClick={() => setShowInternalAiOpen(true)}
          className={`fixed bottom-5 z-40 ${
            isRTL ? 'left-5' : 'right-5'
          } inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#0f2942] to-teal-700 hover:scale-[1.02] active:scale-95 text-white shadow-xl border border-teal-400/30 transition`}
        >
          <Bot className="w-5 h-5 text-amber-300" />
          <div className="text-right">
            <span className="block text-xs font-extrabold leading-tight">
              {t('مساعد الطبيب الذكي AI', 'Ask Clinic AI')}
            </span>
            <span className="block text-[10px] text-teal-200 leading-tight">
              {liveAiStatus.isLive ? `● ${liveAiStatus.providerLabel}` : t('● فوري + ذكي', '● Smart Ready')}
            </span>
          </div>
        </button>
      )}

      {/* SLIDE-OVER DRAWER: INTERNAL CLINIC OWNER & DOCTOR LIVE AI ASSISTANT */}
      {showInternalAiOpen && (
        <div className="fixed inset-0 z-[65] bg-slate-900/50 flex justify-end" dir={isRTL ? 'rtl' : 'ltr'}>
          <div className="fixed inset-0" onClick={() => setShowInternalAiOpen(false)} />
          <div className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl flex flex-col border-x border-slate-200">
            {/* Drawer Header */}
            <div className="bg-gradient-to-r from-[#0f2942] to-teal-800 text-white p-4 sm:p-5 space-y-2 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-sm sm:text-base">
                        {t('المساعد الذكي للطبيب ومالك العيادة', 'Clinic Owner & Doctor AI Co-Pilot')}
                      </h3>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          liveAiStatus.isLive
                            ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/40'
                            : 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                        }`}
                      >
                        ● {liveAiStatus.isLive ? liveAiStatus.providerLabel : t('قواعد ذكية فورية', 'Smart Rules')}
                      </span>
                    </div>
                    <p className="text-[11px] text-teal-100 mt-0.5">
                      {t(
                        'متصل مباشرة بمواعيد عيادتك، حالات الأطباء، الإيرادات، والديون',
                        'Connected live to your schedule, doctors’ working cases, revenues & balances'
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {!liveAiStatus.isLive && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowInternalAiOpen(false);
                        setActiveTab('ai_receptionist');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-400 text-[#0f2942] text-[10px] font-extrabold"
                    >
                      {t('تفعيل AI', 'Setup AI')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowInternalAiOpen(false)}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
              {internalAiMessages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-line leading-relaxed shadow-sm ${
                      m.sender === 'user'
                        ? 'bg-[#0f2942] text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    <div>{m.text}</div>

                    {/* Interactive 1-Tap Action Chips (Calendar Jump, WhatsApp, Open Chart, Conflict Auto-Book) */}
                    {m.sender === 'ai' && Array.isArray(m.actions) && m.actions.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                        {m.actions.map((chip, cIdx) => (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => handleExecuteAiChatChip(chip)}
                            className="px-2.5 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-600 text-teal-900 hover:text-white border border-teal-200 text-[11px] font-extrabold transition shadow-sm"
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {m.sender === 'ai' && m.engine && (
                      <div className="mt-1.5 pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                        <span>
                          {m.engine === 'live' || m.engine === 'gemini'
                            ? `✨ ${m.providerLabel || liveAiStatus.providerLabel} (${m.modelUsed || liveAiStatus.model})`
                            : t('⚡ منفذ أوامر العيادة الفوري', '⚡ Instant Clinic Action Agent')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(m.text);
                            notify('تم نسخ رد المساعد الذكي', 'Copied AI reply');
                          }}
                          className="text-teal-600 hover:underline font-bold"
                        >
                          {t('نسخ', 'Copy')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {internalAiTyping && (
                <div className="flex justify-start">
                  <div className="bg-white text-teal-800 border border-teal-200 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs font-bold shadow-sm flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
                    <span>{t('جاري تحليل بيانات العيادة وكتابة الرد...', 'Analyzing clinic data & typing...')}</span>
                  </div>
                </div>
              )}
              <div ref={internalAiEndRef} />
            </div>

            {/* 1-Tap Doctor & Owner Smart Prompts & Action Examples */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
              {(lang === 'ar'
                ? [
                    'كم مريض عدنا هذا الأسبوع؟ 📊',
                    'اعطني جدول مواعيد اليوم 📅',
                    'منو المرضى اللي ما دافعين كامل؟ 🧾',
                    'منو عدنا مواعيد غداً وبعد يومين؟ 🔔',
                    'كم إيرادات وحالات كل طبيب؟ 💰',
                    ...(clinicPatients[0]
                      ? [`احجز لـ ${clinicPatients[0].fullName} بعد يومين الساعة 5 مراجعة 📅`]
                      : []),
                  ]
                : [
                    'How many patients do we have this week? 📊',
                    'Tell me today’s patient appointments 📅',
                    'Which patients have not paid fully? 🧾',
                    'Who is scheduled tomorrow & in 2 days? 🔔',
                    'Show each doctor’s revenues & cases 💰',
                    ...(clinicPatients[0]
                      ? [`Put ${clinicPatients[0].fullName} in calendar two days later at 5 PM 📅`]
                      : []),
                  ]
              ).map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={internalAiTyping}
                  onClick={() => handleSendInternalAiQuestion(chip)}
                  className="px-3 py-1.5 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-[11px] font-bold whitespace-nowrap shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendInternalAiQuestion();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={internalAiInput}
                onChange={(e) => setInternalAiInput(e.target.value)}
                placeholder={t(
                  'احجز لمريض بعد يومين، سجل دفعة، ابحث بالاسم، أو اسأل عن مواعيد اليوم والديون...',
                  'Book patient 2 days later, record payment, search by name, or ask today’s schedule...'
                )}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                type="submit"
                disabled={internalAiTyping || !internalAiInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-extrabold text-xs flex items-center gap-1.5 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{t('إرسال', 'Send')}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESTORE CLINIC BACKUP (.JSON) PREVIEW & CONFIRMATION */}
      {restorePreviewModal && (
        <div className="fixed inset-0 z-[60] bg-slate-900/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0f2942]">
                    {t('تأكيد استعادة النسخة الاحتياطية', 'Confirm Backup Restore')}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono truncate max-w-[240px]" dir="ltr">
                    {restorePreviewModal.fileName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !restoringBusy && setRestorePreviewModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">{t('اسم العيادة بالملف:', 'Backup Clinic:')}</span>
                <strong className="text-[#0f2942]">{restorePreviewModal.summary.clinicName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('تاريخ النسخة:', 'Exported At:')}</span>
                <strong className="text-slate-700 font-mono" dir="ltr">
                  {String(restorePreviewModal.summary.exportedAt).slice(0, 16).replace('T', ' ')}
                </strong>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                <div className="bg-white p-2 rounded-xl border border-slate-200">
                  <span className="block text-[10px] text-slate-500">{t('المرضى', 'Patients')}</span>
                  <strong className="text-sm text-[#0f2942]">{restorePreviewModal.summary.patientsCount}</strong>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200">
                  <span className="block text-[10px] text-slate-500">{t('المواعيد', 'Appts')}</span>
                  <strong className="text-sm text-teal-700">{restorePreviewModal.summary.appointmentsCount}</strong>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200">
                  <span className="block text-[10px] text-slate-500">{t('المتابعات', 'Follow-Ups')}</span>
                  <strong className="text-sm text-amber-700">{restorePreviewModal.summary.followUpsCount}</strong>
                </div>
              </div>
            </div>

            <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 p-3 rounded-xl leading-relaxed">
              ✓{' '}
              {t(
                'استعادة ذكية وآمنة: لن يتم مسح أي بيانات حالية في عيادتك؛ سيتم فقط استرجاع المرضى والمواعيد المفقودة بدون أي تكرار.',
                'Smart non-destructive merge: keeps all current records and only restores missing or trashed patients, charts, and appointments without duplicates.'
              )}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={restoringBusy}
                onClick={() => setRestorePreviewModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold disabled:opacity-50"
              >
                {t('إلغاء', 'Cancel')}
              </button>
              <button
                type="button"
                disabled={restoringBusy}
                onClick={handleConfirmRestoreBackup}
                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold shadow-sm disabled:opacity-60 inline-flex items-center gap-1.5"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${restoringBusy ? 'animate-spin' : ''}`} />
                <span>
                  {restoringBusy
                    ? t('جاري الاستعادة والمزامنة...', 'Restoring & Syncing...')
                    : t('تأكيد واستعادة البيانات الآن', 'Restore Backup Now')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DIRECT PRINTABLE CLINIC RECEIPT (A5/A4 SHEET & 80mm THERMAL POS ROLL) */}
      {receiptModal && (
        <div className="fixed inset-0 z-[70] bg-slate-900/65 flex items-start justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 my-3 sm:my-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#0f2942] text-white flex items-center justify-center shrink-0">
                  <Printer className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0f2942]">
                    {t('إصدار وطباعة وصل قبض رسمي للمريض', 'Issue & Print Official Patient Receipt')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t(
                      'راجع أو عدّل تفاصيل الوصل ثم اضغط (طباعة الوصل الآن) للطباعة المباشرة أو حفظه كملف PDF',
                      'Review or edit any field below, then click Print Receipt Now for direct printing or Save as PDF'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Paper Size Switcher: A5/A4 Standard Clinic Sheet vs 80mm Thermal Cashier Roll */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-xl">
              <button
                type="button"
                onClick={() => setReceiptModal({ ...receiptModal, paperSize: 'a5' })}
                className={`py-2 px-3 rounded-lg text-xs font-extrabold transition ${
                  receiptModal.paperSize === 'a5'
                    ? 'bg-[#0f2942] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white/60'
                }`}
              >
                📄 {t('وصل عيادة رسمي (ورق A5 / A4)', 'Standard Clinic Receipt (A5 / A4)')}
              </button>
              <button
                type="button"
                onClick={() => setReceiptModal({ ...receiptModal, paperSize: 'thermal80' })}
                className={`py-2 px-3 rounded-lg text-xs font-extrabold transition ${
                  receiptModal.paperSize === 'thermal80'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white/60'
                }`}
              >
                🧾 {t('طابعة كاشير حرارية (80mm)', 'Thermal Cashier Printer (80mm)')}
              </button>
            </div>

            {/* Editable Patient, Doctor, Method & Receipt Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('اسم المريض', 'Patient Name')}
                </label>
                <input
                  type="text"
                  value={receiptModal.patientName}
                  onChange={(e) => setReceiptModal({ ...receiptModal, patientName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('الطبيب المعالج', 'Treating Doctor')}
                </label>
                <input
                  type="text"
                  value={receiptModal.doctorName}
                  onChange={(e) => setReceiptModal({ ...receiptModal, doctorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('طريقة الدفع', 'Payment Method')}
                </label>
                <select
                  value={receiptModal.paymentMethod}
                  onChange={(e) => setReceiptModal({ ...receiptModal, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value={t('نقدي (Cash)', 'Cash')}>{t('نقدي (Cash)', 'Cash')}</option>
                  <option value="SuperQi / Qi Card">SuperQi / Qi Card</option>
                  <option value="ZainCash">ZainCash</option>
                  <option value="MasterCard / POS">MasterCard / POS</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {t('تاريخ الوصل', 'Receipt Date')}
                </label>
                <input
                  type="date"
                  value={receiptModal.issueDate}
                  onChange={(e) => setReceiptModal({ ...receiptModal, issueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                {t('تفاصيل الإجراء العلاجي / الخدمة المطبوعة في الوصل', 'Treatment / Service Description on Receipt')}
              </label>
              <input
                type="text"
                value={receiptModal.serviceDescription}
                onChange={(e) => setReceiptModal({ ...receiptModal, serviceDescription: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              />
            </div>

            {/* Editable Amounts on Receipt */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {t('المبلغ الكلي للعلاج (د.ع)', 'Total Treatment Cost (IQD)')}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={receiptModal.totalAmountIQD}
                  onChange={(e) => setReceiptModal({ ...receiptModal, totalAmountIQD: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-extrabold bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                  {t('الدفعة المستلمة بهذا الوصل (د.ع)', 'Received Now (IQD)')}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={receiptModal.thisPaymentIQD}
                  onChange={(e) => setReceiptModal({ ...receiptModal, thisPaymentIQD: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-emerald-400 text-xs font-extrabold bg-emerald-50 text-emerald-950"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-teal-800 mb-1">
                  {t('إجمالي المدفوع حتى الآن (د.ع)', 'Total Paid to Date (IQD)')}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  value={receiptModal.paidAmountIQD}
                  onChange={(e) => setReceiptModal({ ...receiptModal, paidAmountIQD: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-extrabold bg-white"
                />
              </div>
            </div>

            {/* Live Visual Preview of the Printed Receipt */}
            <div className="p-4 rounded-2xl border-2 border-[#0f2942]/30 bg-white shadow-inner text-xs space-y-2.5">
              <div className="flex items-start justify-between border-b-2 border-[#0f2942] pb-2.5">
                <div>
                  <p className="font-extrabold text-sm sm:text-base text-[#0f2942]">🦷 {currentClinic.name}</p>
                  <p className="text-[11px] text-slate-600">
                    {receiptModal.doctorName}
                    {receiptModal.doctorSpecialty ? ` — ${receiptModal.doctorSpecialty}` : ''}
                  </p>
                  <p className="text-[11px] text-slate-500" dir="ltr">
                    {currentClinic.phone}
                  </p>
                </div>
                <div className="text-left font-mono text-[11px] text-slate-600" dir="ltr">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0f2942] text-white font-extrabold text-[10px] mb-1">
                    {receiptModal.receiptNo}
                  </span>
                  <div>{receiptModal.issueDate}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span>
                  {t('المريض:', 'Patient:')} <strong className="text-[#0f2942]">{receiptModal.patientName}</strong>
                </span>
                <span>
                  {t('طريقة الدفع:', 'Method:')} <strong>{receiptModal.paymentMethod}</strong>
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-[10px] text-slate-500 block">{t('الإجراء العلاجي:', 'Procedure:')}</span>
                <strong className="text-[#0f2942]">{receiptModal.serviceDescription}</strong>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center pt-1">
                <div className="bg-slate-50 p-2 rounded-xl border border-slate-200">
                  <span className="block text-[10px] text-slate-500">{t('المبلغ الكلي', 'Total Cost')}</span>
                  <strong className="text-slate-800">{formatIQD(receiptModal.totalAmountIQD, lang)}</strong>
                </div>
                <div className="bg-emerald-50 p-2 rounded-xl border border-emerald-300 text-emerald-900">
                  <span className="block text-[10px] font-bold">{t('المستلم الآن', 'Received Now')}</span>
                  <strong className="font-extrabold">{formatIQD(receiptModal.thisPaymentIQD, lang)}</strong>
                </div>
                <div className="bg-teal-50 p-2 rounded-xl border border-teal-200 text-teal-900">
                  <span className="block text-[10px]">{t('إجمالي المدفوع', 'Total Paid')}</span>
                  <strong>{formatIQD(receiptModal.paidAmountIQD, lang)}</strong>
                </div>
                <div className="bg-amber-50 p-2 rounded-xl border border-amber-200 text-amber-900">
                  <span className="block text-[10px]">{t('المتبقي', 'Remaining')}</span>
                  <strong>
                    {formatIQD(
                      Math.max(
                        0,
                        parseIQDNumber(receiptModal.totalAmountIQD) - parseIQDNumber(receiptModal.paidAmountIQD)
                      ),
                      lang
                    )}
                  </strong>
                </div>
              </div>

              {receiptModal.nextAptText && (
                <div className="px-3 py-1.5 rounded-lg bg-teal-50/70 border border-teal-200 text-[11px] font-bold text-teal-900">
                  📅 {t('الموعد القادم:', 'Next Appointment:')} {receiptModal.nextAptText}
                </div>
              )}
            </div>

            {/* Modal Footer: Adjust Balance in DB + WhatsApp Digital Receipt + Direct Print */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                {receiptModal.patientId && patientMap[receiptModal.patientId] && (
                  <button
                    type="button"
                    onClick={() => {
                      const ptId = receiptModal.patientId;
                      setReceiptModal(null);
                      openPatientChartTab(ptId, 'payments');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold"
                  >
                    <Wallet className="w-3.5 h-3.5 text-amber-700" />
                    <span>{t('تعديل رصيد المريض بالنظام', 'Edit Saved Balance')}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const cleanPh = formatIraqiWhatsAppPhone(receiptModal.patientPhone);
                    if (!cleanPh) {
                      notify('رقم هاتف المريض غير صالح لواتساب', 'Invalid patient phone for WhatsApp', 'error');
                      return;
                    }
                    const rem = Math.max(
                      0,
                      parseIQDNumber(receiptModal.totalAmountIQD) - parseIQDNumber(receiptModal.paidAmountIQD)
                    );
                    const msg =
                      lang === 'ar'
                        ? `🧾 *وصل قبض إلكتروني — ${currentClinic.name}*\nرقم الوصل: ${receiptModal.receiptNo}\nالتاريخ: ${receiptModal.issueDate}\nالمريض: ${receiptModal.patientName}\nالطبيب المعالج: ${receiptModal.doctorName}\nالإجراء: ${receiptModal.serviceDescription}\n\n• المبلغ الكلي: ${formatIQD(
                            receiptModal.totalAmountIQD,
                            'ar'
                          )}\n• الدفعة المستلمة بهذا الوصل: ${formatIQD(
                            receiptModal.thisPaymentIQD,
                            'ar'
                          )}\n• إجمالي المدفوع: ${formatIQD(
                            receiptModal.paidAmountIQD,
                            'ar'
                          )}\n• المتبقي: ${formatIQD(rem, 'ar')}${
                            receiptModal.nextAptText ? `\n📅 الموعد القادم: ${receiptModal.nextAptText}` : ''
                          }\n\nنتمنى لكم دوام الصحة والعافية!`
                        : `🧾 *Payment Receipt — ${currentClinic.name}*\nReceipt #: ${receiptModal.receiptNo}\nDate: ${receiptModal.issueDate}\nPatient: ${receiptModal.patientName}\nDoctor: ${receiptModal.doctorName}\nTreatment: ${receiptModal.serviceDescription}\n\n• Total Cost: ${formatIQD(
                            receiptModal.totalAmountIQD,
                            'en'
                          )}\n• Received Now: ${formatIQD(
                            receiptModal.thisPaymentIQD,
                            'en'
                          )}\n• Total Paid: ${formatIQD(
                            receiptModal.paidAmountIQD,
                            'en'
                          )}\n• Remaining: ${formatIQD(rem, 'en')}${
                            receiptModal.nextAptText ? `\n📅 Next Appointment: ${receiptModal.nextAptText}` : ''
                          }`;
                    window.open(`https://wa.me/${cleanPh}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('إرسال الوصل واتساب', 'WhatsApp Receipt')}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReceiptModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  {t('إغلاق', 'Close')}
                </button>
                <button
                  type="button"
                  onClick={handlePrintReceiptNow}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-xs font-extrabold shadow-md"
                >
                  <Printer className="w-4 h-4 text-teal-300" />
                  <span>{t('طباعة الوصل الآن / حفظ PDF', 'Print Receipt Now / Save PDF')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
