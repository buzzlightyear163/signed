// Where the project's own coin trades. A pump.fun mint (its address ends in "pump") opens on pump.fun;
// a coin on Raydium LaunchLab gets its own page on this site.
export const isPumpMint = (ca: string) => /pump$/.test(ca);
export const tokenUrl = (ca: string) => (isPumpMint(ca) ? `https://pump.fun/coin/${ca}` : `/c/${ca}`);
export const isExternal = (href: string) => /^https?:\/\//.test(href);
