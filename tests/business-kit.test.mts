import assert from "node:assert/strict";
import test from "node:test";
import {
  businessChecklist, businessFinancialIssues, businessPlanIssues, buildBusinessModel, createBusinessDraft,
  parseBusinessMoney, parseBusinessUnits, readBusinessDraft, businessFileName,
} from "../lib/business-kit.ts";
import { buildBusinessArchive, businessPackageFiles } from "../lib/business-kit-archive.ts";
import { buildTextArchive } from "../lib/zip-archive.ts";

function completeDraft() {
  const draft = createBusinessDraft();
  draft.plan = {
    name: "North Studio", audience: "Independent local retailers", problem: "Product information is difficult to maintain",
    offer: "Prepare a small product catalogue", alternatives: "Manual messaging", evidence: "",
    assumptions: "Customer demand remains unverified", channel: "A direct enquiry and agreed delivery",
    experiment: "Discuss a bounded prototype with potential customers", success: "Record outcomes and review before expanding",
  };
  draft.numbers = { price: "10000", variableCost: "4000", fixedCost: "60000", startupCost: "50000", availableCash: "100000", lowUnits: "5", baseUnits: "10", highUnits: "15" };
  draft.completed = ["customer"];
  return draft;
}

test("empty drafts have no invented estimates and may be saved without producing a model", () => {
  const draft = createBusinessDraft();
  assert.equal(draft.currency, "NGN");
  assert.deepEqual(readBusinessDraft(draft), draft);
  assert.equal(buildBusinessModel(draft), undefined);
  assert.equal(businessFinancialIssues(draft).length, 8);
  assert.equal(businessPlanIssues(draft).length, 7);
  assert.throws(() => buildBusinessArchive(draft));
});

test("money is validated and converted exactly to integer minor units", () => {
  assert.equal(parseBusinessMoney("0"), 0);
  assert.equal(parseBusinessMoney("0.1"), 10);
  assert.equal(parseBusinessMoney("0.29"), 29);
  assert.equal(parseBusinessMoney("100000000.00"), 10_000_000_000);
  for (const value of ["", "-1", "1e3", "Infinity", "1,000", " 10 ", "0.001", "100000000.01", "NaN", "1."]) assert.equal(parseBusinessMoney(value), undefined, value);
  for (const value of ["", "-1", "1.5", "10001", "1e3"]) assert.equal(parseBusinessUnits(value), undefined, value);
  assert.equal(parseBusinessUnits("10000"), 10000);
});

test("all three scenarios accurately reconcile revenue, operating result, break-even and cash", () => {
  const model = buildBusinessModel(completeDraft());
  assert.ok(model);
  assert.equal(model.contributionPerUnit, 600_000);
  assert.equal(model.breakEvenUnits, 10);
  const [low, base, high] = model.scenarios;
  assert.equal(low.monthlySales, 5_000_000);
  assert.equal(low.monthlyVariableExpenses, 2_000_000);
  assert.equal(low.monthlyFixedExpenses, 6_000_000);
  assert.equal(low.monthlyResult, -3_000_000);
  assert.equal(low.firstMonthCashShortfall, 2);
  assert.equal(low.minimumStartingCash, 41_000_000);
  assert.equal(low.additionalCashNeeded, 31_000_000);
  assert.equal(low.closingCash, -31_000_000);
  assert.equal(base.annualResult, 0);
  assert.equal(base.firstMonthCashShortfall, null);
  assert.equal(base.closingCash, 5_000_000);
  assert.equal(high.annualResult, 36_000_000);
  assert.equal(high.closingCash, 41_000_000);
  for (const scenario of model.scenarios) {
    assert.equal(scenario.months.length, 12);
    let balance = model.assumptions.availableCash - model.assumptions.startupCost;
    for (const month of scenario.months) {
      assert.equal(month.openingCash, balance);
      assert.equal(month.closingCash, balance + month.sales - month.variableExpenses - month.fixedExpenses);
      balance = month.closingCash;
    }
    assert.equal(balance, scenario.closingCash);
  }
});

