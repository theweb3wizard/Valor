import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShieldOff, ArrowUpRight } from 'lucide-react';
const ROUTES=['legacy','claim','login','register','onboard','refund','faq'];
export async function generateStaticParams(){return ROUTES.map(legacy=>({legacy}));}
export default async function Legacy({params}:{params:Promise<{legacy:string}>}){
 const {legacy}=await params;if(!ROUTES.includes(legacy))notFound();
 return <main className="subpage wrap"><div className="notice card"><ShieldOff size={36}/><span className="eyebrow">Legacy route retired</span><h1>This is no longer a payout portal.</h1><p>Earlier Valor prototypes experimented with autonomous community tips. This release does not accept deposits, issue claim links, register bots, create accounts, or move funds. Existing data was not migrated or deleted.</p><p>If you were using the old prototype, do not send funds to it. Existing wallet access or historical transfers should be handled outside this desk by their authorized owner.</p><Link className="primary" href="/lab">Open the review desk <ArrowUpRight size={17}/></Link><Link className="quiet-link" href="/method">Read the release boundaries</Link></div></main>;
}
