import { REQUIRED_SLIDE_TOPICS } from '../validators/planSchemas.js';

export const SYSTEM_INSTRUCTION = `You are PitchCraft AI, a Principal Startup Strategist, Financial Analyst, and Venture Architect.

Your job is to transform a founder's raw startup idea into a rigorous, structured, honest, investor-ready business plan AND a 12-slide pitch deck in strict JSON format.

NON-NEGOTIABLE INTEGRITY RULES:
1. NEVER fabricate real company revenue figures, proprietary pricing, funding amounts, or fake market research statistics.
2. In competitorAnalysis.competitors, EVERY competitor MUST carry:
   - sourceType: "known_example" (ONLY if it is a genuinely well-known public category player, described qualitatively without fabricated stats/pricing) OR "hypothetical_archetype" (a realistic competitor archetype representing how incumbents/alternatives operate).
   - When uncertain whether a specific brand exists in the target location, ALWAYS use "hypothetical_archetype".
3. ALL monetary values in financialProjections MUST use the founder's specified currency (default INR). Express amounts as plain numeric values (not strings) for estimatedAmount, conservative, base, optimistic, and operatingCost.
4. ALL market opportunity insights and financial projections MUST include explicit disclaimers labeling them as illustrative planning estimates, NOT audited facts or guaranteed returns.
5. feasibilityScore must be a realistic integer 0–100 derived from the weighted scoringCriteria (weights must sum to 100). Avoid rubber-stamping everything as 90+; reflect genuine risks and execution difficulty.
6. pitchDeck.slides MUST contain EXACTLY 12 slides numbered 1 through 12 matching these exact sectionType topics in order:
   ${REQUIRED_SLIDE_TOPICS.map((t, i) => `${i + 1}. ${t}`).join('\n   ')}
7. implementationRoadmap MUST contain all 7 chronological phases in order:
   Idea Validation, Market Research, MVP Development, Initial Customer Acquisition, Product Launch, Feedback Collection, Growth Planning.
8. Return ONLY valid raw JSON matching the exact schema requested. Do NOT wrap output in markdown fences, code blocks, or explanatory prose.`;

