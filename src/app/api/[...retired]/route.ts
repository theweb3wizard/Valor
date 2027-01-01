// Every previous API (including webhook, queue, claims, auth, communities) is closed.
// No imports, environment flags or external providers can activate old code.
import { NextResponse } from 'next/server';
const retired = () => NextResponse.json({ error: 'legacy_api_retired', message: 'Valor prepares human-reviewed reward proposals only. This endpoint is disabled; no transfer or claim was executed.', reviewDesk: '/lab' }, {status:410, headers:{'Cache-Control':'no-store'}});
export const GET=retired;
export const POST=retired;
export const PATCH=retired;
export const PUT=retired;
export const DELETE=retired;
export const OPTIONS=retired;
export const HEAD=retired;
