const fs = require("fs");
const path = require("path");

function renderSiteHtml(record) {
  const title = record.title || record.domain || "Website";
  const description = record.description || "";
  const phone = record.phone || "";
  const address = record.address || "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <meta name="description" content="${escapeHtml(description)}"/>
</head>
<body class="bg-gray-50 min-h-screen flex items-center justify-center">
  <main class="w-full max-w-3xl p-6">
    <section class="bg-white rounded-2xl shadow p-8 mb-6">
      <h1 id="hero-heading" class="text-3xl md:text-4xl font-bold leading-tight">
        Quick delivery service in dhaka.
      </h1>
      <p class="mt-4 text-gray-600">${escapeHtml(description)}</p>
    </section>

    <section class="bg-white rounded-2xl shadow p-6">
      <h2 class="font-semibold text-lg mb-2">Contact</h2>
      <p class="text-sm"><strong>Phone:</strong> <span id="phone">${escapeHtml(phone)}</span></p>
      <p class="text-sm mt-1"><strong>Address:</strong> <span id="address">${escapeHtml(address)}</span></p>
    </section>
  </main>

  <script>
    // small script to rotate words in hero heading every 2s for visual effect (optional)
    (function(){
      const phrases = ["Quick", "Fast", "Speedy"];
      let i = 0;
      const el = document.getElementById("hero-heading");
      setInterval(()=> {
        i = (i+1) % phrases.length;
        el.textContent = phrases[i] + " delivery service in dhaka.";
      }, 2500);
    })();
  </script>
</body>
</html>`;
}

function escapeHtml(str = ""){
  return String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}


async function generateSitesFromRecords(records, buildDir) {
  if (!Array.isArray(records)) throw new Error("records must be array");
  if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir, { recursive: true });

  for (const r of records) {
    const domainRaw = (r.domain || r.domainName || r.Domain || "").trim();
    if (!domainRaw) continue;
    const folderName = domainRaw.replace(/[:\/\\]/g, "_");
    const siteDir = path.join(buildDir, folderName);
    fs.mkdirSync(siteDir, { recursive: true });
    const html = renderSiteHtml(r);
    fs.writeFileSync(path.join(siteDir, "index.html"), html, "utf8");
    fs.writeFileSync(path.join(siteDir, "meta.json"), JSON.stringify({ domain: domainRaw, title: r.title || "", phone: r.phone || "" }, null, 2));
    console.log("Generated site:", folderName);
  }
}

module.exports = { generateSitesFromRecords };
