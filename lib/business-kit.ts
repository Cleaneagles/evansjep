export const businessKitVersion = 1;
export const businessCurrencies = ["NGN", "USD", "GBP", "EUR"] as const;
export type BusinessCurrency = (typeof businessCurrencies)[number];

export const businessPlanFields = [
  { id: "name", label: "Business or project name", max: 100, required: true, hint: "A working name is enough." },
  { id: "audience", label: "Target customer", max: 600, required: true, hint: "Who has the need and can make a purchasing decision?" },
  { id: "problem", label: "Customer problem", max: 1000, required: true, hint: "Describe the specific problem, including when and why it matters." },
  { id: "offer", label: "Proposed offer", max: 1000, required: true, hint: "What will you deliver, in what form, and what is excluded?" },
  { id: "alternatives", label: "Existing alternatives", max: 1000, required: false, hint: "What do customers use instead? Note actual observations and sources." },
  { id: "evidence", label: "Evidence collected", max: 1500, required: false, hint: "Summarize observations, interviews or tests. Leave blank if none yet." },
  { id: "assumptions", label: "Unverified assumptions and risks", max: 1500, required: false, hint: "What must be true about demand, pricing, suppliers and delivery?" },
  { id: "channel", label: "Customer acquisition and delivery", max: 1000, required: true, hint: "How will customers find, buy and receive the offer?" },
  { id: "experiment", label: "First validation experiment", max: 1000, required: true, hint: "Choose one small, lawful test with limited time and cost." },
  { id: "success", label: "Success measure and decision rule", max: 1000, required: true, hint: "Define what you will measure, when to review it, and what makes you continue, revise or stop." },
] as const;
export type BusinessTextKey = (typeof businessPlanFields)[number]["id"];

export const businessMoneyFields = [
  { id: "price", label: "Selling price per unit", hint: "Use the amount the business receives for one sale, excluding tax collected on behalf of others." },
  { id: "variableCost", label: "Variable cost per unit", hint: "Direct materials, delivery, fees or other costs incurred per sale." },
  { id: "fixedCost", label: "Monthly fixed costs", hint: "Rent, tools, salaries and other recurring costs that do not depend on sales volume." },
  { id: "startupCost", label: "One-time startup costs", hint: "Setup, equipment, initial expenses or other upfront outflows." },
  { id: "availableCash", label: "Starting cash available", hint: "Cash actually allocated to the business before startup expenses; do not enter account details." },
] as const;
export const businessVolumeFields = [
  { id: "lowUnits", label: "Low monthly sales (units)" },
  { id: "baseUnits", label: "Base monthly sales (units)" },
  { id: "highUnits", label: "High monthly sales (units)" },
] as const;
export type BusinessMoneyKey = (typeof businessMoneyFields)[number]["id"];
export type BusinessVolumeKey = (typeof businessVolumeFields)[number]["id"];
export type BusinessNumericKey = BusinessMoneyKey | BusinessVolumeKey;

export const businessChecklist = [
  { id: "customer", phase: "Validate", title: "Speak to potential customers and record the evidence" },
  { id: "alternatives", phase: "Validate", title: "Compare actual alternatives and competing offers" },
  { id: "offer", phase: "Prepare", title: "Define the first offer, price and delivery boundaries" },
  { id: "costs", phase: "Prepare", title: "Obtain real cost estimates, supplier terms and lead times" },
  { id: "cash", phase: "Prepare", title: "Confirm cash availability and realistic payment timing" },
  { id: "obligations", phase: "Prepare", title: "Check applicable local registration, tax, consumer and licensing obligations with qualified sources" },
  { id: "channel", phase: "Launch", title: "Prepare a working contact, selling and delivery channel" },
  { id: "process", phase: "Launch", title: "Document order handling, customer support and issue resolution" },
  { id: "experiment", phase: "Launch", title: "Define a bounded test, budget, success measure and review date" },
  { id: "review", phase: "Review", title: "Review actual results, costs and customer feedback before expansion" },
] as const;
export type BusinessTaskId = (typeof businessChecklist)[number]["id"];

