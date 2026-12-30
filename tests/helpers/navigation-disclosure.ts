import type { Locator, Page } from "@playwright/test";

/**
 * Native HTML summary controls do not have a uniform implicit ARIA role
 * across browsers and role-query implementations. Locate the actual summary
 * by its visible label, not by an assumed button role. Keep native disclosure
 * semantics intact and exercise keyboard interaction and open state in tests.
 */
export function navigationDisclosure(scope: Locator | Page, label: string) {
  return scope.locator(`summary.ej-nav-section-trigger:visible:has(> span:visible:text-is(${JSON.stringify(label)}))`);
}