test("zero volumes, unprofitable pricing, startup shortfall and fractional amounts are explicit", () => {
  const draft = completeDraft();
  draft.numbers = { price: "0.29", variableCost: "0.30", fixedCost: "0", startupCost: "1", availableCash: "0", lowUnits: "0", baseUnits: "1", highUnits: "2" };
  const model = buildBusinessModel(draft);
  assert.ok(model);
  assert.equal(model.contributionPerUnit, -1);
  assert.equal(model.breakEvenUnits, null);
  assert.equal(model.scenarios[0].firstMonthCashShortfall, 0);
  assert.equal(model.scenarios[2].monthlyResult, -2);
  assert.equal(model.scenarios[2].minimumStartingCash, 124);
  assert.equal(model.scenarios[2].additionalCashNeeded, 124);
  assert.equal(model.scenarios[2].closingCash, -124);
});

test("ordering, positive price and bounds prevent false calculated outputs", () => {
  const draft = completeDraft();
  draft.numbers.lowUnits = "20";
  assert.ok(businessFinancialIssues(draft).some((issue) => issue.includes("ordered")));
  assert.equal(buildBusinessModel(draft), undefined);
  draft.numbers.lowUnits = "5";
  draft.numbers.price = "0";
  assert.equal(buildBusinessModel(draft), undefined);
  draft.numbers.price = "100000000";
  draft.numbers.highUnits = "10000";
  const bounded = buildBusinessModel(draft);
  assert.ok(bounded);
  assert.ok(Number.isSafeInteger(bounded.scenarios[2].annualResult));
  assert.ok(Number.isSafeInteger(bounded.scenarios[2].closingCash));
});

test("JSON reconstruction rejects hostile or malformed projects and strips unknown keys", () => {
  const draft = completeDraft();
  assert.deepEqual(readBusinessDraft({ ...draft, ignored: "skip" }), draft);
  for (const invalid of [null, [], { ...draft, version: 2 }, { ...draft, currency: "BTC" }, { ...draft, plan: {} }, { ...draft, numbers: null }, { ...draft, completed: ["unknown"] }, { ...draft, completed: ["customer", "customer"] }, { ...draft, plan: { ...draft.plan, name: "a".repeat(101) } }, { ...draft, plan: { ...draft.plan, name: String.fromCharCode(0) } }]) {
    assert.equal(readBusinessDraft(invalid), undefined);
  }
  assert.equal(businessFileName(draft), "north-studio");
  assert.equal(businessFileName(createBusinessDraft()), "business");
});

test("ZIP contains seven real files with CSV snapshots, correct rows and no user-text formula interpolation", () => {
  const draft = completeDraft();
  draft.plan.name = "=1+1";
  const files = businessPackageFiles(draft);
  assert.deepEqual(files.map((file) => file.name), ["business-plan.txt", "financial-assumptions.csv", "scenario-summary.csv", "cash-flow.csv", "launch-checklist.csv", "project.json", "README.md"]);
  const content = new Map(files.map((file) => [file.name, file.text]));
  assert.deepEqual(JSON.parse(content.get("project.json") || ""), draft);
  assert.ok(content.get("business-plan.txt")?.includes("=1+1"));
  for (const file of files.filter((file) => file.name.endsWith(".csv"))) assert.ok(!file.text.includes("=1+1"));
  assert.equal(content.get("cash-flow.csv")?.trim().split("\r\n").length, 40);
  assert.equal(content.get("scenario-summary.csv")?.trim().split("\r\n").length, 4);
  assert.equal(content.get("launch-checklist.csv")?.trim().split("\r\n").length, businessChecklist.length + 1);
  assert.ok(content.get("cash-flow.csv")?.includes("base,NGN,0,100000.00,0.00,0.00,0.00,50000.00,50000.00"));
  assert.ok(content.get("scenario-summary.csv")?.includes("low,NGN,5,50000.00,20000.00,60000.00,-30000.00"));
  const bytes = Buffer.from(buildBusinessArchive(draft));
  assert.equal(bytes.readUInt32LE(0), 0x04034b50);
  assert.equal(bytes.readUInt32LE(bytes.length - 22), 0x06054b50);
  assert.equal(bytes.readUInt16LE(bytes.length - 12), 7);
  assert.deepEqual(buildBusinessArchive(draft), buildBusinessArchive(draft));
});

test("shared ZIP writer rejects traversal, duplicate names and unsupported paths", () => {
  for (const files of [[], [{ name: "../private.txt", text: "" }], [{ name: "a/b.txt", text: "" }], [{ name: "same.txt", text: "a" }, { name: "same.txt", text: "b" }]]) {
    assert.throws(() => buildTextArchive(files));
  }
});
