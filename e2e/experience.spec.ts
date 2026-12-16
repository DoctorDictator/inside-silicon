import { test, expect } from '@playwright/test';
test('seven chapters and working static fallback',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/inside-silicon/?lab=1');
  await expect(page.getByRole('heading',{level:1})).toHaveText(/Inside\s*Silicon\./);
  for(const id of ['board','package','die','transistor','logic','binary','cpu'])await expect(page.locator('#'+id)).toHaveCount(1);
  await expect(page.locator('.scene-fallback')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();
  expect(errors).toEqual([]);
});
test('transistor, logic and binary labs',async({page})=>{
  await page.goto('/inside-silicon/?lab=1');
  await page.getByRole('button',{name:'Gate voltage: LOW'}).click();
  await expect(page.getByText('CONDUCTING',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Toggle input A'}).click();
  await page.getByRole('button',{name:'Toggle input B'}).click();
  await expect(page.locator('.output strong')).toHaveText('1');
  await page.locator('#logic').getByRole('button',{name:'XOR',exact:true}).click();
  await expect(page.locator('.output strong')).toHaveText('0');
  await page.getByRole('button',{name:'Toggle bit 7 weight 128'}).click();
  await page.getByRole('button',{name:'Toggle bit 0 weight 1'}).click();
  await expect(page.locator('.number-display')).toContainText('129');
  await expect(page.locator('.number-display')).toContainText('0x81');
});
test('CPU program steps to completion and resets',async({page})=>{
  await page.goto('/inside-silicon/?lab=1');
  const lab=page.locator('#cpu');
  for(let i=0;i<6;i++)await lab.getByRole('button',{name:'STEP',exact:true}).click();
  await expect(lab.getByText('HALTED',{exact:true})).toBeVisible();
  await expect(lab.locator('.memory-grid strong')).toHaveText(['12','15','0','0']);
  await lab.getByRole('button',{name:'RESET',exact:true}).click();
  await expect(lab.locator('.memory-grid strong')).toHaveText(['0','0','0','0']);
});