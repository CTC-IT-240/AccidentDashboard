(async () => {
    const errBox = document.getElementById("errBox");
    const errMsg = document.getElementById("errMsg");
    const showErr = (e) => {
      errBox.style.display = "block";
      errMsg.textContent = (e && (e.stack || e.message)) ? (e.stack || e.message) : String(e);
      if(window.showToast) showToast("กราฟไม่ขึ้น: ตรวจสอบไฟล์ข้อมูล/สคริปต์");
    };

    try {
      if(!window.Papa) throw new Error("PapaParse ไม่ถูกโหลด (assets/vendor/papaparse.min.js)");
      if(!window.Chart) throw new Error("Chart.js ไม่ถูกโหลด (assets/vendor/chart.umd.min.js)");
      if(!window.CrashData) throw new Error("CrashData ไม่พร้อม (assets/js/app.js โหลดไม่สำเร็จ)");

      const rows = await window.CrashData.load();
      if(!rows || !rows.length) throw new Error("โหลดข้อมูลได้ 0 แถว: ตรวจสอบ path CSV ใน assets/js/app.js");

      const PALETTE = ["#06b6d4","#a855f7","#22c55e","#f97316","#3b82f6","#ef4444","#eab308","#14b8a6","#8b5cf6","#ec4899","#84cc16","#0ea5e9"];
      const colorSet = (n) => {
        const bg=[], border=[];
        for(let i=0;i<n;i++){
          const c = PALETTE[i % PALETTE.length];
          border.push(c);
          bg.push(c + "66");
        }
        return {bg,border};
      };
      const $ = (s) => document.querySelector(s);

      // ===== แปลค่าหมวดหมู่ (English -> ไทย) เพื่อใช้ทั้งหน้าเว็บและรายงาน =====
      const TH = {
        weather: {
          "CLEAR":"อากาศแจ่มใส","CLOUDY":"เมฆมาก","RAIN":"ฝนตก","RAINING":"ฝนตก","SNOW":"หิมะ",
          "FOG":"หมอก","FOGGY":"หมอก","WINDY":"ลมแรง","SLEET":"ฝนเยือกแข็ง","WINTRY MIX":"สภาพอากาศหนาวจัด",
          "OTHER":"อื่น ๆ","UNKNOWN":"ไม่ทราบ","Unknown":"ไม่ทราบ","":"ไม่ทราบ"
        },
        surfaceCondition: {
          "DRY":"ถนนแห้ง","WET":"ถนนเปียก","ICE":"น้ำแข็ง","SNOW":"มีหิมะ","SLUSH":"หิมะละลาย",
          "WATER(STANDING/MOVING)":"มีน้ำขัง/น้ำไหล","SAND/MUD/DIRT":"ทราย/โคลน/ดิน",
          "OTHER":"อื่น ๆ","UNKNOWN":"ไม่ทราบ","Unknown":"ไม่ทราบ","":"ไม่ทราบ"
        },
        light: {
          "DAYLIGHT":"กลางวัน","DARK LIGHTS ON":"กลางคืน (มีไฟส่องสว่าง)","DARK NO LIGHTS":"กลางคืน (ไม่มีไฟส่องสว่าง)",
          "DARK -- UNKNOWN LIGHTING":"กลางคืน (ไม่ทราบไฟส่องสว่าง)","DAWN":"รุ่งเช้า","DUSK":"พลบค่ำ",
          "OTHER":"อื่น ๆ","UNKNOWN":"ไม่ทราบ","Unknown":"ไม่ทราบ","":"ไม่ทราบ"
        },
        trafficControl: {
          "NO CONTROLS":"ไม่มีสัญญาณ/ป้ายควบคุม","TRAFFIC SIGNAL":"สัญญาณไฟจราจร","FLASHING TRAFFIC SIGNAL":"ไฟจราจรกะพริบ",
          "STOP SIGN":"ป้ายหยุด","YIELD SIGN":"ป้ายให้ทาง","WARNING SIGN":"ป้ายเตือน","PERSON":"เจ้าหน้าที่ควบคุม",
          "OTHER":"อื่น ๆ","UNKNOWN":"ไม่ทราบ","Unknown":"ไม่ทราบ","":"ไม่ทราบ"
        },
        injurySeverity: {
          "NO APPARENT INJURY":"ไม่บาดเจ็บ (ไม่ปรากฏบาดเจ็บ)","POSSIBLE INJURY":"อาจมีการบาดเจ็บ",
          "SUSPECTED MINOR INJURY":"คาดว่าเจ็บเล็กน้อย","SUSPECTED SERIOUS INJURY":"คาดว่าเจ็บสาหัส",
          "FATAL INJURY":"เสียชีวิต","OTHER":"อื่น ๆ","UNKNOWN":"ไม่ทราบ","Unknown":"ไม่ทราบ","":"ไม่ทราบ"
        },
        collisionType: {
          "SAME DIR REAR END":"ชนท้าย (ทิศทางเดียวกัน)","STRAIGHT MOVEMENT ANGLE":"ชนมุม/ตัดหน้า (วิ่งตรง)",
          "SAME DIRECTION SIDESWIPE":"เฉี่ยวชนด้านข้าง (ทิศทางเดียวกัน)","OPPOSITE DIRECTION SIDESWIPE":"เฉี่ยวชนด้านข้าง (สวนทาง)",
          "SINGLE VEHICLE":"อุบัติเหตุรถคันเดียว","HEAD ON":"ชนประสานงา","HEAD ON LEFT TURN":"ประสานงาขณะเลี้ยวซ้าย",
          "SAME DIRECTION RIGHT TURN":"ชนขณะเลี้ยวขวา (ทิศทางเดียวกัน)","SAME DIRECTION LEFT TURN":"ชนขณะเลี้ยวซ้าย (ทิศทางเดียวกัน)",
          "ANGLE MEETS LEFT TURN":"ชนมุมขณะเลี้ยวซ้าย","ANGLE MEETS RIGHT TURN":"ชนมุมขณะเลี้ยวขวา",
          "OTHER":"อื่น ๆ","UNKNOWN":"ไม่ทราบ","Unknown":"ไม่ทราบ","":"ไม่ทราบ"
        }
      };

      function norm(v){
        if(v === null || v === undefined) return "";
        return String(v).trim();
      }
      function th(col, v){
        const raw = norm(v);
        const key = raw.toUpperCase();
        return (TH[col] && (TH[col][key] || TH[col][raw])) || raw || "ไม่ทราบ";
      }

      function fillSelect(sel, values, colForDisplay){
        const el = $(sel);
        const opt0 = el.querySelector("option"); // "ทั้งหมด"
        el.innerHTML = "";
        el.appendChild(opt0);
        for(const v of values){
          const o = document.createElement("option");
          o.value = String(v);
          o.textContent = colForDisplay ? th(colForDisplay, v) : String(v);
          el.appendChild(o);
        }
      }

      fillSelect("#fYear", window.CrashData.uniqSorted(rows, "crashYear").filter(v => Number.isFinite(v)));
      fillSelect("#fMonth", window.CrashData.uniqSorted(rows, "crashMonth").filter(v => Number.isFinite(v)));
      fillSelect("#fHour", window.CrashData.uniqSorted(rows, "crashHour").filter(v => Number.isFinite(v)));
      fillSelect("#fMunicipality", window.CrashData.uniqSorted(rows, "municipality"));
      fillSelect("#fCollision", window.CrashData.uniqSorted(rows, "collisionType"), "collisionType");
      fillSelect("#fWeather", window.CrashData.uniqSorted(rows, "weather"), "weather");
      fillSelect("#fInjury", window.CrashData.uniqSorted(rows, "injurySeverity"), "injurySeverity");

      // Charts
      const chMonth = new Chart(document.getElementById("chMonth"), {
        type: "line",
        data: { labels: [], datasets: [{ label: "จำนวนอุบัติเหตุ", data: [], tension:.35, fill:true }] },
        options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ x:{ grid:{display:false} }, y:{ beginAtZero:true, ticks:{ precision:0 } } } }
      });

      const chHour = new Chart(document.getElementById("chHour"), {
        type: "bar",
        data: { labels: [], datasets: [{ label: "จำนวนอุบัติเหตุ", data: [] }] },
        options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ x:{ grid:{display:false} }, y:{ beginAtZero:true, ticks:{ precision:0 } } } }
      });

      const chCollision = new Chart(document.getElementById("chCollision"), {
        type: "doughnut",
        data: { labels: [], datasets: [{ data: [], borderWidth:0 }] },
        options: { responsive:true, maintainAspectRatio:false, cutout:"62%", plugins:{ legend:{ position:"bottom", labels:{ boxWidth:12, boxHeight:12, padding:10, font:{size:11} } } } }
      });

      const chWeather = new Chart(document.getElementById("chWeather"), {
        type: "bar",
        data: { labels: [], datasets: [{ label: "จำนวน", data: [] }] },
        options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ x:{ grid:{display:false} }, y:{ beginAtZero:true, ticks:{ precision:0 } } } }
      });

      const chInjury = new Chart(document.getElementById("chInjury"), {
        type: "pie",
        data: { labels: [], datasets: [{ data: [] }] },
        options: { responsive:true, plugins:{ legend:{ position:"bottom", labels:{ boxWidth:12, boxHeight:12, padding:10, font:{size:11} } } } }
      });

      // Map (Leaflet)
      let map = null, layerGroup = null;
      function initMap(){
        if(map || !window.L) return;
        map = L.map('map', { zoomControl:true, preferCanvas:true });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
        layerGroup = L.layerGroup().addTo(map);
        map.setView([13.7563, 100.5018], 5);
      }
      function updateMap(filtered){
        const hint = document.getElementById("mapHint");
        if(!window.L){ hint.textContent = "ไม่สามารถโหลดแผนที่ได้ (ต้องมีอินเทอร์เน็ตเพื่อโหลด Leaflet/OSM)"; return; }
        initMap();
        layerGroup.clearLayers();

        const pts = filtered
          .filter(r => Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
          .map(r => ({ lat:r.latitude, lng:r.longitude, title:`${r.crashDateTime || (r.crashDate + " " + r.crashTime)} · ${r.municipality||"-"} · ${(r.collisionType? th("collisionType", r.collisionType): "-")}` }));

        if(!pts.length){ hint.textContent = "ไม่มีพิกัดในข้อมูลที่กรองอยู่ (latitude/longitude ว่าง)"; return; }

        const MAX = 2000;
        const shown = pts.slice(0, MAX);
        for(const p of shown){
          L.circleMarker([p.lat, p.lng], { radius:5, weight:1, fillOpacity:0.7 }).bindPopup(p.title).addTo(layerGroup);
        }
        map.fitBounds(L.latLngBounds(shown.map(p => [p.lat, p.lng])).pad(0.2), { animate:false });
        hint.textContent = pts.length > MAX ? `แสดง ${MAX.toLocaleString("th-TH")} จาก ${pts.length.toLocaleString("th-TH")} จุด` : `แสดงทั้งหมด ${pts.length.toLocaleString("th-TH")} จุด`;
      }

      function readFilters(){
        return {
          year: $("#fYear").value ? parseInt($("#fYear").value,10) : null,
          month: $("#fMonth").value ? parseInt($("#fMonth").value,10) : null,
          hour: $("#fHour").value ? parseInt($("#fHour").value,10) : null,
          municipality: $("#fMunicipality").value || null,
          collisionType: $("#fCollision").value || null,
          weather: $("#fWeather").value || null,
          injurySeverity: $("#fInjury").value || null,
          search: ($("#fSearch").value || "").trim().toUpperCase()
        };
      }

      function filtersSummary(f){
        const val = (x) => (x === null || x === undefined || String(x).trim()==="" ? "ทั้งหมด" : String(x));
        return [
          `ปี=${val(f.year)}`,
          `เดือน=${val(f.month)}`,
          `ชั่วโมง=${val(f.hour)}`,
          `พื้นที่/เมือง=${val(f.municipality)}`,
          `ประเภทการชน=${val(f.collisionType ? th("collisionType", f.collisionType) : null)}`,
          `สภาพอากาศ=${val(f.weather ? th("weather", f.weather) : null)}`,
          `ความรุนแรงบาดเจ็บ=${val(f.injurySeverity ? th("injurySeverity", f.injurySeverity) : null)}`,
          `คำค้นถนน/จุดตัด=${val(f.search)}`
        ].join(" · ");
      }

      function applySearch(list, search){
        if(!search) return list;
        return list.filter(r => ((r.roadName||"").toUpperCase().includes(search) || (r.crossStreetName||"").toUpperCase().includes(search)));
      }

      function topWithOther(map, n){
        const arr = Array.from(map.entries()).sort((a,b)=>b[1]-a[1]);
        if(arr.length <= n) return arr;
        const top = arr.slice(0,n);
        const otherSum = arr.slice(n).reduce((s,x)=>s+x[1],0);
        top.push(["อื่นๆ", otherSum]);
        return top;
      }

      function topFor(list, key, n=5){
        const m = window.CrashData.groupCount(list, key);
        return Array.from(m.entries()).sort((a,b)=>b[1]-a[1]).slice(0,n);
      }

      function inferReasons(areaRows){
        const topColl = topFor(areaRows, "collisionType", 3).map(x=>String(x[0]).toLowerCase());
        const topWea  = topFor(areaRows, "weather", 3).map(x=>String(x[0]).toLowerCase());
        const topLight = topFor(areaRows, "light", 2).map(x=>String(x[0]).toLowerCase());

        const reasons = [];
        if(topColl.some(x=>x.includes("rear"))) reasons.push("ชนท้ายสูง → อาจเกี่ยวกับการเว้นระยะไม่พอ/เบรกกะทันหัน/จราจรหนาแน่น");
        if(topColl.some(x=>x.includes("single"))) reasons.push("รถคันเดียวสูง → อาจสัมพันธ์กับความเร็ว/ทางโค้ง/เสียการควบคุม");
        if(topColl.some(x=>x.includes("head"))) reasons.push("ชนประสานงา → อาจเกี่ยวกับการแซง/เปลี่ยนเลนไม่ปลอดภัย");

        if(topWea.includes("rain") || topWea.includes("snow") || topWea.includes("fog")){
          reasons.push("สภาพอากาศมีผล → ทัศนวิสัยลดลง/พื้นลื่น เพิ่มความเสี่ยงอุบัติเหตุ");
        } else if(topWea.includes("clear")){
          reasons.push("ส่วนใหญ่เกิดในอากาศปลอดโปร่ง → มักเกี่ยวกับพฤติกรรมผู้ขับ (ความเร็ว/ประมาท) มากกว่าอากาศ");
        }

        if(topLight.some(x=>x.includes("dark"))) reasons.push("เกิดช่วงแสงน้อย/กลางคืน → ทัศนวิสัยต่ำ/ความล้า/แสงสว่างถนนไม่พอ");

        if(!reasons.length) reasons.push("ควรตรวจสอบปัจจัยร่วม: ปริมาณจราจร จุดตัดทางแยก สภาพถนน และพฤติกรรมการขับขี่");
        return reasons;
      }

      let latestFiltered = [];
      let latestFilterObj = null;

      function update(){
        const f = readFilters();
        latestFilterObj = f;
        let filtered = window.CrashData.applyFilters(rows, f);
        filtered = applySearch(filtered, f.search);
        latestFiltered = filtered;

        $("#kpiFiltered").textContent = window.CrashData.fmt(filtered.length);

        const topArea = window.CrashData.topNFromMap(window.CrashData.groupCount(filtered, "municipality"), 1)[0];
        $("#kpiTopArea").textContent = topArea ? `${topArea[0]} (${window.CrashData.fmt(topArea[1])})` : "-";

        const topCol = window.CrashData.topNFromMap(window.CrashData.groupCount(filtered, "collisionType"), 1)[0];
        $("#kpiTopCollision").textContent = topCol ? `${topCol[0]} (${window.CrashData.fmt(topCol[1])})` : "-";

        const topHour = window.CrashData.topNFromMap(window.CrashData.groupCount(filtered, "crashHour"), 1)[0];
        $("#kpiTopHour").textContent = topHour ? `${topHour[0]} นาฬิกา (${window.CrashData.fmt(topHour[1])})` : "-";

        // month line
        const monthMap = new Map(); for(let m=1;m<=12;m++) monthMap.set(String(m),0);
        for(const r of filtered){ const m=r.crashMonth; if(Number.isFinite(m)) monthMap.set(String(m),(monthMap.get(String(m))||0)+1); }
        chMonth.data.labels = Array.from(monthMap.keys()).map(m => "เดือน " + m);
        chMonth.data.datasets[0].data = Array.from(monthMap.values());
        const cM = colorSet(1);
        chMonth.data.datasets[0].borderColor = cM.border[0];
        chMonth.data.datasets[0].backgroundColor = cM.bg[0];
        chMonth.update();

        // hour bar
        const hourMap = new Map(); for(let h=0;h<=23;h++) hourMap.set(String(h),0);
        for(const r of filtered){ const h=r.crashHour; if(Number.isFinite(h)) hourMap.set(String(h),(hourMap.get(String(h))||0)+1); }
        chHour.data.labels = Array.from(hourMap.keys());
        chHour.data.datasets[0].data = Array.from(hourMap.values());
        const cH = colorSet(24);
        chHour.data.datasets[0].backgroundColor = cH.bg;
        chHour.data.datasets[0].borderColor = cH.border;
        chHour.update();

        // collision doughnut top8
        const colTop = topWithOther(window.CrashData.groupCount(filtered, "collisionType"), 7);
        chCollision.data.labels = colTop.map(x => th("collisionType", x[0]));
        chCollision.data.datasets[0].data = colTop.map(x => x[1]);
        const cC = colorSet(colTop.length);
        chCollision.data.datasets[0].backgroundColor = cC.bg;
        chCollision.data.datasets[0].borderColor = cC.border;
        chCollision.update();

        // weather bar top10
        const wTop = window.CrashData.topNFromMap(window.CrashData.groupCount(filtered, "weather"), 10);
        chWeather.data.labels = wTop.map(x => th("weather", x[0]));
        chWeather.data.datasets[0].data = wTop.map(x => x[1]);
        const cW = colorSet(wTop.length);
        chWeather.data.datasets[0].backgroundColor = cW.bg;
        chWeather.data.datasets[0].borderColor = cW.border;
        chWeather.update();

        // injury pie top8
        const iTop = topWithOther(window.CrashData.groupCount(filtered, "injurySeverity"), 7);
        chInjury.data.labels = iTop.map(x => th("injurySeverity", x[0]));
        chInjury.data.datasets[0].data = iTop.map(x => x[1]);
        const cI = colorSet(iTop.length);
        chInjury.data.datasets[0].backgroundColor = cI.bg;
        chInjury.data.datasets[0].borderColor = cI.border;
        chInjury.update();

        updateMap(filtered);

        // table sample
        const tbody = document.getElementById("tblSample");
        const sample = filtered.slice(0,200);
        tbody.innerHTML = sample.map(r => `
          <tr>
            <td>${r.crashDateTime || (r.crashDate + " " + r.crashTime)}</td>
            <td>${r.municipality || "-"}</td>
            <td>${r.roadName || "-"}</td>
            <td>${r.crossStreetName || "-"}</td>
            <td>${r.collisionType ? th("collisionType", r.collisionType) : "-"}</td>
            <td>${r.weather ? th("weather", r.weather) : "-"}</td>
            <td>${r.injurySeverity ? th("injurySeverity", r.injurySeverity) : "-"}</td>
            <td>${(r.speedLimit ?? "") !== "" ? r.speedLimit : "-"}</td>
          </tr>
        `).join("");
      }

      function pickTopAreas(rowsForReport, n=3){
        const counts = CrashData.groupCount(rowsForReport, "municipality");
        const arr = Array.from(counts.entries())
          .filter(([k,v]) => k && String(k).trim() !== "")
          .sort((a,b)=>b[1]-a[1]);

        const hasNonUnknown = arr.some(([k,_]) => String(k).toLowerCase() !== "unknown");
        const filtered = hasNonUnknown ? arr.filter(([k,_]) => String(k).toLowerCase() !== "unknown") : arr;
        return filtered.slice(0, n);
      }

      function exportWordReport(rowsForReport){
        const total = rowsForReport.length;
        if(!total){ alert("ไม่มีข้อมูลในตัวกรองปัจจุบัน"); return; }

        const topAreas = pickTopAreas(rowsForReport, 3);
        const now = new Date();
        const dateStr = now.toLocaleString("th-TH");
        const filterText = filtersSummary(latestFilterObj || readFilters());

        // ทำให้แน่ใจว่าไม่มีตัวอักษร "<\/script>" ปรากฏตรง ๆ ในสตริง (กันสคริปต์หลุด)
        const safe = (s) => String(s).replace(/<\//g, "<\/");

        let html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>รายงานสรุปการเกิดอุบัติเหตุ</title>
<style>
  @page { size: A4; margin: 2.0cm; }
  body{ font-family:'TH SarabunPSK','TH Sarabun New','Sarabun',serif; font-size:14pt; }
  h1{ font-size:28pt; margin:0 0 10pt; }
  h2{ font-size:20pt; margin:18pt 0 8pt; }
  h3{ font-size:18pt; margin:14pt 0 6pt; }
  p{ margin: 0 0 8pt; line-height:1.45; }
  ul{ margin: 0 0 8pt 18pt; }
  li{ margin: 0 0 6pt; }
  table{ width:100%; border-collapse:collapse; margin-top:8pt; }
  th,td{ border:1px solid #666; padding:8pt; vertical-align:top; }
  th{ background:#f2f2f2; }
  .muted{ color:#444; }
  .chip{ display:inline-block; padding:2pt 8pt; border:1px solid #999; border-radius:999px; margin:0 6pt 6pt 0; font-size:13pt; }
  .pagebreak{ page-break-before: always; }
  table{ page-break-inside: avoid; }
  tr{ page-break-inside: avoid; }
</style>
</head>
<body>
<h1>รายงานสรุปการเกิดอุบัติเหตุ (ตามตัวกรอง)</h1>
<p class="muted">สร้างรายงาน ณ ${safe(dateStr)}</p>

<h2>ตัวกรองที่ใช้</h2>
<p><span class="chip">${safe(filterText)}</span></p>

<p>จำนวนข้อมูลที่นำมาวิเคราะห์: <b>${total.toLocaleString("th-TH")}</b> รายการ</p>
`;

        // KPI รวม
        const topArea = topFor(rowsForReport, "municipality", 1)[0];
        const topCol  = topFor(rowsForReport, "collisionType", 1)[0];
        const topHour = topFor(rowsForReport, "crashHour", 1)[0];

        html += `<h2>สรุปภาพรวม</h2>
<ul>
  <li>พื้นที่ที่เกิดมากสุด: <b>${safe(topArea ? topArea[0] : "-")}</b> (${(topArea ? topArea[1] : 0).toLocaleString("th-TH")} ครั้ง)</li>
  <li>ประเภทการชนที่พบบ่อย: <b>${safe(topCol ? th("collisionType", topCol[0]) : "-")}</b> (${(topCol ? topCol[1] : 0).toLocaleString("th-TH")} ครั้ง)</li>
  <li>ชั่วโมงที่เกิดมากสุด: <b>${safe(topHour ? topHour[0] : "-")}</b> (${(topHour ? topHour[1] : 0).toLocaleString("th-TH")} ครั้ง)</li>
</ul>`;

        html += `<h2>3 อันดับพื้นที่ที่เกิดอุบัติเหตุมากที่สุด</h2>
<table>
<thead><tr><th style="width:6%;">อันดับ</th><th style="width:34%;">พื้นที่ (municipality)</th><th style="width:16%;">จำนวน (ครั้ง)</th><th>ข้อมูลเด่น</th></tr></thead><tbody>`;

        topAreas.forEach(([area, cnt], idx) => {
          const areaRows = rowsForReport.filter(r => r.municipality === area);
          const w1 = topFor(areaRows, "weather", 1)[0];
          const c1 = topFor(areaRows, "collisionType", 1)[0];
          const i1 = topFor(areaRows, "injurySeverity", 1)[0];
                    const w = w1 ? `${safe(th("weather", w1[0]))} (${w1[1].toLocaleString("th-TH")})` : "-";
                    const c = c1 ? `${safe(th("collisionType", c1[0]))} (${c1[1].toLocaleString("th-TH")})` : "-";
                    const i = i1 ? `${safe(th("injurySeverity", i1[0]))} (${i1[1].toLocaleString("th-TH")})` : "-";
          html += `<tr>
<td>${idx+1}</td>
<td><b>${safe(area)}</b></td>
<td>${cnt.toLocaleString("th-TH")}</td>
<td>
<b>สภาพอากาศที่พบบ่อย:</b> ${w || "-"}<br/>
<b>ประเภทการชนที่พบบ่อย:</b> ${c || "-"}<br/>
<b>ความรุนแรงการบาดเจ็บที่พบบ่อย:</b> ${i || "-"}
</td>
</tr>`;
        });

        html += `</tbody></table>`;

        html += `<h2 class="pagebreak">วิเคราะห์เชิงเหตุผล (สาเหตุที่เป็นไปได้)</h2>`;
        topAreas.forEach(([area, cnt], idx) => {
          const areaRows = rowsForReport.filter(r => r.municipality === area);
          const reasons = inferReasons(areaRows);
                    const topWeatherRaw = topFor(areaRows, "weather", 1)[0]?.[0] ?? "-";
          const topWeather = topWeatherRaw ? th("weather", topWeatherRaw) : "-";
          html += `<h3>${idx+1}) ${safe(area)} (${cnt.toLocaleString("th-TH")} ครั้ง)</h3>
<p><b>สภาพอากาศหลัก:</b> ${safe(topWeather)}</p>
<ul>${reasons.map(r=>`<li>${safe(r)}</li>`).join("")}</ul>
<p class="muted">ข้อเสนอแนะ: ปรับปรุงจุดเสี่ยง ป้ายเตือน/จำกัดความเร็ว และรณรงค์การเว้นระยะห่าง</p>`;
        });

        html += `</body></html>`;

        const blob = new Blob([html], { type: "application/msword;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "รายงานสรุปอุบัติเหตุ_ตามตัวกรอง.doc";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }

      ["#fYear","#fMonth","#fHour","#fMunicipality","#fCollision","#fWeather","#fInjury"].forEach(sel => $(sel).addEventListener("change", update));
      $("#fSearch").addEventListener("input", () => { clearTimeout(window.__searchTimer); window.__searchTimer=setTimeout(update,250); });
      $("#btnReset").addEventListener("click", () => {
        ["#fYear","#fMonth","#fHour","#fMunicipality","#fCollision","#fWeather","#fInjury"].forEach(sel => $(sel).value = "");
        $("#fSearch").value = "";
        update();
        if(window.showToast) showToast("ล้างตัวกรองแล้ว");
      });

      document.getElementById("btnWord").addEventListener("click", () => {
        exportWordReport(latestFiltered && latestFiltered.length ? latestFiltered : rows);
      });

      errBox.style.display = "none";
      update();

    } catch (e) {
      showErr(e);
    }
  })();
