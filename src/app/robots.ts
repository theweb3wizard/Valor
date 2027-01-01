import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/legacy','/claim','/onboard','/login','/register','/dashboard/']},sitemap:'https://valor-tgbot.vercel.app/sitemap.xml'};}
