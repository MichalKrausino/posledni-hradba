export default async (page, shot) => { const J = async (n, f, ...a) => { const t = Date.now(), v = await page.evaluate(f, a); console.log(n, v, Date.now() - t, 'ms'); };
  const S = (h, reg, d, q = "w.day>=2&&w.phase==='noc'&&w.tick-w.pt>130", k = 17) => J('start ' + h, q => { start(q[1], q[0], 1, 3); cam.dist = q[4]; const s = run(q[3]); return s + (q[2] ? field(q[2]) : ''); }, h, reg, d, q, k);
  await S('kovrad', 'hnizdo', 13, "w.phase==='den'&&w.tick>200"); await J('n5', () => { film(10); return snap(); }); await shot('f1');
  await S('kovrad', 'hnizdo', 9, "w.day>6&&w.phase==='noc'", 24); await J('n6', () => { const k = spawn1('sopouch', 0, 7); film(60); return snap(); }); await shot('f2'); await J('n7', () => { film(60); return snap(); }); await shot('f3');
  await S('veleda', 'hradba', 0, "w.phase==='den'&&w.tick>120", 26); await J('n8', () => { film(10); return snap(); }); await shot('f4');
  await S('tisa', 'sedlo', 0, "w.day>=4&&w.phase==='den'&&w.tick-w.pt>90", 20); await J('n9', () => { film(20); return snap(); }); await shot('f5'); };
