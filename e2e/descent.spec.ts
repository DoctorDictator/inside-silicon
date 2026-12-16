import {test,expect,chromium} from '@playwright/test';
test('one canvas, twelve scales, no laboratory or section interruptions',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/inside-silicon/');const journey=page.getByTestId('descent');
 await expect(journey).toHaveAttribute('data-renderer',/canvas|webgl/);await expect(page.getByTestId('scale-name')).toHaveText('Computer');await expect(page.locator('.descent-render canvas')).toHaveCount(1);await expect(page.getByRole('navigation',{name:'Jump to scale'}).getByRole('button')).toHaveCount(12);
 for(const [name,title] of [['Socket scale','CPU socket'],['Core scale','Core & cache'],['Cell scale','Standard cells'],['Device scale','FinFET transistor'],['Crystal scale','Silicon lattice'],['Nuclear scale','Silicon-28 nucleus']]){await page.getByRole('button',{name,exact:true}).click();await expect(page.getByTestId('scale-name')).toHaveText(title);}
 await expect(page.getByTestId('descent-progress')).toHaveText('100%');await page.getByRole('button',{name:'Human scale',exact:true}).click();await expect(page.getByTestId('scale-name')).toHaveText('Computer');
 await expect(page.locator('#logic')).toHaveCount(0);await expect(page.getByRole('link',{name:/^LAB/})).toHaveCount(0);expect(errors).toEqual([]);
});
test('legacy lab URL now opens only the expedition',async({page})=>{await page.goto('/inside-silicon/?lab=1');await expect(page.getByTestId('descent')).toBeVisible();await expect(page.locator('#logic')).toHaveCount(0);});
test('software WebGL renders every scale',async({baseURL},info)=>{
 test.skip(info.project.name!=='desktop','One software GPU smoke test is sufficient');
 test.setTimeout(120000);const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{const page=await browser.newPage({viewport:{width:800,height:600},reducedMotion:'reduce'});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|THREE.WebGLRenderer/i.test(m.text()))errors.push(m.text())});
 await page.goto(baseURL+'/inside-silicon/');await expect(page.getByTestId('descent')).toHaveAttribute('data-renderer','webgl');const buttons=page.getByRole('navigation',{name:'Jump to scale'}).getByRole('button');for(let i=0;i<12;i++){await buttons.nth(i).click();await expect(page.getByTestId('descent')).toHaveAttribute('data-scale',String(i));await page.locator('.descent-render canvas').screenshot();await expect(page.getByTestId('descent')).toHaveAttribute('data-renderer','webgl');}expect(errors).toEqual([]);
 }finally{await browser.close();}
});
