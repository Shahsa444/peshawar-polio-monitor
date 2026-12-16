const DERM = {
    plan: { PESHAWAR: 7, KHYBER: 7 },
    camp: { PESHAWAR: 5, KHYBER: 5 },
    lib: "assets/pptxgen.bundle.js",
    C: {
      green: "006837",
      gold: "C3922E",
      head: "274E13",
      tag: "EFE3D3",
      red: "990000",
      blue: "1F5C8B",
      grid: "BFBFBF",
      zebra: "F4F7F2",
      ink: "1A1A1A",
      mute: "595959",
    },
  },
  plannedDays = (E) => DERM.plan[E] || 4;
function dermDays(E, ee) {
  return [
    ...new Set(
      D.cov
        .filter(
          (n) =>
            n.camp === ee && n.district === E && n.day && !/^LO/.test(n.day),
        )
        .map((n) => n.day),
    ),
  ].sort((n, d) => dayOrd(n) - dayOrd(d));
}
function dermDaySet(E, ee, n, d) {
  if (n === "full") return null;
  const z = dermDays(E, ee);
  return new Set(n === "only" ? z.slice(d - 1, d) : z.slice(0, d));
}
function dermCov(E, ee, n, d = () => "all", z = () => !0) {
  const A = new Map();
  for (const Q of D.cov) {
    if (Q.camp !== ee || Q.district !== E || !z(Q) || (n && !n.has(Q.day)))
      continue;
    const T = d(Q);
    let V = A.get(T);
    V || ((V = Object.fromEntries(COV_F.map((oe) => [oe, 0]))), A.set(T, V));
    for (const oe of COV_F) V[oe] += Q.v[oe];
  }
  const L = new Map();
  for (const [Q, T] of A) L.set(Q, covM(T));
  return L;
}
function dermIcmSet(E, ee) {
  if (E === "full") return null;
  const n = [];
  for (let d = E === "only" ? ee : 1; d <= ee; d++) n.push(String(d));
  return new Set(n);
}
function dermIcm(E, ee, n, d = () => !0) {
  return D.icm.filter(
    (z) =>
      z.camp === ee && z.district === E && (!n || n.has(String(z.day))) && d(z),
  );
}
// Day positions for the tehsil and UC comparison slides. They follow the same download choice as the rest of the deck:
// one day (compared with the day before), days 1 to N together, or the full campaign.
function dermCmpSpec(E, ee, n, d) {
  const days = dermDays(E, ee),
    N = Math.min(Math.max(1, d || 1), days.length),
    upto = Array.from({ length: N }, (_, j) => j);
  if (n === "full")
    return { days, cols: days.map((_, j) => j), cons: null, hh: null, N };
  if (n === "only")
    return { days, cols: N > 1 ? [N - 2, N - 1] : [0], cons: [N - 1], hh: upto, N };
  return { days, cols: upto, cons: upto, hh: upto, N };
}
// Coverage, ICM and AIC monitoring figures for the given day positions (null = whole campaign), grouped by keyFn.
function dermCmpData(E, ee, ix, keyFn) {
  const days = dermDays(E, ee),
    labs = ix == null ? null : new Set(ix.map((j) => days[j])),
    nums = ix == null ? null : new Set(ix.map((j) => String(j + 1))),
    cov = dermCov(E, ee, labs, keyFn),
    icm = new Map();
  for (const r of dermIcm(E, ee, nums)) {
    const k = keyFn(r);
    let o = icm.get(k);
    o || ((o = Object.fromEntries(ICM_F.map((f) => [f, 0]))), icm.set(k, o));
    o.clusters++;
    for (const f of ICM_F) f !== "clusters" && (o[f] += r.v[f]);
  }
  for (const [k, o] of icm) icm.set(k, icmM(o));
  const amB = monCampOf(D.amCamps, ee),
    am = new Map();
  if (amB)
    for (const r of D.am)
      if (r.camp === amB && r.district === E && (!nums || nums.has(r.day))) {
        const k = keyFn(r);
        (am.get(k) || am.set(k, []).get(k)).push(r);
      }
  for (const [k, list] of am) am.set(k, amAgg(list));
  return { cov, icm, am };
}
function dermPrevCamps(E, ee, n) {
  const d = n.indexOf(ee),
    z = (Q) =>
      D.cov.reduce(
        (T, V) =>
          T +
          (V.district === E && campKey(V.camp) === campKey(Q) ? V.v.neap : 0),
        0,
      ),
    A = z(ee),
    L = (Q) =>
      (D.cov.some((T) => T.camp === Q && T.district === E) ||
        D.icm.some((T) => T.camp === Q && T.district === E)) &&
      (!A || z(Q) >= A * 0.5);
  return n.slice(0, d).filter(L).slice(-2).concat([ee]);
}
const pctT = (E) =>
    E == null || !isFinite(E) ? "\u2013" : Math.round(E * 100) + "%",
  numT = (E) =>
    E == null || !isFinite(E) ? "\u2013" : nf.format(Math.round(E)),
  campUp = (E) => String(E).toUpperCase();
