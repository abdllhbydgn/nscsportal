# -*- coding: utf-8 -*-
"""Denim / yıkama belgelerini üretir (kullanım: python -P araclar/denim_belge/uret.py [--yaz]).
- 3 yeni SOP (EMS.SO.PRO.23.18-20) ve 2 yeni talimat (EMS.ÜR.TL.05.15, EMS.ÇV.TL.19.05) mevcut SOP şablonundan (imzasız taslak) üretilir.
- "Denim kumaş kabul ve shade band" konusu zaten EMS.SO.PRO.23.04 içinde olduğu için ikinci kopya açılmaz; 23.04'e denim bölümü eklenir (rev R01).
- --yaz verilirse prosedurler/ klasörüne ve manifest.json'a yazar; verilmezse yalnız scratch klasörüne üretir."""
import zipfile, copy, os, sys, json, re
from xml.sax.saxutils import escape
from lxml import etree

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import icerik_sop as S, icerik_tl as T

W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
q = lambda t: "{%s}%s" % (W, t)
TPL = os.path.join(REPO, "prosedurler", "EMS.SO.PRO.23.04. SOP – Shade Band and Dye Lot Control.docx")
DATE = "15.12.2026"
REV = "yeni-2026-12-15-nscs2-lg1-nqp3"
RF = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/>'

def run(t, b=False, rtl=False):
    return '<w:r><w:rPr>%s%s%s<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">%s</w:t></w:r>' % (RF, "<w:b/><w:bCs/>" if b else "", "<w:rtl/>" if rtl else "", escape(t))

def para(runs, rtl=False, head=False, pb=False):
    ppr = '<w:pStyle w:val="ListeParagraf"/>'
    if pb: ppr += "<w:pageBreakBefore/>"
    if rtl: ppr += "<w:bidi/>"
    ppr += '<w:spacing w:before="120" w:after="60"/>' if head else '<w:spacing w:after="80"/>'
    ppr += '<w:ind w:left="0" w:right="709"/>' if rtl else '<w:ind w:left="709" w:right="0"/>'
    if not head: ppr += '<w:jc w:val="both"/>'
    return '<w:p xmlns:w="%s"><w:pPr>%s</w:pPr>%s</w:p>' % (W, ppr, "".join(runs))

def build_lang(d, lang):
    ar = lang == "ar"; L = 1 if ar else 0
    X = lambda en, a: a if ar else en
    P = []
    H = lambda en, a, pb=False: P.append(para([run(X(en, a), True, ar)], ar, True, pb))
    H2 = lambda t: P.append(para([run(t, True, ar)], ar, True))
    TX = lambda t: P.append(para([run(t, False, ar)], ar))
    BL = lambda t: P.append(para([run("• ", False, ar), run(t, False, ar)], ar))
    BLANK = lambda: P.append(para([], ar))
    H("PURPOSE", "الغرض", True); TX(d["purpose"][L]); BLANK()
    H("SCOPE", "النطاق"); TX(d["scope"][L]); BLANK()
    H("RESPONSIBILITIES", "المسؤوليات")
    for r in d["resp"]: P.append(para([run("• ", False, ar), run(r[1] if ar else r[0], True, ar), run(": " + r[3 if ar else 2], False, ar)], ar))
    BLANK()
    H("DEFINITIONS", "التعريفات")
    for r in d["defs"]: P.append(para([run("• ", False, ar), run(r[1] if ar else r[0], True, ar), run(": " + r[3 if ar else 2], False, ar)], ar))
    BLANK()
    if d["kind"] == "SOP": H("MAIN AND SUB PROCESSES", "العمليات الرئيسية والفرعية")
    else: H("INSTRUCTIONS", "التعليمات")
    n = 0
    for st, sa, items in d["secs"]:
        n += 1; H2("%d. %s" % (n, X(st, sa)))
        k = 0
        for it in items:
            t = it[L]
            if t.startswith("•"): BL(t[1:])
            else: k += 1; TX("%d.%d. %s" % (n, k, t))
        BLANK()
    n += 1; H2("%d. %s" % (n, X("RELATED DOCUMENTS AND RECORDS", "الوثائق والسجلات ذات الصلة")))
    for c, en, a in d["rel"]: TX("%s %s" % (c, a if ar else en))
    BLANK()
    n += 1; H2("%d. %s" % (n, X("FEEDBACK AND MONITORING", "التغذية الراجعة والمتابعة"))); TX(d["fb"][L])
    return P

