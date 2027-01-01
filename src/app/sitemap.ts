import type { MetadataRoute } from 'next';
export default function sitemap():MetadataRoute.Sitemap {return ['','/lab','/method','/privacy','/terms'].map(path=>({url:'https://valor-tgbot.vercel.app'+path}));}