// ---- Shared helpers for the district decks (ERM and Post Campaign Review) ----
// Rows of one campaign and district from the NEAP export (teams, AICs, UPEC, UCMO...).
function hrNeapRows(district, camp) {
  const b = (D.neapCamps || []).find((x) => campKey(x) === campKey(camp));
  return b ? (D.neapByCamp.get(b) || []).filter((r) => r.district === district) : [];
}
// Team and AIC monitoring rows for one campaign and district.
function monCampOf(list, camp) {
  return (list || []).find((x) => campKey(x) === campKey(camp)) || null;
}
function tmRowsFor(district, camp) {
  const b = monCampOf(D.tmCamps, camp);
  return b && TM.loaded[b] ? D.tm.filter((r) => r.camp === b && r.district === district) : [];
}
function amRowsFor(district, camp) {
  const b = monCampOf(D.amCamps, camp);
  return b ? D.am.filter((r) => r.camp === b && r.district === district) : [];
}
// Re-read the saved data files, so every download uses what was last saved in Excel.
async function deckRefreshData(camps) {
  const steps = [
    () => LOADERS.cov(),
    () => LOADERS.icm(),
    () => loadPre(),
    () => LOADERS.teammon(),
    () => LOADERS.aicmon(),
  ];
  for (const step of steps) {
    try {
      await step();
    } catch (err) {
      console.error(err);
    }
  }
  for (const c of camps) {
    const b = monCampOf(D.tmCamps, c);
    if (!b) continue;
    delete TM.loaded[b];
    delete TM.loading[b];
    try {
      await tmLoad(b);
    } catch (err) {
      console.error(err);
    }
  }
}
// District outline with tehsil and UC boundaries for the HR profile slide (null if it cannot be drawn).
async function hrMapImage(district) {
  try {
    return await pcrMap(district, new Map(), null, { w: 900 });
  } catch (err) {
    console.error(err);
    return null;
  }
}
// Cell shading from the dashboard's own bands (green / amber / red).
function monShade(ind, v) {
  const b = v == null || !isFinite(v) ? null : bandOf(ind, v);
  return b === "pass"
    ? { color: "C6EFCE" }
    : b === "watch"
      ? { color: "FFEB9C" }
      : b === "fail"
        ? { color: "FFC7CE" }
        : void 0;
}
function dermOpen() {
  const E = Object.keys(D.H).sort(),
    ee = S.geo.district || "",
    n = S.cov.camp;
  openModal(
    `<div class="card-h"><div><h3 id="modal-h">Evening Review Meeting deck</h3><p>Builds the district ERM PowerPoint from the live data \u2014 ready in a few seconds</p></div><button class="ibtn" data-close aria-label="Close">${X_ICON}</button></div>
  <div class="card-b derm">
    <div class="frow">
      <div class="fld"><label for="dm-d">District</label><select id="dm-d"><option value="">Choose a district\u2026</option>${E.map((d) => `<option value="${esc(d)}"${d === ee ? " selected" : ""}>${esc(tc(d))}</option>`).join("")}</select></div>
      <div class="fld"><label for="dm-c">Campaign</label><select id="dm-c">${D.covCamps
        .slice()
        .reverse()
        .map((d) => `<option${d === n ? " selected" : ""}>${esc(d)}</option>`)
        .join("")}</select></div>
      <div class="fld"><label for="dm-dt">Meeting date</label><input class="inp" id="dm-dt" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
    </div>
    <div id="dm-info" class="dm-info"></div>
    <div class="dm-sec"><div class="dm-l">Which day?</div><div class="chips" id="dm-days"></div></div>
    <div class="dm-sec"><div class="dm-l">What should the deck cover?</div><div class="dm-opts" id="dm-mode">
      <label class="dm-o"><input type="radio" name="dm-m" value="upto" checked><span><b id="dm-up-t">Days 1\u2013N together</b><small>Every slide shows the days done so far, compared with the same days of the last 2 rounds</small></span></label>
      <label class="dm-o"><input type="radio" name="dm-m" value="only"><span><b id="dm-only-t">Day N only</b><small>Only the selected day, compared with the same day of the last 2 rounds</small></span></label>
      <label class="dm-o"><input type="radio" name="dm-m" value="full"><span><b>Full campaign, all days</b><small>Whole campaign including catch-up and leftover, compared with the last 2 full rounds</small></span></label>
    </div></div>
    <div class="dm-sec"><div class="dm-l">Slides to include</div><div class="dm-chk">
      <label><input type="checkbox" id="dm-s1" checked> Coverage comparison (last 3 rounds)</label>
      <label><input type="checkbox" id="dm-s2" checked> Still-missed UCs by tehsil (this round)</label>
      <label><input type="checkbox" id="dm-s3" checked> ICM analysis (last 3 rounds + this round)</label>
      <label><input type="checkbox" id="dm-s4" checked> Team &amp; AIC monitoring (process indicators)</label>
      <label><input type="checkbox" id="dm-s5" checked> Tehsil &amp; UC comparison (day-wise and consolidated)</label>
    </div></div>
    <div class="dm-foot"><span class="note" id="dm-msg"></span><button class="btn pri dm-go" id="dm-go" type="button"><span>Download PowerPoint</span></button></div>
  </div>`,
    (d) => {
      const z = () => {
        const A = $("#dm-d", d).value,
          L = $("#dm-c", d).value,
          Q = A ? dermDays(A, L) : [],
          T = A ? plannedDays(A) : 4,
          V = D.icmByKey[campKey(L)],
          oe =
            A && V
              ? [
                  ...new Set(
                    D.icm
                      .filter((G) => G.camp === V && G.district === A)
                      .map((G) => +G.day),
                  ),
                ].sort((G, pe) => G - pe)
              : [],
          K = Math.max(Q.length, oe.at(-1) || 0);
        let we = +(d.dataset.day || 0);
        (!we || we > Math.max(T, K)) && (we = Math.max(1, Q.length || K)),
          (d.dataset.day = we),
          ($("#dm-info", d).innerHTML = A
            ? `<b>${esc(tc(A))}</b> runs a <b>${T}-day</b> campaign. Days with data in ${esc(L)}: ${Q.length ? Q.map((G, pe) => `Day ${pe + 1} <span class="note">(${esc(DAYLAB(G))})</span>`).join(", ") : "none yet"}${oe.length ? ` \xB7 ICM days ${oe.join(", ")}` : ""}`
            : "Pick the district this deck is for."),
          ($("#dm-days", d).innerHTML = Array.from(
            { length: Math.max(T, K) },
            (G, pe) => pe + 1,
          )
            .map(
              (G) =>
                `<button type="button" class="chip" data-dd="${G}" aria-pressed="${G === we}"${G > K ? ' disabled title="No data for this day yet"' : ""}>Day ${G}</button>`,
            )
            .join("")),
          $$("[data-dd]", d).forEach(
            (G) =>
              (G.onclick = () => {
                (d.dataset.day = G.dataset.dd), z();
              }),
          ),
          ($("#dm-up-t", d).textContent =
            we === 1 ? "Day 1" : `Days 1\u2013${we} together`),
          ($("#dm-only-t", d).textContent = `Day ${we} only`),
          ($("#dm-go", d).disabled = !A || !K);
      };
      ($("#dm-d", d).onchange = () => {
        (d.dataset.day = ""), z();
      }),
        ($("#dm-c", d).onchange = () => {
          (d.dataset.day = ""), z();
        }),
        z(),
        ($("#dm-go", d).onclick = async () => {
          const A = $("#dm-go", d),
            L = $("#dm-msg", d),
            Q = {
              district: $("#dm-d", d).value,
              camp: $("#dm-c", d).value,
              day: +d.dataset.day,
              mode: $("input[name=dm-m]:checked", d).value,
              date: $("#dm-dt", d).value,
              cov: $("#dm-s1", d).checked,
              blocks: $("#dm-s2", d).checked,
              icm: $("#dm-s3", d).checked,
              mon: $("#dm-s4", d).checked,
              tuc: $("#dm-s5", d).checked,
            };
          (A.disabled = !0),
            A.classList.add("busy"),
            (L.textContent = "Building slides\u2026");
          try {
            const T = await dermBuild(Q, (V) => (L.textContent = V));
            L.innerHTML = `<b style="color:var(--pass)">Done \u2014 ${T} slides downloaded.</b>`;
          } catch (T) {
            console.error(T),
              (L.innerHTML = `<span style="color:var(--fail)">Could not build the deck: ${esc(T.message)}</span>`);
          } finally {
            (A.disabled = !1), A.classList.remove("busy");
          }
        });
    },
  );
}
async function dataURL(E) {
  try {
    const ee = await fetch(E);
    if (!ee.ok) return null;
    const n = await ee.blob();
    return await new Promise((d) => {
      const z = new FileReader();
      (z.onload = () => d(z.result)), z.readAsDataURL(n);
    });
  } catch {
    return null;
  }
}
// Automatic entrance animations (no clicks): each slide's title fades in, then charts, tables and maps
// wipe or fade in one after another. Added to the saved file after PptxGenJS has built it.
async function dermAddMotion(buf) {
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js");
  const zip = await window.JSZip.loadAsync(buf),
    NS = "http://schemas.openxmlformats.org/presentationml/2006/main",
    parser = new DOMParser(),
    ser = new XMLSerializer();
  for (const f of Object.keys(zip.files).filter((x) => /^ppt\/slides\/slide\d+\.xml$/.test(x))) {
    const xml = parser.parseFromString(await zip.file(f).async("string"), "application/xml"),
      root = xml.documentElement,
      tree = root.getElementsByTagNameNS(NS, "spTree")[0];
    if (!tree) continue;
    const targets = [];
    for (const el of Array.from(tree.children)) {
      const cnv = el.getElementsByTagNameNS(NS, "cNvPr")[0];
      if (!cnv) continue;
      const id = cnv.getAttribute("id"),
        txt = el.textContent.trim();
      if (el.localName === "sp") {
        if (!txt || /^Source:/.test(txt) || /^\d+$/.test(txt) || (txt.length <= 4 && /^[A-Z]+$/.test(txt))) continue;
        targets.push({ id, kind: "text", bld: "p" });
      } else if (el.localName === "graphicFrame") {
        const uri = el.getElementsByTagName("a:graphicData")[0]?.getAttribute("uri") || "";
        targets.push({ id, kind: "wipe", bld: /chart/.test(uri) ? "g" : "" });
      } else if (el.localName === "pic") {
        targets.push({ id, kind: "fade", bld: "" });
      }
    }
    if (!targets.length) continue;
    let cid = 2;
    const next = () => ++cid,
      eff = (t, node, delay, pid, sub, filt, dur) => {
        const a = next(), b = next(), c = next(), d = next();
        return `<p:par><p:cTn id="${a}" presetID="${pid}" presetClass="entr" presetSubtype="${sub}" fill="hold" grpId="0" nodeType="${node}"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="${b}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${t.id}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="${filt}"><p:cBhvr><p:cTn id="${c}" dur="${dur}"/><p:tgtEl><p:spTgt spid="${t.id}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>`;
      };
    const first = targets[0],
      rest = targets.slice(1),
      g1 = next(),
      firstFx = first.kind === "text" ? eff(first, "afterEffect", 0, 10, 0, "fade", 500) : eff(first, "afterEffect", 0, 10, 0, "fade", 500),
      g2 = next(),
      restFx = rest
        .map((t, k) =>
          t.kind === "wipe"
            ? eff(t, "withEffect", k * 150, 22, 8, "wipe(left)", 700)
            : eff(t, "withEffect", k * 150, 10, 0, "fade", 500),
        )
        .join(""),
      outer = next(),
      seqId = next(),
      bld = targets
        .filter((t) => t.bld === "p")
        .map((t) => `<p:bldP spid="${t.id}" grpId="0"/>`)
        .concat(targets.filter((t) => t.bld === "g").map((t) => `<p:bldGraphic spid="${t.id}" grpId="0"><p:bldAsOne/></p:bldGraphic>`))
        .join(""),
      timing = `<p:timing xmlns:p="${NS}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst><p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst><p:par><p:cTn id="${g1}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${firstFx}</p:childTnLst></p:cTn></p:par>${rest.length ? `<p:par><p:cTn id="${g2}" fill="hold"><p:stCondLst><p:cond delay="500"/></p:stCondLst><p:childTnLst>${restFx}</p:childTnLst></p:cTn></p:par>` : ""}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>${bld ? `<p:bldLst>${bld}</p:bldLst>` : ""}</p:timing>`,
      transition = `<p:transition xmlns:p="${NS}" spd="med"><p:fade/></p:transition>`,
      tDoc = parser.parseFromString(timing, "application/xml").documentElement,
      trDoc = parser.parseFromString(transition, "application/xml").documentElement;
    for (const old of [...root.getElementsByTagNameNS(NS, "timing"), ...root.getElementsByTagNameNS(NS, "transition")]) old.remove();
    const ext = Array.from(root.children).find((c) => c.localName === "extLst") || null;
    root.insertBefore(xml.importNode(trDoc, true), ext);
    root.insertBefore(xml.importNode(tDoc, true), ext);
    zip.file(f, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + ser.serializeToString(root));
  }
  return zip.generateAsync({ type: "arraybuffer", compression: "DEFLATE" });
}
function dermSave(data, name) {
  const url = URL.createObjectURL(
    new Blob([data], { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
async function dermBuild(E, ee) {
  if ((await loadScript(DERM.lib), !window.PptxGenJS))
    throw new Error("PowerPoint library did not load");
  ee("Refreshing the saved data\u2026");
  await deckRefreshData(dermPrevCamps(E.district, E.camp, D.covCamps));
  const n = DERM.C,
    d = E.district,
    z = E.camp,
    A = E.day,
    L = E.mode,
    Q = D.icmByKey[campKey(z)],
    T = new Date(E.date || Date.now())
      .toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
      .toUpperCase(),
    V =
      L === "full"
        ? "Full campaign"
        : L === "only"
          ? `Day-${A}`
          : A === 1
            ? "Day-1"
            : `${A}-Day's`,
    oe = new PptxGenJS();
  (oe.layout = "LAYOUT_16x9"),
    (oe.author = "ERU Peshawar Dashboard"),
    (oe.title = `ERM ${tc(d)} ${V} ${z}`);
  const [K, we] = await Promise.all([
      dataURL("assets/logo-kp.png"),
      dataURL("assets/logo-pei.jpg"),
    ]),
    G = "Calibri";
  let pe = 0;
  const De = `Source: IDIMS / ICM app as of ${T} \xB7 ERU Peshawar Dashboard`,
    de = (W, I) => {
      const N = oe.addSlide();
      return (
        pe++,
        N.addText(W, {
          x: 0.3,
          y: 0.12,
          w: 8.3,
          h: 0.55,
          fontFace: G,
          fontSize: 17,
          bold: !0,
          color: n.ink,
          valign: "middle",
        }),
        I &&
          N.addText(I, {
            x: 8.9,
            y: 0,
            w: 1.1,
            h: 0.3,
            fontFace: G,
            fontSize: 9,
            color: n.ink,
            fill: { color: n.tag },
            align: "center",
            valign: "middle",
          }),
        N.addShape(oe.ShapeType.line, {
          x: 0.3,
          y: 0.7,
          w: 9.4,
          h: 0,
          line: { color: n.gold, width: 1.2 },
        }),
        N.addText(De, {
          x: 0.3,
          y: 5.3,
          w: 7,
          h: 0.25,
          fontFace: G,
          fontSize: 7.5,
          color: n.mute,
        }),
        N.addText(String(pe), {
          x: 9.2,
          y: 5.28,
          w: 0.5,
          h: 0.28,
          fontFace: G,
          fontSize: 9,
          color: n.mute,
          align: "right",
        }),
        N
      );
    },
    X = (W, I) => {
      const N = oe.addSlide();
      return (
        pe++,
        (N.background = { color: "FFFFFF" }),
        N.addShape(oe.ShapeType.rect, {
          x: 0,
          y: 2.02,
          w: 10,
          h: 3.61,
          fill: { color: n.green },
          line: { color: n.green },
        }),
        N.addShape(oe.ShapeType.rect, {
          x: 0,
          y: 1.8,
          w: 10,
          h: 0.13,
          fill: { color: n.gold },
          line: { color: n.gold },
        }),
        we && N.addImage({ data: we, x: 0.25, y: 0.25, w: 2, h: 0.64 }),
        K && N.addImage({ data: K, x: 8.75, y: 0.1, w: 1.08, h: 1.12 }),
        N.addText(
          [
            { text: W, options: { fontSize: 28, bold: !0, breakLine: !0 } },
            { text: I, options: { fontSize: 18, bold: !0 } },
          ],
          {
            x: 0.45,
            y: 2.55,
            w: 9,
            h: 1.5,
            fontFace: G,
            color: "FFFFFF",
            valign: "top",
          },
        ),
        N.addText(T, {
          x: 0.45,
          y: 4.95,
          w: 4,
          h: 0.35,
          fontFace: G,
          fontSize: 12,
          bold: !0,
          color: "FFFFFF",
        }),
        N
      );
    },
    u = (W, I = n.head) => ({
      text: W,
      options: {
        bold: !0,
        color: "FFFFFF",
        fill: { color: I },
        align: "center",
        valign: "middle",
      },
    }),
    e = (W, I = {}) => ({
      text: W == null ? "" : String(W),
      options: { align: "center", valign: "middle", ...I },
    }),
    M = (W, I, N, j = 0.95, he = 0.3, HX = null) => {
      const hc = (t, o = {}) => {
          const c = u(t);
          c.options = { ...c.options, ...o };
          return c;
        },
        ye =
          HX && HX.grp
            ? [
                [
                  hc("Category", { rowspan: 2 }),
                  hc("Indicator", { rowspan: 2 }),
                  ...HX.heads.slice(0, -3).map((h) => hc(h, { rowspan: 2 })),
                  hc(HX.grp, { colspan: 3 }),
                ],
                HX.heads.slice(-3).map((h) => hc(h)),
              ]
            : [
                [
                  u("Category"),
                  u("Indicator"),
                  ...(HX && HX.heads ? HX.heads : N.map((se) => campUp(se))).map((h) => u(h)),
                ],
              ];
      for (const [se, fe] of I)
        fe.forEach(([Y, v, B], ue) => {
          const ge = [];
          ue === 0 &&
            ge.push({
              text: se,
              options: {
                rowspan: fe.length,
                bold: !0,
                valign: "middle",
                align: "left",
                fill: { color: "FFFFFF" },
              },
            }),
            ge.push(e(Y, { align: "left", bold: !!B })),
            v.forEach((Z, J) =>
              ge.push(
                e(Z, {
                  bold: !!B || J === v.length - 1,
                  fill: J === v.length - 1 ? { color: "EEF5E9" } : void 0,
                }),
              ),
            ),
            ye.push(ge);
        });
      W.addTable(ye, {
        x: 0.45,
        y: j,
        w: 9.1,
        colW: HX
          ? [1.6, 2.4, ...N.map(() => 5.1 / N.length)]
          : [1.7, 3, ...N.map(() => 4.4 / N.length)],
        fontFace: G,
        fontSize: 10.5,
        color: n.ink,
        rowH: HX ? Math.min(he, he > 0.3 ? 0.36 : 0.25) : he,
        border: { type: "solid", pt: 0.6, color: n.grid },
        autoPage: !1,
      });
    },
    w = dermPrevCamps(d, z, D.covCamps),
    me = (W, I) => one(dermCov(d, I, W)),
    Se = (W, I, N) => dermDaySet(d, W, I, N),
    g = w.map(
      (W) =>
        me(Se(W, L, A), W) ||
        covM(Object.fromEntries(COV_F.map((I) => [I, 0]))),
    ),
    k = (W, I, N = numT) => W.map((j) => N(I(j))),
    ne = `Evening Review Meeting - District ${tc(d)}`;
  X(ne, `${V.replace("Day-", "Day ")} - ${campUp(z)}`);
  const MB = {
      hh: { band: [0.95, null], hb: !0 },
      daily: { band: [0.85, 0.95], hb: !0 },
      ms: { band: [0.02, null], hb: !1 },
      icm: { band: [0.9, null], hb: !0 },
    },
    mapPage = async (title, vals, band, legend, fmt, note) => {
      const s = de(title, "MAP"),
        img = await pcrMap(d, vals, null, {
          band: (v) => bandOf(band, v),
          fmt,
        });
      if (img) {
        const sc = Math.min(6.3 / img.w, 4.2 / img.h);
        s.addImage({
          data: img.data,
          x: 0.35,
          y: 1.0,
          w: img.w * sc,
          h: img.h * sc,
        });
      } else
        s.addText("Map not available for this district.", {
          x: 0.45,
          y: 1.1,
          w: 6,
          h: 0.4,
          fontFace: G,
          fontSize: 12,
          color: n.mute,
        });
      const cnt = new Map();
      for (const uc of D.U.filter((x) => x.district === d)) {
        const k = bandOf(band, vals.get(uc.key)) || "na";
        cnt.set(k, (cnt.get(k) || 0) + 1);
      }
      s.addText("UCs by colour", {
        x: 7.0,
        y: 1.0,
        w: 2.7,
        h: 0.3,
        fontFace: G,
        fontSize: 12,
        bold: !0,
        color: n.ink,
      });
      let ly = 1.4;
      for (const [lab, key] of legend) {
        s.addShape(oe.ShapeType.rect, {
          x: 7.0,
          y: ly + 0.04,
          w: 0.3,
          h: 0.26,
          fill: { color: pcrHex(key) },
          line: { color: "7F7F7F", width: 0.5 },
        });
        s.addText(lab, {
          x: 7.4,
          y: ly,
          w: 2.3,
          h: 0.34,
          fontFace: G,
          fontSize: 10,
          color: n.ink,
          valign: "middle",
        });
        const cc = cnt.get(key || "na") || 0;
        s.addText(`${cc} ${cc === 1 ? "UC" : "UCs"}`, {
          x: 7.4,
          y: ly + 0.33,
          w: 2.3,
          h: 0.25,
          fontFace: G,
          fontSize: 9,
          color: n.mute,
        });
        ly += 0.78;
      }
      s.addText(note, {
        x: 7.0,
        y: ly + 0.1,
        w: 2.7,
        h: 1.3,
        fontFace: G,
        fontSize: 8.5,
        italic: !0,
        color: n.mute,
        valign: "top",
      });
    };
  if (E.hr !== false) {
    ee("District profile…");
    await new Promise((W) => setTimeout(W, 0));
    const hrRows = hrNeapRows(d, z),
      hs = neapAgg(hrRows),
      hm = await hrMapImage(d),
      o = de(`District profile — ${tc(d)} · ${campUp(z)}`, "HR"),
      hpc = (v, b) => `${numT(v)} (${pctT(div(v, b))})`;
    if (!hrRows.length) {
      o.addText("No NEAP data for this campaign yet.", {
        x: 0.45,
        y: 1.1,
        w: 5.6,
        h: 0.4,
        fontFace: G,
        fontSize: 13,
        color: n.mute,
      });
    } else {
      const rows = [
        ["Union councils", numT(hs.ucs), 1],
        ["Teams (total)", numT(hs.teams), 1],
        ["Mobile teams", numT(hs.mt)],
        ["Fixed teams", numT(hs.ft)],
        ["Transit teams", numT(hs.tp)],
        ["Area in-charges (AICs)", numT(hs.aic), 1],
        ["Female AICs", numT(hs.aicF)],
        ["Government AICs", numT(hs.aicG)],
        ["Trained AICs", hpc(hs.aicT, hs.aic)],
        ["UPEC held (UCs)", hpc(hs.upec, hs.ucs), 1],
        ["UCMO present (UCs)", hpc(hs.ucmo, hs.ucs)],
        ["UC Secretary present (UCs)", hpc(hs.ucsec, hs.ucs)],
        ["Zonal supervisors", numT(hs.zs)],
        ["Teams with trained members", numT(hs.tmTc)],
      ];
      o.addTable(
        [
          [u("Indicator"), u("This campaign")],
          ...rows.map(([a, b, bold], i) => [
            e(a, {
              align: "left",
              bold: !!bold,
              fill: i % 2 ? void 0 : { color: n.zebra },
            }),
            e(b, { bold: !!bold, fill: i % 2 ? void 0 : { color: n.zebra } }),
          ]),
        ],
        {
          x: 0.45,
          y: 1.0,
          w: 5.6,
          colW: [3.8, 1.8],
          fontFace: G,
          fontSize: 11,
          color: n.ink,
          rowH: 0.27,
          border: { type: "solid", pt: 0.5, color: n.grid },
          autoPage: !1,
        },
      );
      if (hm) {
        const ratio = hm.h / hm.w,
          maxW = 3.4,
          maxH = 3.85,
          wIn = Math.min(maxW, maxH / ratio),
          hIn = wIn * ratio;
        o.addImage({
          data: hm.data,
          x: 6.3 + (maxW - wIn) / 2,
          y: 1.0,
          w: wIn,
          h: hIn,
        });
        o.addText("District map with tehsil and UC boundaries", {
          x: 6.2,
          y: 1.05 + hIn,
          w: 3.6,
          h: 0.3,
          fontFace: G,
          fontSize: 8,
          color: n.mute,
          align: "center",
        });
      }
    }
  }
  if (
    (ee("Coverage slides\u2026"),
    await new Promise((W) => setTimeout(W, 0)),
    E.cov)
  ) {
    const cxPX = ["NID December 2026", "Ext. Age Peshawar/Khyber Dec 26"],
      cxOn =
        (z === cxPX[0] || z === cxPX[1]) &&
        ["KHYBER", "PESHAWAR"].includes(d) &&
        cxPX.every((c) => D.covCamps.includes(c) && dermDays(d, c).length > 0),
      cxPrev = cxOn
        ? dermPrevCamps(d, cxPX[0], D.covCamps).filter((c) => !cxPX.includes(c))
        : [],
      cxZero = () => covM(Object.fromEntries(COV_F.map((f) => [f, 0]))),
      cxSum = (mode, day) => {
        const s = Object.fromEntries(COV_F.map((f) => [f, 0]));
        for (const c of cxPX) {
          const set = Se(c, mode, day);
          for (const r of D.cov)
            if (r.camp === c && r.district === d && (!set || set.has(r.day)))
              for (const f of COV_F) s[f] += r.v[f] || 0;
        }
        return s;
      },
      cxCols = (mode, day) =>
        cxOn
          ? [
              ...cxPrev.map((c) => me(Se(c, mode, day), c) || cxZero()),
              me(Se(cxPX[0], mode, day), cxPX[0]) || cxZero(),
              me(Se(cxPX[1], mode, day), cxPX[1]) || cxZero(),
              covM(cxSum(mode, day)),
            ]
          : w.map((c) => me(Se(c, mode, day), c) || cxZero()),
      cxHX = cxOn
        ? {
            heads: [
              ...cxPrev.map(campUp),
              campUp(cxPX[0]),
              campUp(cxPX[1]),
              "NID Dec & Ext Combined Total",
            ],
            grp: "DECEMBER 2026",
          }
        : null,
      cxWN = cxOn ? cxHX.heads : w,
      g = cxCols(L, A);
    const W = (v) => [
        ["Daily Target (HH)", k(v, (B) => B.tsTarget)],
        ["Total coverage (HH)", k(v, (B) => B.hhCov)],
        ["% Total HH Coverage", k(v, (B) => div(B.hhCov, B.tsTarget), pctT), 1],
        ["Recorded NA", k(v, (B) => B.recna)],
        ["Still NA", k(v, (B) => B.stillNA)],
        ["Recorded Refusals", k(v, (B) => B.recref)],
        ["Still Refusals", k(v, (B) => B.stillRef)],
        ["Same day Coverage %", k(v, (B) => B.sdc, pctT), 1],
      ],
      I = (v) => [
        ["MMP Covered", k(v, (B) => B.mob)],
        ["Guests Covered", k(v, (B) => B.guest)],
        ["Vaccinated at School", k(v, (B) => B.school)],
        ["Vaccinated in streets", k(v, (B) => B.outhh)],
        ["Vaccinated at transit points", k(v, (B) => B.transit)],
        ["Vaccinated at fixed centers", k(v, (B) => B.fix)],
      ],
      N = (v) => [
        ["Recorded NA", k(v, (B) => B.recna)],
        ["Covered NA", k(v, (B) => B.covna)],
        ["Still NA", k(v, (B) => B.stillNA), 1],
        ["Recorded Refusals", k(v, (B) => B.recref)],
        ["Covered Refusals", k(v, (B) => B.covref)],
        ["Still Refusals", k(v, (B) => B.stillRef), 1],
        ["Total Still Missed", k(v, (B) => B.stillNA + B.stillRef), 1],
      ];
    let j = de(
      `Summary of HH coverage ${V} - comparison with last ${cxOn ? cxPrev.length : w.length - 1} campaigns`,
      "Coverages",
    );
    if (
      (M(j, [["HH Coverage", W(g)]], cxWN, 0.95, 0.44, cxHX),
      (j = de(
        `Summary of other coverages ${V} - comparison with last ${cxOn ? cxPrev.length : w.length - 1} campaigns`,
        "Coverages",
      )),
      M(j, [["Other Coverages", I(g)]], cxWN, 1.1, 0.5, cxHX),
      j.addText(
        "Note: MMP coverage is not included in total coverage (Admin)",
        {
          x: 0.45,
          y: 4.75,
          w: 9,
          h: 0.3,
          fontFace: G,
          fontSize: 9,
          italic: !0,
          color: n.mute,
        },
      ),
      (j = de(
        `Summary of Rec, Cov and Missed ${V} - comparison with last ${cxOn ? cxPrev.length : w.length - 1} campaigns`,
        "Coverages",
      )),
      M(j, [["Rec, Cov and Missed", N(g)]], cxWN, 1.05, 0.5, cxHX),
      L === "upto" && A > 1)
    ) {
      const v = cxCols("only", A);
      (j = de(
        `Summary of HH and other coverages Day-${A} - comparison with last ${cxOn ? cxPrev.length : w.length - 1} campaigns`,
        "Coverages",
      )),
        M(
          j,
          [
            ["HH Coverage", W(v)],
            ["Other Coverages", I(v)],
          ],
          cxWN,
          0.85,
          0.29,
          cxHX,
        ),
        (j = de(
          `Summary of Rec, Cov and Missed Day-${A} - comparison with last ${cxOn ? cxPrev.length : w.length - 1} campaigns`,
          "Coverages",
        )),
        M(j, [["Rec, Cov and Missed", N(v)]], cxWN, 1.05, 0.5, cxHX);
    }
    (j = de(
      `Summary of missed children ${V} - comparison with last ${cxOn ? cxPrev.length : w.length - 1} campaigns`,
      "Missed children",
    )),
      M(
        j,
        [
          [
            "Recorded missed children",
            [
              ["Rec NA", k(g, (v) => v.recna)],
              ["Rec Refusals", k(g, (v) => v.recref)],
              ["Total Rec Missed", k(g, (v) => v.recna + v.recref), 1],
            ],
          ],
          [
            "Covered missed children",
            [
              ["Covered NA", k(g, (v) => v.covna)],
              ["Covered Refusals", k(g, (v) => v.covref)],
              ["Total covered missed", k(g, (v) => v.covna + v.covref)],
              ["% Same day missed coverage", k(g, (v) => v.sdc, pctT), 1],
            ],
          ],
          [
            "Still Missed",
            [
              ["Still NA", k(g, (v) => v.stillNA)],
              ["Still Refusals", k(g, (v) => v.stillRef)],
              ["Total still missed", k(g, (v) => v.stillNA + v.stillRef), 1],
              [
                "% Still missed against Rec",
                k(
                  g,
                  (v) => div(v.stillNA + v.stillRef, v.recna + v.recref),
                  pctT,
                ),
              ],
              [
                "% Still missed against HH target",
                k(g, (v) => div(v.stillNA + v.stillRef, v.tsTarget), pctT),
                1,
              ],
            ],
          ],
          [
            "Other",
            [
              ["Zero Dose", k(g, (v) => v.zerod)],
              ["AFP", k(g, (v) => v.afp)],
            ],
          ],
        ],
        cxWN,
        0.85,
        0.268,
        cxHX,
      );
    const he = w.at(-1),
      ye = [...dermCov(d, he, Se(he, L, A), ucKey)].map(([v, B]) => ({
        k: v,
        uc: v.split("|")[1],
        t: D.tehOf.get(v) || "",
        m: B,
      })),
      se = new Map();
    for (const v of D.cov)
      v.camp === he && v.district === d && se.set(v.uc, v.tier);
    const fe = ye.reduce((v, B) => v + B.m.stillNA + B.m.stillRef, 0);
    j = de(
      `${nf.format(fe)} total still missed children remained unvaccinated on ${V}`,
      "Missed children",
    );
    const Y = (v, B, ue) => {
      const ge = ye
        .filter((Z) => v(Z.m) > 0)
        .sort((Z, J) => v(J.m) - v(Z.m))
        .slice(0, 10);
      j.addText(
        [
          {
            text: `Top 10 UCs with high number of ${B} (${V})`,
            options: { bold: !0, breakLine: !0, fontSize: 11 },
          },
          {
            text: `Number of ${B.toLowerCase()} children`,
            options: { italic: !0, fontSize: 9, color: n.mute },
          },
        ],
        { x: ue, y: 0.8, w: 4.55, h: 0.55, fontFace: G, color: n.ink },
      ),
        j.addTable(
          [
            [
              u("Tehsil", n.red),
              u("UC", n.red),
              u("Category", n.red),
              u(B + ", #", n.red),
            ],
            ...ge.map((Z) => [
              e(tc(Z.t), { align: "left" }),
              e(Z.uc, { align: "left" }),
              e(se.get(Z.uc) ? "Tier " + se.get(Z.uc) : ""),
              e(nf.format(v(Z.m)), { bold: !0 }),
            ]),
          ],
          {
            x: ue,
            y: 1.4,
            w: 4.5,
            colW: [1.05, 1.75, 0.8, 0.9],
            fontFace: G,
            fontSize: 9,
            rowH: 0.3,
            border: { type: "solid", pt: 0.5, color: "9E9E9E" },
            autoPage: !1,
          },
        );
    };
    Y((v) => v.stillRef, "Still Refusals", 0.35),
      Y((v) => v.stillNA, "Still NA", 5.15);
  }
  if (E.blocks) {
    ee("Still-missed lists by tehsil\u2026"),
      await new Promise((j) => setTimeout(j, 0));
    const W = z,
      I = [...dermCov(d, W, Se(W, L, A), ucKey)]
        .map(([j, he]) => ({
          uc: j.split("|")[1],
          t: D.tehOf.get(j) || "\u2014",
          na: Math.max(0, he.stillNA),
          rf: Math.max(0, he.stillRef),
        }))
        .map((j) => ({ ...j, tot: j.na + j.rf })),
      N = new Map();
    for (const j of I) (N.get(j.t) || N.set(j.t, []).get(j.t)).push(j);
    for (const [j, he] of [...N].sort()) {
      he.sort((fe, Y) => Y.tot - fe.tot);
      const ye = 15,
        se = Math.max(1, Math.ceil(he.length / ye));
      for (let fe = 0; fe < se; fe++) {
        const Y = oe.addSlide();
        pe++,
          Y.addText(`${campUp(j)} BLOCK STILL MISSED`, {
            x: 0.7,
            y: 0.1,
            w: 8.6,
            h: 0.5,
            fontFace: G,
            fontSize: 22,
            color: "FFFFFF",
            fill: { color: n.blue },
            align: "center",
            valign: "middle",
          });
        const v = he.slice(fe * ye, fe * ye + ye),
          B = [
            [
              "Sr.No",
              "Tehsil",
              "UC Name",
              "Still NA",
              "Still Refusal",
              "Total",
            ].map((ue) => u(ue, n.blue)),
            ...v.map((ue, ge) => [
              e(fe * ye + ge + 1),
              e(tc(j)),
              e(ue.uc),
              e(nf.format(ue.na)),
              e(nf.format(ue.rf)),
              e(nf.format(ue.tot), { bold: !0 }),
            ]),
          ];
        fe === se - 1 &&
          B.push([
            e("TOTAL", { bold: !0 }),
            e(""),
            e(""),
            e(nf.format(he.reduce((ue, ge) => ue + ge.na, 0)), { bold: !0 }),
            e(nf.format(he.reduce((ue, ge) => ue + ge.rf, 0)), { bold: !0 }),
            e(nf.format(he.reduce((ue, ge) => ue + ge.tot, 0)), {
              bold: !0,
              fill: { color: "FCE4E4" },
            }),
          ]),
          Y.addTable(B, {
            x: 0.7,
            y: 0.75,
            w: 8.6,
            colW: [0.7, 1.5, 2.8, 1.2, 1.2, 1.2],
            fontFace: G,
            fontSize: 10,
            rowH: 0.26,
            border: { type: "solid", pt: 0.5, color: "000000" },
            autoPage: !1,
          }),
          Y.addText(`${V} \xB7 ${campUp(z)}`, {
            x: 0.7,
            y: 5.3,
            w: 5,
            h: 0.25,
            fontFace: G,
            fontSize: 8,
            color: n.mute,
          }),
          Y.addText(String(pe), {
            x: 9.2,
            y: 5.28,
            w: 0.5,
            h: 0.28,
            fontFace: G,
            fontSize: 9,
            color: n.mute,
            align: "right",
          });
      }
    }
  }
  if (E.cov) {
    ee("Coverage maps…"), await new Promise((W) => setTimeout(W, 0));
    const campDays = DERM.camp[d] || 3,
      daily = L !== "full" && A <= campDays,
      cumSel = L === "upto" ? Se(z, L, A) : null,
      cumName = L === "upto" ? `days 1–${A}` : "full campaign";
    if (daily) {
      const dayCov = dermCov(d, z, dermDaySet(d, z, "only", A), ucKey);
      await mapPage(
        `Daily HH coverage map — Day ${A} · ${campUp(z)}`,
        new Map([...dayCov].map(([k, v]) => [k, v.dailyPct])),
        MB.daily,
        [
          ["95% or more of daily target", "pass"],
          ["85% to under 95%", "watch"],
          ["Below 85%", "fail"],
          ["No data", null],
        ],
        pctT,
        "HH covered on this day ÷ the daily micro-plan target, UC by UC.",
      );
    } else {
      const cov = dermCov(d, z, cumSel, ucKey);
      await mapPage(
        `HH coverage map — target & coverage, ${cumName} · ${campUp(z)}`,
        new Map([...cov].map(([k, v]) => [k, v.hhcovPct])),
        MB.hh,
        [
          ["95% or more of target covered", "pass"],
          ["Below 95% covered", "fail"],
          ["No data", null],
        ],
        pctT,
        "HH covered ÷ NEAP target for the period, UC by UC.",
      );
    }
    const cumMs = dermCov(d, z, cumSel, ucKey);
    await mapPage(
      `Still missed children map — ${cumName} · ${campUp(z)}`,
      new Map([...cumMs].map(([k, v]) => [k, v.msTar])),
      MB.ms,
      [
        ["Below 2% of target still missed", "pass"],
        ["2% or more still missed", "fail"],
        ["No data", null],
      ],
      (v) => (v * 100).toFixed(1) + "%",
      "Children still missed as a share of the NEAP target, UC by UC, for the same period.",
    );
  }
  // Still-missed UC comparison slides for Peshawar and Khyber on the NID Dec 2026 campaigns, built from the same website data as the rest of the deck.
  // One slide for 0-59 months (NID December 2026) and one for 60-120 months (Ext. Age Peshawar/Khyber Dec 26), each with three top-15 tables.
  if (["KHYBER", "PESHAWAR"].includes(d) && (z === "NID December 2026" || z === "Ext. Age Peshawar/Khyber Dec 26")) {
    for (const [p4camp, p4band] of [["NID December 2026", "0-59"], ["Ext. Age Peshawar/Khyber Dec 26", "60-120"]]) {
      const p4rows = [...dermCov(d, p4camp, Se(p4camp, L, A), ucKey)].map(([p4k, p4m]) => ({
        uc: p4k.split("|")[1],
        m: p4m,
      }));
      const p4tot = p4rows.reduce((a, r) => a + r.m.stillNA + r.m.stillRef, 0);
      if (!p4rows.length || p4tot <= 0) continue;
      const p4top = (fn) =>
        p4rows
          .filter((r) => fn(r.m) > 0)
          .sort((a, b) => fn(b.m) - fn(a.m))
          .slice(0, 15);
      const s4 = de(`${nf.format(p4tot)} total still missed children (${p4band})m remained unvaccinated on ${V}`, "Missed children");
      s4.addText(p4camp, { x: 0.3, y: 0.62, w: 8.3, h: 0.25, fontFace: G, fontSize: 9, italic: !0, color: n.mute });
      const p4tbl = (x, head, sub, rows, c2, c3) => {
        s4.addText(
          [
            { text: head, options: { bold: !0, breakLine: !0, fontSize: 11 } },
            { text: sub, options: { italic: !0, fontSize: 8, color: n.mute } },
          ],
          { x, y: 0.92, w: 3.05, h: 0.5, fontFace: G, color: n.ink },
        );
        s4.addTable(
          [
            [u("UC", n.red), u(c2, n.red), u(c3, n.red)],
            ...rows.map((r) => [e(r.uc, { align: "left" }), e(r.v2, { bold: !0 }), e(r.v3)]),
          ],
          {
            x,
            y: 1.45,
            w: 3.05,
            colW: [1.35, 0.9, 0.8],
            fontFace: G,
            fontSize: 8,
            rowH: 0.22,
            border: { type: "solid", pt: 0.5, color: "9E9E9E" },
            autoPage: !1,
          },
        );
      };
      const p4missed = p4top((m) => m.stillNA + m.stillRef).map((r) => ({
        uc: r.uc,
        v2: nf.format(r.m.stillNA + r.m.stillRef),
        v3: pctT(div(r.m.stillNA + r.m.stillRef, r.m.tsTarget)),
      }));
      const p4na = p4top((m) => m.stillNA).map((r) => ({
        uc: r.uc,
        v2: nf.format(r.m.stillNA),
        v3: pctT(div(r.m.covna, r.m.recna)),
      }));
      const p4ref = p4top((m) => m.stillRef).map((r) => ({
        uc: r.uc,
        v2: nf.format(r.m.stillRef),
        v3: pctT(div(r.m.covref, r.m.recref)),
      }));
      p4tbl(0.3, `Highest Still Missed Children (${p4band} months)`, "Still missed and % of microplan HH", p4missed, "Still missed", "% of HH");
      p4tbl(3.5, `Highest Still NA Children (${p4band} months)`, "Still NA and SD NA% (covered NA / recorded NA)", p4na, "Still NA", "SD NA%");
      p4tbl(6.7, `Highest Still Refusals Children (${p4band} months)`, "Still refusals and SD Ref% (covered ref / recorded ref)", p4ref, "Still Ref", "SD Ref%");
      s4.addText(`Source: IDIMIS as of ${T}`, { x: 0.3, y: 5.3, w: 6, h: 0.22, fontFace: G, fontSize: 7.5, italic: !0, color: n.mute });
    }
  }
  if (E.mon) {
    ee("Team and AIC monitoring…");
    await new Promise((W) => setTimeout(W, 0));
    const curTm = tmRowsFor(d, z),
      curAm = amRowsFor(d, z),
      tmT = curTm.length ? tmAgg(curTm) : null,
      amT = curAm.length ? amAgg(curAm) : null,
      monNote =
        "Full campaign, all saved forms. Share of forms answering Yes (blank and not-applicable items left out). Green = 95% or more, amber = 90% to under 95%, red = below 90%. Indicators with no answers are not shown.",
      tmOrder = [
        "vita", "ccWater", "ccLid", "female", "OVERALL", "ccNeoc", "obs", "map",
        "tally", "afp", "dry", "fullFinger", "newborn", "missRec", "marker",
        "names", "doses", "target", "wastage", "finger", "vvm", "recap", "label",
        "adult", "trained",
      ],
      itemVal = (a, list, key) => {
        if (!a) return null;
        if (key === "OVERALL") return a.overall;
        const i = list.findIndex((x) => x[0] === key);
        if (i < 0 || !a.v[i] || a.v[i] < a.n * 0.5) return null;
        if (a.skip[i] && i < (list === AM_IT ? 13 : list.length)) return null;
        const v = a.rate[i];
        return v == null || !isFinite(v) ? null : v;
      },
      findings = (title, allRows, valOf, label) => {
        const rows = allRows.filter(
            ([, key]) => key === "OVERALL" || valOf(key) != null,
          ),
          s = de(title, "MON"),
          vals = rows.map(([, key]) => valOf(key)),
          known = vals.filter((v) => v != null),
          lo = known.length ? Math.min(...known) : 0.9,
          axisMin = Math.max(0, Math.floor((lo - 0.03) * 20) / 20);
        s.addChart(
          oe.ChartType.bar,
          [
            {
              name: label,
              labels: rows.map((r) => r[0]),
              values: vals,
            },
          ],
          {
            x: 0.3,
            y: 0.85,
            w: 6.2,
            h: 4.15,
            barDir: "bar",
            catAxisOrientation: "maxMin",
            chartColors: [n.blue],
            valAxisMinVal: axisMin,
            valAxisMaxVal: 1,
            valAxisLabelFormatCode: "0%",
            valAxisLabelFontSize: 8,
            catAxisLabelFontSize: 8,
            catAxisLabelFontFace: G,
            showValue: !0,
            dataLabelFormatCode: "0.0%",
            dataLabelFontSize: 8,
            dataLabelPosition: "outEnd",
            showLegend: !1,
            barGapWidthPct: 45,
          },
        );
        const rowH = rows.length > 20 ? 0.16 : 0.22;
        s.addTable(
          [
            [u("Indicator"), u("Total")],
            ...rows.map(([lab, key], i) => {
              const v = vals[i],
                ok = v != null;
              return [
                e(lab, { align: "left", bold: key === "OVERALL" }),
                e(ok ? pctT(v) : "–", {
                  bold: !0,
                  fill: ok ? monShade(MON_B, v) : { color: "FFC7CE" },
                }),
              ];
            }),
          ],
          {
            x: 6.65,
            y: 0.85,
            w: 3.05,
            colW: [2.3, 0.75],
            fontFace: G,
            fontSize: 7,
            color: n.ink,
            rowH,
            margin: 0.02,
            border: { type: "solid", pt: 0.5, color: n.grid },
            autoPage: !1,
          },
        );
        s.addText(monNote, {
          x: 0.3,
          y: 5.1,
          w: 9.4,
          h: 0.22,
          fontFace: G,
          fontSize: 7.5,
          italic: !0,
          color: n.mute,
        });
      };
    if (tmT) {
      const rows = tmOrder.map((key) => [
        key === "OVERALL"
          ? "Overall %"
          : (TM_IT.find((x) => x[0] === key) || [key, key])[1],
        key,
      ]);
      findings(
        `Team monitoring findings — ${tc(d)} · ${campUp(z)}`,
        rows,
        (key) => itemVal(tmT, TM_IT, key),
        "Team monitoring",
      );
    }
    if (amT) {
      const rows = [["Overall %", "OVERALL"], ...AM_IT.map((x) => [x[1], x[0]])];
      findings(
        `AIC monitoring findings — ${tc(d)} · ${campUp(z)}`,
        rows,
        (key) => itemVal(amT, AM_IT, key),
        "AIC monitoring",
      );
    }
    if (!tmT && !amT) {
      const s = de(`Team & AIC monitoring — ${campUp(z)}`, "MON");
      s.addText(
        "No team or AIC monitoring forms are saved for this campaign yet.",
        {
          x: 0.45,
          y: 1.2,
          w: 9.1,
          h: 0.5,
          fontFace: G,
          fontSize: 14,
          color: n.mute,
        },
      );
    }
    const tehs = [
        ...new Set(
          D.cov
            .filter((r) => r.camp === z && r.district === d)
            .map((r) => r.tehsil),
        ),
      ]
        .filter(Boolean)
        .sort(),
      tcell = (a, f, fm) => {
        const v = a == null ? null : f(a);
        return e(v == null || !isFinite(v) ? "–" : fm(v));
      };
    if (tehs.length && (curTm.length || curAm.length)) {
      const s = de(`Team & AIC monitoring by tehsil — ${campUp(z)}`, "MON");
      s.addTable(
        [
          [
            u("Tehsil"),
            u("Team score"),
            u("Team UCs"),
            u("AIC score"),
            u("AIC areas"),
            u("AIC UCs"),
          ],
          ...tehs.map((t) => {
            const ta = curTm.some((r) => r.tehsil === t)
                ? tmAgg(curTm.filter((r) => r.tehsil === t))
                : null,
              aa = curAm.some((r) => r.tehsil === t)
                ? amAgg(curAm.filter((r) => r.tehsil === t))
                : null;
            return [
              e(tc(t), { align: "left", bold: !0 }),
              {
                ...tcell(ta, (a) => a.overall, pctT),
                options: {
                  align: "center",
                  valign: "middle",
                  fill: ta ? monShade(MON_B, ta.overall) : void 0,
                },
              },
              tcell(ta, (a) => a.ucs, numT),
              {
                ...tcell(aa, (a) => a.overall, pctT),
                options: {
                  align: "center",
                  valign: "middle",
                  fill: aa ? monShade(MON_B, aa.overall) : void 0,
                },
              },
              tcell(aa, (a) => a.areas, numT),
              tcell(aa, (a) => a.ucs, numT),
            ];
          }),
        ],
        {
          x: 0.45,
          y: 1.0,
          w: 9.1,
          fontFace: G,
          fontSize: 10.5,
          color: n.ink,
          rowH: 0.3,
          border: { type: "solid", pt: 0.5, color: n.grid },
          autoPage: !1,
        },
      );
    }
    // UCs with no monitoring, current campaign only.
    const ucKeyOf = (r) => r.district + "|" + r.uc,
      uniq = new Map();
    for (const r of D.cov)
      if (r.camp === z && r.district === d && !uniq.has(ucKeyOf(r)))
        uniq.set(ucKeyOf(r), r);
    const covUCs = [...uniq.values()],
      tmKeys = new Set(curTm.map(ucKeyOf)),
      amKeys = new Set(curAm.map(ucKeyOf)),
      byName = (a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]),
      noTm = covUCs
        .filter((r) => !tmKeys.has(ucKeyOf(r)))
        .map((r) => [r.tehsil, r.uc])
        .sort(byName),
      noAm = covUCs
        .filter((r) => !amKeys.has(ucKeyOf(r)))
        .map((r) => [r.tehsil, r.uc])
        .sort(byName),
      monUcList = (title, items) => {
        const pages = Math.max(1, Math.ceil(items.length / 14));
        for (let q = 0; q < pages; q++) {
          const s = de(
              title + (pages > 1 ? ` (${q + 1}/${pages})` : ""),
              "MON",
            ),
            part = items.slice(q * 14, q * 14 + 14);
          s.addTable(
            [
              [u("Tehsil", n.blue), u("UC", n.blue), u("Campaign", n.blue)],
              ...(part.length
                ? part.map(([t, uc]) => [
                    e(tc(t), { align: "left" }),
                    e(uc, { align: "left", bold: !0 }),
                    e(campUp(z)),
                  ])
                : [[e("None"), e("—"), e("—")]]),
            ],
            {
              x: 0.45,
              y: 1.05,
              w: 9.1,
              colW: [2.6, 3.9, 2.6],
              fontFace: G,
              fontSize: 10,
              rowH: 0.28,
              border: { type: "solid", pt: 0.5, color: "9E9E9E" },
              autoPage: !1,
            },
          );
        }
      };
    if (covUCs.length && (curTm.length || curAm.length)) {
      monUcList(`UCs without team monitoring — ${campUp(z)}`, noTm);
      monUcList(`UCs without AIC monitoring — ${campUp(z)}`, noAm);
    }
  }
  if (E.icm && Q) {
    ee("ICM slides\u2026"), await new Promise((h) => setTimeout(h, 0));
    const W = dermIcmSet(L, A),
      I = dermPrevCamps(d, Q, D.icmCamps),
      N =
        L === "full"
          ? "All days"
          : L === "only"
            ? `Day-${A}`
            : A === 1
              ? "Day-1"
              : `Days 1\u2013${A}`,
      j = (h) => {
        const C = Object.fromEntries(ICM_F.map((R) => [R, 0]));
        for (const R of h) {
          C.clusters++;
          for (const ie of ICM_F) ie !== "clusters" && (C[ie] += R.v[ie]);
        }
        return icmM(C);
      },
      he = new Set(
        D.cov
          .filter(
            (h) => h.camp === z && h.district === d && String(h.tier) === "1",
          )
          .map((h) => h.uc),
      ),
      icPX = ["NID December 2026", "Ext. Age Peshawar/Khyber Dec 26"],
      icOn =
        (Q === icPX[0] || Q === icPX[1]) &&
        ["KHYBER", "PESHAWAR"].includes(d) &&
        icPX.every((c) => D.icmCamps.includes(c)),
      icPrev = icOn ? dermPrevCamps(d, icPX[0], D.icmCamps).filter((c) => !icPX.includes(c)) : [],
      icCols = icOn ? [...icPrev, icPX[0], icPX[1], "COMB"] : I,
      icRows = (h, flt) =>
        h === "COMB"
          ? [...dermIcm(d, icPX[0], W, flt), ...dermIcm(d, icPX[1], W, flt)]
          : dermIcm(d, h, W, flt),
      icLab = (h) => (h === "COMB" ? "NID Dec & Ext Combined" : campUp(h)),
      icHX = icOn ? { heads: icCols.map(icLab), grp: "DECEMBER 2026" } : null,
      icSIAs = icOn ? icPrev.length + 2 : I.length,
      ye = icCols.map((h) => j(icRows(h))),
      se = icCols.map((h) => j(icRows(h, (C) => he.has(C.uc)))),
      fe = icCols.map(icLab).join(" & ");
    X(
      "ICM Cluster Data Analysis",
      `${N.replace("Day-", "Day ")} - ${campUp(Q)}`,
    );
    let Y = de(
      `ICM by Recall and Finger-marking in Last ${icSIAs} SIAs (${N})`,
      "ICM",
    );
    Y.addChart(
      oe.ChartType.bar,
      [
        {
          name: "ICM By Recall",
          labels: icCols.map(icLab),
          values: ye.map((h) => h.recallPct || 0),
        },
        {
          name: "ICM By F.M",
          labels: icCols.map(icLab),
          values: ye.map((h) => h.seenPct || 0),
        },
      ],
      {
        x: 0.4,
        y: 0.85,
        w: 9.2,
        h: 4.35,
        barDir: "col",
        barGrouping: "clustered",
        chartColors: ["8FAADC", "00B050"],
        showValue: !0,
        dataLabelFormatCode: "0%",
        valAxisLabelFormatCode: "0%",
        valAxisMaxVal: 1,
        valAxisMinVal: 0,
        showLegend: !0,
        legendPos: "b",
        catAxisLabelFontSize: 11,
        dataLabelFontSize: 11,
        valGridLine: { style: "none" },
      },
    );
    const v = (h) => [
      [
        "ICM on Recall",
        [
          ["Total Clusters Taken", k(h, (C) => C.clusters)],
          ["Total HH Checked", k(h, (C) => C.hh)],
          ["Total Children Checked", k(h, (C) => C.children)],
          ["Total vaccinated Children", k(h, (C) => C.vaccinated)],
          ["Total Missed", k(h, (C) => C.missed)],
          ["% age on Recall", k(h, (C) => C.recallPct, pctT), 1],
        ],
      ],
      [
        "Unrecorded Missed Children",
        [
          ["Missed (Team did not visit house)", k(h, (C) => C.nt)],
          ["Team visited but missed child", k(h, (C) => C.tv)],
        ],
      ],
      [
        "ICM on FM Seen",
        [
          ["Seen F.M <5Yr", k(h, (C) => C.st)],
          ["Verified F.M <5Y", k(h, (C) => C.sv)],
          ["Seen %age", k(h, (C) => C.seenPct, pctT), 1],
        ],
      ],
      [
        "Other",
        [
          ["Children vaccinated by monitor", k(h, (C) => C.vm)],
          ["Zero Dose", k(h, (C) => C.ri)],
        ],
      ],
    ];
    (Y = de("Summary of Intra-Campaign Monitoring (ICM) performance", "ICM")),
      Y.addText(`ICM performance - ${N} \xB7 ${fe}`, {
        x: 0.45,
        y: 0.72,
        w: 9,
        h: 0.25,
        fontFace: G,
        fontSize: 9.5,
        bold: !0,
        color: n.mute,
      }),
      M(Y, v(ye), icCols, 1, 0.285, icHX),
      he.size &&
        se.some((h) => h.clusters) &&
        ((Y = de(
          `Summary of ICM for ${he.size} Tier-1 (priority) UCs - last ${icSIAs} SIAs`,
          "ICM",
        )),
        Y.addText(`ICM performance - ${N} \xB7 ${fe}`, {
          x: 0.45,
          y: 0.72,
          w: 9,
          h: 0.25,
          fontFace: G,
          fontSize: 9.5,
          bold: !0,
          color: n.mute,
        }),
        M(Y, v(se), icCols, 1, 0.285, icHX));
    const B = (h) => {
      const C = (R, ie) => pctT(div(ie(R), R.missed));
      return [
        ["Total Missed", [["", k(h, (R) => R.missed), 1]]],
        [
          "Team did not visit the house",
          [
            ["Total NT reported", k(h, (R) => R.nt)],
            ["%age of NT", h.map((R) => C(R, (ie) => ie.nt))],
          ],
        ],
        [
          "TVBMC",
          [
            ["Total TVBMC reported", k(h, (R) => R.tv)],
            ["%age of TVBMC", h.map((R) => C(R, (ie) => ie.tv))],
          ],
        ],
        [
          "NA",
          [
            ["Total NA reported", k(h, (R) => R.na)],
            ["%age of NA", h.map((R) => C(R, (ie) => ie.na)), 1],
          ],
        ],
        [
          "Refusals",
          [
            ["Total refusals reported", k(h, (R) => R.ref)],
            ["%age of Refusals", h.map((R) => C(R, (ie) => ie.ref))],
          ],
        ],
      ];
    };
    (Y = de("Reasons for missed children as identified during ICM", "ICM")),
      Y.addText(`Break-down of missed children during ICM - ${N} \xB7 ${fe}`, {
        x: 0.45,
        y: 0.72,
        w: 9,
        h: 0.25,
        fontFace: G,
        fontSize: 9.5,
        bold: !0,
        color: n.mute,
      }),
      M(Y, B(ye), icCols, 1.05, 0.38, icHX),
      (Y = de(
        `ICM vaccinated and reasons of missed children by recall in last ${icSIAs} SIAs (${N})`,
        "ICM",
      ));
    const ue = icCols.map(icLab);
    Y.addChart(
      oe.ChartType.bar,
      [
        ["Vaccinated", (h) => h.vaccinated],
        ["Child Away (NA)", (h) => h.na],
        ["Refusal", (h) => h.ref],
        ["TVBMC", (h) => h.tv],
        ["NT", (h) => h.nt],
      ].map(([h, C]) => ({ name: h, labels: ue, values: ye.map(C) })),
      {
        x: 0.4,
        y: 0.85,
        w: 9.2,
        h: 4.35,
        barDir: "bar",
        barGrouping: "percentStacked",
        chartColors: ["339933", "2F4B8F", "2E9BD6", "FFD700", "E02424"],
        showValue: !0,
        dataLabelFontSize: 9,
        dataLabelColor: "FFFFFF",
        showLegend: !0,
        legendPos: "b",
        valAxisLabelFormatCode: "0%",
      },
    );
    const ge = [
      ...new Set((icOn ? [...icPrev, ...icPX] : I).flatMap((h) => dermIcm(d, h, W).map((C) => C.tehsil))),
    ]
      .filter(Boolean)
      .sort();
    (Y = de(
      `ICM recall coverage by tehsil in last ${icSIAs} SIAs (${N})`,
      "ICM",
    )),
      Y.addChart(
        oe.ChartType.bar,
        icCols.map((h) => ({
          name: icLab(h),
          labels: ge.map(tc),
          values: ge.map(
            (C) => j(icRows(h, (R) => R.tehsil === C)).recallPct || 0,
          ),
        })),
        {
          x: 0.4,
          y: 0.85,
          w: 9.2,
          h: 4.35,
          barDir: "col",
          barGrouping: "clustered",
          chartColors: ["2F4B8F", "8FAADC", "00B0F0"],
          showValue: !0,
          dataLabelFormatCode: "0%",
          dataLabelFontSize: 8,
          valAxisLabelFormatCode: "0%",
          valAxisMaxVal: 1,
          valAxisMinVal: 0,
          showLegend: !0,
          legendPos: "b",
        },
      );
    const Z = dermIcm(d, Q, W),
      J = (h, C, R) =>
        h == null
          ? void 0
          : { color: h < C ? "FF4D4D" : h < R ? "FFFF00" : "00B050" },
      Ae = (h, C) => {
        const R = [
            "# Clusters",
            "0-59 CHK by recall",
            "0-59 Vacc by recall",
            "% by recall",
            "Total missed",
            "NT",
            "TVBMC",
            "NA",
            "Refusal",
            "Guest CHK",
            "Guest Vacc",
            "Seen by monitor",
            "F.M 0-59",
            "F.M %",
            "Missed by FM",
            "Vacc by monitor",
            "0-Dose",
            "NT %",
            "TVBMC %",
            "Away %",
            "Refusal %",
          ],
          ie = [[u(C), ...R.map((re) => u(re, "1F3864"))]];
        for (const [re, H] of h) {
          const te = H.nt + H.tv + H.na + H.ref,
            le = (Re) => pctT(div(Re, te)),
            Te = re === "Grand Total";
          ie.push(
            [
              e(re, { bold: !0, align: "left" }),
              e(H.clusters),
              e(H.children),
              e(H.vaccinated),
              e(pctT(H.recallPct), {
                fill: J(H.recallPct, 0.9, 0.95),
                bold: !0,
              }),
              e(H.missed),
              e(H.nt),
              e(H.tv, { fill: H.tv ? { color: "FFFF00" } : void 0 }),
              e(H.na),
              e(H.ref),
              e(H.g),
              e(H.gv),
              e(H.st),
              e(H.sv),
              e(pctT(H.seenPct), { fill: J(H.seenPct, 0.95, 0.95), bold: !0 }),
              e(H.st - H.sv),
              e(H.vm),
              e(H.ri),
              e(le(H.nt)),
              e(le(H.tv)),
              e(le(H.na)),
              e(le(H.ref)),
            ].map((Re) =>
              Te
                ? {
                    ...Re,
                    options: {
                      ...Re.options,
                      bold: !0,
                      fill: Re.options.fill || { color: "E7E6E6" },
                    },
                  }
                : Re,
            ),
          );
        }
        return ie;
      },
      ke = (h) => /^(mmp|hrmp)$/i.test(h.pop);
    (Y = de(`MMP ICM cluster data ${N} - ${campUp(Q)}`, "ICM")),
      Y.addTable(
        Ae(
          [
            ["MMP", j(Z.filter(ke))],
            ["NON-MMP", j(Z.filter((h) => !ke(h)))],
            ["Grand Total", j(Z)],
          ],
          "Population",
        ),
        {
          x: 0.2,
          y: 1,
          w: 9.6,
          colW: [0.9, ...Array(21).fill(8.7 / 21)],
          fontFace: G,
          fontSize: 7.5,
          rowH: 0.42,
          border: { type: "solid", pt: 0.5, color: "000000" },
          autoPage: !1,
        },
      );
    const Ie = ge
      .filter((h) => Z.some((C) => C.tehsil === h))
      .map((h) => [tc(h), j(Z.filter((C) => C.tehsil === h))])
      .concat([["Grand Total", j(Z)]]);
    (Y = de(`Tehsil-wise ICM cluster data ${N} - ${campUp(Q)}`, "ICM")),
      Y.addTable(Ae(Ie, "Tehsil"), {
        x: 0.2,
        y: 0.85,
        w: 9.6,
        colW: [0.9, ...Array(21).fill(8.7 / 21)],
        fontFace: G,
        fontSize: 7.5,
        rowH: Math.min(0.4, 4.1 / (Ie.length + 1)),
        border: { type: "solid", pt: 0.5, color: "000000" },
        autoPage: !1,
      });
    const Be = [...new Set(Z.map((h) => h.designation || "(blank)"))]
        .sort(
          (h, C) =>
            Z.filter((R) => (R.designation || "(blank)") === C).length -
            Z.filter((R) => (R.designation || "(blank)") === h).length,
        )
        .slice(0, 11),
      Pe = Ie.slice(0, -1).map(([h]) => [
        h,
        ...Be.map(
          (C) =>
            Z.filter(
              (R) => tc(R.tehsil) === h && (R.designation || "(blank)") === C,
            ).length,
        ),
        Z.filter((C) => tc(C.tehsil) === h).length,
      ]);
    (Y = de(`Designation-wise ICM cluster data ${N} - ${campUp(Q)}`, "ICM")),
      Y.addTable(
        [
          [
            u("Tehsil", "1F3864"),
            ...Be.map((h) =>
              u(h.length > 12 ? h.slice(0, 11) + "\u2026" : h, "1F3864"),
            ),
            u("Grand Total", "1F3864"),
          ],
          ...Pe.map((h) =>
            h.map((C, R) =>
              e(R && !C ? "" : C, {
                bold: R === 0 || R === h.length - 1,
                align: R ? "center" : "left",
              }),
            ),
          ),
          [
            e("TOTAL", { bold: !0, align: "left" }),
            ...Be.map((h) =>
              e(Z.filter((C) => (C.designation || "(blank)") === h).length, {
                bold: !0,
              }),
            ),
            e(Z.length, { bold: !0 }),
          ],
        ],
        {
          x: 0.3,
          y: 0.9,
          w: 9.4,
          fontFace: G,
          fontSize: 10,
          rowH: Math.min(0.45, 4.1 / (Pe.length + 2)),
          border: { type: "solid", pt: 0.5, color: "808080" },
          autoPage: !1,
        },
      );
    const Le = (h, C) => {
        const ie = Math.max(1, Math.ceil(C.length / 14));
        for (let re = 0; re < ie; re++) {
          const H = de(h + (ie > 1 ? ` (${re + 1}/${ie})` : ""), "ICM");
          H.addText(`ICM performance - ${N} \xB7 ${fe}`, {
            x: 0.45,
            y: 0.72,
            w: 9,
            h: 0.25,
            fontFace: G,
            fontSize: 9.5,
            bold: !0,
            color: n.mute,
          });
          const te = C.slice(re * 14, re * 14 + 14);
          H.addTable(
            [
              [u("Tehsil", n.red), u("UC", n.red), u("Campaign", n.red)],
              ...(te.length
                ? te.map((le) => [
                    e(tc(le[0]), { align: "left" }),
                    e(le[1], { align: "left" }),
                    e(campUp(le[2])),
                  ])
                : [[e("None"), e("\u2014"), e("\u2014")]]),
            ],
            {
              x: 0.45,
              y: 1.05,
              w: 9.1,
              colW: [2.6, 3.9, 2.6],
              fontFace: G,
              fontSize: 10,
              rowH: 0.28,
              border: { type: "solid", pt: 0.5, color: "9E9E9E" },
              autoPage: !1,
            },
          );
        }
      },
      xe = [],
      Ne = [];
      ee("ICM map…"), await new Promise((h) => setTimeout(h, 0));
      const icmSet = dermIcmSet(L, A),
        byUc = new Map();
      for (const r of dermIcm(d, Q, icmSet)) {
        const k = ucKey(r);
        let o = byUc.get(k);
        o || ((o = Object.fromEntries(ICM_F.map((f) => [f, 0]))), byUc.set(k, o));
        o.clusters++;
        for (const f of ICM_F) f !== "clusters" && (o[f] += r.v[f]);
      }
      await mapPage(
        `ICM recall map — ${L === "full" ? "All days" : L === "only" ? `Day-${A}` : A === 1 ? "Day-1" : `Days 1–${A}`} · ${campUp(Q)}`,
        new Map([...byUc].map(([k, o]) => [k, icmM(o).recallPct])),
        MB.icm,
        [
          ["90% or more recall", "pass"],
          ["Below 90% recall", "fail"],
          ["No ICM", null],
        ],
        pctT,
        "Children found vaccinated at ICM revisits ÷ children checked (recall), UC by UC for the ICM days selected in this deck.",
      );

    for (const h of [Q]) {
      const C = D.covCamps.find((H) => campKey(H) === campKey(h)),
        R = new Map();
      for (const H of D.cov)
        H.camp === C && H.district === d && R.set(H.uc, H.tehsil);
      const ie = dermIcm(d, h, W),
        re = new Map();
      for (const H of ie) {
        const te =
          re.get(H.uc) || re.set(H.uc, { t: H.tehsil, n: 0, m: 0 }).get(H.uc);
        te.n++, (te.m += H.v.a1 + H.v.a2 - H.v.a1c - H.v.a2c);
      }
      {
        // Same UC list and same ICM day set as the ICM map, so the table and the map agree.
        const ok = new Set(ie.map((r) => ucKey(r)));
        for (const u of D.U)
          u.district === d && !ok.has(d + "|" + u.name) && xe.push([u.tehsil, u.name, h]);
        xe.sort((le, Te) => (le[0] + le[1]).localeCompare(Te[0] + Te[1]));
      }
      for (const [H, te] of [...re].sort((le, Te) =>
        (le[1].t + le[0]).localeCompare(Te[1].t + Te[0]),
      ))
        te.m <= 0 && Ne.push([te.t, H, h]);
    }
    Le("UCs with zero ICM clusters", xe),
      Le("UCs where ICM found no missed children", Ne);
  }
  // TEMPORARY (December 2026 only): Khyber and Peshawar run two age groups in this campaign.
  // Adds three combined slides: all indicators for NID Dec + Ext., combined total against NID Dec alone, and ICM + coverage.
  // Other districts and other campaigns are not touched.
  {
    const PAIR = ["NID December 2026", "Ext. Age Peshawar/Khyber Dec 26"];
    if (
      ["KHYBER", "PESHAWAR"].includes(d) &&
      PAIR.includes(z) &&
      PAIR.every((c) => D.covCamps.includes(c) && dermDays(d, c).length)
    ) {
      ee("Combined totals (both age groups)…"), await new Promise((W) => setTimeout(W, 0));
      const rawOf = (c) => {
          const s = Object.fromEntries(COV_F.map((f) => [f, 0])),
            set = Se(c, L, A);
          for (const r of D.cov)
            if (r.camp === c && r.district === d && (!set || set.has(r.day)))
              for (const f of COV_F) s[f] += r.v[f] || 0;
          return s;
        },
        rA = rawOf(PAIR[0]),
        rB = rawOf(PAIR[1]),
        rT = Object.fromEntries(COV_F.map((f) => [f, rA[f] + rB[f]])),
        cA = covM(rA),
        cB = covM(rB),
        cT = covM(rT),
        row3 = (lab, key, fmt = numT, bold = false) => [lab, [fmt(cA[key]), fmt(cB[key]), fmt(cT[key])], bold],
        row2 = (lab, key, fmt = numT, bold = false) => [lab, [fmt(cA[key]), fmt(cT[key])], bold],
        cols3 = [PAIR[0], PAIR[1], "Both age groups combined"],
        cols2 = [PAIR[0], "Both age groups combined"];
      const sl1 = de(`Combined totals ${V} — all indicators, both age groups`, "Combined");
      M(
        sl1,
        [
          ["HH coverage", [row3("NEAP target", "neap"), row3("Daily micro-plan target", "hhmp"), row3("HH covered", "hhCov"), row3("HH coverage % of NEAP target", "hhcovPct", pctT, true), row3("Same-day coverage %", "dailyPct", pctT)]],
          ["Other coverages", [row3("Vaccinated in streets", "outhh"), row3("Vaccinated at transit points", "transit"), row3("Vaccinated at fixed centers", "fix"), row3("School", "school"), row3("Guests", "guest")]],
          ["Missed children", [row3("Recorded NA", "recna"), row3("Covered NA", "covna"), row3("Still NA", "stillNA"), row3("Recorded refusals", "recref"), row3("Covered refusals", "covref"), row3("Still refusals", "stillRef"), row3("Recorded leftover", "reclo"), row3("Still leftover", "stillLO"), row3("Total still missed", "still", numT, true)]],
        ],
        cols3,
        0.9,
        0.21,
      );
      const icmRaw = (c) => {
          const o = Object.fromEntries(ICM_F.map((f) => [f, 0]));
          for (const r of dermIcm(d, c, dermIcmSet(L, A))) {
            o.clusters++;
            for (const f of ICM_F) f !== "clusters" && (o[f] += r.v[f]);
          }
          return o;
        },
        iA = icmRaw(PAIR[0]),
        iB = icmRaw(PAIR[1]),
        iT = Object.fromEntries(ICM_F.map((f) => [f, iA[f] + iB[f]])),
        mA = icmM(iA),
        mB = icmM(iB),
        mT = icmM(iT),
        irow = (lab, key, fmt = numT, bold = false) => [lab, [fmt(mA[key]), fmt(mB[key]), fmt(mT[key])], bold];
      const sl3 = de(`ICM and coverage combined ${V} — both age groups`, "Combined");
      M(
        sl3,
        [
          ["Coverage", [row3("HH covered", "hhCov"), row3("HH coverage % of NEAP target", "hhcovPct", pctT, true), row3("Total still missed", "still", numT, true)]],
          ["ICM (recall check)", [irow("Clusters", "clusters"), irow("Children checked at ICM", "children"), irow("Vaccinated at ICM", "vaccinated"), irow("ICM recall %", "recallPct", pctT, true), irow("Missed at ICM", "missed")]],
        ],
        cols3,
        0.95,
        0.3,
      );
    }
  }
  if (E.tuc && dermDays(d, z).length) {
    ee("Tehsil and UC comparison…"), await new Promise((W) => setTimeout(W, 0));
    X("Tehsil and UC comparison", `${V} \u00b7 ${campUp(z)}`);
    const sp = dermCmpSpec(d, z, L, A),
      cols = sp.cols,
      tillLab = L === "full" ? "full campaign" : L === "only" ? `Day ${A} only` : `till Day ${A}`,
      memo = new Map(),
      LV = { uc: ucKey, teh: (r) => r.tehsil, all: () => "all" },
      get = (ix, lv) => {
        const key = (ix == null ? "all" : ix.join(",")) + "|" + lv;
        if (!memo.has(key)) memo.set(key, dermCmpData(d, z, ix, LV[lv]));
        return memo.get(key);
      },
      upto = (i) => Array.from({ length: i + 1 }, (_, j) => j),
      cell = (ix, lv, src, k, field) => get(ix, lv)[src].get(k)?.[field] ?? null,
      ucList = [
        ...new Map(
          D.cov
            .filter((r) => r.camp === z && r.district === d)
            .map((r) => [ucKey(r), r.tehsil || "—"]),
        ),
      ]
        .map(([k, t]) => ({ k, t, uc: k.split("|")[1] }))
        .sort((a, b) => (a.t + a.uc).localeCompare(b.t + b.uc)),
      tehList = [...new Set(ucList.map((r) => r.t))].sort(),
      tehRows = [
        ...tehList.map((t) => ({ k: t, lv: "teh", name: tc(t) })),
        { k: "all", lv: "all", name: `${tc(d)} total` },
      ],
      ucRows = ucList.map((r) => ({ k: r.k, lv: "uc", name: r.uc, t: r.t })),
      hasIcm = !!D.icmByKey[campKey(z)],
      hasAm = monCampOf(D.amCamps, z) != null,
      PAL = ["1F5C8B", "8FAADC", "00B050", "FFC000", "C00000", "7F7F7F", "5B9BD5"],
      GRN = "1E8E3E",
      ORG = "F28C28",
      RED = "E53935",
      AMB = "FFC000",
      ftxt = (s, t) =>
        s.addText(t, { x: 0.3, y: 5.02, w: 9.4, h: 0.25, fontFace: G, fontSize: 7.5, italic: !0, color: n.mute }),
      clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)),
      bars = (s, series, o = {}) =>
        s.addChart(
          oe.ChartType.bar,
          series,
          clean({
            x: o.x ?? 0.3,
            y: 0.82,
            w: o.w ?? 9.4,
            h: 4.15,
            fontFace: G,
            barDir: "bar",
            catAxisOrientation: "maxMin",
            barGrouping: o.grouping || "clustered",
            chartColors: o.colors,
            showValue: !0,
            dataLabelFormatCode: o.fmt || "0%",
            dataLabelFontSize: 7,
            dataLabelPosition: o.grouping === "stacked" ? "ctr" : "outEnd",
            valAxisMinVal: 0,
            valAxisMaxVal: o.max,
            valAxisLabelFormatCode: o.fmt || "0%",
            valAxisLabelFontSize: 7,
            catAxisLabelFontSize: 7,
            showLegend: series.length > 1,
            legendPos: "b",
            legendFontSize: 8,
            barGapWidthPct: 40,
          }),
        ),
      pagesOf = (arr, per) =>
        Array.from({ length: Math.max(1, Math.ceil(arr.length / per)) }, (_, q) => arr.slice(q * per, q * per + per)),
      pg = (t, q, total) => (total > 1 ? `${t} (${q + 1}/${total})` : t),
      twoBar = (s, rows, vals, bench, o) => {
        const pct = Math.round(bench * 100);
        bars(
          s,
          [
            {
              name: `At or above ${pct}%`,
              labels: rows.map(o.label),
              values: vals.map((v) => (v != null && v >= bench ? v : null)),
            },
            {
              name: `Below ${pct}%`,
              labels: rows.map(o.label),
              values: vals.map((v) => (v != null && v < bench ? v : null)),
            },
          ],
          { colors: [GRN, o.bad || ORG], grouping: "stacked", max: 1, w: o.w, x: o.x },
        );
      },
      addMap = async (s, vals, bandFn, legend, fmt) => {
        const img = await pcrMap(d, vals, null, { band: bandFn, fmt: fmt || pctT });
        if (img) {
          const sc = Math.min(3.2 / img.w, 3.2 / img.h);
          s.addImage({
            data: img.data,
            x: 6.5 + (3.2 - img.w * sc) / 2,
            y: 0.9,
            w: img.w * sc,
            h: img.h * sc,
          });
        }
        const cnt = new Map();
        for (const r of ucList) {
          const k = bandFn(vals.get(r.k)) || "na";
          cnt.set(k, (cnt.get(k) || 0) + 1);
        }
        let ly = 4.22;
        for (const [lab, key] of legend) {
          s.addShape(oe.ShapeType.rect, {
            x: 6.5,
            y: ly + 0.04,
            w: 0.22,
            h: 0.16,
            fill: { color: pcrHex(key) },
            line: { color: "7F7F7F", width: 0.5 },
          });
          s.addText(`${lab} · ${cnt.get(key || "na") || 0} UCs`, {
            x: 6.8,
            y: ly,
            w: 3.0,
            h: 0.24,
            fontFace: G,
            fontSize: 8,
            color: n.ink,
            valign: "middle",
          });
          ly += 0.24;
        }
      },
      vmap = (ix, src, field) => new Map(ucList.map((r) => [r.k, cell(ix, "uc", src, r.k, field)])),
      hhBand = (v) => (v == null || !isFinite(v) ? null : v >= 0.95 ? "pass" : "fail"),
      icmBand = (v) => (v == null || !isFinite(v) ? null : v >= 0.9 ? "pass" : "fail"),
      amBand = (v) => (v == null || !isFinite(v) ? null : v >= 0.9 ? "pass" : v >= 0.8 ? "watch" : "fail"),
      lfBand = (v) => (v == null ? null : v > 0 ? "fail" : "pass"),
      ranked = (field) =>
        ucRows
          .map((r) => ({ ...r, v: cell(sp.cons, "uc", "cov", r.k, field) ?? 0 }))
          .filter((r) => r.v > 0)
          .sort((a, b) => b.v - a.v);

    // ---- Day-wise comparative slides (one series per day) ----
    const dayLab = (i) => `Day ${i + 1}`;
    {
      const s = de(`HH coverage by tehsil — day-wise, to date · ${campUp(z)}`, "TEH");
      bars(
        s,
        cols.map((i) => ({
          name: dayLab(i),
          labels: tehRows.map((r) => r.name),
          values: tehRows.map((r) => cell(upto(i), r.lv, "cov", r.k, "hhcovPct")),
        })),
        { colors: PAL, max: 1 },
      );
      ftxt(s, "Each bar is coverage from day 1 up to that day, against the NEAP target. Benchmark 95%.");
    }
    {
      const s = de(`Daily coverage by tehsil — day-wise · ${campUp(z)}`, "TEH");
      bars(
        s,
        cols.map((i) => ({
          name: dayLab(i),
          labels: tehRows.map((r) => r.name),
          values: tehRows.map((r) => cell([i], r.lv, "cov", r.k, "dailyPct")),
        })),
        { colors: PAL, max: 1.2 },
      );
      ftxt(s, "Each bar is that day only: children covered ÷ that day's daily target. Benchmark 95%.");
    }
    {
      const s = de(`Children still missed by tehsil — day-wise · ${campUp(z)}`, "TEH");
      bars(
        s,
        cols.map((i) => ({
          name: dayLab(i),
          labels: tehRows.map((r) => r.name),
          values: tehRows.map((r) => cell([i], r.lv, "cov", r.k, "still")),
        })),
        { colors: PAL, fmt: "#,##0" },
      );
      ftxt(s, "Children not vaccinated on that day (NA, refusals and leftovers), from the coverage forms.");
    }
    if (hasIcm) {
      const s = de(`ICM recall by tehsil — day-wise · ${campUp(z)}`, "ICM");
      bars(
        s,
        cols.map((i) => ({
          name: dayLab(i),
          labels: tehRows.map((r) => r.name),
          values: tehRows.map((r) => cell([i], r.lv, "icm", r.k, "recallPct")),
        })),
        { colors: PAL, max: 1 },
      );
      ftxt(s, "Recall = children found vaccinated on ICM revisit ÷ children checked. Benchmark 90%.");
    }
    if (hasAm) {
      const s = de(`AIC monitoring score by tehsil — day-wise · ${campUp(z)}`, "AIC");
      bars(
        s,
        cols.map((i) => ({
          name: dayLab(i),
          labels: tehRows.map((r) => r.name),
          values: tehRows.map((r) => cell([i], r.lv, "am", r.k, "overall")),
        })),
        { colors: PAL, max: 1 },
      );
      ftxt(s, "Score = share of Yes answers on scored AIC monitoring items that day. Benchmark 90%.");
    }
    {
      const P = pagesOf(ucRows, 15),
        tot = P.length;
      P.forEach((part, q) => {
        const s = de(pg(`HH coverage by UC — day-wise, to date · ${campUp(z)}`, q, tot), "UC");
        bars(
          s,
          cols.map((i) => ({
            name: dayLab(i),
            labels: part.map((r) => r.name),
            values: part.map((r) => cell(upto(i), "uc", "cov", r.k, "hhcovPct")),
          })),
          { colors: PAL, max: 1 },
        );
        ftxt(s, "Each bar is coverage from day 1 up to that day, against the NEAP target, UC by UC.");
      });
    }

    // ---- Consolidated slides (selected window) ----
    {
      const s = de(`HH coverage by tehsil — ${tillLab} · ${campUp(z)}`, "TEH");
      twoBar(
        s,
        tehRows,
        tehRows.map((r) => cell(sp.hh, r.lv, "cov", r.k, "hhcovPct")),
        0.95,
        {
          label: (r) =>
            `${r.name} (${numT(cell(sp.hh, r.lv, "cov", r.k, "hhCov"))} / ${numT(cell(sp.hh, r.lv, "cov", r.k, "neap"))})`,
        },
      );
      ftxt(s, "Label: children covered / NEAP target from day 1. Benchmark 95%.");
    }
    {
      const s = de(`Daily coverage by tehsil — ${tillLab} · ${campUp(z)}`, "TEH");
      twoBar(
        s,
        tehRows,
        tehRows.map((r) => cell(sp.cons, r.lv, "cov", r.k, "dailyPct")),
        0.95,
        {
          label: (r) =>
            `${r.name} (${numT(cell(sp.cons, r.lv, "cov", r.k, "hhCov"))} / ${numT(cell(sp.cons, r.lv, "cov", r.k, "tsTarget"))})`,
        },
      );
      ftxt(s, "Label: children covered / daily target for the selected days. Benchmark 95%.");
    }
    {
      const s = de(`Missed children by tehsil — ${tillLab} · ${campUp(z)}`, "TEH");
      bars(
        s,
        [
          { name: "NA", labels: tehRows.map((r) => r.name), values: tehRows.map((r) => cell(sp.cons, r.lv, "cov", r.k, "stillNA")) },
          { name: "Refusals", labels: tehRows.map((r) => r.name), values: tehRows.map((r) => cell(sp.cons, r.lv, "cov", r.k, "stillRef")) },
          { name: "Leftovers", labels: tehRows.map((r) => r.name), values: tehRows.map((r) => cell(sp.cons, r.lv, "cov", r.k, "stillLO")) },
        ],
        { grouping: "stacked", colors: ["F4C7C3", ORG, "C00000"], fmt: "#,##0" },
      );
      ftxt(s, "Children still missed for the selected days, by reason. Leftovers = security, boycott and other leftovers.");
    }
    // Leftover reasons (security, boycott, snow bound, other, postponed): one series per reason that has data.
    const LO_R = [
        ["bycots", "Boycott"],
        ["security_na", "Security: not available"],
        ["security_aval_noteam", "Security: available, no team"],
        ["security_other", "Security: other"],
        ["snow_bound", "Snow bound"],
        ["other", "Other"],
        ["postpone", "Postponed"],
      ],
      LO_C = ["C00000", "F4B183", "FFD966", "A9D18E", "9DC3E6", "7F7F7F", "7030A0"],
      loMaps = Object.fromEntries(LO_R.map(([f]) => [f, vmap(sp.cons, "cov", "sl_" + f)])),
      loUse = LO_R.filter(([f]) => [...loMaps[f].values()].some((v) => (v || 0) > 0)),
      loColsUse = loUse.map(([f]) => LO_C[LO_R.findIndex((x) => x[0] === f)]);
    if (loUse.length) {
      const s = de(`Leftover children still missed by reason — tehsil · ${tillLab} · ${campUp(z)}`, "TEH");
      bars(
        s,
        loUse.map(([f, name]) => ({
          name,
          labels: tehRows.map((r) => r.name),
          values: tehRows.map((r) => cell(sp.cons, r.lv, "cov", r.k, "sl_" + f) || 0),
        })),
        { grouping: "stacked", colors: loColsUse, fmt: "#,##0" },
      );
      ftxt(s, "Leftover children still missed for the selected days, split by the reason recorded on the leftover form.");
    }
    if (hasIcm) {
      const s = de(`ICM recall by tehsil — ${tillLab} · ${campUp(z)}`, "ICM");
      twoBar(
        s,
        tehRows,
        tehRows.map((r) => cell(sp.cons, r.lv, "icm", r.k, "recallPct")),
        0.9,
        {
          bad: RED,
          label: (r) => `${r.name} (${numT(cell(sp.cons, r.lv, "icm", r.k, "clusters"))} clusters)`,
        },
      );
      ftxt(s, "Recall = children found vaccinated on ICM revisit ÷ children checked. Benchmark 90%.");
    }
    if (hasAm) {
      const s = de(`AIC monitoring score by tehsil — ${tillLab} · ${campUp(z)}`, "AIC");
      const vals = tehRows.map((r) => cell(sp.cons, r.lv, "am", r.k, "overall"));
      bars(
        s,
        [
          { name: "90% or more", labels: tehRows.map((r) => `${r.name} (${numT(cell(sp.cons, r.lv, "am", r.k, "areas"))} areas)`), values: vals.map((v) => (v != null && v >= 0.9 ? v : null)) },
          { name: "80% to 89%", labels: tehRows.map((r) => r.name), values: vals.map((v) => (v != null && v >= 0.8 && v < 0.9 ? v : null)) },
          { name: "Below 80%", labels: tehRows.map((r) => r.name), values: vals.map((v) => (v != null && v < 0.8 ? v : null)) },
        ],
        { grouping: "stacked", colors: [GRN, AMB, RED], max: 1 },
      );
      ftxt(s, "Score = share of Yes answers on scored AIC items. Label: areas supervised.");
    }

    // UC pages: bars (left) with the district map (right), as in the Chief Secretary deck.
    {
      const hh = vmap(sp.hh, "cov", "hhcovPct"),
        P = pagesOf(ucRows, 30),
        tot = P.length;
      for (let q = 0; q < P.length; q++) {
        const part = P[q],
          s = de(pg(`HH coverage by UC — ${tillLab} · ${campUp(z)}`, q, tot), "UC");
        twoBar(s, part, part.map((r) => hh.get(r.k)), 0.95, { label: (r) => r.name, w: 6.0 });
        await addMap(s, hh, hhBand, [["95% or more covered", "pass"], ["Below 95%", "fail"], ["No data", null]]);
        ftxt(s, "Map and bars use the same UC colours. Benchmark 95% of NEAP target.");
      }
    }
    for (const [title, field, colour] of [
      ["NA children still missed by UC", "stillNA", ORG],
      ["Refusal children still missed by UC", "stillRef", RED],
    ]) {
      const R = ranked(field);
      if (!R.length) continue;
      const P = pagesOf(R, 30), tot = P.length;
      P.forEach((part, q) => {
        const s = de(pg(`${title} — ${tillLab} · ${campUp(z)}`, q, tot), "UC");
        bars(s, [{ name: title, labels: part.map((r) => `${r.name} · ${tc(r.t)}`), values: part.map((r) => r.v) }], {
          colors: [colour],
          fmt: "#,##0",
        });
        ftxt(s, "UCs with no children still missed are not shown.");
      });
    }
    {
      const lf = vmap(sp.cons, "cov", "stillLO"),
        R = ranked("stillLO"),
        P = pagesOf(R, 30),
        tot = P.length;
      for (let q = 0; q < P.length; q++) {
        const part = P[q],
          s = de(pg(`Leftover children still missed by UC — ${tillLab} · ${campUp(z)}`, q, tot), "UC");
        bars(
          s,
          loUse.length
            ? loUse.map(([f, name]) => ({ name, labels: part.map((r) => `${r.name} · ${tc(r.t)}`), values: part.map((r) => loMaps[f].get(r.k) || 0) }))
            : [{ name: "Leftovers", labels: part.map((r) => `${r.name} · ${tc(r.t)}`), values: part.map((r) => r.v) }],
          {
            colors: loUse.length ? loColsUse : [RED],
            grouping: "stacked",
            fmt: "#,##0",
            w: 6.0,
          },
        );
        await addMap(s, lf, lfBand, [["Leftovers reported", "fail"], ["No leftovers", "pass"], ["No data", null]], numT);
        ftxt(s, "Leftovers = security, boycott and other leftovers still not vaccinated.");
      }
      if (loUse.length) {
        const s = de(`Leftover children still missed by reason — ${tillLab} · ${campUp(z)}`, "UC");
        const tot = (f) => ucRows.reduce((a, r) => a + (loMaps[f].get(r.k) || 0), 0),
          all = loUse.reduce((a, [f]) => a + tot(f), 0),
          hd = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: n.head }, align: "center" } });
        s.addTable(
          [
            [hd("Reason for leftover"), hd("Still missed"), hd("% of leftovers")],
            ...loUse.map(([f, name]) => [name, numT(tot(f)), pctT(div(tot(f), all))]),
            [
              { text: "Total leftovers still missed", options: { bold: true } },
              { text: numT(all), options: { bold: true } },
              { text: "100%", options: { bold: true } },
            ],
          ],
          { x: 0.45, y: 1.0, w: 9.1, colW: [5.1, 2.0, 2.0], fontFace: G, fontSize: 12, color: n.ink, rowH: 0.36, border: { type: "solid", pt: 0.5, color: n.grid }, autoPage: false },
        );
        ftxt(s, "Leftovers = security, boycott and other leftovers still not vaccinated, by the reason recorded on the leftover form.");
      }
    }
    if (hasIcm) {
      const ic = vmap(sp.cons, "icm", "recallPct"),
        P = pagesOf(ucRows, 30),
        tot = P.length;
      for (let q = 0; q < P.length; q++) {
        const part = P[q],
          s = de(pg(`ICM recall by UC — ${tillLab} · ${campUp(z)}`, q, tot), "ICM");
        twoBar(s, part, part.map((r) => ic.get(r.k)), 0.9, {
          bad: RED,
          w: 6.0,
          label: (r) => `${r.name} (${numT(cell(sp.cons, "uc", "icm", r.k, "clusters"))})`,
        });
        await addMap(s, ic, icmBand, [["90% or more recall", "pass"], ["Below 90%", "fail"], ["No ICM", null]]);
        ftxt(s, "Label: ICM clusters taken. Benchmark 90%.");
      }
      const TB = pagesOf(ucRows, 22),
        tt = TB.length;
      TB.forEach((part, q) => {
        const s = de(pg(`ICM monitoring by UC — ${tillLab} · ${campUp(z)}`, q, tt), "ICM");
        const rowsT = part.map((r) => {
          const c = (f) => cell(sp.cons, "uc", "icm", r.k, f),
            rc = c("recallPct");
          return [
            e(tc(r.t), { align: "left" }),
            e(r.name, { align: "left", bold: !0 }),
            e(numT(c("clusters"))),
            e(numT(c("children"))),
            e(numT(c("vaccinated"))),
            e(pctT(rc), { bold: !0, fill: rc == null ? void 0 : { color: rc >= 0.9 ? "C6EFCE" : "FFC7CE" } }),
            e(numT(c("missed"))),
            e(pctT(c("seenPct"))),
          ];
        });
        s.addTable(
          [
            [u("Tehsil"), u("UC"), u("Clusters"), u("Children checked"), u("Vaccinated on recall"), u("Recall %"), u("Missed"), u("Seen F.M %")],
            ...rowsT,
          ],
          {
            x: 0.3,
            y: 0.85,
            w: 9.4,
            colW: [1.3, 1.9, 0.9, 1.1, 1.3, 1.0, 0.9, 1.0],
            fontFace: G,
            fontSize: 7,
            color: n.ink,
            rowH: 0.2,
            margin: 0.02,
            border: { type: "solid", pt: 0.5, color: n.grid },
            autoPage: !1,
          },
        );
        ftxt(s, "Recall benchmark 90%: green at or above, red below.");
      });
    }
    if (hasAm) {
      const am = vmap(sp.cons, "am", "overall"),
        P = pagesOf(ucRows, 30),
        tot = P.length;
      for (let q = 0; q < P.length; q++) {
        const part = P[q],
          s = de(pg(`AIC monitoring score by UC — ${tillLab} · ${campUp(z)}`, q, tot), "AIC");
        const vals = part.map((r) => am.get(r.k));
        bars(
          s,
          [
            { name: "90% or more", labels: part.map((r) => `${r.name} (${numT(cell(sp.cons, "uc", "am", r.k, "areas"))})`), values: vals.map((v) => (v != null && v >= 0.9 ? v : null)) },
            { name: "80% to 89%", labels: part.map((r) => r.name), values: vals.map((v) => (v != null && v >= 0.8 && v < 0.9 ? v : null)) },
            { name: "Below 80%", labels: part.map((r) => r.name), values: vals.map((v) => (v != null && v < 0.8 ? v : null)) },
          ],
          { grouping: "stacked", colors: [GRN, AMB, RED], max: 1, w: 6.0 },
        );
        await addMap(s, am, amBand, [["90% or more", "pass"], ["80% to 89%", "watch"], ["Below 80%", "fail"], ["No AIC", null]]);
        ftxt(s, "Score = share of Yes answers on scored AIC items. Label: areas supervised.");
      }
    }
    // Section divider placed before the comparative slides.
  }
  ee("Saving the file\u2026");
  const Ue = `ERM ${tc(d)} ${V.replace("'", "")} ${z}.pptx`.replace(
    /[\\/:*?"<>|]/g,
    "-",
  );
  ee("Adding animations\u2026");
  const motion = await dermAddMotion(await oe.write({ outputType: "arraybuffer" }));
  dermSave(motion, Ue);
  return pe;
}
const PCR = {
  C: {
    g: "38761D",
    gd: "274E13",
    lg: "99C43C",
    gold: "C9A227",
    ink: "1A1A1A",
    mute: "595959",
    grid: "BFBFBF",
    zebra: "F3F7EF",
    pass: "70AD47",
    watch: "FFD966",
    fail: "E06666",
    na: "D9D9D9",
    blue: "1F4E79",
    hblue: "2F5597",
  },
  W: 13.333,
  H: 7.5,
};
function pcrOpen() {
  const E = Object.keys(D.H)
      .filter((d) => D.cov.some((z) => z.district === d))
      .sort(),
    ee = S.geo.district || "",
    n = S.cov.camp;
  openModal(
    `<div class="card-h"><div><h3 id="modal-h">Post Campaign Review Meeting deck</h3><p>Which district's Post Campaign Review PowerPoint do you need? It is built from the live dashboard data in a few seconds.</p></div><button class="ibtn" data-close aria-label="Close">${X_ICON}</button></div>
  <div class="card-b derm">
    <div class="frow">
      <div class="fld"><label for="pc-d">District</label><select id="pc-d"><option value="">Choose your district\u2026</option>${E.map((d) => `<option value="${esc(d)}"${d === ee ? " selected" : ""}>${esc(tc(d))}</option>`).join("")}</select></div>
      <div class="fld"><label for="pc-c">Campaign</label><select id="pc-c">${D.covCamps
        .slice()
        .reverse()
        .map((d) => `<option${d === n ? " selected" : ""}>${esc(d)}</option>`)
        .join("")}</select></div>
      <div class="fld"><label for="pc-dt">Meeting date</label><input class="inp" id="pc-dt" type="date" value="${new Date().toISOString().slice(0, 10)}"></div>
    </div>
    <div class="frow"><div class="fld" style="flex:1"><label for="pc-cd">Campaign dates (shown on the title slide)</label><input class="inp" id="pc-cd" type="text" placeholder="e.g. 21st \u2013 27th Sep 2026" style="width:100%"></div></div>
    <div id="pc-info" class="dm-info"></div>
    <div class="dm-sec"><div class="dm-l">Slides to include</div><div class="dm-chk">
      <label><input type="checkbox" id="pc-s1" checked> Review slides: targets, readiness, MPQA, trainings, coverage, maps, ICM, LQAS, monitoring (last 3 rounds)</label>
      <label><input type="checkbox" id="pc-s2" checked> Backup slides after THANK YOU: every issue found in coverage, MPQA, trainings, ICM, team &amp; AIC monitoring and LQAS</label>
    </div></div>
    <div class="dm-foot"><span class="note" id="pc-msg"></span><button class="btn pri dm-go" id="pc-go" type="button"><span>Download PowerPoint</span></button></div>
  </div>`,
    (d) => {
      const z = () => {
        const A = $("#pc-d", d).value,
          L = $("#pc-c", d).value;
        if (!A) {
          ($("#pc-info", d).innerHTML = "Pick the district this deck is for."),
            ($("#pc-go", d).disabled = !0);
          return;
        }
        const Q = dermPrevCamps(A, L, D.covCamps),
          T = new Set(
            D.cov
              .filter((V) => V.camp === L && V.district === A)
              .map((V) => V.uc),
          ).size;
        ($("#pc-info", d).innerHTML =
          `<b>${esc(tc(A))}</b> \xB7 ${T} UCs in ${esc(L)} \xB7 compared with ${Q.slice(0, -1).map(esc).join(" and ") || "no earlier round"}`),
          ($("#pc-go", d).disabled = !T);
      };
      ($("#pc-d", d).onchange = z),
        ($("#pc-c", d).onchange = z),
        z(),
        ($("#pc-go", d).onclick = async () => {
          const A = $("#pc-go", d),
            L = $("#pc-msg", d),
            Q = {
              district: $("#pc-d", d).value,
              camp: $("#pc-c", d).value,
              date: $("#pc-dt", d).value,
              dates: $("#pc-cd", d).value.trim(),
              main: $("#pc-s1", d).checked,
              backup: $("#pc-s2", d).checked,
            };
          (A.disabled = !0),
            A.classList.add("busy"),
            (L.textContent = "Building slides\u2026");
          try {
            const T = await pcrBuild(Q, (V) => (L.textContent = V));
            L.innerHTML = `<b style="color:var(--pass)">Done \u2014 ${T} slides downloaded.</b>`;
          } catch (T) {
            console.error(T),
              (L.innerHTML = `<span style="color:var(--fail)">Could not build the deck: ${esc(T.message)}</span>`);
          } finally {
            (A.disabled = !1), A.classList.remove("busy");
          }
        });
    },
  );
}
const pcrHex = (E) =>
  E === "pass"
    ? PCR.C.pass
    : E === "watch"
      ? PCR.C.watch
      : E === "fail"
        ? PCR.C.fail
        : PCR.C.na;
