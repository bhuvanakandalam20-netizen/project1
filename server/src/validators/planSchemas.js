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

export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];
export const GENERATION_MODES = ['full', 'quick'];
export const PLAN_STATUSES = ['draft', 'generating', 'completed', 'failed'];

export const REQUIRED_SLIDE_TOPICS = [
  'Title Slide',
  'Problem Statement',
  'Proposed Solution',
  'Product Overview',
  'Target Market',
  'Competitor Analysis',
  'Business Model',
  'Revenue Model',
  'Marketing Strategy',
  'Financial Overview',
  'Implementation Roadmap',
  'Future Vision',
];

/**
 * Input validation schema for POST /api/plans/generate
 */
export const createPlanInputSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  ideaDescription: z
    .string()
    .trim()
    .min(20, 'Please describe your startup idea in at least 20 characters')
    .max(3000),
  problemStatement: z
    .string()
    .trim()
    .min(15, 'Problem statement must be at least 15 characters')
    .max(2000),
  industry: z.enum(INDUSTRIES),
  targetLocation: z.string().trim().min(2).max(100).default('India'),
  currency: z.enum(CURRENCIES).default('INR'),
  targetUserType: z.string().trim().min(2, 'Target user type is required').max(150),
  estimatedInitialBudget: z.coerce
    .number()
    .min(0, 'Budget cannot be negative')
    .max(1_000_000_000_000),
  additionalContext: z.string().trim().max(2000).optional().default(''),
  generationMode: z.enum(GENERATION_MODES).default('full'),
});

/**
 * Metadata update schema for PATCH /api/plans/:id
 */
export const updatePlanMetadataSchema = z
  .object({
    title: z.string().trim().min(3).max(120).optional(),
    ideaDescription: z.string().trim().min(20).max(3000).optional(),
    problemStatement: z.string().trim().min(15).max(2000).optional(),
    industry: z.enum(INDUSTRIES).optional(),
    targetLocation: z.string().trim().min(2).max(100).optional(),
    currency: z.enum(CURRENCIES).optional(),
    targetUserType: z.string().trim().min(2).max(150).optional(),
    estimatedInitialBudget: z.coerce.number().min(0).max(1_000_000_000_000).optional(),
    additionalContext: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update.',
  });

/**
 * Single Pitch Deck slide schema
 */
export const pitchSlideSchema = z.object({
  slideNumber: z.number().int().min(1).max(12),
  sectionType: z.string().min(2).max(80),
  title: z.string().min(2).max(160),
  subtitle: z.string().max(300).optional().default(''),
  keyPoints: z.array(z.string().min(1).max(400)).min(1).max(8),
  speakerNotes: z.string().max(1500).optional().default(''),
  metricHighlight: z
    .object({
      label: z.string().max(80),
      value: z.string().max(80),
      isIllustrative: z.boolean().optional().default(true),
    })
    .nullable()
    .optional(),
});

export const pitchDeckSchema = z.object({
  deckTitle: z.string().min(3).max(180),
  slides: z.array(pitchSlideSchema).length(12, 'Pitch deck must contain exactly 12 slides'),
});

export const updatePitchDeckSchema = z.object({
  deckTitle: z.string().trim().min(3).max(180),
  slides: z.array(pitchSlideSchema).length(12, 'Pitch deck must contain exactly 12 slides'),
});

