// El Kitabı'nın portal içindeki "site sayfası" görünümü: aynı veriden hafif HTML parçası üretir (kalite-kitapcigi/web_<DİL>.html).
// Portal bu parçayı PDF yerine açar; görseller lazy yüklenir, PDF yalnız indirme düğmesindedir (02.12.2026).
const fs = require("fs");
module.exports = function (c, L) {
  const { T, STAGES, CH, REF, FOTO, KEYS, FM, esc, dir } = c;
  const t = k => T[k][L];
  const var_ = p => fs.existsSync(dir + p);
  const url = p => encodeURI("araclar/kitapcik/" + p);
  const kod = r => /^(\S+)\s+(.*)$/.exec(r);
  const fig = (src, cap, cls) => `<figure class="${cls}"><img loading="lazy" decoding="async" src="${url(src)}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>`;
  let h = `<div class="hbw" dir="${L === 2 ? "rtl" : "ltr"}">`;
  h += `<header class="hbw-hero"><h1>NQMS · ${esc(t("title"))}</h1><p class="hbw-sub">${esc(t("sub"))}</p><p>${esc(t("purpose"))}</p><p class="hbw-rev">${esc(t("rev"))}</p></header>`;
  h += `<nav class="hbw-toc">${STAGES.map((s, i) => `<button type="button" data-go="hbw-s${i}"><b>${s.support ? "+" : i + 1}</b><span>${esc(s.t[L])}</span></button>`).join("")}</nav>`;
  const idx = {};
  STAGES.forEach((s, i) => {
    const no = s.support ? "D" : String(i + 1);
    h += `<section class="hbw-stage" id="hbw-s${i}"><div class="hbw-hd"><span class="hbw-no">${no}</span><h2>${esc(s.t[L])}</h2></div>`;
    h += `<p class="hbw-goal"><b>${esc(t("goalH"))}:</b> ${esc(s.goal[L])}</p><div class="hbw-io"><div><b>${esc(t("inH"))}</b>${esc(s.inn[L])}</div><div><b>${esc(t("outH"))}</b>${esc(s.out[L])}</div></div>`;
    h += `<div class="hbw-ccp"><h4>${esc(t("ccpH"))}</h4><ul>${s.ccp.map(x => `<li>${esc(x[L])}</li>`).join("")}</ul></div>`;
    s.keys.forEach((k, j) => {
      const ch = CH[k], refs = REF[k] || [];
      refs.forEach(r => { const m = kod(r); (idx[m[1]] = idx[m[1]] || { name: m[2], ch: [] }).ch.push(no + "." + (j + 1)); });
      h += `<article class="hbw-ch"><h3><b>${no}.${j + 1}</b> ${esc(ch.t[L])}</h3><h4>${esc(t("stdH"))}</h4><ol>${ch.it.map(x => `<li>${esc(x[L])}</li>`).join("")}</ol>`;
      const ft = (FOTO[k] || []).filter(f => var_("foto/" + f[0] + ".jpg"));
      if (ft.length) h += `<div class="hbw-gal">${ft.map(f => fig("foto/" + f[0] + ".jpg", f[1 + L], "hbw-foto")).join("")}</div>`;
      h += `<h4>${esc(t("refH"))}</h4>` + (refs.length ? `<table class="hbw-ref"><tbody>${refs.map(r => { const m = kod(r); return `<tr><td>${esc(m[1])}</td><td>${esc(m[2])}</td></tr>`; }).join("")}</tbody></table>` : `<p class="hbw-note">${esc(t("none"))}</p>`);
      const docs = refs.map(r => kod(r)[1]).filter(x => var_("onizleme/" + x.replace(/\./g, "-") + ".jpg"));
      const frms = (FM[k] || []).filter(x => var_("onizleme/frm_NSCS-" + x.replace(/\./g, "-") + ".jpg"));
      const say = docs.length + frms.length;
      if (say) h += `<details class="hbw-pv"><summary>${esc(L === 0 ? "Belge ve form önizlemeleri" : L === 1 ? "Document and form previews" : "معاينة الوثائق والنماذج")} (${say})</summary><div class="hbw-pvg">${docs.map(x => fig("onizleme/" + x.replace(/\./g, "-") + ".jpg", x, "hbw-on")).join("")}${frms.map(x => fig("onizleme/frm_NSCS-" + x.replace(/\./g, "-") + ".jpg", "NSCS." + x, "hbw-on")).join("")}</div></details>`;
      h += `</article>`;
    });
    h += `</section>`;
  });
  h += `<section class="hbw-stage"><div class="hbw-hd"><h2>${esc(t("annexA"))}</h2></div><table class="hbw-tbl"><tbody>${KEYS.map(k => `<tr><td><b>${esc(k[0][L])}</b></td><td>${esc(k[1][L])}</td></tr>`).join("")}</tbody></table></section>`;
  h += `<section class="hbw-stage"><details><summary class="hbw-sum">${esc(t("annexB"))}</summary><table class="hbw-ref"><tbody>${Object.keys(idx).sort().map(k => `<tr><td>${esc(k)}</td><td>${esc(idx[k].name)}</td><td>${idx[k].ch.join(", ")}</td></tr>`).join("")}</tbody></table></details></section>`;
  const FK = JSON.parse(fs.readFileSync(dir + "foto_kaynak.json", "utf8"));
  h += `<section class="hbw-stage"><details><summary class="hbw-sum">${esc(t("annexC"))}</summary><p class="hbw-note">${esc(t("annexCnote"))}</p><table class="hbw-ref"><tbody>${FK.map(r => { const ph = (FOTO[r[0]] || []).find(f => f[0] === r[1]); return `<tr><td>${esc(ph ? ph[1 + L] : r[2])}</td><td>${esc(r[3])} · ${esc(r[4])}</td><td><a href="${esc(r[5])}" target="_blank" rel="noopener">Wikimedia</a></td></tr>`; }).join("")}</tbody></table></details></section>`;
  h += `<p class="hbw-conf">${esc(t("conf"))}</p></div>`;
  return h;
};
