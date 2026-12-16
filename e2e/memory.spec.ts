import {test,expect} from '@playwright/test';
test('SRAM holds isolated bit and DRAM charge decays',async({page})=>{
 await page.goto('/inside-silicon/?lab=1');
 const lab=page.locator('#memory-cell');
 await lab.getByRole('button',{name:'BITLINE 0'}).click();
 await lab.getByRole('button',{name:'WORDLINE 0'}).click();
 await expect(lab.getByTestId('memory-cell-value')).toHaveText('1');
 await lab.getByRole('button',{name:'WORDLINE 1'}).click();
 await lab.getByRole('button',{name:'BITLINE 1'}).click();
 await expect(lab.getByTestId('memory-cell-value')).toHaveText('1');
 await lab.getByRole('button',{name:'1T1C DRAM'}).click();
 await lab.getByRole('button',{name:'WRITE 1'}).click();
 for(let i=0;i<4;i++)await lab.getByRole('button',{name:'TIME +1'}).click();
 await expect(lab.getByTestId('memory-cell-value')).toHaveText('1');
 await lab.getByRole('button',{name:'TIME +1'}).click();
 await expect(lab.getByTestId('memory-cell-value')).toHaveText('0');
});