export type BusinessDraft = {
  version: typeof businessKitVersion;
  currency: BusinessCurrency;
  plan: Record<BusinessTextKey, string>;
  numbers: Record<BusinessNumericKey, string>;
  completed: BusinessTaskId[];
};

export const businessMoneyLimit = 100_000_000;
export const businessUnitsLimit = 10_000;
export const businessProjectBytes = 100_000;

export function createBusinessDraft(): BusinessDraft {
  return {
    version: businessKitVersion, currency: "NGN",
    plan: { name: "", audience: "", problem: "", offer: "", alternatives: "", evidence: "", assumptions: "", channel: "", experiment: "", success: "" },
    numbers: { price: "", variableCost: "", fixedCost: "", startupCost: "", availableCash: "", lowUnits: "", baseUnits: "", highUnits: "" },
    completed: [],
  };
}

function safeText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.length <= max && !Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return code === 127 || (code < 32 && ![9, 10, 13].includes(code));
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function parseBusinessMoney(value: string): number | undefined {
  if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(value)) return undefined;
  const [whole, fraction = ""] = value.split(".");
  const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return minor <= businessMoneyLimit * 100 ? minor : undefined;
}

export function parseBusinessUnits(value: string): number | undefined {
  if (!/^\d{1,5}$/.test(value)) return undefined;
  const units = Number(value);
  return units <= businessUnitsLimit ? units : undefined;
}

// JSON import reconstructs only known keys. Blank and partially entered numeric
// fields may be saved, but cannot produce calculated output until valid.
export function readBusinessDraft(raw: unknown): BusinessDraft | undefined {
  if (!isRecord(raw) || raw.version !== businessKitVersion || !businessCurrencies.some((value) => value === raw.currency) ||
    !isRecord(raw.plan) || !isRecord(raw.numbers) || !Array.isArray(raw.completed)) return undefined;
  const draft = createBusinessDraft();
  draft.currency = raw.currency as BusinessCurrency;
  for (const field of businessPlanFields) {
    const value = raw.plan[field.id];
    if (!safeText(value, field.max)) return undefined;
    draft.plan[field.id] = value;
  }
  for (const field of [...businessMoneyFields, ...businessVolumeFields]) {
    const value = raw.numbers[field.id];
    if (!safeText(value, 16)) return undefined;
    draft.numbers[field.id] = value;
  }
  if (raw.completed.length > businessChecklist.length || new Set(raw.completed).size !== raw.completed.length) return undefined;
  for (const id of raw.completed) {
    const task = businessChecklist.find((item) => item.id === id);
    if (!task) return undefined;
    draft.completed.push(task.id);
  }
  return draft;
}

export type BusinessAssumptions = {
  price: number; variableCost: number; fixedCost: number; startupCost: number; availableCash: number;
  lowUnits: number; baseUnits: number; highUnits: number;
};
export type ScenarioId = "low" | "base" | "high";
export type BusinessCashMonth = { month: number; openingCash: number; sales: number; variableExpenses: number; fixedExpenses: number; closingCash: number };
export type BusinessScenario = {
  id: ScenarioId; units: number; monthlySales: number; monthlyVariableExpenses: number; monthlyFixedExpenses: number;
  monthlyResult: number; annualSales: number; annualResult: number; firstMonthCashShortfall: number | null;
  minimumStartingCash: number; additionalCashNeeded: number; closingCash: number; months: BusinessCashMonth[];
};
export type BusinessModel = {
  currency: BusinessCurrency; assumptions: BusinessAssumptions; contributionPerUnit: number;
  breakEvenUnits: number | null; scenarios: BusinessScenario[];
};