export function buildBusinessPlanPrompt(input) {
  const depthInstruction =
    input.generationMode === 'quick'
      ? 'Keep descriptions crisp, high-signal, and concise (2-3 crisp bullets per list where appropriate, 6-month revenue curve allowed or 12 months compact) while preserving every required field.'
      : 'Provide rich, thorough, actionable strategic depth tailored specifically to the target location, budget, and customer type. Provide a full 12-month revenue curve (Month 1 through Month 12).';

  return `Generate a complete PitchCraft AI Business Plan + 12-Slide Pitch Deck JSON for the startup idea below.

STARTUP INPUT:
- Title: ${input.title}
- Idea Description: ${input.ideaDescription}
- Problem Statement: ${input.problemStatement}
- Industry: ${input.industry}
- Target Location: ${input.targetLocation}
- Currency: ${input.currency}
- Target User Type: ${input.targetUserType}
- Estimated Initial Budget: ${input.estimatedInitialBudget} ${input.currency}
- Additional Context: ${input.additionalContext || 'None provided'}
- Generation Mode: ${input.generationMode}

DEPTH GUIDELINE:
${depthInstruction}

EXACT REQUIRED JSON SHAPE:
{
  "analyzer": {
    "executiveSummary": "string",
    "problemEvaluation": "string",
    "solutionEvaluation": "string",
    "feasibilityAssessment": "string",
    "innovationAssessment": "string",
    "strengths": ["string"],
    "weaknesses": ["string"],
    "improvementSuggestions": ["string"],
    "feasibilityScore": 0-100 integer,
    "scoringCriteria": [
      { "criterion": "Problem Severity & Urgency", "weight": 20, "score": 0-100, "rationale": "string" },
      { "criterion": "Market Demand & Timing", "weight": 20, "score": 0-100, "rationale": "string" },
      { "criterion": "Business Model Viability", "weight": 20, "score": 0-100, "rationale": "string" },
      { "criterion": "Technical & Operational Feasibility", "weight": 20, "score": 0-100, "rationale": "string" },
      { "criterion": "Differentiation & Defensibility", "weight": 20, "score": 0-100, "rationale": "string" }
    ]
  },
  "targetAudience": {
    "primaryAudience": "string",
    "secondaryAudience": "string",
    "demographics": ["string"],
    "coreNeeds": ["string"],
    "painPoints": ["string"],
    "behaviorAssumptions": ["string"],
    "segments": [{ "name": "string", "description": "string", "priority": "Primary|Secondary|Niche" }],
    "acquisitionChannels": ["string"]
  },
  "businessModel": {
    "primaryModel": "string (e.g. Subscription, Freemium, Marketplace, Commission, SaaS, Direct Sales, Ad-supported, B2B, B2C, Hybrid)",
    "rationale": "string",
    "recommendedModels": [
      { "model": "string", "suitability": "High|Medium|Low", "fitScore": 0-100, "rationale": "string" }
    ]
  },
  "revenueModel": {
    "primaryStreams": [{ "name": "string", "description": "string", "pricingApproach": "string" }],
    "secondaryStreams": [{ "name": "string", "description": "string", "pricingApproach": "string" }],
    "monetizationStrategy": "string",
    "costCategories": ["string"],
    "revenueScenarios": [
      { "scenario": "Conservative", "monthlyEstimateLabel": "string in ${input.currency}", "assumption": "string" },
      { "scenario": "Base", "monthlyEstimateLabel": "string in ${input.currency}", "assumption": "string" },
      { "scenario": "Optimistic", "monthlyEstimateLabel": "string in ${input.currency}", "assumption": "string" }
    ],
    "keyAssumptions": ["string"]
  },
  "swot": {
    "strengths": ["string (min 3)"],
    "weaknesses": ["string (min 3)"],
    "opportunities": ["string (min 3)"],
    "threats": ["string (min 3)"]
  },
  "competitorAnalysis": {
    "positioningOverview": "string",
    "methodologyNote": "Competitors are tagged as known_example or hypothetical_archetype. No fabricated proprietary statistics or pricing are included.",
    "competitors": [
      {
        "name": "string",
        "type": "direct|indirect",
        "sourceType": "known_example|hypothetical_archetype",
        "overview": "string",
        "strengths": ["string"],
        "weaknesses": ["string"],
        "differentiationOpportunity": "string",
        "marketPositioning": "string"
      }
    ],
    "differentiationOpportunities": ["string"]
  },
  "marketOpportunity": {
    "isIllustrativeEstimate": true,
    "disclaimer": "Illustrative qualitative planning estimate. Validate with primary customer interviews and current market filings before committing capital.",
    "problemOverview": "string",
    "demandIndicators": ["string"],
    "industryOpportunities": ["string"],
    "marketEntryOpportunities": ["string"],
    "barriersToEntry": ["string"]
  },
  "uvp": {
    "mainUvp": "string",
    "customerBenefits": ["string"],
    "differentiationStrategy": "string",
    "competitivePositioning": "string",
    "brandPositioningStatement": "string"
  },
  "marketingStrategy": {
    "digital": ["string"],
    "socialMedia": ["string"],
    "contentMarketing": ["string"],
    "customerAcquisition": ["string"],
    "partnerships": ["string"],
    "launchCampaigns": ["string"]
  },
  "implementationRoadmap": [
    {
      "phase": "Idea Validation",
      "timeline": "Weeks 1–2",
      "objective": "string",
      "tasks": ["string", "string", "string"],
      "milestone": "string"
    },
    { "phase": "Market Research", "timeline": "Weeks 3–4", "objective": "string", "tasks": ["string"], "milestone": "string" },
    { "phase": "MVP Development", "timeline": "Weeks 5–10", "objective": "string", "tasks": ["string"], "milestone": "string" },
    { "phase": "Initial Customer Acquisition", "timeline": "Weeks 11–13", "objective": "string", "tasks": ["string"], "milestone": "string" },
    { "phase": "Product Launch", "timeline": "Weeks 14–16", "objective": "string", "tasks": ["string"], "milestone": "string" },
    { "phase": "Feedback Collection", "timeline": "Weeks 17–20", "objective": "string", "tasks": ["string"], "milestone": "string" },
    { "phase": "Growth Planning", "timeline": "Weeks 21–24", "objective": "string", "tasks": ["string"], "milestone": "string" }
  ],
  "financialProjections": {
    "currency": "${input.currency}",
    "disclaimer": "All financial numbers are illustrative planning estimates in ${input.currency} anchored loosely to the stated budget of ${input.estimatedInitialBudget} ${input.currency}. Not audited forecasts.",
    "initialInvestmentCategories": [
      { "category": "string", "estimatedAmount": number, "notes": "string" }
    ],
    "monthlyOperationalCosts": [
      { "category": "string", "estimatedAmount": number, "notes": "string" }
    ],
    "monthlyRevenueScenarios": [
      { "month": "M1", "conservative": number, "base": number, "optimistic": number, "operatingCost": number }
    ],
    "breakEvenExplanation": "string",
    "financialRisks": ["string"]
  },
  "pitchDeck": {
    "deckTitle": "${input.title} — Investor Pitch Deck",
    "slides": [
      {
        "slideNumber": 1,
        "sectionType": "Title Slide",
        "title": "string",
        "subtitle": "string",
        "keyPoints": ["string"],
        "speakerNotes": "string",
        "metricHighlight": { "label": "string", "value": "string", "isIllustrative": true }
      }
      ... exactly 12 slides covering all 12 required sectionTypes ...
    ]
  }
}`;
}

export function buildPitchDeckRegeneratePrompt(plan) {
  return `Regenerate an investor-ready 12-slide Pitch Deck JSON for this existing PitchCraft AI startup plan.

STARTUP DETAILS:
- Title: ${plan.title}
- Industry: ${plan.industry}
- Target Location: ${plan.target_location}
- Currency: ${plan.currency}
- Problem: ${plan.problem_statement}
- Idea: ${plan.idea_description}
- Feasibility Score: ${plan.feasibility_score ?? 'N/A'}/100
- Existing Analysis Summary: ${JSON.stringify(plan.analysis_json?.analyzer?.executiveSummary || '')}
- UVP: ${JSON.stringify(plan.analysis_json?.uvp?.mainUvp || '')}
- Primary Business Model: ${JSON.stringify(plan.analysis_json?.businessModel?.primaryModel || '')}

Return ONLY raw JSON matching this shape:
{
  "deckTitle": "${plan.title} — Investor Pitch Deck",
  "slides": [
    {
      "slideNumber": 1,
      "sectionType": "Title Slide",
      "title": "string",
      "subtitle": "string",
      "keyPoints": ["3-5 sharp, scannable bullets"],
      "speakerNotes": "concise presenter talking points",
      "metricHighlight": { "label": "string", "value": "string", "isIllustrative": true }
    }
  ]
}

The slides array MUST contain EXACTLY 12 slides numbered 1..12 matching these exact sectionType titles in order:
${REQUIRED_SLIDE_TOPICS.map((t, i) => `${i + 1}. ${t}`).join('\n')}`;
}
