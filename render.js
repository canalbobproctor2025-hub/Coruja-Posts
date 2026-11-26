const { chromium } = require('playwright'); const T = require('./templates');
(async () => { const posts = require(process.argv[2]); const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const x of posts) { await p.setContent(`<body style="margin:0">${T[x.tipo](x)}</body>`, { waitUntil: 'networkidle' });
    await p.screenshot({ path: x.out }); console.log(x.out); }
  await b.close(); })();
