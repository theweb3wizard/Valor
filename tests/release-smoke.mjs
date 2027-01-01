import assert from 'node:assert/strict';
const base=process.env.VALOR_TEST_URL||'http://localhost:9002';
const health=await fetch(base+'/api/health');assert.equal(health.status,200);assert.equal((await health.json()).settlement,'disabled');
const retired=['/api/jobs/evaluate','/api/webhook/fake-token','/api/claim/register','/api/claim/verify?user=fake','/api/claim/withdraw','/api/community','/api/community/fake','/api/community/fake/feed','/api/community/fake/re-register-webhook','/api/community/verify-bot','/api/auth/register','/api/auth/session','/api/auth/callback/credentials'];
for(const path of retired){
 for(const method of ['GET','POST','PUT','PATCH','DELETE','OPTIONS','HEAD']){
   const response=await fetch(base+path,{method,headers:{'x-dev-inline':'true','x-telegram-bot-api-secret-token':'fake','content-type':'application/json'},...(['GET','HEAD'].includes(method)?{}:{body:'{"fake":true}'})});
   assert.equal(response.status,410,method+' '+path);
   if(method!=='HEAD')assert.equal((await response.json()).error,'legacy_api_retired');
 }
}
for(const path of ['/', '/lab','/method','/privacy','/terms','/claim','/login','/register','/onboard','/dashboard/example','/robots.txt','/sitemap.xml','/llms.txt','/opengraph-image']){
 const response=await fetch(base+path);assert.equal(response.status,200,path);
 if(path==='/lab')assert.match(await response.text(),/Review desk/);
 if(path==='/claim')assert.match(await response.text(),/no longer a payout portal/);
}
console.log('HTTP release verified: '+(retired.length*7)+' retired method/path combinations, health, and 14 public/legacy/SEO URLs.');
