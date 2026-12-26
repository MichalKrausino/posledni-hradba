export default async (page, shot, wait) => { const ev = (f, a) => page.evaluate(f, a); await wait(500); await ev(() => app.endless()); await wait(700); await shot('v_nekonecna'); };
