import {
  type BusinessDraft, type BusinessModel, businessChecklist, businessPlanFields, businessPlanIssues,
  businessMoneyFields, businessVolumeFields, businessModelLimitations, buildBusinessModel, readBusinessDraft,
} from "./business-kit.ts";
import { type ArchiveFile, buildTextArchive } from "./zip-archive.ts";

// Fixed row labels and validated numeric values only. User-supplied text is
// kept in plain text/JSON, never interpolated into spreadsheet cells.
function csv(rows: readonly (readonly (string | number)[])[]): string {
  return `${rows.map((row) => row.map((value) => String(value).includes(",") ? `"${String(value).replaceAll('"', '""')}"` : String(value)).join(",")).join("\r\n")}\r\n`;
}
const money = (minor: number) => (minor / 100).toFixed(2);
const missing = "Not recorded";

function businessPlan(draft: BusinessDraft): string {
  return [
    "BUSINESS LAUNCH KIT — WORKING PLAN", "",
    ...businessPlanFields.flatMap((field) => [field.label.toUpperCase(), draft.plan[field.id].trim() || missing, ""]),
    "LAUNCH CHECKLIST (self-reported, not verified)",
    ...businessChecklist.map((task) => `[${draft.completed.includes(task.id) ? "x" : " "}] ${task.phase}: ${task.title}`),
    "", "FINANCIAL MODEL", businessModelLimitations,
    "", "Use the financial CSVs to inspect scenario estimates and cash balances. Record actual evidence and revise the plan before making commitments.",
  ].join("\n");
}

function modelFiles(model: BusinessModel): ArchiveFile[] {
  const { currency, assumptions, scenarios } = model;
  return [
    { name: "financial-assumptions.csv", text: csv([
      ["Assumption", "Value", "Unit"],
      ...businessMoneyFields.map((field) => [field.label, money(assumptions[field.id]), currency]),
      ...businessVolumeFields.map((field) => [field.label, assumptions[field.id], "units"]),
      ["Contribution per unit", money(model.contributionPerUnit), currency],
      ["Monthly break-even units", model.breakEvenUnits ?? "Not attainable with positive unit sales", "units"],
      ["Period", 12, "months"],
    ]) },
    { name: "scenario-summary.csv", text: csv([
      ["Scenario", "Currency", "Monthly units", "Monthly revenue", "Monthly variable cost", "Monthly fixed cost", "Monthly operating result", "Annual revenue", "Annual operating result", "Minimum modeled starting cash", "Additional modeled cash gap", "Closing cash month 12", "First cash shortfall month (0=startup)"],
      ...scenarios.map((scenario) => [scenario.id, currency, scenario.units, money(scenario.monthlySales), money(scenario.monthlyVariableExpenses), money(scenario.monthlyFixedExpenses), money(scenario.monthlyResult), money(scenario.annualSales), money(scenario.annualResult), money(scenario.minimumStartingCash), money(scenario.additionalCashNeeded), money(scenario.closingCash), scenario.firstMonthCashShortfall ?? "None"]),
    ]) },
    { name: "cash-flow.csv", text: csv([
      ["Scenario", "Currency", "Month", "Opening cash", "Sales collected", "Variable expenses paid", "Fixed expenses paid", "Startup costs paid", "Closing cash"],
      ...scenarios.flatMap((scenario) => [
        [scenario.id, currency, 0, money(assumptions.availableCash), "0.00", "0.00", "0.00", money(assumptions.startupCost), money(assumptions.availableCash - assumptions.startupCost)],
        ...scenario.months.map((month) => [scenario.id, currency, month.month, money(month.openingCash), money(month.sales), money(month.variableExpenses), money(month.fixedExpenses), "0.00", money(month.closingCash)]),
      ]),
    ]) },
  ];
}

export function businessPackageFiles(raw: BusinessDraft): ArchiveFile[] {
  const draft = readBusinessDraft(raw);
  if (!draft || businessPlanIssues(draft).length) throw new Error("Complete the business plan before exporting.");
  const model = buildBusinessModel(draft);
  if (!model) throw new Error("Complete the financial assumptions before exporting.");
  return [
    { name: "business-plan.txt", text: businessPlan(draft) },
    ...modelFiles(model),
    { name: "launch-checklist.csv", text: csv([["Phase", "Task", "Self-reported status"], ...businessChecklist.map((task) => [task.phase, task.title, draft.completed.includes(task.id) ? "Complete" : "Open"])]) },
    { name: "project.json", text: `${JSON.stringify(draft, null, 2)}\n` },
    { name: "README.md", text: [
      "# Business Launch Kit", "", "An editable working plan and scenario calculation based on your inputs. No account, hosting or payment required.", "",
      "## Open and use", "Extract the ZIP. Read business-plan.txt in any text editor. Open the financial and checklist CSVs in LibreOffice Calc, Excel or another CSV-compatible tool. Columns contain values, not live spreadsheet formulas. Reopen project.json in the Business Launch Kit to change assumptions and recalculate all outputs.", "",
      "## Model boundaries", businessModelLimitations, "",
      "Keep the package private unless you intentionally disclose it. The checklist is self-reported and does not establish compliance, demand or readiness. This kit provides no financing, business registration, tax filing, legal advice, payment processing or guaranteed business outcome.", "",
      "The starter is intended for free personal or client-project preparation. Confirm published usage/licensing terms before redistributing the kit as a product.",
    ].join("\n") },
  ];
}

export function buildBusinessArchive(draft: BusinessDraft): Uint8Array<ArrayBuffer> {
  return buildTextArchive(businessPackageFiles(draft));
}