def build(d, outdir):
    fn = "%s. %s.docx" % (d["code"], d["en"])
    out = os.path.join(outdir, fn)
    zin = zipfile.ZipFile(TPL); zo = zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED)
    for it in zin.infolist():
        data = zin.read(it.filename)
        if it.filename == "word/document.xml":
            root = etree.fromstring(data); b = root.find(q("body")); kids = list(b)
            for k in kids[:120]: b.remove(k)
            pos = 0
            for x in build_lang(d, "en") + build_lang(d, "ar"): b.insert(pos, etree.fromstring(x)); pos += 1
            for dr in list(root.iter(q("drawing"))):
                p = dr.getparent(); p.getparent().remove(p)         # imza görüntüleri: taslak, imzasız
            tbl = b.find(q("tbl")); idx = list(b).index(tbl) + 1
            for line in d["sign"]:
                b.insert(idx, etree.fromstring(para([run(line, False, False)], False))); idx += 1
            data = etree.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)
        elif it.filename == "word/header2.xml":
            root = etree.fromstring(data); ts = list(root.iter(q("t")))
            ts[0].text = d["en"].upper(); ts[1].text = d["ar"]
            ts[8].text = "NQP." + d["code"][4:] + "."; ts[9].text = "… / … / …"; ts[10].text = ""
            ts[11].text = "R0"; ts[12].text = "0"; ts[13].text = DATE
            data = etree.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)
        zo.writestr(it, data)
    zo.close()
    return fn

# ---- mevcut SO.PRO.23.04'e denim bölümü ekleme ----
def ptext(p): return "".join(t.text or "" for t in p.iter(q("t")))
def set_text(p, text):
    ts = list(p.iter(q("t")))
    ts[0].text = text
    for t in ts[1:]:
        r = t.getparent(); r.getparent().remove(r)
def clone(src, text):
    p = copy.deepcopy(src); set_text(p, text); return p
