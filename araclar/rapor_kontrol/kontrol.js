// RAPOR KONTROLÜ — indirilen raporları görünmez bir tarayıcıda üretip hata arar.
// Kullanım:  node araclar/rapor_kontrol/kontrol.js [--diller tr,en,ar] [--sayfa baska_index.html]
// Ek kurulum gerektirmez (Node + bilgisayardaki Chrome/Edge). Dosya indirmez, buluta bağlanmaz, gerçek veri kullanmaz.
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, spawnSync } = require("child_process");

const KOK = path.resolve(__dirname, "..", "..");
const arg = (ad, varsayilan) => { const i = process.argv.indexOf("--" + ad); return i > 0 ? process.argv[i + 1] : varsayilan; };
const DILLER = arg("diller", "tr").split(",");
const SAYFA = path.resolve(KOK, arg("sayfa", "index.html"));
const bekle = ms => new Promise(r => setTimeout(r, ms));
const SECILI = arg("rapor", "") ? arg("rapor", "").split(",") : null; // sıra numaraları, ör. --rapor 1,11
const HEPSI = process.argv.includes("--hepsi"); // başka dildeki yazıların tamamını yazar

const TARAYICILAR = [
  process.env.RAPOR_TARAYICI,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/chromium", "/usr/bin/google-chrome"
].filter(p => p && fs.existsSync(p));

// Görünmez tarayıcıyı açar; biri açılmazsa sıradakini dener (Chrome bazen hemen kapanıyor)
async function tarayiciAc() {
  const olmayan = [];
  for (const exe of TARAYICILAR) {
    const profil = fs.mkdtempSync(path.join(os.tmpdir(), "rapor-kontrol-"));
    const surec = spawn(exe, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profil, "--no-first-run", "--no-default-browser-check", "--window-size=1366,900",
      // Bilgisayardaki eklentiler kendi sekmesini açıp sayfayı arkaya atarsa rapor üretimi donar
      "--disable-extensions",
      // Edge boş profili Windows'taki Microsoft hesabına kendiliğinden bağlayıp eşitliyor; kapalı kalsın
      "--disable-sync", "--disable-features=msImplicitSignin", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "about:blank"], { stdio: "ignore" });
    let cikti = false;
    surec.on("exit", () => { cikti = true; });
    surec.on("error", () => { cikti = true; });
    for (let i = 0; i < 150; i++) {
      await bekle(200);
      try {
        const kapi = fs.readFileSync(path.join(profil, "DevToolsActivePort"), "utf8").split("\n")[0];
        if (kapi) return { surec, profil, kapi };
      } catch (e) { /* henüz yok */ }
      // Edge'in ilk süreci hemen biter ama profil dolar; profil boş kaldıysa bu tarayıcı açılmamıştır
      if (cikti && i > 25 && !fs.readdirSync(profil).length) break;
    }
    surec.kill();
    olmayan.push(path.basename(exe));
    try { fs.rmSync(profil, { recursive: true, force: true }); } catch (e) { /* sistem temizler */ }
  }
  throw new Error("tarayıcı açılamadı (" + (olmayan.join(", ") || "Chrome veya Edge bulunamadı") + ")");
}

const TUR = { ".html": "text/html; charset=utf-8", ".js": "application/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const sunucu = http.createServer((istek, yanit) => {
  const yol = decodeURIComponent(istek.url.split("?")[0]);
  const dosya = yol === "/" || yol === "/index.html" ? SAYFA : path.join(KOK, yol);
  if (dosya !== SAYFA && !dosya.startsWith(KOK + path.sep)) { yanit.writeHead(403); return yanit.end(); }
  fs.readFile(dosya, (hata, veri) => {
    if (hata) { yanit.writeHead(404); return yanit.end(); }
    yanit.writeHead(200, { "Content-Type": TUR[path.extname(dosya)] || "application/octet-stream" });
    yanit.end(veri);
  });
});

