import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL('https://valor-tgbot.vercel.app'),
  title: { default: 'Valor | Community Contribution Rewards Review Desk', template: '%s | Valor' },
  description: 'Review community contributions, enforce reward budgets and prepare auditable reward proposals without a wallet. A portfolio project by Khalid Murtala, The Web3 Wizard.',
  applicationName: 'Valor',
  authors: [{ name: 'Khalid Murtala', url: 'https://www.theweb3wizard.xyz' }],
  alternates: { canonical: '/' },
  openGraph: { title: 'Valor | Close reward cycles with evidence',description:'A human-reviewed contribution rewards desk. Evidence, budget controls, and reproducible review manifests. No funds move.',url:'https://valor-tgbot.vercel.app/', siteName:'Valor',type:'website', images:[{url:'/opengraph-image',width:1200,height:630,alt:'Valor contribution rewards review desk'}]},
  twitter: { card: 'summary_large_image' },
  icons: {icon:'/favicon.svg'},
};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>
    <a className="skip" href="#content">Skip to content</a>
    <header className="site-header"><div className="wrap nav">
      <Link className="brand" href="/" aria-label="Valor home"><span className="brand-glyph">V</span><span>VALOR<small>REWARD REVIEW</small></span></Link>
      <nav aria-label="Primary"><Link href="/method">Method</Link><a href="https://github.com/theweb3wizard/Valor" target="_blank" rel="noreferrer">Source <ArrowUpRight size={13}/></a></nav>
      <Link className="nav-cta" href="/lab">Review desk <ArrowUpRight size={15}/></Link>
    </div></header>
    <div id="content">{children}</div>
    <footer className="site-footer"><div className="wrap footer-grid"><div><Link className="brand" href="/"><span className="brand-glyph">V</span><span>VALOR<small>BY THE WEB3 WIZARD</small></span></Link><p>Make rewarding useful work easier to review.</p></div><div className="footer-links"><Link href="/method">Method & limits</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Use boundaries</Link><a href="https://www.theweb3wizard.xyz" target="_blank" rel="noreferrer">Khalid Murtala <ArrowUpRight size={13}/></a></div><div className="footer-status"><ShieldCheck size={17}/> Review-only release<br/><small>No deposits, claims or payments</small></div></div></footer>
  </body></html>;
}
