import { z } from 'zod';

export const INDUSTRIES = [
  'EdTech',
  'FinTech',
  'HealthTech',
  'AgriTech',
  'E-Commerce/D2C',
  'SaaS',
  'AI/DevTools',
  'ClimateTech',
  'Logistics',
  'PropTech',
  'Local Services',
  'Creator Economy',
  'Travel',
  'Retail',
  'Social Impact',
  'Other',
];

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'INR (₹) — Indian Rupee' },
  { code: 'USD', symbol: '$', label: 'USD ($) — US Dollar' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) — Euro' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) — British Pound' },
];

export const CURRENCY_CODES = ['INR', 'USD', 'EUR', 'GBP'];

export const GENERATION_MODES = [
  {
    value: 'full',
    label: 'Full Deep-Dive',
    description: 'Comprehensive strategy, 12-month financials, detailed competitor cards & full pitch deck.',
  },
  {
    value: 'quick',
    label: 'Quick Validation',
    description: 'Crisp, fast high-signal business plan ideal for rapid hackathon or pitch testing.',
  },
];

export const newPlanSchema = z.object({
  title: z.string().trim().min(3, 'Enter at least 3 characters for the startup name').max(120),
  ideaDescription: z
    .string()
    .trim()
    .min(20, 'Describe your startup idea in at least 20 characters')
    .max(3000),
  problemStatement: z
    .string()
    .trim()
    .min(15, 'Explain the problem in at least 15 characters')
    .max(2000),
  industry: z.enum(INDUSTRIES, { errorMap: () => ({ message: 'Select an industry domain' }) }),
  targetLocation: z.string().trim().min(2, 'Target location is required').max(100),
  currency: z.enum(CURRENCY_CODES),
  targetUserType: z.string().trim().min(2, 'Specify your target user type').max(150),
  estimatedInitialBudget: z.coerce
    .number({ invalid_type_error: 'Enter a valid numeric budget' })
    .min(0, 'Budget cannot be negative')
    .max(1_000_000_000_000),
  additionalContext: z.string().trim().max(2000).optional().default(''),
  generationMode: z.enum(['full', 'quick']),
});

export function formatCurrency(amount, currency = 'INR') {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${currency} 0`;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `${currency} ${num.toLocaleString()}`;
  }
}

export function formatCompactCurrency(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol || '';
  if (currency === 'INR') {
    if (num >= 1e7) return `${symbol}${(num / 1e7).toFixed(1)}Cr`;
    if (num >= 1e5) return `${symbol}${(num / 1e5).toFixed(1)}L`;
    if (num >= 1e3) return `${symbol}${(num / 1e3).toFixed(0)}k`;
    return `${symbol}${num}`;
  }
  if (num >= 1e6) return `${symbol}${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${symbol}${(num / 1e3).toFixed(0)}k`;
  return `${symbol}${num}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getScoreTone(score) {
  if (score >= 85) return { text: 'text-emerald-300', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', label: 'Investor-Ready' };
  if (score >= 70) return { text: 'text-violet-300', bg: 'bg-violet-500/15', border: 'border-violet-500/30', label: 'Strong' };
  if (score >= 50) return { text: 'text-amber-300', bg: 'bg-amber-500/15', border: 'border-amber-500/30', label: 'Promising' };
  return { text: 'text-rose-300', bg: 'bg-rose-500/15', border: 'border-rose-500/30', label: 'Needs Iteration' };
}
