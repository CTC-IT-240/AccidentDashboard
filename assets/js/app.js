
// assets/js/app.js
// Load CSV -> window.CrashData.rows (array of objects) + helpers
(() => {
  const DATA_PATH = "assets/data/crash_reports_datetime_split.csv";

  const pretty = {
    crashYear: "ปี",
    crashMonth: "เดือน",
    crashHour: "ชั่วโมง",
    municipality: "พื้นที่/เมือง",
    collisionType: "ประเภทการชน",
    weather: "สภาพอากาศ",
    surfaceCondition: "สภาพพื้นผิวถนน",
    light: "สภาพแสง",
    trafficControl: "สัญญาณ/ป้ายจราจร",
    injurySeverity: "ความรุนแรงการบาดเจ็บ",
    driverAtFault: "คนขับผิด",
    driverSubstanceAbuse: "แอลกอฮอล์/สารเสพติด (คนขับ)",
    speedLimit: "จำกัดความเร็ว",
    routeType: "ประเภทเส้นทาง",
    vehicleBodyType: "ประเภทรถ",
    vehicleMovement: "การเคลื่อนที่รถ",
    vehicleGoingDir: "ทิศทางรถ",
    driversLicenseState: "รัฐใบขับขี่",
    agencyName: "หน่วยงานที่รายงาน"
  };

  function normalizeValue(v){
    if(v === null || v === undefined) return "";
    const s = String(v).trim();
    if(!s) return "";
    if(s.toLowerCase() === "nan") return "";
    return s;
  }

  function toInt(v){
    const n = parseInt(String(v).replace(/[^\d-]/g,""), 10);
    return Number.isFinite(n) ? n : null;
  }

  function load(){
    return fetch(DATA_PATH)
      .then(r => r.text())
      .then(csv => new Promise((resolve) => {
        Papa.parse(csv, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: false,
          complete: (res) => {
            const rows = (res.data || []).map(r => {
              // normalize key values we use for charts
              r.crashYear = toInt(r.crashYear);
              r.crashMonth = toInt(r.crashMonth);
              r.crashHour = toInt(r.crashHour);
              r.speedLimit = toInt(r.speedLimit);
              r.latitude = r.latitude !== undefined ? parseFloat(r.latitude) : null;
              r.longitude = r.longitude !== undefined ? parseFloat(r.longitude) : null;
              // clean strings
              for(const k of Object.keys(r)){
                if(typeof r[k] === "string") r[k] = normalizeValue(r[k]);
              }
              return r;
            });
            resolve(rows);
          }
        });
      }));
  }

  function uniqSorted(rows, key){
    const set = new Set();
    for(const r of rows){
      const v = r[key];
      if(v === null || v === undefined || v === "") continue;
      set.add(v);
    }
    const arr = Array.from(set);
    // numeric sort if numbers
    if(arr.length && typeof arr[0] === "number"){
      return arr.sort((a,b)=>a-b);
    }
    return arr.sort((a,b)=>String(a).localeCompare(String(b)));
  }

  function groupCount(rows, key){
    const m = new Map();
    for(const r of rows){
      const v = r[key] ?? "";
      const k = (v === "" || v === null || v === undefined) ? "(ไม่ระบุ)" : String(v);
      m.set(k, (m.get(k)||0) + 1);
    }
    return m;
  }

  function topNFromMap(map, n=10){
    const arr = Array.from(map.entries()).sort((a,b)=>b[1]-a[1]);
    return arr.slice(0,n);
  }

  function applyFilters(rows, f){
    return rows.filter(r => {
      if(f.year && r.crashYear !== f.year) return false;
      if(f.month && r.crashMonth !== f.month) return false;
      if(f.hour !== null && f.hour !== undefined && f.hour !== "" && r.crashHour !== f.hour) return false;
      if(f.municipality && String(r.municipality) !== f.municipality) return false;
      if(f.collisionType && String(r.collisionType) !== f.collisionType) return false;
      if(f.weather && String(r.weather) !== f.weather) return false;
      if(f.injurySeverity && String(r.injurySeverity) !== f.injurySeverity) return false;
      return true;
    });
  }

  function fmt(n){
    return (n ?? 0).toLocaleString("th-TH");
  }

  window.CrashData = {
    pretty, load, uniqSorted, groupCount, topNFromMap, applyFilters, fmt
  };
})();