async function main() {
  const { surec: tarayici, profil, kapi } = await tarayiciAc();
  await new Promise(r => sunucu.listen(0, "127.0.0.1", r));
  let ws, kapat = () => {};
  try {
    const hedefler = await (await fetch("http://127.0.0.1:" + kapi + "/json/list")).json();
    ws = new WebSocket((hedefler.find(h => h.type === "page" && h.url === "about:blank") || hedefler.find(h => h.type === "page")).webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });

    let no = 0;
    const bekleyen = new Map(), konsol = [];
    ws.onmessage = olay => {
      const m = JSON.parse(olay.data);
      if (m.id) { const b = bekleyen.get(m.id); bekleyen.delete(m.id); if (b) m.error ? b.j(new Error(m.error.message)) : b.r(m.result); return; }
      let metin = "";
      if (m.method === "Runtime.exceptionThrown") metin = (m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text;
      if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") metin = m.params.args.map(a => a.value || a.description || "").join(" ");
      if (metin && !/firestore|firebase|permission|ERR_BLOCKED|Failed to load|googleapis|offline|network/i.test(metin)) konsol.push(String(metin).split("\n")[0].slice(0, 160));
    };
    const gonder = (method, params) => new Promise((r, j) => {
      const id = ++no;
      // Sayfa donarsa kontrol sonsuza kadar beklemesin
      const sure = setTimeout(() => { bekleyen.delete(id); j(new Error("sayfa 3 dakika yanıt vermedi")); }, 180000);
      bekleyen.set(id, { r: v => { clearTimeout(sure); r(v); }, j: e => { clearTimeout(sure); j(e); } });
      ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
    const calistir = async ifade => {
      const s = await gonder("Runtime.evaluate", { expression: ifade, awaitPromise: true, returnByValue: true });
      if (s.exceptionDetails) throw new Error(((s.exceptionDetails.exception || {}).description || s.exceptionDetails.text).split("\n")[0]);
      return s.result.value;
    };

    // Başlatan süreç erken bitmiş olabilir; tarayıcı içeriden kapatılır ki arkada süreç kalmasın
    kapat = () => ws.send(JSON.stringify({ id: ++no, method: "Browser.close" }));
    await gonder("Runtime.enable");
    await gonder("Network.enable");
    // Gerçek veriye hiç dokunulmasın / never touch the cloud
    await gonder("Network.setBlockedURLs", { urls: ["*firestore.googleapis.com*", "*identitytoolkit.googleapis.com*", "*securetoken.googleapis.com*", "*firebasestorage.googleapis.com*", "*firebaseio.com*"] });
    await gonder("Page.enable");
    await gonder("Page.navigate", { url: "http://127.0.0.1:" + sunucu.address().port + "/index.html" });

    let hazir = false;
    for (let i = 0; i < 120 && !hazir; i++) {
      await bekle(500);
      hazir = await calistir('document.readyState === "complete" && typeof enterApp === "function"').catch(() => false);
    }
    if (!hazir) throw new Error("site açılmadı (bozuk kod olabilir): " + (konsol[0] || ""));
    await bekle(4000);
    await calistir(fs.readFileSync(path.join(__dirname, "sayfa.js"), "utf8"));
    await calistir("window.__rk.kur()");
    const sayi = await calistir("window.__rk.sayi");

    let toplamHata = 0;
    for (const dil of DILLER) {
      console.log("\n=== " + dil.toUpperCase() + " ===");
      for (let i = 0; i < sayi; i++) {
        if (SECILI && !SECILI.includes(String(i + 1))) continue;
        konsol.length = 0;
        const s = await calistir("window.__rk.calistir(" + i + ", " + JSON.stringify(dil) + ")");
        const hata = s.hata.concat([...new Set(konsol)].slice(0, 3).map(k => "Konsol hatası: " + k));
        toplamHata += hata.length;
        console.log((hata.length ? "HATA  " : "TAMAM ") + s.ad + "  (" + s.yazi + " yazı)");
        hata.forEach(h => console.log("      - " + h));
        if (HEPSI) s.liste.forEach(b => console.log("      ? " + b.replace(/\s+/g, " ").slice(0, 160)));
        else s.bak.forEach(b => console.log("      ? " + b));
      }
    }
    console.log("\nSonuç: " + (toplamHata ? toplamHata + " hata bulundu." : "hata bulunmadı.") + " (? ile başlayanlar gözle bakılacak uyarılardır.)");
    process.exitCode = toplamHata ? 1 : 0;
  } finally {
    try { kapat(); } catch (e) { /* bağlantı zaten kopmuş */ }
    await bekle(800);
    if (ws) ws.close();
    tarayici.kill();
    sunucu.close();
    // Son çare: bu çalıştırmanın profiliyle açık kalan görünmez süreç varsa kapatılır
    if (process.platform === "win32") spawnSync("powershell", ["-NoProfile", "-Command", "Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(msedge|chrome)\\.exe$' -and $_.CommandLine -like '*" + path.basename(profil) + "*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"], { stdio: "ignore" });
    await bekle(800);
    try { fs.rmSync(profil, { recursive: true, force: true }); } catch (e) { /* kilitli kalırsa sistem temizler */ }
  }
}

main().catch(e => { console.error("Kontrol çalışmadı: " + e.message); process.exit(2); });