export const updateProfileSchema = z
  .object({
    full_name: z.string().trim().min(1).max(120).optional(),
    default_currency: z.enum(CURRENCIES).optional(),
    theme_preference: z.enum(['dark', 'light', 'system']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided.',
  });

/**
 * Strict AI Output Schema validating Gemini JSON response.
 */
const scoringCriterionSchema = z.object({
  criterion: z.string().min(2),
  weight: z.number().min(1).max(100),
  score: z.number().min(0).max(100),
  rationale: z.string().min(5),
});

const competitorSchema = z.object({
  name: z.string().min(2),
  type: z.enum(['direct', 'indirect']),
  sourceType: z.enum(['known_example', 'hypothetical_archetype']),
  overview: z.string().min(5),
  strengths: z.array(z.string().min(2)).min(1),
  weaknesses: z.array(z.string().min(2)).min(1),
  differentiationOpportunity: z.string().min(5),
  marketPositioning: z.string().min(5),
});

const costItemSchema = z.object({
  category: z.string().min(2),
  estimatedAmount: z.number().min(0),
  notes: z.string().default(''),
});

const monthlyScenarioPointSchema = z.object({
  month: z.string().min(2),
  conservative: z.number().min(0),
  base: z.number().min(0),
  optimistic: z.number().min(0),
  operatingCost: z.number().min(0),
});

const roadmapPhaseSchema = z.object({
  phase: z.string().min(2),
  timeline: z.string().min(2),
  objective: z.string().min(5),
  tasks: z.array(z.string().min(3)).min(2),
  milestone: z.string().min(3),
});

export const aiBusinessPlanOutputSchema = z.object({
  analyzer: z.object({
    executiveSummary: z.string().min(20),
    problemEvaluation: z.string().min(10),
    solutionEvaluation: z.string().min(10),
    feasibilityAssessment: z.string().min(10),
    innovationAssessment: z.string().min(10),
    strengths: z.array(z.string().min(3)).min(2),
    weaknesses: z.array(z.string().min(3)).min(2),
    improvementSuggestions: z.array(z.string().min(3)).min(2),
    feasibilityScore: z.number().min(0).max(100),
    scoringCriteria: z.array(scoringCriterionSchema).min(3),
  }),
  targetAudience: z.object({
    primaryAudience: z.string().min(10),
    secondaryAudience: z.string().min(10),
    demographics: z.array(z.string().min(2)).min(2),
    coreNeeds: z.array(z.string().min(2)).min(2),
    painPoints: z.array(z.string().min(2)).min(2),
    behaviorAssumptions: z.array(z.string().min(2)).min(2),
    segments: z
      .array(
        z.object({
          name: z.string().min(2),
          description: z.string().min(5),
          priority: z.enum(['Primary', 'Secondary', 'Niche']).default('Primary'),
        })
      )
      .min(2),
    acquisitionChannels: z.array(z.string().min(2)).min(2),
  }),
  businessModel: z.object({
    primaryModel: z.string().min(2),
    rationale: z.string().min(10),
    recommendedModels: z
      .array(
        z.object({
          model: z.string().min(2),
          suitability: z.enum(['High', 'Medium', 'Low']),
          fitScore: z.number().min(0).max(100),
          rationale: z.string().min(5),
        })
      )
      .min(3),
  }),
  revenueModel: z.object({
    primaryStreams: z
      .array(
        z.object({
          name: z.string().min(2),
          description: z.string().min(5),
          pricingApproach: z.string().min(3),
        })
      )
      .min(1),
    secondaryStreams: z
      .array(
        z.object({
          name: z.string().min(2),
          description: z.string().min(5),
          pricingApproach: z.string().min(3),
        })
      )
      .min(1),
    monetizationStrategy: z.string().min(10),
    costCategories: z.array(z.string().min(2)).min(3),
    revenueScenarios: z
      .array(
        z.object({
          scenario: z.enum(['Conservative', 'Base', 'Optimistic']),
          monthlyEstimateLabel: z.string().min(2),
          assumption: z.string().min(5),
        })
      )
      .length(3),
    keyAssumptions: z.array(z.string().min(3)).min(2),
  }),
  swot: z.object({
    strengths: z.array(z.string().min(3)).min(3),
    weaknesses: z.array(z.string().min(3)).min(3),
    opportunities: z.array(z.string().min(3)).min(3),
    threats: z.array(z.string().min(3)).min(3),
  }),
  competitorAnalysis: z.object({
    positioningOverview: z.string().min(10),
    methodologyNote: z
      .string()
      .default(
        'Competitors are labeled as known_example or hypothetical_archetype. No fabricated pricing or proprietary stats are included.'
      ),
    competitors: z.array(competitorSchema).min(3),
    differentiationOpportunities: z.array(z.string().min(3)).min(2),
  }),
  marketOpportunity: z.object({
    isIllustrativeEstimate: z.boolean().default(true),
    disclaimer: z.string().min(10),
    problemOverview: z.string().min(10),
    demandIndicators: z.array(z.string().min(3)).min(2),
    industryOpportunities: z.array(z.string().min(3)).min(2),
    marketEntryOpportunities: z.array(z.string().min(3)).min(2),
    barriersToEntry: z.array(z.string().min(3)).min(2),
  }),
  uvp: z.object({
    mainUvp: z.string().min(10),
    customerBenefits: z.array(z.string().min(3)).min(3),
    differentiationStrategy: z.string().min(10),
    competitivePositioning: z.string().min(10),
    brandPositioningStatement: z.string().min(10),
  }),
  marketingStrategy: z.object({
    digital: z.array(z.string().min(3)).min(2),
    socialMedia: z.array(z.string().min(3)).min(2),
    contentMarketing: z.array(z.string().min(3)).min(2),
    customerAcquisition: z.array(z.string().min(3)).min(2),
    partnerships: z.array(z.string().min(3)).min(2),
    launchCampaigns: z.array(z.string().min(3)).min(2),
  }),
  implementationRoadmap: z.array(roadmapPhaseSchema).min(7),
  financialProjections: z.object({
    currency: z.enum(CURRENCIES),
    disclaimer: z.string().min(10),
    initialInvestmentCategories: z.array(costItemSchema).min(3),
    monthlyOperationalCosts: z.array(costItemSchema).min(3),
    monthlyRevenueScenarios: z.array(monthlyScenarioPointSchema).min(6).max(12),
    breakEvenExplanation: z.string().min(10),
    financialRisks: z.array(z.string().min(3)).min(2),
  }),
  pitchDeck: pitchDeckSchema,
});
