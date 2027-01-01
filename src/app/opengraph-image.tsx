import { ImageResponse } from 'next/og';
export const size={width:1200,height:630};
export const contentType='image/png';
export const alt='Valor: community contribution rewards review desk';
export default function Image(){return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',padding:80,background:'#11151b',color:'#f6f2e7',fontFamily:'sans-serif'}}><div style={{display:'flex',fontSize:25,letterSpacing:6,color:'#dfb86d'}}>VALOR / REWARD REVIEW</div><div style={{display:'flex',fontSize:78,letterSpacing:-3,lineHeight:1.08,marginTop:75,maxWidth:975}}>Close reward cycles with evidence.</div><div style={{display:'flex',fontSize:27,color:'#b3bdc5',marginTop:32}}>Evidence · Human approval · Budget controls · Reconciliation</div><div style={{display:'flex',marginTop:'auto',fontSize:22,color:'#dfb86d'}}>A review-only project by Khalid Murtala · The Web3 Wizard</div></div>,size);}
