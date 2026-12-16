import {test,expect} from '@playwright/test';
test('default route is a continuous descent rather than a collection of labs',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/inside-silicon/');
 const journey=page.getByTestId('descent');
 await expect(journey).toHaveAttribute('data-renderer',/canvas|webgl/);
 await expect(page.getByTestId('scale-name')).toHaveText('Computer');
 await expect(page.locator('.descent-render canvas')).toHaveCount(1);
 await expect(page.locator('#logic')).toHaveCount(0);
 await page.getByRole('button',{name:'Crystal scale',exact:true}).click();
 await expect(page.getByTestId('scale-name')).toHaveText('Silicon lattice');
 await page.getByRole('button',{name:'Nuclear scale',exact:true}).click();
 await expect(page.getByTestId('scale-name')).toHaveText('Silicon-28 nucleus');
 await expect(page.getByTestId('descent-progress')).toHaveText('100%');
 await page.getByRole('button',{name:'Human scale',exact:true}).click();
 await expect(page.getByTestId('scale-name')).toHaveText('Computer');
 expect(errors).toEqual([]);
});
test('technical labs remain available through their own route',async({page})=>{
 await page.goto('/inside-silicon/');
 await page.getByRole('link',{name:/^LAB/}).click();
 await expect(page).toHaveURL(/\?lab=1/);
 await expect(page.locator('#logic')).toBeAttached();
});