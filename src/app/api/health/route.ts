import { NextResponse } from 'next/server';
export const GET=()=>NextResponse.json({status:'ok',mode:'review-only',settlement:'disabled',legacyMutations:'retired',manifestVersion:1},{headers:{'Cache-Control':'no-store'}});