export function businessFinancialIssues(draft: BusinessDraft): string[] {
  const issues: string[] = [];
  for (const field of businessMoneyFields) {
    const value = parseBusinessMoney(draft.numbers[field.id]);
    if (value === undefined || (field.id === "price" && value === 0)) issues.push(`${field.label}: enter ${field.id === "price" ? "a positive" : "a non-negative"} amount, at most 100,000,000 with up to two decimal places.`);
  }
  for (const field of businessVolumeFields) {
    if (parseBusinessUnits(draft.numbers[field.id]) === undefined) issues.push(`${field.label}: enter a whole number from 0 to 10,000.`);
  }
  const low = parseBusinessUnits(draft.numbers.lowUnits);
  const base = parseBusinessUnits(draft.numbers.baseUnits);
  const high = parseBusinessUnits(draft.numbers.highUnits);
  if (low !== undefined && base !== undefined && high !== undefined && (low > base || base > high)) issues.push("Monthly sales must be ordered low ≤ base ≤ high.");
  return issues;
}

export function businessPlanIssues(draft: BusinessDraft): string[] {
  return businessPlanFields.flatMap((field) => field.required && !draft.plan[field.id].trim() ? [`${field.label}: complete this field.`] : []);
}

export function buildBusinessModel(raw: BusinessDraft): BusinessModel | undefined {
  const draft = readBusinessDraft(raw);
  if (!draft || businessFinancialIssues(draft).length) return undefined;
  const { price = 0, variableCost = 0, fixedCost = 0, startupCost = 0, availableCash = 0 } = Object.fromEntries(businessMoneyFields.map(({ id }) => [id, parseBusinessMoney(draft.numbers[id])]));
  const { lowUnits = 0, baseUnits = 0, highUnits = 0 } = Object.fromEntries(businessVolumeFields.map(({ id }) => [id, parseBusinessUnits(draft.numbers[id])]));
  const assumptions = { price, variableCost, fixedCost, startupCost, availableCash, lowUnits, baseUnits, highUnits };
  const contributionPerUnit = price - variableCost;
  const breakEvenUnits = contributionPerUnit > 0 ? Math.ceil(fixedCost / contributionPerUnit) : null;
  const volumes = [{ id: "low", units: lowUnits }, { id: "base", units: baseUnits }, { id: "high", units: highUnits }] as const;
  const scenarios = volumes.map(({ id, units }): BusinessScenario => {
    const monthlySales = units * price;
    const monthlyVariableExpenses = units * variableCost;
    const monthlyResult = monthlySales - monthlyVariableExpenses - fixedCost;
    const afterStartup = availableCash - startupCost;
    const minimumStartingCash = startupCost + Math.max(0, -monthlyResult * 12);
    const additionalCashNeeded = Math.max(0, minimumStartingCash - availableCash);
    let firstMonthCashShortfall: number | null = afterStartup < 0 ? 0 : null;
    let balance = afterStartup;
    const months = Array.from({ length: 12 }, (_, index): BusinessCashMonth => {
      const openingCash = balance;
      balance += monthlyResult;
      if (balance < 0 && firstMonthCashShortfall === null) firstMonthCashShortfall = index + 1;
      return { month: index + 1, openingCash, sales: monthlySales, variableExpenses: monthlyVariableExpenses, fixedExpenses: fixedCost, closingCash: balance };
    });
    return { id, units, monthlySales, monthlyVariableExpenses, monthlyFixedExpenses: fixedCost, monthlyResult, annualSales: monthlySales * 12, annualResult: monthlyResult * 12, firstMonthCashShortfall, minimumStartingCash, additionalCashNeeded, closingCash: balance, months };
  });
  return { currency: draft.currency, assumptions, contributionPerUnit, breakEvenUnits, scenarios };
}

export function formatBusinessMoney(minor: number, currency: BusinessCurrency): string {
  return new Intl.NumberFormat("en", { style: "currency", currency, currencyDisplay: "code", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(minor / 100);
}

export function businessFileName(draft: BusinessDraft): string {
  return draft.plan.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48).replace(/-+$/g, "") || "business";
}

export const businessModelLimitations = "This is a simplified 12-month cash planning model, not a forecast or accounting statement. It models one offer at constant price, costs and monthly volume, immediate collection and payment, and subtracts startup costs before month 1. Taxes, financing, interest, payment delays, working capital timing, capital replacement, seasonal variation and withdrawals are excluded unless explicitly reflected in the supplied cost assumptions. Negative balances indicate a modeled gap, not an instruction to borrow. Confirm real prices, demand, costs, obligations and cash timing independently before committing money.";
