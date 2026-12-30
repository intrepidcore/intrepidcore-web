export const TEMOIN_GOOGLE = "ic_google";
export const partir = (vers: string) => new Response(null, { status: 303, headers: { location: vers, "cache-control": "no-store" } });