async function pcrMap(E, ee, n, d = {}) {
  const z = D.U.filter((e) => e.district === E);
  if (!z.length) return null;
  const A = extentOf(z),
    L = d.w || 1e3,
    Q = L / A[2],
    T = Math.round(A[3] * Q),
    V = (e) => (e / Q).toFixed(4);
  let oe = "";
  for (const e of z) {
    const M = ee.get(e.key),
      w = M == null || !isFinite(M) ? null : d.band ? d.band(M) : bandOf(n, M);
    oe += `<path d="${e.d}" fill="#${pcrHex(w)}" stroke="#FFFFFF" stroke-width="${V(1.3)}" stroke-linejoin="round"/>`;
  }
  for (const e of D.T.filter((M) => M.district === E))
    oe += `<path d="${e.d}" fill="none" stroke="#3B3F4A" stroke-opacity=".6" stroke-width="${V(1.6)}"/>`;
  for (const e of D.Di.filter((M) => M.district === E))
    oe += `<path d="${e.d}" fill="none" stroke="#14161C" stroke-width="${V(2.6)}"/>`;
  const K = z.map((e) => {
    const M = ee.get(e.key);
    return {
      x: (e.c[0] - A[0]) * Q,
      y: (e.c[1] - A[1]) * Q,
      s:
        Math.sqrt(Math.max(1e-9, (e.bb[2] - e.bb[0]) * (e.bb[3] - e.bb[1]))) *
        Q,
      n: tc(e.name).toUpperCase(),
      v: M == null || !isFinite(M) ? "" : d.fmt ? d.fmt(M) : fmt(M, n),
      gx: e.c[0],
      gy: e.c[1],
    };
  });
  layoutLabels(K, {
    minV: 14,
    full: 40,
    fn: (e) => clampN(9, 15, e * 0.12),
    fv: (e) => clampN(10, 17, e * 0.14),
  });
  const we =
    "font-family:Arial,sans-serif;paint-order:stroke;stroke:#FFFFFF;stroke-linejoin:round;fill:#111111";
  let G = "";
  for (const e of K) {
    if (!e.mode) continue;
    const M = e.fn / Q,
      w = e.fv / Q;
    e.mode === 2 &&
      (G += `<text x="${e.gx}" y="${(e.gy - M * 0.12).toFixed(3)}" text-anchor="middle" font-size="${M.toFixed(3)}" font-weight="700" style="${we};stroke-width:${(M * 0.22).toFixed(3)}px">${esc(e.n)}</text>`),
      e.v &&
        (G += `<text x="${e.gx}" y="${(e.mode === 2 ? e.gy + w * 0.98 : e.gy + w * 0.36).toFixed(3)}" text-anchor="middle" font-size="${w.toFixed(3)}" font-weight="800" style="${we};stroke-width:${(w * 0.24).toFixed(3)}px">${esc(e.v)}</text>`);
  }
  const pe = `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${T}" viewBox="${A.join(" ")}"><rect x="${A[0]}" y="${A[1]}" width="${A[2]}" height="${A[3]}" fill="#FFFFFF"/>${oe}${G}</svg>`,
    De = new Image(),
    de = URL.createObjectURL(
      new Blob([pe], { type: "image/svg+xml;charset=utf-8" }),
    );
  await new Promise((e, M) => {
    (De.onload = e),
      (De.onerror = () => M(new Error("map drawing failed"))),
      (De.src = de);
  });
  const X = document.createElement("canvas");
  (X.width = L), (X.height = T);
  const u = X.getContext("2d");
  return (
    (u.fillStyle = "#fff"),
    u.fillRect(0, 0, L, T),
    u.drawImage(De, 0, 0),
    URL.revokeObjectURL(de),
    { data: X.toDataURL("image/jpeg", 0.88), w: L, h: T }
  );
}
async function pcrBuild(E, ee) {
  if ((await loadScript(DERM.lib), !window.PptxGenJS))
    throw new Error("PowerPoint library did not load");
  ee("Refreshing the saved data\u2026");
  await deckRefreshData(dermPrevCamps(E.district, E.camp, D.covCamps));
  const n = PCR.C,
    d = "Calibri",
    z = PCR.W,
    A = E.district,
    L = E.camp,
    Q = tc(A),
    T = campUp(L),
    V = async (m) => {
      ee(m), await new Promise((b) => setTimeout(b, 0));
    },
    oe = new Date(E.date || Date.now()).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
    K = new PptxGenJS();
  (K.layout = "LAYOUT_WIDE"),
    (K.author = "ERU Peshawar Dashboard"),
    (K.title = `Post Campaign Review ${Q} ${L}`);
  const [we, G] = await Promise.all([
    dataURL("assets/pcr-pei.png"),
    dataURL("assets/pcr-thanks.jpg"),
  ]);
  let pe = 0;
  const De = `Source: campaign, ICM, MPQA, training, monitoring and LQAS data \xB7 ERU Peshawar Dashboard \xB7 ${oe}`,
    de = (m) => {
      m.addShape(K.ShapeType.rect, {
        x: 0,
        y: 7.16,
        w: z * 0.62,
        h: 0.07,
        fill: { color: n.g },
        line: { color: n.g },
      }),
        m.addShape(K.ShapeType.rect, {
          x: z * 0.62,
          y: 7.16,
          w: z * 0.38,
          h: 0.07,
          fill: { color: n.lg },
          line: { color: n.lg },
        }),
        we && m.addImage({ data: we, x: 12, y: 6.62, w: 1.15, h: 0.4 }),
        m.addText(De, {
          x: 0.35,
          y: 7.24,
          w: 9,
          h: 0.24,
          fontFace: d,
          fontSize: 8,
          color: n.mute,
        }),
        m.addText(String(pe), {
          x: 11.2,
          y: 7.24,
          w: 0.7,
          h: 0.24,
          fontFace: d,
          fontSize: 9,
          color: n.mute,
          align: "right",
        });
    },
    X = (m, b = {}) => {
      const U = K.addSlide();
      return (
        pe++,
        U.addShape(K.ShapeType.rect, {
          x: 0,
          y: 0,
          w: z,
          h: 0.62,
          fill: { color: b.fill || n.g },
          line: { color: b.fill || n.g },
        }),
        U.addText(m.toUpperCase(), {
          x: 0.3,
          y: 0,
          w: z - 0.6,
          h: 0.62,
          fontFace: d,
          fontSize: b.fs || 20,
          bold: !0,
          color: "FFFFFF",
          align: "center",
          valign: "middle",
          fit: "shrink",
        }),
        b.sub &&
          U.addText(b.sub, {
            x: 0.4,
            y: 0.66,
            w: z - 0.8,
            h: 0.3,
            fontFace: d,
            fontSize: 11,
            italic: !0,
            color: n.mute,
            align: "center",
          }),
        de(U),
        U
      );
    },
    u = (m, b = n.g, U = {}) => ({
      text: String(m),
      options: {
        bold: !0,
        color: "FFFFFF",
        fill: { color: b },
        align: "center",
        valign: "middle",
        ...U,
      },
    }),
    e = (m, b = {}) => ({
      text: m == null ? "" : String(m),
      options: { align: "center", valign: "middle", ...b },
    }),
    M = (m, b) => {
      const U = bandOf(b, m);
      return U ? { color: pcrHex(U) } : void 0;
    },
    w = (m) =>
      m == null || !isFinite(m) ? "\u2013" : Math.round(m * 100) + "%",
    me = (m) =>
      m == null || !isFinite(m) ? "\u2013" : (m * 100).toFixed(1) + "%",
    Se = (m) =>
      m == null || !isFinite(m) ? "\u2013" : (m * 100).toFixed(2) + "%",
    g = (m) =>
      m == null || !isFinite(m) ? "\u2013" : nf.format(Math.round(m)),
    k = (m, b, U) =>
      m.addTable(b, {
        x: 0.4,
        y: 1,
        w: z - 0.8,
        fontFace: d,
        fontSize: 11,
        color: n.ink,
        rowH: 0.3,
        border: { type: "solid", pt: 0.6, color: n.grid },
        autoPage: !1,
        ...U,
      }),
    ne = (m, b, U, ce = {}) => {
      let be = ce.per || 15;
      (U.length === be + 1 || U.length === be + 2) && (be = U.length);
      const ve = Math.max(1, Math.ceil(U.length / be));
      for (let $e = 0; $e < ve; $e++) {
        const y = X(m + (ve > 1 ? ` (${$e + 1}/${ve})` : ""), {
            sub: ce.sub,
            fill: ce.fill,
          }),
          o = U.slice($e * be, $e * be + be);
        k(
          y,
          [
            b.map((t) => u(t, ce.hfill || n.g)),
            ...(o.length
              ? o
              : [
                  [
                    e(ce.empty || "None found", {
                      colspan: b.length,
                      italic: !0,
                      color: n.mute,
                    }),
                  ],
                ]),
          ],
          {
            y: ce.sub ? 1.05 : 0.85,
            colW: ce.colW,
            fontSize: ce.fs || 10.5,
            rowH: ce.rh || 0.34,
          },
        ),
          ce.note &&
            y.addText(ce.note, {
              x: 0.4,
              y: 6.62,
              w: 11.4,
              h: 0.4,
              fontFace: d,
              fontSize: 9.5,
              italic: !0,
              color: n.mute,
            });
      }
    },
    Ue = (m, b, U = 6.55) =>
      m.addText(b, {
        x: 0.6,
        y: U,
        w: 11.2,
        h: 0.5,
        fontFace: d,
        fontSize: 11,
        color: n.ink,
        shape: K.ShapeType.roundRect,
        rectRadius: 0.08,
        line: { color: "808080", dashType: "dash", width: 1 },
        fill: { color: "FFFFFF" },
        valign: "middle",
      });
  await V("Reading the data\u2026");
  const W = dermPrevCamps(A, L, D.covCamps),
    I = W.length,
    N = W.map(campUp),
    j = () => covM(Object.fromEntries(COV_F.map((m) => [m, 0]))),
    he = (m) => one(dermCov(A, m, null)) || j(),
    ye = (m) => dermCov(A, m, null, ucKey),
    se = W.map(he),
    fe = W.map(ye),
    Y = se.at(-1),
    v = fe.at(-1),
    B = (m) => D.icmByKey[campKey(m)],
    ue = (m) => {
      const b = B(m);
      return b ? D.icm.filter((U) => U.camp === b && U.district === A) : [];
    },
    ge = (m) => {
      const b = Object.fromEntries(ICM_F.map((U) => [U, 0]));
      for (const U of m) {
        b.clusters++;
        for (const ce of ICM_F) ce !== "clusters" && (b[ce] += U.v[ce]);
      }
      return icmM(b);
    },
    Z = W.map(ue),
    J = Z.map(ge),
    Ae = (m) => new Map([...group(m, ucKey)].map(([b, U]) => [b, ge(U)])),
    ke = (m, b) => (m || []).find((U) => campKey(U) === campKey(b)) || null,
    Ie = (m) => {
      const b = ke(D.mpqaCamps, m);
      return b ? D.mpqa.filter((U) => U.camp === b && U.district === A) : [];
    },
    Be = (m) => {
      const b = (D.lqas || []).find(
        (U) => U.rank === campRank(m) && isSpecial(U.raw) === isSpecial(m),
      );
      return b ? b.camp : null;
    },
    Pe = (m) => {
      const b = Be(m);
      return b ? D.lqas.filter((U) => U.camp === b && U.district === A) : [];
    },
    Le = (m) => {
      const b = ke(D.neapCamps, m);
      return b
        ? (D.neapByCamp.get(b) || []).filter((U) => U.district === A)
        : [];
    },
    xe = (m, b) => {
      const U = m === "team" ? D.teamCamps : D.aicCamps,
        ce = m === "team" ? D.team : D.aic,
        be = ke(U, b);
      return be ? ce.filter((ve) => ve.camp === be && ve.district === A) : [];
    },
    Ne = (m) => {
      const b = ke(D.tmCamps, m);
      return b && TM.loaded[b]
        ? D.tm.filter((U) => U.camp === b && U.district === A)
        : [];
    },
    h = (m) => {
      const b = ke(D.amCamps, m);
      return b ? D.am.filter((U) => U.camp === b && U.district === A) : [];
    };
  {
    const m = W.map((b) => ke(D.tmCamps, b)).filter((b) => b && !TM.loaded[b]);
    if (m.length) {
      await V("Loading team monitoring\u2026");
      try {
        await Promise.all(m.map((b) => tmLoad(b)));
      } catch {}
    }
  }
  const C = W.map((m) => {
      const b = Ne(m);
      return b.length ? tmAgg(b) : null;
    }),
    R = W.map((m) => {
      const b = h(m);
      return b.length ? amAgg(b) : null;
    }),
    ie = D.U.filter((m) => m.district === A).length,
    re = [
      ...new Set(
        D.cov
          .filter((m) => m.camp === L && m.district === A)
          .map((m) => m.tehsil),
      ),
    ]
      .filter(Boolean)
      .sort(),
    H = new Map(
      D.cov
        .filter((m) => m.camp === L && m.district === A)
        .map((m) => [m.uc, m.tier]),
    ),
    te = (m) => tc(m.split("|")[1]),
    le = (m) => tc(D.tehOf.get(m) || ""),
    Te = { f: P, band: [0.95, null], hb: !0 },
    Re = { f: P, band: [0.02, null], hb: !1 },
    ze = { f: P, band: [0.9, null], hb: !0 };
  {
    const m = K.addSlide();
    pe++,
      (m.background = { color: n.gd }),
      m.addShape(K.ShapeType.rect, {
        x: 0.45,
        y: 0.45,
        w: z - 0.9,
        h: 6.6,
        fill: { type: "none" },
        line: { color: n.gold, width: 2.5 },
      }),
      m.addShape(K.ShapeType.rect, {
        x: 0.62,
        y: 0.62,
        w: z - 1.24,
        h: 6.26,
        fill: { type: "none" },
        line: { color: n.gold, width: 1 },
      }),
      m.addText(
        "\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0644\u064E\u0651\u0670\u0647\u0650 \u0671\u0644\u0631\u064E\u0651\u062D\u0652\u0645\u064E\u0670\u0646\u0650 \u0671\u0644\u0631\u064E\u0651\u062D\u0650\u064A\u0645\u0650",
        {
          x: 0.8,
          y: 2.2,
          w: z - 1.6,
          h: 2.4,
          fontFace: "Traditional Arabic",
          fontSize: 72,
          color: "E8D9A8",
          align: "center",
          valign: "middle",
          rtlMode: !0,
        },
      );
  }
  {
    const m = K.addSlide();
    pe++,
      (m.background = { color: "FFFFFF" }),
      m.addShape(K.ShapeType.rect, {
        x: 0,
        y: 0,
        w: z,
        h: 4.6,
        fill: { color: n.g },
        line: { color: n.g },
      }),
      m.addShape(K.ShapeType.rect, {
        x: 0,
        y: 4.6,
        w: z,
        h: 0.12,
        fill: { color: n.lg },
        line: { color: n.lg },
      }),
      m.addText(
        [
          {
            text: "Post Campaign Review Meeting",
            options: { fontSize: 40, bold: !0, breakLine: !0 },
          },
          {
            text: `District ${Q}`,
            options: { fontSize: 30, bold: !0, breakLine: !0 },
          },
          { text: T, options: { fontSize: 30, bold: !0, breakLine: !0 } },
          ...(E.dates ? [{ text: E.dates, options: { fontSize: 22 } }] : []),
        ],
        {
          x: 0.5,
          y: 0.4,
          w: z - 1,
          h: 3.9,
          fontFace: d,
          color: "FFFFFF",
          align: "center",
          valign: "middle",
        },
      ),
      we && m.addImage({ data: we, x: z / 2 - 1.7, y: 5.15, w: 3.4, h: 1.18 }),
      m.addText(`Dated: ${oe}`, {
        x: 0.5,
        y: 6.55,
        w: z - 1,
        h: 0.4,
        fontFace: d,
        fontSize: 14,
        bold: !0,
        color: n.g,
        align: "center",
      });
  }
  if (E.hr !== false) {
    await V("District profile…");
    const hrRows = hrNeapRows(A, L),
      hs = neapAgg(hrRows),
      hm = await hrMapImage(A),
      o = X(`District profile — ${Q} · ${T}`),
      hpc = (v, b) => `${g(v)} (${w(div(v, b))})`;
    if (!hrRows.length) {
      o.addText("No NEAP data for this campaign yet.", {
        x: 0.4,
        y: 1.1,
        w: 6.6,
        h: 0.4,
        fontFace: d,
        fontSize: 13,
        color: n.mute,
      });
    } else {
      const rows = [
        ["Union councils", g(hs.ucs), 1],
        ["Teams (total)", g(hs.teams), 1],
        ["Mobile teams", g(hs.mt)],
        ["Fixed teams", g(hs.ft)],
        ["Transit teams", g(hs.tp)],
        ["Area in-charges (AICs)", g(hs.aic), 1],
        ["Female AICs", g(hs.aicF)],
        ["Government AICs", g(hs.aicG)],
        ["Trained AICs", hpc(hs.aicT, hs.aic)],
        ["UPEC held (UCs)", hpc(hs.upec, hs.ucs), 1],
        ["UCMO present (UCs)", hpc(hs.ucmo, hs.ucs)],
        ["UC Secretary present (UCs)", hpc(hs.ucsec, hs.ucs)],
        ["Zonal supervisors", g(hs.zs)],
        ["Teams with trained members", g(hs.tmTc)],
      ];
      o.addTable(
        [
          [u("Indicator"), u("This campaign")],
          ...rows.map(([a, b, bold], i) => [
            e(a, {
              align: "left",
              bold: !!bold,
              fill: i % 2 ? void 0 : { color: n.zebra },
            }),
            e(b, { bold: !!bold, fill: i % 2 ? void 0 : { color: n.zebra } }),
          ]),
        ],
        {
          x: 0.4,
          y: 1.05,
          w: 6.6,
          colW: [4.4, 2.2],
          fontFace: d,
          fontSize: 12,
          color: n.ink,
          rowH: 0.34,
          border: { type: "solid", pt: 0.6, color: n.grid },
          autoPage: !1,
        },
      );
      if (hm) {
        const ratio = hm.h / hm.w,
          maxW = 5.2,
          maxH = 5.3,
          wIn = Math.min(maxW, maxH / ratio),
          hIn = wIn * ratio;
        o.addImage({
          data: hm.data,
          x: 7.3 + (maxW - wIn) / 2,
          y: 1.05,
          w: wIn,
          h: hIn,
        });
        o.addText("District map with tehsil and UC boundaries", {
          x: 7.3,
          y: 1.1 + hIn,
          w: maxW,
          h: 0.3,
          fontFace: d,
          fontSize: 9,
          color: n.mute,
          align: "center",
        });
      }
    }
  }
  if (E.main) {
    await V("Targets and readiness\u2026");
    {
      const o = X(`Targets & resources \u2014 district ${Q}`);
      W.slice(-2)
        .map((a, i) => ({ c: a, m: se[I - 2 + i] || se.at(-1) }))
        .forEach((a, i) => {
          const p = 1.05 + i * 1.55,
            f = campUp(a.c);
          o.addText(
            [
              {
                text: `# of Households ${f}`,
                options: { fontSize: 15, bold: !0, breakLine: !0 },
              },
              { text: g(a.m.hhplan), options: { fontSize: 26, bold: !0 } },
            ],
            {
              x: 0.5,
              y: p,
              w: 4.1,
              h: 1.35,
              shape: K.ShapeType.roundRect,
              rectRadius: 0.15,
              fill: { color: n.hblue },
              color: "FFFFFF",
              align: "center",
              valign: "middle",
              fontFace: d,
            },
          ),
            o.addText(
              [
                {
                  text: `Children target (0\u201359 m) ${f}`,
                  options: { fontSize: 15, bold: !0, breakLine: !0 },
                },
                { text: g(a.m.neap), options: { fontSize: 26, bold: !0 } },
              ],
              {
                x: 4.8,
                y: p,
                w: 4.1,
                h: 1.35,
                shape: K.ShapeType.roundRect,
                rectRadius: 0.15,
                fill: { color: n.hblue },
                color: "FFFFFF",
                align: "center",
                valign: "middle",
                fontFace: d,
              },
            );
        });
      const l = neapAgg(Le(L)),
        r = [
          ["Union councils", l.ucs],
          ["Area in-charges", l.aic],
          ["Mobile teams", l.mt],
          ["Fixed teams", l.ft],
          ["Transit teams", l.tp],
          ["Total teams", l.teams],
          ["Zonal supervisors", l.zs],
          ["School target", l.sch],
          ["Fixed-site target", l.fix],
          ["Transit target", l.trn],
        ];
      k(
        o,
        [
          [u("Resource (NEAP)"), u(T)],
          ...r.map(([a, i], p) => [
            e(a, {
              align: "left",
              bold: !0,
              fill: p % 2 ? void 0 : { color: n.zebra },
            }),
            e(g(i), { fill: p % 2 ? void 0 : { color: n.zebra } }),
          ]),
        ],
        {
          x: 9.2,
          y: 1.05,
          w: 3.75,
          colW: [2.35, 1.4],
          fontSize: 11,
          rowH: 0.36,
        },
      ),
        k(
          o,
          [
            [
              u("Tehsil"),
              u("UCs"),
              u("AICs"),
              u("Mobile"),
              u("Fixed"),
              u("Transit"),
              u("Teams"),
              u("Children target"),
            ],
            ...re.map((a) => {
              const i = neapAgg(Le(L).filter((p) => p.tehsil === a));
              return [
                e(tc(a), { align: "left", bold: !0 }),
                e(g(i.ucs)),
                e(g(i.aic)),
                e(g(i.mt)),
                e(g(i.ft)),
                e(g(i.tp)),
                e(g(i.teams)),
                e(g(i.hh)),
              ];
            }),
          ],
          {
            x: 0.5,
            y: 4.3,
            w: 8.4,
            colW: [2, 0.7, 0.8, 0.9, 0.8, 0.9, 0.9, 1.4],
            fontSize: 10.5,
            rowH: 0.3,
          },
        );
    }
    {
      const o = neapAgg(Le(L)),
        t = X(`EOC dashboard snapshot \u2014 ${T}`),
        l = NEAP_READY.map((i) => {
          const p = o[i.k];
          return [
            e(i.t, { align: "left" }),
            e(i.ind.f === P ? me(p) : g(p), { bold: !0, fill: M(p, i.ind) }),
          ];
        });
      k(t, [[u("Indicator"), u("%age")], ...l], {
        x: 0.6,
        y: 0.95,
        w: 7,
        colW: [5, 2],
        fontSize: 12,
        rowH: 0.42,
      });
      const r = trAgg(xe("aic", L), "aic"),
        a = trAgg(xe("team", L), "team");
      t.addText(
        [
          {
            text: "AIC / UCMO training",
            options: { bold: !0, color: n.g, breakLine: !0 },
          },
          {
            text: `${g(r.n)} sessions monitored \xB7 attendance ${w(r.attPct)} \xB7 compliance ${w(r.overall)}`,
            options: { breakLine: !0 },
          },
          { text: " ", options: { breakLine: !0 } },
          {
            text: "Team training",
            options: { bold: !0, color: n.g, breakLine: !0 },
          },
          {
            text: `${g(a.n)} sessions monitored \xB7 attendance ${w(a.attPct)} \xB7 compliance ${w(a.overall)}`,
            options: { breakLine: !0 },
          },
          { text: " ", options: { breakLine: !0 } },
          {
            text: "Readiness indicators meeting the mark",
            options: { bold: !0, color: n.g, breakLine: !0 },
          },
          { text: `${o.green || 0} of ${o.readyN} at 100%` },
        ],
        {
          x: 8.1,
          y: 1.2,
          w: 4.7,
          h: 3.4,
          fontFace: d,
          fontSize: 13,
          color: n.ink,
          shape: K.ShapeType.roundRect,
          rectRadius: 0.1,
          line: { color: n.gold, width: 1.5 },
          fill: { color: "FFFBEA" },
          valign: "top",
          margin: 10,
        },
      );
    }
    await V("MPQA\u2026");
    {
      const o = Ie(L),
        t = mpqaAgg(o),
        mc = ke(D.mpqaCamps, L),
        pl = mc
          ? (D.mpqaPlan || [])
              .filter(
                (x) => x.camp === mc && x.district === A && x.planned != null,
              )
              .reduce((q, x) => q + x.planned, 0)
          : 0;
      if (o.length) {
        const l = X(`Micro-plan quality assessment (MPQA) \u2014 ${T}`, {
            sub:
              "Good \u2265 90% \xB7 Intermediate 70\u201390% \xB7 Failed < 70%" +
              (pl
                ? ` \xB7 UCs planned ${pl}, assessed ${t.rep} (${Math.round((t.rep / pl) * 100)}%)`
                : ""),
          }),
          r = re
            .map((p) => [p, mpqaAgg(o.filter((f) => f.tehsil === p))])
            .filter(([, p]) => p.rep);
        k(
          l,
          [
            [
              u("Tehsil"),
              u("UCs assessed"),
              u("Desk review"),
              u("Field validation"),
              u("Overall"),
              u("Good"),
              u("Intermediate"),
              u("Failed"),
            ],
            ...r.map(([p, f]) => [
              e(tc(p), { align: "left", bold: !0 }),
              e(f.rep),
              e(w(f.desk), { fill: M(f.desk, MPQA_B) }),
              e(w(f.field), { fill: M(f.field, MPQA_B) }),
              e(w(f.overall), { bold: !0, fill: M(f.overall, MPQA_B) }),
              e(f.good),
              e(f.inter),
              e(f.fail),
            ]),
            [
              e(Q.toUpperCase(), { align: "left", bold: !0 }),
              e(t.rep, { bold: !0 }),
              e(w(t.desk), { bold: !0, fill: M(t.desk, MPQA_B) }),
              e(w(t.field), { bold: !0, fill: M(t.field, MPQA_B) }),
              e(w(t.overall), { bold: !0, fill: M(t.overall, MPQA_B) }),
              e(t.good, { bold: !0 }),
              e(t.inter, { bold: !0 }),
              e(t.fail, { bold: !0 }),
            ],
          ],
          {
            y: 1.1,
            colW: [2.6, 1.3, 1.5, 1.6, 1.3, 1.3, 1.5, 1.43],
            fontSize: 13,
            rowH: 0.46,
          },
        );
        const a = o
            .filter((p) => p.rep)
            .sort((p, f) => (p.tehsil + p.uc).localeCompare(f.tehsil + f.uc)),
          i = 40;
        for (let p = 0; p < Math.ceil(a.length / i); p++) {
          const f = X(
              `MPQA UC-wise \u2014 ${T}${a.length > i ? ` (${p + 1}/${Math.ceil(a.length / i)})` : ""}`,
            ),
            s = a.slice(p * i, p * i + i);
          [s.slice(0, 20), s.slice(20)].forEach((F, x) => {
            F.length &&
              k(
                f,
                [
                  [u("Tehsil"), u("UC"), u("Desk"), u("Field"), u("Overall")],
                  ...F.map((q) => [
                    e(tc(q.tehsil), { align: "left" }),
                    e(tc(q.uc), { align: "left" }),
                    e(w(q.desk)),
                    e(w(q.field)),
                    e(w(q.overall), { bold: !0, fill: M(q.overall, MPQA_B) }),
                  ]),
                ],
                {
                  x: 0.4 + x * 6.35,
                  y: 0.85,
                  w: 6.15,
                  colW: [1.4, 2.15, 0.8, 0.8, 1],
                  fontSize: 9,
                  rowH: 0.28,
                },
              );
          });
        }
      }
    }
    await V("Trainings\u2026");
    {
      const o = xe("aic", L),
        t = xe("team", L);
      if (o.length || t.length) {
        const l = X(`Training summary \u2014 ${T}`, {
            sub: "AIC / UCMO and team trainings monitored \xB7 compliance = share of checklist items met",
          }),
          r = (a, i, p, f) => [
            e(a, {
              align: "left",
              bold: !0,
              ...(f ? { fill: { color: "FFF2CC" } } : {}),
            }),
            e(g(i.n)),
            e(g(i.att)),
            e(w(i.attPct), {
              fill: M(i.attPct, { f: P, band: [0.9, 0.95], hb: !0 }),
            }),
            e(w(i.overall), { bold: !0, fill: M(i.overall, TR_B) }),
            e(g(p.n)),
            e(g(p.att)),
            e(w(p.attPct), {
              fill: M(p.attPct, { f: P, band: [0.9, 0.95], hb: !0 }),
            }),
            e(w(p.overall), { bold: !0, fill: M(p.overall, TR_B) }),
            e(w(p.dur4), { fill: M(p.dur4, TR_B) }),
          ];
        k(
          l,
          [
            [
              u("Tehsil", n.blue),
              u("AIC/UCMO sessions", n.blue),
              u("Attended", n.blue),
              u("Attendance", n.blue),
              u("Compliance", n.blue),
              u("Team sessions", "1F5C8B"),
              u("Attended", "1F5C8B"),
              u("Attendance", "1F5C8B"),
              u("Compliance", "1F5C8B"),
              u("4 h or more", "1F5C8B"),
            ],
            ...re.map((a) =>
              r(
                tc(a),
                trAgg(
                  o.filter((i) => i.tehsil === a),
                  "aic",
                ),
                trAgg(
                  t.filter((i) => i.tehsil === a),
                  "team",
                ),
              ),
            ),
            r("Total", trAgg(o, "aic"), trAgg(t, "team"), 1),
          ],
          {
            y: 1.1,
            colW: [2.1, 1.2, 1, 1.1, 1.15, 1.15, 1, 1.1, 1.15, 1.58],
            fontSize: 12,
            rowH: 0.44,
          },
        );
      }
    }
    await V("Coverage comparison\u2026");
    const m = (o, t, l, r) => {
        const a = [[u("Category"), u("Indicator"), ...N.map((i) => u(i))]];
        for (const [i, p] of t)
          p.forEach(([f, s, F], x) => {
            const q = [];
            x === 0 &&
              q.push({
                text: i,
                options: {
                  rowspan: p.length,
                  bold: !0,
                  valign: "middle",
                  align: "center",
                },
              }),
              q.push(e(f, { align: "left", bold: !!F })),
              s.forEach((Fe, c) =>
                q.push(
                  e(Fe, {
                    bold: !!F || c === s.length - 1,
                    fill: c === s.length - 1 ? { color: "EEF5E9" } : void 0,
                  }),
                ),
              ),
              a.push(q);
          });
        k(o, a, {
          x: 1.2,
          y: l,
          w: 10.9,
          colW: [2.1, 3.8, ...N.map(() => 5 / I)],
          fontSize: 13,
          rowH: r,
        });
      },
      b = (o, t = g) => se.map((l) => t(o(l)));
    {
      let o = X(
        `Summary of HH coverage (full campaign) \u2014 comparison with last ${I - 1} campaigns`,
      );
      m(
        o,
        [
          [
            "HH Coverage",
            [
              ["NEAP target (0\u201359 m)", b((t) => t.neap)],
              ["Daily target (HH)", b((t) => t.tsTarget)],
              ["Total coverage (HH)", b((t) => t.hhCov)],
              ["% Total HH coverage", b((t) => t.hhcovPct, w), 1],
              ["Recorded NA", b((t) => t.recna)],
              ["Still NA", b((t) => t.stillNA)],
              ["Recorded refusals", b((t) => t.recref)],
              ["Still refusals", b((t) => t.stillRef)],
              ["Same day coverage %", b((t) => t.sdc, w), 1],
              ["Still missed % of target", b((t) => t.msTar, Se), 1],
            ],
          ],
        ],
        1,
        0.47,
      ),
        (o = X(
          `Summary of other coverages \u2014 comparison with last ${I - 1} campaigns`,
        )),
        m(
          o,
          [
            [
              "Other Coverages",
              [
                ["MMP covered", b((t) => t.mob)],
                ["Guests covered", b((t) => t.guest)],
                ["Vaccinated at school / madrassa", b((t) => t.school)],
                ["Vaccinated in streets", b((t) => t.outhh)],
                ["Vaccinated at transit points", b((t) => t.transit)],
                ["Vaccinated at fixed centres", b((t) => t.fix)],
                ["Zero dose children", b((t) => t.zerod)],
                ["AFP cases found", b((t) => t.afp)],
              ],
            ],
          ],
          1.1,
          0.52,
        );
    }
    {
      const o = [...v]
        .filter(([, t]) => t.reg > 0 || t.mob > 0)
        .map(([t, l]) => ({ k: t, m: l }))
        .sort((t, l) => (le(t.k) + te(t.k)).localeCompare(le(l.k) + te(l.k)));
      if (o.length) {
        const t = o.reduce(
            (i, p) => ({ reg: i.reg + p.m.reg, mob: i.mob + p.m.mob }),
            { reg: 0, mob: 0 },
          ),
          l = [
            ...o.map((i, p) => [
              e(p + 1),
              e(le(i.k), { align: "left" }),
              e(te(i.k), { align: "left" }),
              e(g(i.m.reg)),
              e(g(i.m.mob)),
              e(w(i.m.mmpPct), { fill: M(i.m.mmpPct, IND.mmpPct) }),
            ]),
            [
              e(""),
              e("TOTAL", { bold: !0 }),
              e(""),
              e(g(t.reg), { bold: !0 }),
              e(g(t.mob), { bold: !0 }),
              e(w(div(t.mob, t.reg)), {
                bold: !0,
                fill: M(div(t.mob, t.reg), IND.mmpPct),
              }),
            ],
          ],
          r = 36,
          a = Math.ceil(l.length / r);
        for (let i = 0; i < a; i++) {
          const p = X(
              `Summary of MMP coverage \u2014 ${T}${a > 1 ? ` (${i + 1}/${a})` : ""}`,
            ),
            f = l.slice(i * r, i * r + r);
          [f.slice(0, 18), f.slice(18)].forEach((s, F) => {
            s.length &&
              k(
                p,
                [
                  [
                    "S.No",
                    "Tehsil",
                    "UC",
                    "MMP registered",
                    "MMP covered",
                    "Coverage",
                  ].map((x) => u(x)),
                  ...s,
                ],
                {
                  x: 0.4 + F * 6.35,
                  y: 0.85,
                  w: 6.15,
                  colW: [0.5, 1.2, 1.75, 1, 0.95, 0.75],
                  fontSize: 9,
                  rowH: 0.3,
                },
              );
          });
        }
      }
    }
    const U = async (o, t, l, r, a = {}) => {
      await V(o + "\u2026");
      const i = X(o),
        p = (z - 1) / I,
        f = 5.2;
      for (let F = 0; F < I; F++) {
        const x = W[F],
          q = t(x, F),
          Fe = 0.5 + F * p;
        i.addShape(K.ShapeType.rect, {
          x: Fe + 0.05,
          y: 0.85,
          w: p - 0.1,
          h: f + 0.35,
          fill: { color: "FFFFFF" },
          line: { color: "7F7F7F", width: 0.75 },
        }),
          i.addText(shortCamp(x).toUpperCase(), {
            x: Fe + 0.2,
            y: 0.9,
            w: 2.4,
            h: 0.32,
            fontFace: d,
            fontSize: 11,
            bold: !0,
            color: n.ink,
            shape: K.ShapeType.roundRect,
            rectRadius: 0.05,
            line: { color: "7F7F7F", width: 0.75 },
            align: "center",
          });
        const c = q
          ? await pcrMap(A, q.vals, l, { band: a.band, fmt: a.fmt })
          : null;
        if (c) {
          const _ = p - 0.3,
            O = f - 0.45,
            ae = Math.min(_ / c.w, O / c.h),
            Ce = c.w * ae,
            Me = c.h * ae;
          i.addImage({
            data: c.data,
            x: Fe + 0.15 + (_ - Ce) / 2,
            y: 1.3 + (O - Me) / 2,
            w: Ce,
            h: Me,
          });
        } else
          i.addText("No data for this round", {
            x: Fe,
            y: 3,
            w: p,
            h: 0.5,
            fontFace: d,
            fontSize: 12,
            italic: !0,
            color: n.mute,
            align: "center",
          });
        q &&
          q.all != null &&
          i.addText(q.allTxt || w(q.all), {
            x: Fe + p - 1.5,
            y: 0.95,
            w: 1.32,
            h: 0.55,
            fontFace: d,
            fontSize: (q.allTxt || w(q.all)).length > 5 ? 14 : 17,
            bold: !0,
            color: "FFFFFF",
            shape: K.ShapeType.ellipse,
            fill: {
              color: a.bubble
                ? a.bubble(q.all)
                : pcrHex(bandOf(l, q.all)) === "D9D9D9"
                  ? "00B050"
                  : pcrHex(bandOf(l, q.all)),
            },
            align: "center",
            valign: "middle",
          });
      }
      const s = r.length * 1.7;
      return (
        r.forEach(([F, x], q) =>
          i.addText(F, {
            x: z / 2 - s / 2 + q * 1.7,
            y: 6.52,
            w: 1.7,
            h: 0.32,
            fontFace: d,
            fontSize: 10.5,
            bold: !0,
            color: n.ink,
            fill: { color: x },
            align: "center",
            valign: "middle",
            line: { color: "7F7F7F", width: 0.5 },
          }),
        ),
        i
      );
    };
    await U(
      "HH coverages of last 03 SIAs",
      (o, t) => ({
        vals: new Map([...fe[t]].map(([l, r]) => [l, r.hhcovPct])),
        all: se[t].hhcovPct,
      }),
      Te,
      [
        ["< 95%", n.fail],
        [">= 95%", n.pass],
        ["No data", n.na],
      ],
    ),
      await U(
        "MPQA of last 03 SIAs",
        (o) => {
          const t = Ie(o).filter((l) => l.rep);
          return t.length
            ? {
                vals: new Map(
                  t.map((l) => [l.district + "|" + l.uc, l.overall]),
                ),
                all: mpqaAgg(t).overall,
              }
            : null;
        },
        MPQA_B,
        [
          ["< 70%", n.fail],
          ["70 to < 90%", n.watch],
          [">= 90%", n.pass],
          ["Not assessed", n.na],
        ],
      ),
      await U(
        "Still missed children out of target of 03 SIAs",
        (o, t) => ({
          vals: new Map([...fe[t]].map(([l, r]) => [l, r.msTar])),
          all: se[t].msTar,
          allTxt: Se(se[t].msTar),
        }),
        Re,
        [
          ["Below 2%", n.pass],
          [">= 2%", n.fail],
          ["No data", n.na],
        ],
        { fmt: me },
      ),
      await U(
        "ICM by recall of last 03 SIAs",
        (o, t) =>
          Z[t].length
            ? {
                vals: new Map([...Ae(Z[t])].map(([l, r]) => [l, r.recallPct])),
                all: J[t].recallPct,
              }
            : null,
        ze,
        [
          ["< 90%", n.fail],
          [">= 90%", n.pass],
          ["No ICM", n.na],
        ],
      ),
      await U(
        "LQAS of 03 SIAs",
        (o) => {
          const t = Pe(o);
          return t.length
            ? {
                vals: new Map(
                  [...group(t, (r) => r.district + "|" + r.uc)].map(
                    ([r, a]) => [r, lqAgg(a).rate],
                  ),
                ),
                all: lqAgg(t).rate,
              }
            : null;
        },
        IND.lqResult,
        [
          ["High / Passed", n.pass],
          ["Fail / Low", n.fail],
          ["No LQAS", n.na],
        ],
        {
          band: (o) => (o >= 0.9995 ? "pass" : "fail"),
          fmt: (o) => (o >= 0.9995 ? "Pass" : "Fail"),
        },
      ),
      await V("Performance highlight\u2026");
    {
      const o = X("Performance highlight"),
        t = W.map((s) => {
          const F = Pe(s);
          return F.length ? lqAgg(F) : null;
        }),
        l = [
          ["Target (NEAP, 0\u201359 m)", "", b((s) => s.neap)],
          ["Total coverage incl. other (#)", "", b((s) => s.hhOther)],
          [
            "Total coverage (%)",
            "",
            b((s) => s.overallPct, w),
            (s) => s.overallPct,
            { f: P, band: [0.95, null], hb: !0 },
          ],
          ["HH target (micro-plan)", "", b((s) => s.tsTarget)],
          ["HH coverage (#)", "", b((s) => s.hhCov)],
          [
            "HH coverage (%)",
            ">=95%",
            b((s) => s.hhcovPct, w),
            (s) => s.hhcovPct,
            Te,
          ],
          [
            "Same day missed children coverage",
            ">=40%",
            b((s) => s.sdc, w),
            (s) => s.sdc,
            IND.sdc,
          ],
          ["Still NA (#)", "", b((s) => s.stillNA)],
          ["Still refusals (#)", "", b((s) => s.stillRef)],
          ["Still missed (#)", "", b((s) => s.still)],
          [
            "Still missed (% of target)",
            "< 0.75%",
            b((s) => s.msTar, Se),
            (s) => s.msTar,
            IND.msTar,
          ],
        ],
        r = [
          [u("Campaign"), u("Benchmark"), ...N.map((s) => u(s))],
          ...l.map(([s, F, x, q, Fe]) => [
            e(s, { align: "left", bold: !0 }),
            e(F),
            ...x.map((c, _) =>
              e(c, { bold: !0, fill: q && Fe ? M(q(se[_]), Fe) : void 0 }),
            ),
          ]),
          [
            e("ICM by recall", { align: "left", bold: !0 }),
            e(">=90%"),
            ...J.map((s) =>
              e(s.clusters ? w(s.recallPct) : "\u2013", {
                bold: !0,
                fill: s.clusters ? M(s.recallPct, ze) : void 0,
              }),
            ),
          ],
          [
            e("ICM by finger mark", { align: "left", bold: !0 }),
            e(">=95%"),
            ...J.map((s) =>
              e(s.clusters ? w(s.seenPct) : "\u2013", {
                bold: !0,
                fill: s.clusters
                  ? M(s.seenPct, { f: P, band: [0.95, null], hb: !0 })
                  : void 0,
              }),
            ),
          ],
          [
            e("LQAS (lots passed)", { align: "left", bold: !0 }),
            e(">=90%"),
            ...t.map((s) =>
              e(s ? `${s.pass}/${s.lots} (${w(s.rate)})` : "No LQAS", {
                bold: !0,
                fill: s ? M(s.rate, IND.lqRate) : void 0,
              }),
            ),
          ],
        ];
      k(o, r, {
        x: 0.4,
        y: 0.8,
        w: 8.6,
        colW: [3.1, 1.3, ...N.map(() => 4.2 / I)],
        fontSize: 11,
        rowH: 0.38,
      });
      const a = se.at(-2) || null,
        i = [],
        p = [],
        f = (s, F) => (s ? i : p).push(F);
      f(
        Y.hhcovPct >= 0.95,
        `HH coverage ${w(Y.hhcovPct)}${a ? ` (${w(a.hhcovPct)} last round)` : ""}`,
      ),
        f(Y.sdc >= 0.395, `Same-day coverage of missed children ${w(Y.sdc)}`),
        f(
          Y.msTar <= 0.0075,
          `Still missed ${Se(Y.msTar)} of target (${g(Y.still)} children)`,
        ),
        J.at(-1).clusters &&
          f(
            J.at(-1).recallPct >= 0.9,
            `ICM by recall ${w(J.at(-1).recallPct)} in ${g(J.at(-1).clusters)} clusters`,
          ),
        t.at(-1) &&
          f(
            t.at(-1).rate >= 0.9,
            `LQAS ${t.at(-1).pass} of ${t.at(-1).lots} lots passed`,
          ),
        J.at(-1).clusters &&
          f(
            !J.at(-1).pc && !J.at(-1).ma,
            `ICM: ${g(J.at(-1).pc)} poorly covered and ${g(J.at(-1).ma)} missed areas`,
          ),
        C.at(-1) &&
          f(
            C.at(-1).overall >= 0.95,
            `Team monitoring score ${me(C.at(-1).overall)} (${g(C.at(-1).n)} forms)`,
          ),
        R.at(-1) &&
          f(
            R.at(-1).overall >= 0.95,
            `AIC monitoring score ${me(R.at(-1).overall)} (${g(R.at(-1).n)} forms)`,
          ),
        a &&
          f(
            Y.stillRef <= a.stillRef,
            `Still refusals ${g(Y.stillRef)} ${Y.stillRef <= a.stillRef ? "decreased" : "increased"} from ${g(a.stillRef)}`,
          ),
        o.addText(
          [
            {
              text: "Programmatic strengths",
              options: {
                bold: !0,
                color: "00B050",
                fontSize: 14,
                breakLine: !0,
              },
            },
            ...(i.length ? i : ["\u2014"]).map((s) => ({
              text: s,
              options: { bullet: !0, fontSize: 11.5, breakLine: !0 },
            })),
            { text: " ", options: { breakLine: !0 } },
            {
              text: "Key gaps",
              options: {
                bold: !0,
                color: "C00000",
                fontSize: 14,
                breakLine: !0,
              },
            },
            ...(p.length ? p : ["No indicator below its benchmark"]).map(
              (s) => ({
                text: s,
                options: { bullet: !0, fontSize: 11.5, breakLine: !0 },
              }),
            ),
          ],
          {
            x: 9.25,
            y: 0.85,
            w: 3.75,
            h: 5.6,
            fontFace: d,
            color: n.ink,
            valign: "top",
            shape: K.ShapeType.roundRect,
            rectRadius: 0.12,
            line: { color: "808080", dashType: "dash", width: 1.2 },
            margin: 10,
          },
        );
    }
    await V("ICM and LQAS charts\u2026");
    {
      let o = X("Missed children of ICM \u2014 last 3 SIAs");
      if (
        (o.addChart(
          K.ChartType.bar,
          [
            ["TVBMC", "tv"],
            ["TDNV (no team visit)", "nt"],
            ["NA", "na"],
            ["Refusals", "ref"],
          ].map(([l, r]) => ({
            name: l,
            labels: N,
            values: J.map((a) => a[r]),
          })),
          {
            x: 0.5,
            y: 0.8,
            w: 12.3,
            h: 5.6,
            barDir: "col",
            barGrouping: "clustered",
            chartColors: ["C00000", "7030A0", "FFC000", "00B0F0"],
            showValue: !0,
            dataLabelFontSize: 11,
            dataLabelFontBold: !0,
            showLegend: !0,
            legendPos: "t",
            catAxisLabelFontSize: 13,
            valGridLine: { color: "E5E5E5", size: 0.5 },
          },
        ),
        J.forEach((l, r) =>
          o.addText(`${g(l.clusters)} HH clusters taken`, {
            x: 0.9 + r * (11.6 / I) + 11.6 / I / 2 - 1.1,
            y: 1.25,
            w: 2.2,
            h: 0.5,
            fontFace: d,
            fontSize: 10,
            bold: !0,
            color: n.ink,
            shape: K.ShapeType.ellipse,
            fill: { color: "FFFF66" },
            align: "center",
            valign: "middle",
          }),
        ),
        J.some((l) => l.clusters))
      ) {
        (o = X("ICM poorly covered areas & missed areas \u2014 last 3 SIAs", {
          sub: "Poorly covered area = cluster with more than 2 missed children due to TVBMC \xB7 Missed area = cluster with at least one house no team visited (NT)",
        })),
          o.addChart(
            K.ChartType.bar,
            [
              ["Poorly covered areas", "pc"],
              ["Missed areas", "ma"],
            ].map(([a, i]) => ({
              name: a,
              labels: N,
              values: J.map((p) => p[i]),
            })),
            {
              x: 0.4,
              y: 1.05,
              w: 6.9,
              h: 5.4,
              barDir: "col",
              barGrouping: "clustered",
              valAxisMinVal: 0,
              chartColors: ["ED7D31", "C00000"],
              showValue: !0,
              dataLabelFontSize: 12,
              dataLabelFontBold: !0,
              showLegend: !0,
              legendPos: "t",
              catAxisLabelFontSize: 12,
              valGridLine: { color: "E5E5E5", size: 0.5 },
            },
          );
        const l = [...Ae(Z.at(-1))]
            .filter(([, a]) => a.pc || a.ma)
            .sort((a, i) => i[1].pc + i[1].ma - (a[1].pc + a[1].ma)),
          r = l.slice(0, 13);
        k(
          o,
          [
            [u("UC"), u("Clusters"), u("Poorly covered"), u("Missed")],
            ...(r.length
              ? r.map(([a, i]) => [
                  e(te(a), { align: "left", bold: !0 }),
                  e(i.clusters),
                  e(i.pc || "", { fill: i.pc ? { color: "F8CBAD" } : void 0 }),
                  e(i.ma || "", { fill: i.ma ? { color: "FF9999" } : void 0 }),
                ])
              : [
                  [
                    e(`No poorly covered or missed area in ${T}`, {
                      colspan: 4,
                      italic: !0,
                      color: n.mute,
                    }),
                  ],
                ]),
            ...(l.length > 13
              ? [
                  [
                    e(
                      `and ${l.length - 13} more UCs \u2014 see backup slides`,
                      { colspan: 4, italic: !0, color: n.mute },
                    ),
                  ],
                ]
              : []),
          ],
          {
            x: 7.5,
            y: 1.45,
            w: 5.45,
            colW: [2.35, 1, 1.1, 1],
            fontSize: 10,
            rowH: 0.32,
          },
        ),
          o.addText(
            `${T}: ${g(J.at(-1).pc)} poorly covered and ${g(J.at(-1).ma)} missed areas in ${g(J.at(-1).clusters)} clusters`,
            {
              x: 7.5,
              y: 1.08,
              w: 5.45,
              h: 0.32,
              fontFace: d,
              fontSize: 11,
              bold: !0,
              color: n.g,
            },
          );
      }
      const t = W.map((l) => {
        const r = Pe(l);
        return r.length ? lqAgg(r) : null;
      });
      t.some(Boolean) &&
        ((o = X("Missed children of LQAS \u2014 last 3 SIAs")),
        o.addChart(
          K.ChartType.bar,
          [
            ["TVBMC (team missed child)", "tmc"],
            ["TDNV (team did not visit)", "tnv"],
            ["NA (child away)", "away"],
            ["Refusals", "refused"],
          ].map(([l, r]) => ({
            name: l,
            labels: N,
            values: t.map((a) => (a ? a[r] : 0)),
          })),
          {
            x: 0.5,
            y: 0.8,
            w: 12.3,
            h: 5.6,
            barDir: "col",
            barGrouping: "clustered",
            chartColors: ["5B9BD5", "ED7D31", "A5A5A5", "FFC000"],
            showValue: !0,
            dataLabelFontSize: 11,
            showLegend: !0,
            legendPos: "t",
            catAxisLabelFontSize: 13,
            valGridLine: { color: "E5E5E5", size: 0.5 },
          },
        ));
    }
    {
      const o = X("Non household coverage of 3 SIAs"),
        t = [
          ["Guest", "guest"],
          ["School / madrassa", "school"],
          ["Fixed site", "fix"],
          ["Transit point", "transit"],
          ["Street", "outhh"],
        ];
      if (
        (o.addChart(
          K.ChartType.bar,
          t.map(([l, r]) => ({
            name: l,
            labels: N.slice().reverse(),
            values: se
              .slice()
              .reverse()
              .map((a) => a[r]),
          })),
          {
            x: 0.5,
            y: 0.8,
            w: 10.6,
            h: 5.3,
            barDir: "bar",
            barGrouping: "percentStacked",
            valAxisLabelFormatCode: "0%",
            chartColors: ["4472C4", "ED7D31", "A5A5A5", "FFC000", "5B9BD5"],
            showValue: !0,
            dataLabelFontSize: 10,
            dataLabelColor: "FFFFFF",
            showLegend: !0,
            legendPos: "t",
            catAxisLabelFontSize: 12,
          },
        ),
        se
          .slice()
          .reverse()
          .forEach((l, r) =>
            o.addText(g(l.other), {
              x: 11.3,
              y: 1.5 + r * (4.4 / I),
              w: 1.6,
              h: 0.6,
              fontFace: d,
              fontSize: 14,
              bold: !0,
              shape: K.ShapeType.ellipse,
              line: { color: n.blue, width: 1.5 },
              align: "center",
              valign: "middle",
            }),
          ),
        I > 1)
      ) {
        const l = t
          .filter(([, r]) => se.at(-1)[r] > se.at(-2)[r])
          .map(([r]) => r.toLowerCase());
        Ue(
          o,
          `During ${T}, ${l.length ? "vaccination increased at " + l.join(", ") : "no non-household channel increased"} as compared to ${campUp(W.at(-2))}.`,
          6.3,
        );
      }
    }
    {
      const o = W.map((a) => {
          const i = Pe(a);
          return i.length ? lqAgg(i).rate : null;
        }),
        t = W.map((a) => {
          const i = Ie(a).filter((p) => p.rep);
          return i.length ? mpqaAgg(i).overall : null;
        });
      let l = X("Assessed data vs coverages \u2014 last 3 SIAs");
      const r = [
        "MPQA",
        "ICM by recall",
        "Total coverage",
        "HH coverage",
        "LQAS",
      ];
      l.addChart(
        K.ChartType.bar,
        W.map((a, i) => ({
          name: shortCamp(a),
          labels: r,
          values: [
            t[i] || 0,
            J[i].recallPct || 0,
            Math.min(1.5, se[i].overallPct || 0),
            se[i].hhcovPct || 0,
            o[i] || 0,
          ],
        })),
        {
          x: 0.5,
          y: 0.8,
          w: 12.3,
          h: 5.4,
          barDir: "col",
          barGrouping: "clustered",
          chartColors: ["70AD47", "4472C4", "FFC000"],
          showValue: !0,
          dataLabelFormatCode: "0%",
          dataLabelFontSize: 10,
          valAxisLabelFormatCode: "0%",
          showLegend: !0,
          legendPos: "t",
          catAxisLabelFontSize: 13,
          valGridLine: { color: "E5E5E5", size: 0.5 },
        },
      ),
        Ue(
          l,
          "Triangulation of assessed data (MPQA, ICM, LQAS) with the reported coverage of the last 3 SIAs." +
            (t.some((a) => a == null)
              ? " MPQA is shown as 0% for rounds with no MPQA data."
              : ""),
          6.35,
        ),
        (l = X(`Assessed data triangulation ${Q} \u2014 last ${I} rounds`)),
        k(
          l,
          [
            [u("Campaign"), u("Benchmark"), ...N.map((a) => u(a))],
            [
              e("ICM by recall (%)", { align: "left", bold: !0 }),
              e(">90%"),
              ...J.map((a) =>
                e(a.clusters ? w(a.recallPct) : "NC", {
                  bold: !0,
                  fill: a.clusters ? M(a.recallPct, ze) : { color: "D9D9D9" },
                }),
              ),
            ],
            [
              e("ICM by finger mark (%)", { align: "left", bold: !0 }),
              e(">95%"),
              ...J.map((a) =>
                e(a.clusters ? w(a.seenPct) : "NC", {
                  bold: !0,
                  fill: a.clusters
                    ? M(a.seenPct, { f: P, band: [0.95, null], hb: !0 })
                    : { color: "D9D9D9" },
                }),
              ),
            ],
            [
              e("ICM \u2014 no team visit (NT)", { align: "left", bold: !0 }),
              e("0"),
              ...J.map((a) =>
                e(g(a.nt), {
                  bold: !0,
                  fill: a.nt ? { color: "FF6B6B" } : { color: n.pass },
                }),
              ),
            ],
            [
              e("ICM \u2014 team visited, missed child (TVBMC)", {
                align: "left",
                bold: !0,
              }),
              e("0"),
              ...J.map((a) =>
                e(g(a.tv), {
                  bold: !0,
                  fill: a.tv ? { color: "FFC000" } : { color: n.pass },
                }),
              ),
            ],
            [
              e("ICM poorly covered areas", { align: "left", bold: !0 }),
              e("0"),
              ...J.map((a) =>
                e(a.clusters ? g(a.pc) : "NC", {
                  bold: !0,
                  fill: a.clusters
                    ? a.pc
                      ? { color: "F8CBAD" }
                      : { color: n.pass }
                    : { color: "D9D9D9" },
                }),
              ),
            ],
            [
              e("ICM missed areas", { align: "left", bold: !0 }),
              e("0"),
              ...J.map((a) =>
                e(a.clusters ? g(a.ma) : "NC", {
                  bold: !0,
                  fill: a.clusters
                    ? a.ma
                      ? { color: "FF9999" }
                      : { color: n.pass }
                    : { color: "D9D9D9" },
                }),
              ),
            ],
            [
              e("Team monitoring score (%)", { align: "left", bold: !0 }),
              e(">=95%"),
              ...C.map((a) =>
                e(a ? w(a.overall) : "NC", {
                  bold: !0,
                  fill: a ? M(a.overall, MON_B) : { color: "D9D9D9" },
                }),
              ),
            ],
            [
              e("AIC monitoring score (%)", { align: "left", bold: !0 }),
              e(">=95%"),
              ...R.map((a) =>
                e(a ? w(a.overall) : "NC", {
                  bold: !0,
                  fill: a ? M(a.overall, MON_B) : { color: "D9D9D9" },
                }),
              ),
            ],
            [
              e("MPQA overall (%)", { align: "left", bold: !0 }),
              e(">=90%"),
              ...t.map((a) =>
                e(a == null ? "NC" : w(a), {
                  bold: !0,
                  fill: a == null ? { color: "D9D9D9" } : M(a, MPQA_B),
                }),
              ),
            ],
            [
              e("LQAS lots passed (%)", { align: "left", bold: !0 }),
              e(">90%"),
              ...o.map((a) =>
                e(a == null ? "NC" : w(a), {
                  bold: !0,
                  fill: a == null ? { color: "D9D9D9" } : M(a, IND.lqRate),
                }),
              ),
            ],
          ],
          {
            x: 1.2,
            y: 0.95,
            w: 10.9,
            colW: [4.1, 1.6, ...N.map(() => 5.2 / I)],
            fontSize: 12.5,
            rowH: 0.47,
          },
        );
    }
    await V("UC status charts\u2026");
    const ce = (o, t, l, r) => {
        const a = X(o);
        a.addChart(
          K.ChartType.bar,
          t.map(([i, p]) => ({
            name: i,
            labels: N,
            values: W.map((f, s) => p(s)),
          })),
          {
            x: 0.8,
            y: 0.8,
            w: 11.7,
            h: r ? 5 : 5.6,
            barDir: "col",
            barGrouping: "stacked",
            valAxisMinVal: 0,
            chartColors: l,
            showValue: !0,
            dataLabelFontSize: 13,
            dataLabelFontBold: !0,
            dataLabelColor: "FFFFFF",
            showLegend: !0,
            legendPos: "t",
            catAxisLabelFontSize: 13,
            valGridLine: { color: "E5E5E5", size: 0.5 },
          },
        ),
          r && Ue(a, r, 6);
      },
      be = (o, t) =>
        [...fe[o].values()].filter((l) => l.neap > 0 && t(l)).length;
    ce(
      "HH coverage % (UCs #) \u2014 last 03 SIAs",
      [
        [">=95%", (o) => be(o, (t) => t.hhcovPct >= 0.95)],
        ["<95%", (o) => be(o, (t) => t.hhcovPct < 0.95)],
      ],
      ["00B050", "FF0000"],
    ),
      ce(
        "Still missed children out of target % (UCs #) \u2014 last 03 SIAs",
        [
          ["<0.75%", (o) => be(o, (t) => t.msTar <= 0.0075)],
          [
            "0.75% to <2%",
            (o) => be(o, (t) => t.msTar > 0.0075 && t.msTar < 0.02),
          ],
          [">=2%", (o) => be(o, (t) => t.msTar >= 0.02)],
        ],
        ["70AD47", "FFC000", "FF0000"],
      );
    {
      const o = [...v]
        .filter(([, t]) => t.recna + t.recref > 0 && t.sdc < 0.395)
        .map(([t]) => te(t));
      ce(
        "Same day missed children coverage % (UCs #) \u2014 last 03 SIAs",
        [
          [
            ">=40%",
            (t) => be(t, (l) => l.recna + l.recref > 0 && l.sdc >= 0.395),
          ],
          [
            "<40%",
            (t) => be(t, (l) => l.recna + l.recref > 0 && l.sdc < 0.395),
          ],
        ],
        ["00B050", "FF0000"],
        o.length
          ? `${T}: ${o.length} UC${o.length > 1 ? "s" : ""} below 40% same-day coverage \u2014 ${o.slice(0, 12).join(", ")}${o.length > 12 ? "\u2026" : ""}`
          : null,
      );
    }
    {
      const o = (t) => [...Ae(Z[t]).values()];
      ce(
        "ICM by recall (status of number of UCs) \u2014 last 03 SIAs",
        [
          [">=90%", (t) => o(t).filter((l) => l.recallPct >= 0.9).length],
          ["<90%", (t) => o(t).filter((l) => l.recallPct < 0.9).length],
        ],
        ["00B050", "FF0000"],
      );
    }
    if (
      (await V("Team and AIC monitoring\u2026"),
      C.some(Boolean) || R.some(Boolean))
    ) {
      const o = X("ICM process indicators \u2014 team & AIC monitoring"),
        t = (l, r, a, i) => [
          e(l, { align: "left", bold: !0 }),
          ...r.map((p) => {
            const f = p ? a(p) : null;
            return e(f == null ? "NC" : i ? me(f) : g(f), {
              bold: !0,
              fill: i && f != null ? M(f, i) : void 0,
            });
          }),
        ];
      k(
        o,
        [
          [u("Team monitoring"), ...N.map((l) => u(l))],
          t("Forms filled", C, (l) => l.n),
          t("Monitors", C, (l) => l.mons || null),
          t("UCs monitored", C, (l) => l.ucs),
          t("Overall score", C, (l) => l.overall, MON_B),
          t("Forms with any No", C, (l) => l.issuePct, IND.tmIssue),
          t("Female member in team", C, (l) => l.rate[0], IND.tmFemale),
          t("Marker quality good", C, (l) => l.rate[3], MON_B),
          t("Carrier lid & seal OK", C, (l) => l.rate[6], MON_B),
        ],
        {
          x: 0.4,
          y: 0.85,
          w: 6.2,
          colW: [2.6, ...N.map(() => 3.6 / I)],
          fontSize: 11,
          rowH: 0.4,
        },
      ),
        k(
          o,
          [
            [u("AIC monitoring", n.blue), ...N.map((l) => u(l, n.blue))],
            t("Forms filled", R, (l) => l.n),
            t("AIC areas seen", R, (l) => l.areas),
            t("UCs monitored", R, (l) => l.ucs),
            t("Overall score", R, (l) => l.overall, MON_B),
            t("Forms with any No", R, (l) => l.issuePct, IND.tmIssue),
            t("Team IPC excellent", R, (l) => l.rate[13], IND.amIpc),
            t("Monitoring forms done", R, (l) => l.rate[11], MON_B),
            t("Finger markers (2+)", R, (l) => l.rate[3], MON_B),
          ],
          {
            x: 6.75,
            y: 0.85,
            w: 6.2,
            colW: [2.6, ...N.map(() => 3.6 / I)],
            fontSize: 11,
            rowH: 0.4,
          },
        );
    }
    const ve = [
        ["< 90%", n.fail],
        ["90 to < 95%", n.watch],
        [">= 95%", n.pass],
        ["Not monitored", n.na],
      ],
      $e = (o, t) => new Map([...group(o, ucKey)].map(([l, r]) => [l, t(r)]));
    C.some(Boolean) &&
      (await U(
        "ICM team monitoring score of last 03 SIAs",
        (o, t) => {
          const l = Ne(o);
          return l.length
            ? {
                vals: $e(l, (r) => tmAgg(r).overall),
                all: C[t].overall,
                allTxt: me(C[t].overall),
              }
            : null;
        },
        MON_B,
        ve,
        { fmt: w },
      ),
      await U(
        "ICM team monitoring \u2014 forms with any No, last 03 SIAs",
        (o, t) => {
          const l = Ne(o);
          return l.length
            ? { vals: $e(l, (r) => tmAgg(r).issuePct), all: C[t].issuePct }
            : null;
        },
        IND.tmIssue,
        [
          ["<= 10%", n.pass],
          ["10 to 25%", n.watch],
          ["> 25%", n.fail],
          ["Not monitored", n.na],
        ],
        { fmt: w },
      )),
      R.some(Boolean) &&
        (await U(
          "ICM AIC monitoring score of last 03 SIAs",
          (o, t) => {
            const l = h(o);
            return l.length
              ? {
                  vals: $e(l, (r) => amAgg(r).overall),
                  all: R[t].overall,
                  allTxt: me(R[t].overall),
                }
              : null;
          },
          MON_B,
          ve,
          { fmt: w },
        ));
    {
      const o = Ne(L),
        t = h(L);
      if (o.length || t.length) {
        const l = X(`Team & AIC monitoring \u2014 tehsil-wise \u2014 ${T}`, {
            sub: "Score = share of checklist answers that were Yes \xB7 UCs monitored out of all UCs of the tehsil",
          }),
          r = (i) =>
            D.U.filter((p) => p.district === A && p.tehsil === i).length,
          a = Math.min(
            0.34,
            4.7 / ((o.length && t.length ? 2 : 1) * (re.length + 2)),
          );
        if (o.length) {
          const i = tmAgg(o),
            p = (f, s, F, x) => [
              e(f, {
                align: "left",
                bold: !0,
                ...(x ? { fill: { color: "FFF2CC" } } : {}),
              }),
              e(g(s.n)),
              e(`${s.ucs}/${F || "\u2013"}`),
              e(me(s.overall), { bold: !0, fill: M(s.overall, MON_B) }),
              e(w(s.issuePct), { fill: M(s.issuePct, IND.tmIssue) }),
              e(g(s.wrong), { fill: s.wrong ? { color: "FF9999" } : void 0 }),
              e(g(s.same), { fill: s.same ? { color: "FFE699" } : void 0 }),
            ];
          k(
            l,
            [
              [
                u("Tehsil"),
                u("Team forms"),
                u("UCs monitored"),
                u("Score"),
                u("Forms with any No"),
                u("Wrong place (> 5 km)"),
                u("Same-spot forms"),
              ],
              ...re.map((f) =>
                p(tc(f), tmAgg(o.filter((s) => s.tehsil === f)), r(f)),
              ),
              p("TOTAL", i, ie, 1),
            ],
            {
              y: 1.05,
              w: z - 0.8,
              colW: [2.6, 1.5, 1.6, 1.4, 1.8, 1.9, 1.73],
              fontSize: a < 0.3 ? 10 : 11,
              rowH: a,
            },
          );
        }
        if (t.length) {
          const i = amAgg(t),
            p = (F) =>
              [
                ...group(
                  F.filter((x) => x.area),
                  (x) => x.uc + "|" + x.area,
                ),
              ].filter(([, x]) => x.length >= 3).length,
            f = o.length ? 1.05 + a * (re.length + 2) + 0.25 : 1.05,
            s = (F, x, q, Fe) => {
              const c = amAgg(x);
              return [
                e(F, {
                  align: "left",
                  bold: !0,
                  ...(Fe ? { fill: { color: "DDEBF7" } } : {}),
                }),
                e(g(c.n)),
                e(`${c.ucs}/${q || "\u2013"}`),
                e(g(c.areas)),
                e(me(c.overall), { bold: !0, fill: M(c.overall, MON_B) }),
                e(w(c.rate[13]), { fill: M(c.rate[13], IND.amIpc) }),
                e(g(p(x)), { fill: p(x) ? { color: "FFE699" } : void 0 }),
              ];
            };
          k(
            l,
            [
              [
                u("Tehsil", n.blue),
                u("AIC forms", n.blue),
                u("UCs monitored", n.blue),
                u("AIC areas seen", n.blue),
                u("Score", n.blue),
                u("Team IPC excellent", n.blue),
                u("Areas seen 3+ times", n.blue),
              ],
              ...re.map((F) =>
                s(
                  tc(F),
                  t.filter((x) => x.tehsil === F),
                  r(F),
                ),
              ),
              s("TOTAL", t, ie, 1),
            ],
            {
              y: f,
              w: z - 0.8,
              colW: [2.6, 1.5, 1.6, 1.6, 1.4, 1.9, 1.93],
              fontSize: a < 0.3 ? 10 : 11,
              rowH: a,
            },
          );
        }
      }
    }
    const y = (o, t, l, r, a) => {
      const i = t.filter(Boolean).at(-1);
      if (!i) return;
      const p = monWeak(i, l, r, 8);
      if (!p.length) return;
      const f = X(o, {
          sub: "The checklist items with the lowest share of Yes in the latest round, compared with the earlier rounds",
        }),
        s = W.map((q, Fe) => ({
          name: shortCamp(q),
          labels: p.map((c) => c.label),
          values: p.map((c) =>
            t[Fe] && t[Fe].rate[+c.k] != null ? t[Fe].rate[+c.k] : 0,
          ),
        })),
        F = Math.min(...s.flatMap((q) => q.values).filter((q) => q > 0)),
        x = Math.max(0, Math.floor((F - 0.05) * 20) / 20);
      f.addChart(K.ChartType.bar, s, {
        x: 0.5,
        y: 1,
        w: 12.3,
        h: 5.5,
        barDir: "bar",
        barGrouping: "clustered",
        chartColors: a,
        showValue: !0,
        dataLabelFormatCode: "0%",
        dataLabelFontSize: 9,
        valAxisLabelFormatCode: "0%",
        valAxisMinVal: x,
        valAxisMaxVal: 1,
        showLegend: !0,
        legendPos: "t",
        catAxisLabelFontSize: 11,
        catAxisOrientation: "maxMin",
        valGridLine: { color: "E5E5E5", size: 0.5 },
      });
    };
    if (
      (y(
        "ICM team monitoring \u2014 weakest checklist items",
        C,
        TM_IT,
        TM_IT.length,
        ["A9D18E", "70AD47", "375623"],
      ),
      y(
        "ICM AIC monitoring \u2014 weakest checklist items",
        R,
        AM_IT,
        AM_SCORED,
        ["9DC3E6", "5B9BD5", "1F4E79"],
      ),
      C.some(Boolean) || R.some(Boolean) || J.some((o) => o.clusters))
    ) {
      const o = X(
          "Monitoring data quality \u2014 GPS, same spot and UC coverage \u2014 last 3 SIAs",
        ),
        t = Z.map((i) =>
          i.length
            ? {
                w: i.filter((p) => p.band === 2).length,
                b: i.filter((p) => p.band === 1).length,
                s: i.filter((p) => p.sd != null && p.sd < 30).length,
                u: new Set(i.map((p) => p.uc)).size,
              }
            : null,
        ),
        l = W.map((i) => {
          const p = h(i);
          return p.length
            ? [
                ...group(
                  p.filter((f) => f.area),
                  (f) => f.uc + "|" + f.area,
                ),
              ].filter(([, f]) => f.length >= 3).length
            : null;
        }),
        r = (i, p, f, s) => [
          e(i, { align: "left", bold: !0 }),
          ...p.map((F) => {
            const x = F == null ? null : f(F);
            return e(x == null ? "NC" : g(x), {
              bold: !0,
              fill: x && s ? { color: "FF9999" } : void 0,
            });
          }),
        ],
        a = (i, p) => [
          {
            text: i,
            options: {
              colspan: 1 + I,
              bold: !0,
              color: "FFFFFF",
              fill: { color: p },
              align: "left",
            },
          },
        ];
      k(
        o,
        [
          [u("Indicator"), ...N.map((i) => u(i))],
          a("ICM (clusters)", n.g),
          r("UCs without ICM", t, (i) => Math.max(0, ie - i.u), 1),
          r("Clusters taken at the wrong place (> 5 km)", t, (i) => i.w, 1),
          r("Borderline clusters (1.5\u20135 km)", t, (i) => i.b, 1),
          r(
            "Same-spot clusters (within 30 m, same monitor, same day)",
            t,
            (i) => i.s,
            1,
          ),
          a("Team monitoring (forms)", "548235"),
          r(
            "UCs without team monitoring",
            C,
            (i) => Math.max(0, ie - i.ucs),
            1,
          ),
          r("Forms with no usable GPS", C, (i) => i.noGps, 1),
          r("Forms filled at the wrong place (> 5 km)", C, (i) => i.wrong, 1),
          r("Borderline forms (1.5\u20135 km)", C, (i) => i.border, 1),
          r(
            "Same-spot forms (within 30 m, same monitor, same day)",
            C,
            (i) => i.same,
            1,
          ),
          a("AIC monitoring (forms)", n.blue),
          r("UCs without AIC monitoring", R, (i) => Math.max(0, ie - i.ucs), 1),
          r("Forms without an AIC area number", R, (i) => i.noArea, 1),
          r("AIC areas monitored 3 or more times", l, (i) => i, 1),
        ],
        {
          x: 1.2,
          y: 0.85,
          w: 10.9,
          colW: [5.5, ...N.map(() => 5.4 / I)],
          fontSize: 11,
          rowH: 0.34,
        },
      );
    }
  }
  {
    const m = K.addSlide();
    pe++,
      (m.background = { color: "FFFFFF" }),
      m.addText(
        `THANK
YOU`,
        {
          x: 0.6,
          y: 1.6,
          w: 6,
          h: 3.6,
          fontFace: "Arial Black",
          fontSize: 88,
          bold: !0,
          color: "111111",
          valign: "middle",
        },
      ),
      G && m.addImage({ data: G, x: 7.1, y: 0.55, w: 5.8, h: 5.8 }),
      de(m);
  }
  if (E.backup) {
    await V("Backup slides: coverage\u2026");
    {
      const y = K.addSlide();
      pe++,
        (y.background = { color: n.g }),
        y.addText(
          [
            {
              text: "BACKUP SLIDES",
              options: { fontSize: 44, bold: !0, breakLine: !0 },
            },
            {
              text: `All issues found by the dashboard \xB7 District ${Q} \xB7 ${T}`,
              options: { fontSize: 18 },
            },
          ],
          {
            x: 0.5,
            y: 2.2,
            w: z - 1,
            h: 2.6,
            fontFace: d,
            color: "FFFFFF",
            align: "center",
            valign: "middle",
          },
        );
    }
    const m = [...v]
        .filter(([, y]) => y.neap > 0)
        .map(([y, o]) => ({ k: y, m: o })),
      b = (y) => [
        e(le(y.k), { align: "left" }),
        e(te(y.k), { align: "left", bold: !0 }),
        e(H.get(y.k.split("|")[1]) ? "Tier " + H.get(y.k.split("|")[1]) : ""),
        e(w(y.m.hhcovPct), { fill: M(y.m.hhcovPct, be) }),
        e(w(y.m.sdc), { fill: M(y.m.sdc, IND.sdc) }),
        e(g(y.m.stillNA)),
        e(g(y.m.stillRef)),
        e(g(y.m.still), { bold: !0 }),
        e(Se(y.m.msTar), { fill: M(y.m.msTar, IND.msTar) }),
      ],
      U = [
        "Tehsil",
        "UC",
        "Tier",
        "HH coverage",
        "SDC",
        "Still NA",
        "Still refusals",
        "Still missed",
        "SM% of target",
      ],
      ce = [1.9, 2.6, 0.9, 1.3, 1.1, 1.2, 1.3, 1.2, 1.03],
      be = { f: P, band: [0.95, null], hb: !0 };
    ne(
      `UCs below 95% HH coverage \u2014 ${T}`,
      U,
      m
        .filter((y) => y.m.hhcovPct < 0.95)
        .sort((y, o) => y.m.hhcovPct - o.m.hhcovPct)
        .map(b),
      { colW: ce, empty: "Every UC reached 95% HH coverage" },
    ),
      ne(
        `UCs with still missed 2% or more of target \u2014 ${T}`,
        U,
        m
          .filter((y) => y.m.msTar >= 0.02)
          .sort((y, o) => o.m.msTar - y.m.msTar)
          .map(b),
        { colW: ce, empty: "No UC at 2% or more" },
      ),
      ne(
        `UCs with same-day coverage below 40% \u2014 ${T}`,
        U,
        m
          .filter((y) => y.m.recna + y.m.recref > 0 && y.m.sdc < 0.395)
          .sort((y, o) => y.m.sdc - o.m.sdc)
          .map(b),
        { colW: ce, empty: "Every UC at 40% or more" },
      );
    {
      const y = X(`Top 15 UCs \u2014 still refusals and still NA \u2014 ${T}`),
        o = (t, l, r) => {
          const a = m
            .filter((i) => t(i.m) > 0)
            .sort((i, p) => t(p.m) - t(i.m))
            .slice(0, 15);
          k(
            y,
            [
              [u("Tehsil", "990000"), u("UC", "990000"), u(l, "990000")],
              ...(a.length
                ? a.map((i) => [
                    e(le(i.k), { align: "left" }),
                    e(te(i.k), { align: "left", bold: !0 }),
                    e(g(t(i.m)), { bold: !0 }),
                  ])
                : [[e("None", { colspan: 3 })]]),
            ],
            {
              x: r,
              y: 0.85,
              w: 6.05,
              colW: [1.9, 2.65, 1.5],
              fontSize: 10.5,
              rowH: 0.34,
            },
          );
        };
      o((t) => t.stillRef, "Still refusals", 0.4),
        o((t) => t.stillNA, "Still NA", 6.85);
    }
    for (const y of re) {
      const o = (r) => Math.max(0, r),
        t = m
          .filter((r) => (D.tehOf.get(r.k) || "") === y)
          .map((r) => ({
            ...r,
            tot: o(r.m.stillNA) + o(r.m.stillRef) + o(r.m.stillLO),
          }))
          .sort((r, a) => a.tot - r.tot),
        l = (r) => t.reduce((a, i) => a + r(i), 0);
      ne(
        `${tc(y)} block still missed \u2014 ${T}`,
        [
          "Sr.No",
          "UC",
          "Still NA",
          "Still refusals",
          "Still leftover",
          "Total still missed",
          "Zero dose",
        ],
        [
          ...t.map((r, a) => [
            e(a + 1),
            e(te(r.k), { align: "left", bold: !0 }),
            e(g(o(r.m.stillNA))),
            e(g(o(r.m.stillRef))),
            e(g(o(r.m.stillLO))),
            e(g(r.tot), { bold: !0 }),
            e(g(r.m.zerod)),
          ]),
          [
            e(""),
            e("TOTAL", { bold: !0 }),
            e(g(l((r) => o(r.m.stillNA))), { bold: !0 }),
            e(g(l((r) => o(r.m.stillRef))), { bold: !0 }),
            e(g(l((r) => o(r.m.stillLO))), { bold: !0 }),
            e(g(l((r) => r.tot)), { bold: !0, fill: { color: "FCE4E4" } }),
            e(g(l((r) => r.m.zerod)), { bold: !0 }),
          ],
        ],
        {
          per: 16,
          colW: [0.9, 3.6, 1.5, 1.7, 1.6, 1.9, 1.33],
          hfill: n.blue,
          fill: n.blue,
        },
      );
    }
    await V("Backup slides: MPQA and trainings\u2026");
    {
      const y = Ie(L).filter((o) => o.rep);
      if (y.length) {
        ne(
          `MPQA \u2014 UCs below 90% \u2014 ${T}`,
          [
            "Tehsil",
            "UC",
            "Desk review",
            "Field validation",
            "Overall",
            "Result",
          ],
          y
            .filter((l) => l.overall != null && l.overall < 0.9)
            .sort((l, r) => l.overall - r.overall)
            .map((l) => [
              e(tc(l.tehsil), { align: "left" }),
              e(tc(l.uc), { align: "left", bold: !0 }),
              e(w(l.desk), { fill: M(l.desk, MPQA_B) }),
              e(w(l.field), { fill: M(l.field, MPQA_B) }),
              e(w(l.overall), { bold: !0, fill: M(l.overall, MPQA_B) }),
              e(l.band),
            ]),
          {
            colW: [2.4, 3.5, 1.6, 1.8, 1.4, 1.83],
            empty: "Every assessed UC scored 90% or more",
          },
        );
        const o = mpqaAgg(y),
          t = (D.mpqaQ || [])
            .map((l, r) => ({
              h: l,
              v: o.q[r],
              part:
                r < Math.min(10, (D.mpqaQ || []).length)
                  ? "Desk review"
                  : "Field validation",
            }))
            .filter((l) => l.v != null)
            .sort((l, r) => l.v - r.v)
            .slice(0, 12);
        t.length &&
          ne(
            `MPQA \u2014 weakest checklist items \u2014 ${T}`,
            ["Part", "Checklist item", "Average UC score"],
            t.map((l) => [
              e(l.part),
              e(l.h, { align: "left" }),
              e(w(l.v), { bold: !0, fill: M(l.v, MPQA_B) }),
            ]),
            { colW: [2.2, 8.2, 2.13], per: 12 },
          );
      }
    }
    for (const y of ["aic", "team"]) {
      const o = xe(y, L);
      if (!o.length) continue;
      const t = trAgg(o, y),
        l = y === "team" ? TEAM_IND : AIC_IND,
        r = y === "team" ? "Team training" : "AIC / UCMO training",
        a = l
          .map((i, p) => ({ sec: i[0], q: i[1], v: t.ind[p] }))
          .filter((i) => i.v != null && i.v < 0.95)
          .sort((i, p) => i.v - p.v)
          .slice(0, 14);
      ne(
        `${r} \u2014 checklist items below 95% \u2014 ${T}`,
        ["Section", "Checklist item", "Compliance"],
        a.map((i) => [
          e(i.sec),
          e(i.q, { align: "left" }),
          e(w(i.v), { bold: !0, fill: M(i.v, TR_B) }),
        ]),
        {
          colW: [2.4, 8, 2.13],
          per: 14,
          empty: "Every checklist item at 95% or more",
          sub: `${g(t.n)} sessions monitored \xB7 overall compliance ${w(t.overall)} \xB7 attendance ${w(t.attPct)}`,
        },
      );
    }
    await V("Backup slides: ICM\u2026");
    const ve = Z.at(-1),
      $e = B(L);
    if (ve.length) {
      const y = Ae(ve),
        o = [...y].map(([c, _]) => ({ k: c, a: _ })),
        t = (c) => [
          e(le(c.k), { align: "left" }),
          e(te(c.k), { align: "left", bold: !0 }),
          e(g(c.a.clusters)),
          e(g(c.a.children)),
          e(g(c.a.missed)),
          e(g(c.a.nt), { fill: c.a.nt ? { color: "FF9999" } : void 0 }),
          e(g(c.a.tv), { fill: c.a.tv ? { color: "FFE699" } : void 0 }),
          e(g(c.a.na)),
          e(g(c.a.ref)),
          e(w(c.a.recallPct), { bold: !0, fill: M(c.a.recallPct, ze) }),
          e(w(c.a.seenPct)),
        ],
        l = [
          "Tehsil",
          "UC",
          "Clusters",
          "Children checked",
          "Missed",
          "NT",
          "TVBMC",
          "NA",
          "Refusals",
          "Recall %",
          "Finger mark %",
        ],
        r = [1.8, 2.5, 0.9, 1.2, 0.9, 0.8, 0.9, 0.8, 1, 1, 0.73];
      ne(
        `ICM \u2014 UCs below 90% by recall \u2014 ${T}`,
        l,
        o
          .filter((c) => c.a.recallPct < 0.9)
          .sort((c, _) => c.a.recallPct - _.a.recallPct)
          .map(t),
        { colW: r, empty: "Every UC at 90% or more by recall" },
      ),
        ne(
          `ICM \u2014 UCs where NT or TVBMC was found \u2014 ${T}`,
          l,
          o
            .filter((c) => c.a.nt || c.a.tv)
            .sort((c, _) => _.a.nt + _.a.tv - (c.a.nt + c.a.tv))
            .map(t),
          { colW: r, empty: "No NT or TVBMC found" },
        );
      {
        const c = new Map();
        Z.forEach((O, ae) => {
          for (const [Ce, Me] of Ae(O)) {
            const Ee =
              c.get(Ce) ||
              c
                .set(Ce, { k: Ce, pc: Array(I).fill(0), ma: Array(I).fill(0) })
                .get(Ce);
            (Ee.pc[ae] = Me.pc), (Ee.ma[ae] = Me.ma);
          }
        });
        const _ = [...c.values()]
          .filter((O) => O.pc.some(Boolean) || O.ma.some(Boolean))
          .sort(
            (O, ae) =>
              ae.pc[I - 1] + ae.ma[I - 1] - (O.pc[I - 1] + O.ma[I - 1]) ||
              ae.pc.reduce((Ce, Me) => Ce + Me, 0) +
                ae.ma.reduce((Ce, Me) => Ce + Me, 0) -
                (O.pc.reduce((Ce, Me) => Ce + Me, 0) +
                  O.ma.reduce((Ce, Me) => Ce + Me, 0)),
          );
        ne(
          `ICM poorly covered areas & missed areas UC-wise (last ${I} rounds)`,
          [
            "Tehsil",
            "UC",
            ...N.map((O) => "Poorly cov. " + tinyCamp(O)),
            ...N.map((O) => "Missed " + tinyCamp(O)),
          ],
          _.map((O) => [
            e(le(O.k), { align: "left" }),
            e(te(O.k), { align: "left", bold: !0 }),
            ...O.pc.map((ae) =>
              e(ae || "", { fill: ae ? { color: "F8CBAD" } : void 0 }),
            ),
            ...O.ma.map((ae) =>
              e(ae || "", { fill: ae ? { color: "FF9999" } : void 0 }),
            ),
          ]),
          {
            colW: [
              2,
              2.8,
              ...N.map(() => 7.73 / (2 * I)),
              ...N.map(() => 7.73 / (2 * I)),
            ],
            empty: "No poorly covered or missed area in the last rounds",
            note: "Poorly covered area = ICM cluster with more than 2 missed children due to TVBMC. Missed area = ICM cluster with at least one house no team visited (NT).",
          },
        );
      }
      const a = new Map();
      Z.forEach((c, _) => {
        for (const [O, ae] of Ae(c)) {
          const Ce =
            a.get(O) ||
            a
              .set(O, { k: O, nt: Array(I).fill(0), tv: Array(I).fill(0) })
              .get(O);
          (Ce.nt[_] = ae.nt), (Ce.tv[_] = ae.tv);
        }
      });
      const i = [...a.values()]
        .filter(
          (c) =>
            c.nt.filter(Boolean).length >= 2 ||
            c.tv.filter(Boolean).length >= 2,
        )
        .sort(
          (c, _) =>
            _.nt.reduce((O, ae) => O + ae, 0) +
            _.tv.reduce((O, ae) => O + ae, 0) -
            (c.nt.reduce((O, ae) => O + ae, 0) +
              c.tv.reduce((O, ae) => O + ae, 0)),
        );
      ne(
        `ICM \u2014 UCs repeatedly reporting NT / TVBMC (last ${I} rounds)`,
        [
          "Tehsil",
          "UC",
          ...N.map((c) => "NT " + tinyCamp(c)),
          ...N.map((c) => "TVBMC " + tinyCamp(c)),
        ],
        i.map((c) => [
          e(le(c.k), { align: "left" }),
          e(te(c.k), { align: "left", bold: !0 }),
          ...c.nt.map((_) =>
            e(_ || "", { fill: _ ? { color: "FF9999" } : void 0 }),
          ),
          ...c.tv.map((_) =>
            e(_ || "", { fill: _ ? { color: "FFE699" } : void 0 }),
          ),
        ]),
        {
          colW: [
            2,
            2.8,
            ...N.map(() => 7.73 / (2 * I)),
            ...N.map(() => 7.73 / (2 * I)),
          ].slice(0, 2 + 2 * I),
          empty: "No UC reported NT or TVBMC in two or more rounds",
        },
      );
      const p = ve.filter((c) => c.band === 2 || c.band === 1),
        f = [...group(p, ucKey)]
          .map(([c, _]) => ({
            k: c,
            w: _.filter((O) => O.band === 2).length,
            b: _.filter((O) => O.band === 1).length,
            far: Math.max(..._.map((O) => O.kmOut || 0)),
            where: [
              ...new Set(
                _.filter((O) => O.standing).map((O) => tc(O.standing)),
              ),
            ]
              .slice(0, 3)
              .join(", "),
          }))
          .sort((c, _) => _.w - c.w || _.b - c.b);
      ne(
        `ICM clusters taken at the wrong place \u2014 ${T}`,
        [
          "Tehsil",
          "UC",
          "Wrong place (> 5 km)",
          "Borderline (1.5\u20135 km)",
          "Farthest (km)",
          "GPS falls in",
        ],
        f.map((c) => [
          e(le(c.k), { align: "left" }),
          e(te(c.k), { align: "left", bold: !0 }),
          e(c.w, { bold: !0, fill: c.w ? { color: "FF9999" } : void 0 }),
          e(c.b, { fill: c.b ? { color: "FFE699" } : void 0 }),
          e(c.far.toFixed(1)),
          e(c.where, { align: "left" }),
        ]),
        {
          colW: [1.9, 2.6, 1.8, 1.9, 1.4, 2.93],
          empty: "Every ICM cluster was inside or near its UC",
          note: "Same GPS rules as the dashboard: inside its UC or a neighbouring UC of the same tehsil = right place; 1.5\u20135 km outside = borderline; more than 5 km = wrong place.",
        },
      );
      const s = [
        ...group(
          ve.filter((c) => c.sd != null && c.sd < 30),
          ucKey,
        ),
      ]
        .map(([c, _]) => ({
          k: c,
          n: _.length,
          mons: new Set(_.map((O) => O.mon)).size,
          days: [...new Set(_.map((O) => O.day))].sort().join(", "),
        }))
        .sort((c, _) => _.n - c.n);
      ne(
        `ICM \u2014 same-spot clusters (within 30 m, same monitor, same day) \u2014 ${T}`,
        ["Tehsil", "UC", "Same-spot clusters", "Monitors involved", "Days"],
        s.map((c) => [
          e(le(c.k), { align: "left" }),
          e(te(c.k), { align: "left", bold: !0 }),
          e(c.n, { bold: !0, fill: { color: "FFE699" } }),
          e(c.mons),
          e(c.days),
        ]),
        {
          colW: [2.2, 3.3, 2.2, 2.2, 2.63],
          empty: "No same-spot clusters found",
        },
      );
      const F = new Set(
          D.cov
            .filter((c) => c.camp === L && c.district === A)
            .map((c) => c.district + "|" + c.uc),
        ),
        x = [...F]
          .filter((c) => !y.has(c))
          .sort((c, _) => (le(c) + te(c)).localeCompare(le(_) + te(_)));
      ne(
        `UCs with zero ICM clusters \u2014 ${T}`,
        ["Tehsil", "UC"],
        x.map((c) => [
          e(le(c), { align: "left" }),
          e(te(c), { align: "left", bold: !0 }),
        ]),
        { colW: [6.2, 6.33], empty: "ICM was taken in every UC" },
      );
      const q = [...new Set(ve.map((c) => c.designation || "(blank)"))]
        .sort(
          (c, _) =>
            ve.filter((O) => (O.designation || "(blank)") === _).length -
            ve.filter((O) => (O.designation || "(blank)") === c).length,
        )
        .slice(0, 9);
      {
        const c = X(`Designation-wise ICM clusters \u2014 ${T}`);
        k(
          c,
          [
            [
              u("Tehsil", "1F3864"),
              ...q.map((_) =>
                u(_.length > 14 ? _.slice(0, 13) + "\u2026" : _, "1F3864"),
              ),
              u("Total", "1F3864"),
            ],
            ...re.map((_) => {
              const O = ve.filter((ae) => ae.tehsil === _);
              return [
                e(tc(_), { align: "left", bold: !0 }),
                ...q.map((ae) =>
                  e(
                    O.filter((Ce) => (Ce.designation || "(blank)") === ae)
                      .length || "",
                  ),
                ),
                e(O.length, { bold: !0 }),
              ];
            }),
            [
              e("TOTAL", { align: "left", bold: !0 }),
              ...q.map((_) =>
                e(ve.filter((O) => (O.designation || "(blank)") === _).length, {
                  bold: !0,
                }),
              ),
              e(ve.length, { bold: !0 }),
            ],
          ],
          { fontSize: 10.5, rowH: 0.4 },
        );
      }
      const Fe = m
        .filter(
          (c) =>
            c.m.hhcovPct >= 0.95 && y.has(c.k) && y.get(c.k).recallPct < 0.9,
        )
        .map((c) => ({
          k: c.k,
          c: c.m.hhcovPct,
          r: y.get(c.k).recallPct,
          cl: y.get(c.k).clusters,
        }))
        .sort((c, _) => c.r - _.r);
      ne(
        `Coverage vs ICM \u2014 UCs reporting 95%+ coverage but below 90% by ICM \u2014 ${T}`,
        [
          "Tehsil",
          "UC",
          "HH coverage (reported)",
          "ICM by recall",
          "ICM clusters",
        ],
        Fe.map((c) => [
          e(le(c.k), { align: "left" }),
          e(te(c.k), { align: "left", bold: !0 }),
          e(w(c.c)),
          e(w(c.r), { bold: !0, fill: { color: "FF9999" } }),
          e(c.cl),
        ]),
        {
          colW: [2.4, 3.4, 2.4, 2.2, 2.13],
          empty: "Reported coverage and ICM agree in every UC",
        },
      );
    }
    await V("Backup slides: team and AIC monitoring\u2026");
    {
      const y = Ne(L);
      if (y.length) {
        const o = tmAgg(y),
          t = X(
            `ICM team monitoring \u2014 tehsil-wise weakest items \u2014 ${T}`,
            {
              sub: `${g(o.n)} forms \xB7 ${g(o.mons)} monitors \xB7 overall score ${me(o.overall)}`,
            },
          ),
          l = monWeak(o, TM_IT, TM_IT.length, 6),
          r = l.map((s) => +s.k);
        k(
          t,
          [
            [
              u("Tehsil"),
              u("Forms"),
              u("Monitors"),
              u("UCs"),
              u("Overall"),
              u("Forms with any No"),
              ...r.map((s) => u(TM_IT[s][1])),
            ],
            ...re.map((s) => {
              const F = tmAgg(y.filter((x) => x.tehsil === s));
              return [
                e(tc(s), { align: "left", bold: !0 }),
                e(g(F.n)),
                e(g(F.mons)),
                e(F.ucs),
                e(me(F.overall), { bold: !0, fill: M(F.overall, MON_B) }),
                e(w(F.issuePct)),
                ...r.map((x) =>
                  e(me(F.rate[x]), { fill: M(F.rate[x], MON_B) }),
                ),
              ];
            }),
            [
              e("TOTAL", { align: "left", bold: !0 }),
              e(g(o.n), { bold: !0 }),
              e(g(o.mons), { bold: !0 }),
              e(o.ucs, { bold: !0 }),
              e(me(o.overall), { bold: !0, fill: M(o.overall, MON_B) }),
              e(w(o.issuePct), { bold: !0 }),
              ...r.map((s) =>
                e(me(o.rate[s]), { bold: !0, fill: M(o.rate[s], MON_B) }),
              ),
            ],
          ],
          { y: 1.05, fontSize: 10.5, rowH: 0.42 },
        );
        const a = D.U.filter(
          (s) => s.district === A && !y.some((F) => F.uc === s.name),
        ).map((s) => [
          e(tc(s.tehsil), { align: "left" }),
          e(tc(s.name), { align: "left", bold: !0 }),
        ]);
        ne(`UCs with no team monitoring \u2014 ${T}`, ["Tehsil", "UC"], a, {
          colW: [6.2, 6.33],
          empty: "Team monitoring was done in every UC",
        });
        const i = y
          .filter((s) => s.band === 2)
          .sort((s, F) => (F.kmOut || 0) - (s.kmOut || 0));
        ne(
          `Team monitoring forms filled more than 5 km from their UC \u2014 ${T}`,
          ["Tehsil", "UC", "Day", "km outside", "GPS falls in", "Monitor"],
          i.map((s) => [
            e(tc(s.tehsil), { align: "left" }),
            e(tc(s.uc), { align: "left", bold: !0 }),
            e(s.day),
            e((s.kmOut || 0).toFixed(1), {
              bold: !0,
              fill: { color: "FF9999" },
            }),
            e(s.standing || "", { align: "left" }),
            e(shortDes(s.des), { align: "left" }),
          ]),
          {
            colW: [1.9, 2.5, 0.8, 1.3, 3.4, 2.63],
            empty: "No team monitoring form was filled far from its UC",
          },
        );
        const p = [
          ...group(
            y.filter((s) => s.sd != null && s.sd < 30),
            (s) => s.district + "|" + s.uc,
          ),
        ]
          .map(([s, F]) => ({
            k: s,
            n: F.length,
            all: y.filter((x) => x.district + "|" + x.uc === s).length,
            mons: new Set(F.map((x) => x.mon)).size,
            days: [...new Set(F.map((x) => x.day))]
              .sort((x, q) => x - q)
              .join(", "),
          }))
          .sort((s, F) => F.n - s.n);
        ne(
          `Team monitoring \u2014 same-spot forms (within 30 m, same monitor, same day) \u2014 ${T}`,
          [
            "Tehsil",
            "UC",
            "Same-spot forms",
            "All forms in UC",
            "Monitors involved",
            "Days",
          ],
          p.map((s) => [
            e(le(s.k), { align: "left" }),
            e(te(s.k), { align: "left", bold: !0 }),
            e(s.n, { bold: !0, fill: { color: "FFE699" } }),
            e(s.all),
            e(s.mons),
            e(s.days),
          ]),
          {
            colW: [2, 3, 1.8, 1.8, 1.9, 2.03],
            empty: "No same-spot team monitoring forms found",
            note: "A monitor should see each team at a different place; two forms by one monitor on one day within 30 m were probably filled in one place.",
          },
        );
        {
          const s = [...group(y, (F) => F.des || "(blank)")]
            .map(([F, x]) => {
              const q = tmAgg(x);
              return { k: F, a: q };
            })
            .sort((F, x) => x.a.n - F.a.n)
            .slice(0, 14);
          ne(
            `Team monitoring by designation \u2014 ${T}`,
            [
              "Designation",
              "Forms",
              "UCs",
              "Score",
              "Forms with any No",
              "Wrong place (> 5 km)",
              "Borderline",
              "Same-spot",
            ],
            s.map(({ k: F, a: x }) => [
              e(shortDes(F), { align: "left", bold: !0 }),
              e(g(x.n)),
              e(x.ucs),
              e(me(x.overall), { bold: !0, fill: M(x.overall, MON_B) }),
              e(w(x.issuePct)),
              e(x.wrong, { fill: x.wrong ? { color: "FF9999" } : void 0 }),
              e(x.border),
              e(x.same, { fill: x.same ? { color: "FFE699" } : void 0 }),
            ]),
            { colW: [3.6, 1.1, 0.9, 1.2, 1.6, 1.7, 1.2, 1.23], per: 14 },
          );
        }
        const f = y
          .map((s) => ({
            r: s,
            it: failedItems(s.ind, TM_IT, TM_IT.length, o.skip),
          }))
          .filter((s) => s.it.length)
          .sort((s, F) => F.it.length - s.it.length)
          .slice(0, 60);
        ne(
          `Teams found with problems \u2014 follow up \u2014 ${T}`,
          ["UC", "Day", "AIC area #", "Team #", "What was wrong"],
          f.map(({ r: s, it: F }) => [
            e(tc(s.uc), { align: "left", bold: !0 }),
            e(s.day),
            e(s.aic || "\u2013"),
            e(s.team || "\u2013"),
            e(F.join(" \xB7 "), { align: "left", fontSize: 9 }),
          ]),
          { colW: [2.3, 0.7, 1.1, 0.9, 7.53], per: 12, rh: 0.42 },
        );
      }
    }
    {
      const y = h(L);
      if (y.length) {
        const o = amAgg(y),
          t = X(`ICM AIC monitoring \u2014 tehsil-wise \u2014 ${T}`, {
            sub: `${g(o.n)} forms \xB7 ${g(o.areas)} AIC areas seen \xB7 overall score ${me(o.overall)} \xB7 team IPC excellent ${w(o.rate[13])}`,
          }),
          l = monWeak(o, AM_IT, AM_SCORED, 5),
          r = l.map((f) => +f.k);
        k(
          t,
          [
            [
              u("Tehsil", n.blue),
              u("Forms", n.blue),
              u("AIC areas", n.blue),
              u("UCs", n.blue),
              u("Overall", n.blue),
              u("Forms with any No", n.blue),
              ...r.map((f) => u(AM_IT[f][1], n.blue)),
              u("IPC team excellent", n.blue),
            ],
            ...re.map((f) => {
              const s = amAgg(y.filter((F) => F.tehsil === f));
              return [
                e(tc(f), { align: "left", bold: !0 }),
                e(g(s.n)),
                e(g(s.areas)),
                e(s.ucs),
                e(me(s.overall), { bold: !0, fill: M(s.overall, MON_B) }),
                e(w(s.issuePct)),
                ...r.map((F) =>
                  e(me(s.rate[F]), { fill: M(s.rate[F], MON_B) }),
                ),
                e(w(s.rate[13])),
              ];
            }),
            [
              e("TOTAL", { align: "left", bold: !0 }),
              e(g(o.n), { bold: !0 }),
              e(g(o.areas), { bold: !0 }),
              e(o.ucs, { bold: !0 }),
              e(me(o.overall), { bold: !0, fill: M(o.overall, MON_B) }),
              e(w(o.issuePct), { bold: !0 }),
              ...r.map((f) =>
                e(me(o.rate[f]), { bold: !0, fill: M(o.rate[f], MON_B) }),
              ),
              e(w(o.rate[13]), { bold: !0 }),
            ],
          ],
          { y: 1.05, fontSize: 10.5, rowH: 0.42 },
        );
        const a = D.U.filter(
          (f) => f.district === A && !y.some((s) => s.uc === f.name),
        ).map((f) => [
          e(tc(f.tehsil), { align: "left" }),
          e(tc(f.name), { align: "left", bold: !0 }),
        ]);
        ne(`UCs with no AIC monitoring \u2014 ${T}`, ["Tehsil", "UC"], a, {
          colW: [6.2, 6.33],
          empty: "AIC monitoring was done in every UC",
        });
        const i = [
          ...group(
            y.filter((f) => f.area),
            (f) => f.district + "|" + f.uc + "|" + f.area,
          ),
        ]
          .filter(([, f]) => f.length >= 3)
          .map(([f, s]) => {
            const F = f.split("|");
            return {
              k: F[0] + "|" + F[1],
              area: F[2],
              n: s.length,
              days: [...new Set(s.map((x) => x.day).filter(Boolean))]
                .sort((x, q) => x - q)
                .join(", "),
              des: [...new Set(s.map((x) => shortDes(x.des)))].join(", "),
            };
          })
          .sort((f, s) => s.n - f.n);
        ne(
          `AIC monitoring \u2014 AIC areas monitored 3 or more times \u2014 ${T}`,
          ["Tehsil", "UC", "AIC area #", "Forms", "Days", "Monitors"],
          i.map((f) => [
            e(le(f.k), { align: "left" }),
            e(te(f.k), { align: "left", bold: !0 }),
            e(f.area),
            e(f.n, { bold: !0, fill: { color: "FFE699" } }),
            e(f.days),
            e(f.des, { align: "left", fontSize: 9 }),
          ]),
          {
            colW: [1.9, 2.6, 1.1, 0.9, 1.5, 4.53],
            empty: "No AIC area was monitored three times or more",
            note: `${g(o.areas)} AIC areas were seen in ${T}; spreading monitoring to areas not yet visited finds more problems. ${g(o.noArea)} forms had no AIC area number.`,
          },
        );
        const p = y
          .map((f) => ({
            r: f,
            it: failedItems(f.ind, AM_IT, AM_SCORED, o.skip),
          }))
          .filter((f) => f.it.length)
          .sort((f, s) => s.it.length - f.it.length)
          .slice(0, 48);
        ne(
          `AIC areas found with problems \u2014 follow up \u2014 ${T}`,
          ["UC", "Day", "AIC area #", "Monitor", "What was wrong"],
          p.map(({ r: f, it: s }) => [
            e(tc(f.uc), { align: "left", bold: !0 }),
            e(f.day),
            e(f.area || "\u2013"),
            e(shortDes(f.des), { align: "left" }),
            e(s.join(" \xB7 "), { align: "left", fontSize: 9 }),
          ]),
          { colW: [2.3, 0.7, 1.1, 2, 6.43], per: 12, rh: 0.42 },
        );
      }
    }
    await V("Backup slides: LQAS\u2026");
    {
      const y = Pe(L);
      if (y.length) {
        const o = lqAgg(y);
        ne(
          `LQAS results UC-wise \u2014 ${Be(L)}`,
          [
            "Tehsil",
            "UC",
            "Lot result",
            "Missed found",
            "Child away",
            "Refused",
            "Team missed",
            "No team visit",
            "Other",
          ],
          y
            .sort((a, i) => (a.tehsil + a.uc).localeCompare(i.tehsil + i.uc))
            .map((a) => [
              e(tc(a.tehsil), { align: "left" }),
              e(tc(a.uc), { align: "left", bold: !0 }),
              e(
                a.res === "pass"
                  ? "Pass"
                  : a.res === "fail"
                    ? "Fail"
                    : "\u2013",
                {
                  bold: !0,
                  fill:
                    a.res === "pass"
                      ? { color: n.pass }
                      : a.res === "fail"
                        ? { color: n.fail }
                        : void 0,
                },
              ),
              e(a.v.missed),
              e(a.v.away),
              e(a.v.refused),
              e(a.v.tmc),
              e(a.v.tnv),
              e(a.v.missed - a.v.away - a.v.refused - a.v.tmc - a.v.tnv),
            ]),
          {
            colW: [1.8, 2.6, 1.2, 1.2, 1.1, 1, 1.2, 1.3, 1.13],
            sub: `${o.pass} of ${o.lots} lots passed (${w(o.rate)}) \xB7 ${g(o.missed)} missed children found`,
          },
        );
        const t = lqCovIdx(),
          l = lqCovCamp(y[0]),
          r = y
            .filter((a) => a.v.refused > 0)
            .map((a) => ({
              r: a,
              c: l ? t.get(l + "|" + a.district + "|" + a.uc) : null,
            }))
            .filter((a) => a.c && a.c.recref === 0);
        ne(
          `Refusal check \u2014 LQAS found refusals, campaign recorded none \u2014 ${Be(L)}`,
          [
            "Tehsil",
            "UC",
            "LQAS refusals",
            "Campaign recorded refusals",
            "Lot result",
          ],
          r.map(({ r: a }) => [
            e(tc(a.tehsil), { align: "left" }),
            e(tc(a.uc), { align: "left", bold: !0 }),
            e(a.v.refused, { bold: !0, fill: { color: "FF9999" } }),
            e("0", { bold: !0 }),
            e(a.res === "pass" ? "Pass" : "Fail"),
          ]),
          {
            colW: [2.5, 3.5, 2, 2.5, 2.03],
            empty:
              "Every UC where LQAS found refusals had refusals recorded in the campaign",
          },
        );
      }
    }
  }
  return (
    await V("Saving the file\u2026"),
    await K.writeFile({
      fileName: `Post Campaign Review ${Q} ${L}.pptx`.replace(
        /[\\/:*?"<>|]/g,
        "-",
      ),
      compression: !0,
    }),
    pe
  );
}
