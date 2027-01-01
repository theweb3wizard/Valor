import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=process.env.VALOR_TEST_URL||'http://127.0.0.1:9002';
const browser=await chromium.launch({headless:true,executablePath:process.env.VALOR_CHROMIUM||undefined,args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});
const external=[],mutations=[],errors=[];
page.on('request',r=>{if(!r.url().startsWith(base))external.push(r.url());if(r.method()!=='GET'&&r.method()!=='HEAD')mutations.push(r.method()+' '+r.url());});
page.on('pageerror',e=>errors.push(e.message));
page.on('dialog',d=>d.accept());
const visible=async locator=>assert.equal(await locator.isVisible(),true);
const screenshot=async name=>{if(process.env.VALOR_SCREENSHOTS)await page.screenshot({path:process.env.VALOR_SCREENSHOTS+'/'+name+'.png',fullPage:true});};
const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'No horizontal document overflow');
try{
 await page.goto(base,{waitUntil:'networkidle'});await visible(page.getByRole('heading',{name:/Close reward cycles/}));await noOverflow();await screenshot('landing-desktop');
 await page.getByRole('link',{name:'Open the review desk'}).click();await page.getByRole('heading',{name:'Contribution queue'}).waitFor();
 await visible(page.getByText('SYNTHETIC SAMPLE',{exact:false}));await noOverflow();await screenshot('desk-desktop');
 const reason=page.getByLabel('Reviewer reason (required)');
 assert.equal(await page.getByRole('button',{name:'Approve proposal'}).isEnabled(),false);
 await reason.fill('Synthetic reviewer: acceptable evidence.');await page.getByRole('button',{name:'Approve proposal'}).click();
 await visible(page.getByRole('heading',{name:'Approved proposal'}));
 assert.equal(await page.getByRole('button',{name:'Policy locked'}).isEnabled(),false);
 await page.getByRole('button',{name:/Support @copy/}).click();
 await visible(page.getByText('Duplicate source ID; the first occurrence owns this evidence.'));
 await reason.fill('Duplicate evidence reference.');assert.equal(await page.getByRole('button',{name:'Approve proposal'}).isEnabled(),false);
 await page.getByRole('button',{name:'Reject',exact:true}).click();
 await page.getByRole('button',{name:'Verify replay'}).click();await visible(page.getByRole('status').getByText(/Replay passed/));
 const sampleDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Export manifest'}).click();const sampleJson=await fs.readFile(await (await sampleDownload).path(),'utf8');assert.equal(JSON.parse(sampleJson).origin,'synthetic');
 await page.getByRole('button',{name:'Import / replay'}).click();await page.getByLabel('Or paste contributions').fill(sampleJson);await page.getByRole('button',{name:'Start custom review'}).click();await visible(page.getByRole('alert').getByText(/Use Replay manifest/));
 await page.getByRole('button',{name:'Replay manifest'}).click();await page.getByLabel('Or paste the exported manifest').fill(sampleJson);await page.getByRole('button',{name:'Replay and restore'}).click();await visible(page.getByText('SYNTHETIC SAMPLE',{exact:false}));
 // Real input is still only invented test data. It replaces the fictional sample.
 await page.getByRole('button',{name:'Import / replay'}).click();await page.getByRole('button',{name:'CSV / JSON batch'}).click();
 await page.getByLabel('Or paste contributions').fill('sourceId,contributor,category,evidence,quality,specificity,impact,overlap\nmock:001,@test,Support,"Synthetic, not actual client data",3,3,3,false');
 await page.getByRole('button',{name:'Start custom review'}).click();await visible(page.getByText('BROWSER-LOCAL REVIEW',{exact:false}));
 assert.equal(await page.locator('.queue-row').count(),1);
 await page.getByLabel('Unique cycle ID').fill('fixture-2027-01');await page.getByRole('button',{name:'Save policy'}).click();
 await reason.fill('Reviewed the fictional fixture.');await page.getByRole('button',{name:'Approve proposal'}).click();
 await page.getByRole('button',{name:'Close cycle'}).click();await visible(page.getByRole('heading',{name:'Cycle frozen'}));
 await page.getByRole('button',{name:'Load synthetic equal-total mismatch'}).click();await page.getByRole('button',{name:'Compare report',exact:true}).click();
 await visible(page.getByText('Contributor alias mismatch.',{exact:true}));
 assert.match(await page.locator('.recon-metrics').innerText(),/Expected\s+\$15\.00\s+Reported USD paid\s+\$15\.00\s+Matched\s+\$0\.00\s+Exceptions\s+1/);
 await screenshot('reconciliation-desktop');
 const out=page.waitForEvent('download');await page.getByRole('button',{name:'Export exceptions'}).click();const result=JSON.parse(await fs.readFile(await (await out).path(),'utf8'));assert.equal(result.reportOrigin,'synthetic');assert.equal(result.report.exceptions,1);
 await page.getByLabel('Paste payout report').fill('[]');await page.getByRole('button',{name:'Compare report',exact:true}).click();await visible(page.getByText('Missing payout report row.',{exact:true}));
 for(const width of [390,320]){
   await page.setViewportSize({width,height:844});await page.goto(base,{waitUntil:'networkidle'});await noOverflow();await screenshot('landing-'+width);
   await page.goto(base+'/lab',{waitUntil:'networkidle'});await noOverflow();await screenshot('desk-'+width);
 }
 assert.deepEqual(external,[],'no third-party requests');assert.deepEqual(mutations,[],'no network mutations');assert.deepEqual(errors,[],'no client runtime errors');
 console.log('Browser smoke passed: desktop manual approval, duplicate rejection, replay, manifest provenance guard, custom-only import, cycle freeze, equal-total mismatch, empty report, JSON exports, 390/320px no overflow, no external requests or network mutations.');
} finally {await browser.close();}
