import type { Metadata } from 'next';
import ReviewDesk from '@/components/ReviewDesk';
export const metadata: Metadata = { title:'Interactive contribution review desk', description:'Import sanitized contribution evidence, review recommendations, enforce caps, export and replay a proposed reward manifest. No transfers or credentials.', alternates:{canonical:'/lab'} };
export default function Lab(){return <ReviewDesk/>;}
