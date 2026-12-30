import { REQUIRED_SLIDE_TOPICS } from '../validators/planSchemas.js';

/**
 * Clearly labeled DEMO fallback generator.
 * ONLY used when ENABLE_DEMO_MODE=true AND GEMINI_API_KEY is unset.
 * Never silently replaces live Gemini responses in production.
 */
export function buildDemoBusinessPlan(input) {
  const budget = Math.max(Number(input.estimatedInitialBudget) || 500000, 100000);
  const currency = input.currency || 'INR';
  const monthlyOpCost = Math.round(budget * 0.14);

  const months = Array.from({ length: 12 }, (_, idx) => {
    const m = idx + 1;
    const scale = Math.pow(m, 1.35);
    return {
      month: `M${m}`,
      conservative: Math.round(monthlyOpCost * 0.12 * scale),
      base: Math.round(monthlyOpCost * 0.22 * scale),
      optimistic: Math.round(monthlyOpCost * 0.36 * scale),
      operatingCost: Math.round(monthlyOpCost * (1 + idx * 0.04)),
    };
  });

  const demoTag = '[DEMO MODE SAMPLE] ';

  const slides = REQUIRED_SLIDE_TOPICS.map((sectionType, i) => ({
    slideNumber: i + 1,
    sectionType,
    title:
      i === 0
        ? input.title
        : `${sectionType}: ${input.title}`,
    subtitle:
      i === 0
        ? `${demoTag}Investor Pitch Preview • ${input.industry} • ${input.targetLocation}`
        : `${demoTag}Illustrative ${sectionType.toLowerCase()} snapshot tailored for ${input.targetUserType}`,
    keyPoints: [
      `${demoTag}Focused on ${input.industry} users in ${input.targetLocation}.`,
      i === 1
        ? input.problemStatement.slice(0, 180)
        : i === 2
        ? input.ideaDescription.slice(0, 180)
        : `Anchored to an initial planning budget of ${currency} ${budget.toLocaleString('en-IN')}.`,
      'Replace demo mode with a live GEMINI_API_KEY in server/.env for bespoke AI analysis.',
    ],
    speakerNotes: `${demoTag}Walk investors through how ${input.title} addresses the core pain point and validates demand before scaling spend.`,
    metricHighlight: {
      label: i === 9 ? 'Illustrative M12 Base' : i === 0 ? 'Feasibility' : 'Currency',
      value:
        i === 9
          ? `${currency} ${months[11].base.toLocaleString('en-IN')}`
          : i === 0
          ? '72 / 100'
          : currency,
      isIllustrative: true,
    },
  }));

  return {
    analyzer: {
      executiveSummary: `${demoTag}${input.title} targets ${input.targetUserType} in ${input.targetLocation} within the ${input.industry} sector. This structured sample demonstrates the full PitchCraft AI output schema because ENABLE_DEMO_MODE=true and GEMINI_API_KEY is not configured.`,
      problemEvaluation: `${demoTag}The stated problem ("${input.problemStatement.slice(0, 120)}...") indicates a clear workflow friction worth validating through 15–20 structured discovery interviews.`,
      solutionEvaluation: `${demoTag}A phased MVP focusing on the single highest-value workflow will keep burn disciplined relative to the ${currency} ${budget.toLocaleString('en-IN')} initial budget.`,
      feasibilityAssessment: `${demoTag}Feasible as a lean pilot in ${input.targetLocation} assuming low-cost digital validation and rapid feedback loops before full-scale engineering.`,
      innovationAssessment: `${demoTag}Differentiation will hinge on domain-specific UX, trust, and localized execution rather than novelty alone.`,
      strengths: [
        'Clear problem-first framing anchored to a defined target user group.',
        'Capital-conscious starting budget suitable for a focused MVP.',
        `Strong alignment with digital adoption trends in ${input.industry}.`,
      ],
      weaknesses: [
        'Requires primary customer validation to confirm willingness to pay.',
        'Distribution and trust-building may require longer initial cycles.',
        'Demo mode output is illustrative — connect Gemini for custom analysis.',
      ],
      improvementSuggestions: [
        'Run a concierge or no-code pilot with 10 early adopters in Weeks 1–3.',
        'Measure one north-star activation metric before adding secondary features.',
        'Stress-test unit economics against realistic customer acquisition costs.',
      ],
      feasibilityScore: 72,
      scoringCriteria: [
        {
          criterion: 'Problem Severity & Urgency',
          weight: 20,
          score: 76,
          rationale: `${demoTag}Addresses an identifiable recurring pain point.`,
        },
        {
          criterion: 'Market Demand & Timing',
          weight: 20,
          score: 74,
          rationale: `${demoTag}Favorable digital adoption in ${input.targetLocation}.`,
        },
        {
          criterion: 'Business Model Viability',
          weight: 20,
          score: 70,
          rationale: `${demoTag}Pricing sensitivity needs live pilot testing.`,
        },
        {
          criterion: 'Technical & Operational Feasibility',
          weight: 20,
          score: 75,
          rationale: `${demoTag}Can start with a lean MVP using off-the-shelf cloud tools.`,
        },
        {
          criterion: 'Differentiation & Defensibility',
          weight: 20,
          score: 65,
          rationale: `${demoTag}Needs strong workflow lock-in or community moat over time.`,
        },
      ],
    },
    targetAudience: {
      primaryAudience: `${demoTag}${input.targetUserType} located in ${input.targetLocation} who experience the core problem weekly.`,
      secondaryAudience: `${demoTag}Adjacent decision-makers, team leads, or partners who influence adoption and renewals.`,
      demographics: [
        `Urban & semi-urban digitally active users in ${input.targetLocation}`,
        'Early adopters comfortable with mobile-first / web SaaS workflows',
        'Value-conscious buyers comparing speed, reliability, and cost',
      ],
      coreNeeds: [
        'Faster, simpler resolution of the core pain point',
        'Transparent pricing and low onboarding friction',
        'Reliable support and measurable outcomes',
      ],
      painPoints: [
        'Fragmented manual tools causing wasted time and errors',
        'Lack of tailored solutions built for local workflows',
        'High switching risk with bloated legacy alternatives',
      ],
      behaviorAssumptions: [
        'Users discover solutions through peers, search, and short-form video',
        'Trust rises sharply after a risk-free trial or live demo',
      ],
      segments: [
        {
          name: 'Early Adopter Core',
          description: 'Acute pain point sufferers willing to test an MVP immediately.',
          priority: 'Primary',
        },
        {
          name: 'Cost-Sensitive Mainstream',
          description: 'Wait for proof points, testimonials, and clear ROI.',
          priority: 'Secondary',
        },
        {
          name: 'Enterprise / Institutional Partners',
          description: 'Higher contract value with longer sales and compliance cycles.',
          priority: 'Niche',
        },
      ],
      acquisitionChannels: [
        'Targeted content & SEO answering high-intent problem queries',
        'Founder-led outbound and community referrals',
        'Strategic partnerships with adjacent service providers',
      ],
    },
    businessModel: {
      primaryModel: 'Hybrid SaaS / Subscription',
      rationale: `${demoTag}Combining a low-friction entry tier with paid recurring plans balances adoption speed and predictable revenue.`,
      recommendedModels: [
        {
          model: 'Subscription / SaaS',
          suitability: 'High',
          fitScore: 86,
          rationale: 'Builds predictable recurring cash flow and aligns with ongoing value.',
        },
        {
          model: 'Freemium',
          suitability: 'Medium',
          fitScore: 72,
          rationale: 'Lowers barrier to try, though conversion rates require careful tracking.',
        },
        {
          model: 'B2B Partnerships',
          suitability: 'High',
          fitScore: 78,
          rationale: 'Accelerates distribution through established trust networks.',
        },
        {
          model: 'Commission / Marketplace',
          suitability: 'Low',
          fitScore: 54,
          rationale: 'Creates chicken-and-egg liquidity challenges at early MVP stage.',
        },
      ],
    },
    revenueModel: {
      primaryStreams: [
        {
          name: 'Core Monthly / Annual Subscription',
          description: 'Tiered access to core workflow, analytics, and automation features.',
          pricingApproach: 'Value-based tiered pricing with annual discount incentive.',
        },
      ],
      secondaryStreams: [
        {
          name: 'Onboarding & Premium Add-ons',
          description: 'Optional setup assistance, integrations, or usage-based overages.',
          pricingApproach: 'One-time fee or pay-as-you-grow consumption add-on.',
        },
      ],
      monetizationStrategy: `${demoTag}Launch with one clear paid tier after validating value with pilot users, then introduce expansion tiers tied to usage or team seats.`,
      costCategories: [
        'Product engineering & cloud infrastructure',
        'Customer acquisition & performance marketing',
        'Customer support & onboarding operations',
        'Legal, accounting & compliance overhead',
      ],
      revenueScenarios: [
        {
          scenario: 'Conservative',
          monthlyEstimateLabel: `${currency} ${months[11].conservative.toLocaleString('en-IN')} / mo by M12`,
          assumption: 'Slow organic word-of-mouth growth with higher initial churn.',
        },
        {
          scenario: 'Base',
          monthlyEstimateLabel: `${currency} ${months[11].base.toLocaleString('en-IN')} / mo by M12`,
          assumption: 'Consistent monthly pilot conversions and steady retention.',
        },
        {
          scenario: 'Optimistic',
          monthlyEstimateLabel: `${currency} ${months[11].optimistic.toLocaleString('en-IN')} / mo by M12`,
          assumption: 'Strong referral loop plus 1–2 early distribution partnerships.',
        },
      ],
      keyAssumptions: [
        'Illustrative estimates only — validate price points via customer interviews.',
        'Assumes disciplined burn aligned with stated initial budget.',
      ],
    },
    swot: {
      strengths: [
        'Focused problem definition targeting a clear user persona.',
        'Agile MVP approach enables fast iteration based on real feedback.',
        'Lean starting budget encourages capital-efficient decision making.',
      ],
      weaknesses: [
        'Unvalidated willingness-to-pay and retention benchmarks.',
        'Limited initial brand awareness and distribution footprint.',
        'Small founding team bandwidth across product and growth.',
      ],
      opportunities: [
        `Rising smartphone and SaaS adoption across ${input.targetLocation}.`,
        'Underserved mid-tier and localized workflow niches.',
        'Strategic channel partnerships to lower customer acquisition cost.',
      ],
      threats: [
        'Incumbent players adding overlapping features quickly.',
        'Price sensitivity delaying paid plan upgrades.',
        'Regulatory or platform policy shifts affecting core workflows.',
      ],
    },
    competitorAnalysis: {
      positioningOverview: `${demoTag}The landscape consists of generic manual workflows, broad horizontal tools, and specialized category incumbents. No real pricing or proprietary statistics are asserted.`,
      methodologyNote:
        'Every competitor is tagged with sourceType ("known_example" or "hypothetical_archetype"). No fabricated company stats or pricing are included.',
      competitors: [
        {
          name: 'Legacy Manual / Spreadsheet Workflow',
          type: 'indirect',
          sourceType: 'hypothetical_archetype',
          overview: 'DIY spreadsheets, messaging apps, and manual tracking used today.',
          strengths: ['Zero upfront software cost', 'Highly familiar to non-technical users'],
          weaknesses: ['Error-prone and time-consuming', 'No automation or analytics'],
          differentiationOpportunity: 'Replace scattered steps with one guided, automated flow.',
          marketPositioning: 'Status quo low-cost alternative.',
        },
        {
          name: 'Broad Horizontal SaaS Incumbent',
          type: 'indirect',
          sourceType: 'hypothetical_archetype',
          overview: 'Multi-purpose platforms serving many industries with generic templates.',
          strengths: ['Strong brand trust', 'Broad integration ecosystems'],
          weaknesses: ['Over-complex setup', 'Poor localization for niche workflows'],
          differentiationOpportunity: 'Deliver opinionated simplicity tailored to the target user.',
          marketPositioning: 'Enterprise-grade generalist.',
        },
        {
          name: `Regional ${input.industry} Specialist Archetype`,
          type: 'direct',
          sourceType: 'hypothetical_archetype',
          overview: 'Focused startup archetype targeting overlapping customer pain points.',
          strengths: ['Category focus', 'Faster local support cycles'],
          weaknesses: ['Feature gaps in analytics or workflow depth', 'Inconsistent UX polish'],
          differentiationOpportunity: 'Win on speed-to-value, UX clarity, and customer trust.',
          marketPositioning: 'Mid-market vertical challenger.',
        },
      ],
      differentiationOpportunities: [
        'Own the fastest onboarding experience from signup to first value.',
        `Design specifically for ${input.targetLocation} workflows and pricing expectations.`,
        'Provide transparent insights and actionable recommendations instead of raw data.',
      ],
    },
    marketOpportunity: {
      isIllustrativeEstimate: true,
      disclaimer:
        'DEMO MODE ILLUSTRATIVE ESTIMATE: Qualitative planning framing only. Validate market sizing with primary research and credible industry filings.',
      problemOverview: `${demoTag}Customers in ${input.industry} face persistent friction solving "${input.problemStatement.slice(0, 120)}".`,
      demandIndicators: [
        'Recurring manual workarounds signaling unmet workflow demand.',
        `Increasing comfort with cloud-first tools across ${input.targetLocation}.`,
        'Growing search interest for automation and time-saving solutions.',
      ],
      industryOpportunities: [
        'Vertical specialization beats generic horizontal tools on adoption.',
        'Mobile-responsive UX unlocks broader reach outside metro hubs.',
      ],
      marketEntryOpportunities: [
        'Start with a tight niche wedge to dominate word-of-mouth first.',
        'Partner with communities, incubators, or trade associations for pilot cohorts.',
      ],
      barriersToEntry: [
        'Building initial user trust and credible case studies.',
        'Achieving sustainable CAC-to-LTV ratios early.',
        'Compliance, privacy, and payment reliability expectations.',
      ],
    },
    uvp: {
      mainUvp: `${demoTag}Help ${input.targetUserType} overcome core ${input.industry} friction in a fraction of the time—without bloated tools or steep learning curves.`,
      customerBenefits: [
        'Saves hours of repetitive manual effort each week.',
        'Clear, actionable workflow tailored to local requirements.',
        'Transparent pricing that scales alongside measurable outcomes.',
      ],
      differentiationStrategy: `${demoTag}Combine deep vertical focus, rapid onboarding, and trustworthy UX rather than competing on raw feature sprawl.`,
      competitivePositioning: `${demoTag}Position as the practical, modern specialist between messy spreadsheets and complex enterprise suites.`,
      brandPositioningStatement: `For ${input.targetUserType} in ${input.targetLocation} who struggle with ${input.industry} inefficiencies, ${input.title} is the focused platform that delivers immediate clarity and execution.`,
    },
    marketingStrategy: {
      digital: [
        'High-intent SEO landing pages addressing specific pain-point keywords.',
        'Tightly scoped search ads only after landing page conversion is validated.',
      ],
      socialMedia: [
        'Founder build-in-public updates and short problem/solution explainers.',
        'Customer proof snippets showcasing before-and-after workflows.',
      ],
      contentMarketing: [
        'Actionable checklists, templates, and micro-guides for early adopters.',
        'Monthly insight digests highlighting practical industry benchmarks.',
      ],
      customerAcquisition: [
        'Direct outreach to 50 targeted pilot candidates with a concierge offer.',
        'Referral incentives rewarding early users for peer introductions.',
      ],
      partnerships: [
        'Co-marketed workshops with complementary tools or local associations.',
        'Integration tie-ins with widely used communication and payment platforms.',
      ],
      launchCampaigns: [
        'Closed beta waitlist campaign highlighting exclusive founder support.',
        'Public MVP launch day with interactive product walkthrough.',
      ],
    },
    implementationRoadmap: [
      {
        phase: 'Idea Validation',
        timeline: 'Weeks 1–2',
        objective: 'Confirm problem urgency before writing production code.',
        tasks: [
          'Conduct 15–20 structured discovery interviews.',
          'Draft problem/solution hypothesis sheet.',
          'Collect waitlist or soft-intent commitments.',
        ],
        milestone: 'At least 5 interviewees request early pilot access.',
      },
      {
        phase: 'Market Research',
        timeline: 'Weeks 3–4',
        objective: 'Map existing alternatives and pricing expectations.',
        tasks: [
          'Document direct and indirect competitor workflows.',
          'Test preliminary pricing tiers with target users.',
          'Identify top compliance or privacy constraints.',
        ],
        milestone: 'Clear wedge positioning and MVP scope lock.',
      },
      {
        phase: 'MVP Development',
        timeline: 'Weeks 5–10',
        objective: 'Ship the smallest reliable product solving the core pain point.',
        tasks: [
          'Build core auth, primary workflow, and feedback capture.',
          'Instrument activation and retention analytics.',
          'Run internal QA and usability sessions.',
        ],
        milestone: 'Working MVP ready for closed beta users.',
      },
      {
        phase: 'Initial Customer Acquisition',
        timeline: 'Weeks 11–13',
        objective: 'Onboard first pilot cohort with hands-on support.',
        tasks: [
          'Invite waitlist members in small batches.',
          'Resolve top onboarding friction points weekly.',
          'Capture early qualitative testimonials.',
        ],
        milestone: 'First 15–25 active pilot users onboarded.',
      },
      {
        phase: 'Product Launch',
        timeline: 'Weeks 14–16',
        objective: 'Release publicly with clear positioning and proof points.',
        tasks: [
          'Publish updated landing page and demo walkthrough.',
          'Run coordinated community and social launch.',
          'Enable clear paid plan checkout or lead capture.',
        ],
        milestone: 'Public v1 live with first paying customers.',
      },
      {
        phase: 'Feedback Collection',
        timeline: 'Weeks 17–20',
        objective: 'Strengthen retention using real usage behavior.',
        tasks: [
          'Review churn reasons and feature drop-offs.',
          'Ship high-impact reliability and UX upgrades.',
          'Establish monthly NPS / user check-in cadence.',
        ],
        milestone: 'Repeatable activation and improving retention trend.',
      },
      {
        phase: 'Growth Planning',
        timeline: 'Weeks 21–24',
        objective: 'Scale winning channels sustainably.',
        tasks: [
          'Double down on top 1–2 acquisition channels.',
          'Pilot strategic distribution partnerships.',
          'Prepare 12-month financial update and hiring plan.',
        ],
        milestone: 'Validated growth playbook with positive unit economics path.',
      },
    ],
    financialProjections: {
      currency,
      disclaimer: `DEMO MODE ILLUSTRATIVE ESTIMATES ONLY: All numbers are sample planning projections in ${currency} scaled from your ${currency} ${budget.toLocaleString('en-IN')} initial budget. Do not treat as audited financial forecasts.`,
      initialInvestmentCategories: [
        {
          category: 'MVP Product & Engineering',
          estimatedAmount: Math.round(budget * 0.42),
          notes: 'Core platform build, design, and QA testing.',
        },
        {
          category: 'Validation & Go-to-Market',
          estimatedAmount: Math.round(budget * 0.23),
          notes: 'Pilot campaigns, content, and early user acquisition.',
        },
        {
          category: 'Cloud, Tools & Compliance',
          estimatedAmount: Math.round(budget * 0.15),
          notes: 'Hosting, database, domains, legal registration.',
        },
        {
          category: 'Contingency Buffer',
          estimatedAmount: Math.round(budget * 0.2),
          notes: 'Unforeseen iteration and runway buffer.',
        },
      ],
      monthlyOperationalCosts: [
        {
          category: 'Cloud & AI / API Services',
          estimatedAmount: Math.round(monthlyOpCost * 0.22),
          notes: 'Database, compute, analytics, and API usage.',
        },
        {
          category: 'Marketing & Growth',
          estimatedAmount: Math.round(monthlyOpCost * 0.35),
          notes: 'Content, ads testing, and community campaigns.',
        },
        {
          category: 'Team & Support Operations',
          estimatedAmount: Math.round(monthlyOpCost * 0.33),
          notes: 'Core stipends, contractors, customer support.',
        },
        {
          category: 'Admin & Miscellaneous',
          estimatedAmount: Math.round(monthlyOpCost * 0.1),
          notes: 'Accounting, payment gateway fees, SaaS tools.',
        },
      ],
      monthlyRevenueScenarios: months,
      breakEvenExplanation: `${demoTag}Under the Base scenario, monthly revenue approaches illustrative operating costs around Months 7–10 depending on actual pricing, churn, and acquisition efficiency.`,
      financialRisks: [
        'Longer-than-expected sales cycles or slow pilot-to-paid conversion.',
        'Higher customer acquisition cost eroding early unit margins.',
        'Scope creep extending initial MVP runway requirements.',
      ],
    },
    pitchDeck: {
      deckTitle: `${input.title} — Investor Pitch Deck (Demo Sample)`,
      slides,
    },
  };
}

export function buildDemoPitchDeck(plan) {
  return buildDemoBusinessPlan({
    title: plan.title,
    ideaDescription: plan.idea_description,
    problemStatement: plan.problem_statement,
    industry: plan.industry,
    targetLocation: plan.target_location,
    currency: plan.currency,
    targetUserType: plan.target_user_type || 'target customers',
    estimatedInitialBudget: plan.estimated_initial_budget || 500000,
    additionalContext: plan.additional_context || '',
    generationMode: plan.generation_mode || 'full',
  }).pitchDeck;
}