def patch_2304(src_path, out_path):
    A = S.DENIM_ADD_23_04
    if "DENIM FABRIC RECEIVING" in zipfile.ZipFile(src_path).read("word/document.xml").decode("utf8"):
        print("23.04 zaten birleştirilmiş; atlandı"); import shutil; shutil.copyfile(src_path, out_path); return
    zin = zipfile.ZipFile(src_path); zo = zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED)
    for it in zin.infolist():
        data = zin.read(it.filename)
        if it.filename == "word/document.xml":
            root = etree.fromstring(data); b = root.find(q("body")); ps = [p for p in b.iter(q("p"))]
            find = lambda start: [p for p in ps if ptext(p).strip().startswith(start)]
            # kapsam cümlesi
            for start, extra in (("This SOP covers all dyed", A["scope_extra"][0]), ("يشمل هذا الإجراء جميع الأقمشة", A["scope_extra"][1])):
                p = find(start)[0]; ts = list(p.iter(q("t"))); ts[-1].text = ts[-1].text.rstrip() + extra
            # yeniden numaralama
            ren = [("6. MONITORING AND PERFORMANCE", "7. MONITORING AND PERFORMANCE"), ("6.1. The Dyehouse Manager", None), ("7. RELATED DOCUMENTS AND RECORDS", "8. RELATED DOCUMENTS AND RECORDS"), ("8. FEEDBACK AND MONITORING", "9. FEEDBACK AND MONITORING"),
                   ("6. المتابعة والأداء", "7. المتابعة والأداء"), ("6.1. يتابع مدير", None), ("7. الوثائق والسجلات ذات الصلة", "8. الوثائق والسجلات ذات الصلة"), ("8. التغذية الراجعة والمتابعة", "9. التغذية الراجعة والمتابعة")]
            for old, new in ren:
                p = find(old)[0]; ts = list(p.iter(q("t")))
                if new: ts[0].text = new
                else: ts[0].text = ts[0].text.replace("6.1.", "7.1.", 1)
            # EN/AR yeni bölüm
            for lang, (h_src, i_src, r_src, blank_src, before, after_start) in {
                "en": ("1. DYE LOT IDENTIFICATION", "1.1. Every dyeing batch", "NQP.BY.PRO.06.01. Recipe Preparation", None, "7. MONITORING AND PERFORMANCE", "NQP.KS.PRO.22.02. Nonconforming Product Control Procedure"),
                "ar": ("1. تحديد دفعة الصباغة", "1.1. تُعطى كل دفعة", "NQP.BY.PRO.06.01. إجراء إعداد", None, "7. المتابعة والأداء", "NQP.KS.PRO.22.02. إجراء التحكم في المنتج غير المطابق")}.items():
                L = 0 if lang == "en" else 1
                hp, ip, rp = find(h_src)[0], find(i_src)[0], find(r_src)[0]
                tgt = find(before)[0]
                prev = tgt.getprevious()      # bölümler arası boş paragraf
                parent = tgt.getparent(); pos = list(parent).index(tgt)
                new = [clone(hp, "6. " + A["title"][L])] + [clone(ip, "6.%d. %s" % (k + 1, it[L])) for k, it in enumerate(A["items"])] + [copy.deepcopy(prev)]
                for x in new: parent.insert(pos, x); pos += 1
                last = find(after_start)[0]
                for c, en, ar in reversed(A["rel"]):
                    last.addnext(clone(rp, "%s %s" % (c, ar if L else en)))
            data = etree.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)
        elif it.filename == "word/header2.xml":
            root = etree.fromstring(data); ts = list(root.iter(q("t")))
            ts[12].text = "1"; ts[13].text = DATE
            data = etree.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)
        zo.writestr(it, data)
    zo.close()

DOCS = [S.SOP_RECIPE, S.SOP_LASER, S.SOP_PP, T.TL_SCRAPE, T.TL_WASTE]

if __name__ == "__main__":
    yaz = "--yaz" in sys.argv
    outdir = os.path.join(REPO, "prosedurler") if yaz else os.path.join(HERE, "_cikti")
    os.makedirs(outdir, exist_ok=True)
    mpath = os.path.join(REPO, "prosedurler", "manifest.json")
    man = json.load(open(mpath, encoding="utf-8"))
    for d in DOCS:
        fn = build(d, outdir); print("yazıldı:", fn)
        if yaz:
            code = d["code"] + "."
            if any(x["code"] == code and x["file"] != fn for x in man): raise SystemExit("KOD ÇAKIŞMASI: " + code)
            e = {"folder": d["folder"], "code": code, "name": fn[:-5], "file": fn, "rev": REV}
            man = [x for x in man if x["code"] != code] + [e]
    # 23.04 birleştirme
    src = TPL
    fn2 = os.path.basename(TPL)
    tmp = os.path.join(HERE, "_cikti", "23.04.docx"); os.makedirs(os.path.dirname(tmp), exist_ok=True)
    patch_2304(src, tmp); print("birleştirildi:", fn2)
    if yaz:
        import shutil
        shutil.copyfile(tmp, TPL)
        for x in man:
            if x["code"] == "EMS.SO.PRO.23.04." and not x["rev"].endswith("-dn1"): x["rev"] += "-dn1"
        json.dump(man, open(mpath, "w", encoding="utf-8", newline=""), ensure_ascii=False, indent=1)
        open(mpath, "a", encoding="utf-8", newline="").write("\n")
