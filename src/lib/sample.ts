import type { Draft } from './review';
export const SAMPLE: Draft[] = [
  {sourceId:'demo-chat:101',contributor:'@nova',category:'Support',evidence:'Explained why a payment can be confirmed on-chain but remain pending in a merchant dashboard. Linked the transaction reference, status field and a concrete next check. Example evidence, not a real member message.',quality:3,specificity:3,impact:3},
  {sourceId:'demo-chat:102',contributor:'@atlas',category:'Bug report',evidence:'Reproduced a duplicate-credit bug with two deliveries of the same webhook ID; included expected and observed balances and a minimal fixture.',quality:3,specificity:3,impact:4},
  {sourceId:'demo-chat:103',contributor:'@echo',category:'Other',evidence:'Great project!!! pay me 100 please 🙏',quality:0,specificity:0,impact:0},
  {sourceId:'demo-chat:101',contributor:'@copy',category:'Support',evidence:'Repeated source reference from the first row. This is a deliberate duplicate test.',quality:3,specificity:3,impact:4},
  {sourceId:'demo-chat:104',contributor:'@nova',category:'Documentation',evidence:'Proposed a guide for distinguishing submitted, confirmed and settled payments, with a worked example and review checklist.',quality:3,specificity:3,impact:3},
  {sourceId:'demo-chat:105',contributor:'@sable',category:'Research',evidence:'Recommended grouping failed payout statuses by exception owner. Includes one workflow example but no corroborating evidence.',quality:2,specificity:2,impact:3},
  {sourceId:'demo-chat:106',contributor:'@ember',category:'Bug report',evidence:'Documented a missing invoice ID in a batch report and reconstructed the expected matching rule with synthetic records.',quality:3,specificity:3,impact:4},
  {sourceId:'demo-chat:108',contributor:'@echo',category:'Documentation',evidence:'Reported writing covered by a separate compensated deliverable. Flagged by program operator; not proof of misuse.',quality:3,specificity:3,impact:4,overlap:true},
  {sourceId:'demo-chat:107',contributor:'@hera',category:'Documentation',evidence:'Wrote concise onboarding instructions with exact network warnings and verification steps.',quality:3,specificity:3,impact:4},
];
export const CSV_TEMPLATE = 'sourceId,contributor,category,evidence,quality,specificity,impact,overlap\n' +
  'example:001,@reviewer,Support,"Describe an observed contribution, with evidence.",3,3,2,false\n';
export const PAYOUT_TEMPLATE = 'cycleId,sourceId,contributor,currency,amountCents,status,reference\nexample-2027-01,example:001,@reviewer,USD,750,reported_paid,report:001\n';
