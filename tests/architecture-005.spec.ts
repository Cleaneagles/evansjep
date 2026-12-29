import { expect, test } from "@playwright/test";

for (const width of [320,375,390,430,768,1024,1440,1920]) {
  test(`EJ-PLATFORM-005 homepage reflows at ${width}px and retains approved copy`, async ({page}) => {
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/");
    await expect(page.getByRole("heading",{level:1,name:"Entrusted with purpose."})).toHaveCount(1);
    await expect(page.locator(".builder-hero").getByText("Rooted in Christ.",{exact:true})).toHaveCount(1);
    await expect(page.locator(".masthead-cta")).toBeVisible();
    await expect(page.locator(".ej-architecture-picture")).toHaveCount(12);
    await expect(page.locator(".cinematic-toggle")).toHaveCount(0);
    const sizes=await page.evaluate(()=>({a:document.documentElement.scrollWidth,b:document.documentElement.clientWidth}));
    expect(sizes.a).toBeLessThanOrEqual(sizes.b+1);
  });
}

test("EJ-PLATFORM-005 architectural imagery resolves to a valid image or its local fallback",async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const images=page.locator(".ej-architecture-picture img");
  await expect(images).toHaveCount(12);
  await images.evaluateAll(nodes=>nodes.forEach(node=>{(node as HTMLImageElement).loading="eager";}));
  await expect.poll(async()=>images.evaluateAll(nodes=>nodes.every(node=>(node as HTMLImageElement).complete&&(node as HTMLImageElement).naturalWidth>0)),{timeout:20000}).toBe(true);
  const sources=await images.evaluateAll(nodes=>nodes.map(node=>(node as HTMLImageElement).currentSrc));
  for(const source of sources){
    const url=new URL(source);
    expect(url.pathname.startsWith("/media/") || /^\/photos\/\d+\/pexels-photo-\d+\.jpeg$/.test(url.pathname)).toBe(true);
  }
});

test("EJ-PLATFORM-005 editorial images are distinct from founder photography and motion can be disabled",async ({page})=>{
  await page.goto("/about");
  await expect(page.locator(".ej-biography-still")).toHaveCount(2);
  await expect(page.locator(".biography-portrait")).toHaveCount(2);
  await page.goto("/pectran");
  await expect(page.locator(".ej-pectran-architecture figure")).toHaveCount(2);
  await page.goto("/");
  await page.getByLabel("Background motion",{exact:true}).selectOption("off");
  await expect(page.locator(".cinematic-video")).toHaveCount(0);
  await page.getByLabel("Background motion",{exact:true}).selectOption("system");
});
