(function (globalScope) {
  "use strict";

  var BASE_EA_KJ = 56.0;
  var PRE_EXPONENTIAL = 400000;
  var GAS_CONSTANT = 8.314;
  var REACTION_TIME_S = 120;

  var PRESETS = {
    optimal: {
      label: "표준 최적 에멀젼",
      concentration: 1.5,
      particleSize: 120,
      dispersion: 88,
      ph: 5.5,
      surfactant: 1.5,
      deltaEa: 16,
      temperature: 32,
      storageDays: 30,
      oxygen: 25
    },
    aggregated: {
      label: "재응집(Restacking) 불량",
      concentration: 1.5,
      particleSize: 120,
      dispersion: 25,
      ph: 5.5,
      surfactant: 0.2,
      deltaEa: 16,
      temperature: 32,
      storageDays: 60,
      oxygen: 25
    },
    acidic_iep: {
      label: "강산성 등전점(IEP) 붕괴",
      concentration: 1.8,
      particleSize: 120,
      dispersion: 85,
      ph: 3.1,
      surfactant: 0.3,
      deltaEa: 16,
      temperature: 32,
      storageDays: 30,
      oxygen: 25
    },
    thermal_ox: {
      label: "고온·개방 용기 산화 열화",
      concentration: 1.5,
      particleSize: 60,
      dispersion: 88,
      ph: 7.8,
      surfactant: 0.5,
      deltaEa: 16,
      temperature: 55,
      storageDays: 90,
      oxygen: 90
    },
    overdose_visc: {
      label: "고농도·과잉 계면활성제 점도 폭주",
      concentration: 4.5,
      particleSize: 240,
      dispersion: 45,
      ph: 5.5,
      surfactant: 4.8,
      deltaEa: 16,
      temperature: 32,
      storageDays: 30,
      oxygen: 25
    }
  };

  var RANGES = {
    concentration: { min: 0.1, max: 5.0, fallback: PRESETS.optimal.concentration, unit: "wt%", label: "MXene 농도 C" },
    particleSize: { min: 40, max: 500, fallback: PRESETS.optimal.particleSize, unit: "nm", label: "평균 박편 크기 d_p" },
    dispersion: { min: 0, max: 100, fallback: PRESETS.optimal.dispersion, unit: "%", label: "초기 분산도 D₀" },
    ph: { min: 3.0, max: 9.0, fallback: PRESETS.optimal.ph, unit: "", label: "제형 pH" },
    surfactant: { min: 0.0, max: 5.0, fallback: PRESETS.optimal.surfactant, unit: "wt%", label: "분산제·표면개질" },
    deltaEa: { min: 0, max: 28, fallback: PRESETS.optimal.deltaEa, unit: "kJ/mol", label: "최대 ΔE_a 잠재력" },
    temperature: { min: 10, max: 80, fallback: PRESETS.optimal.temperature, unit: "°C", label: "온도 T" },
    storageDays: { min: 0, max: 180, fallback: PRESETS.optimal.storageDays, unit: "일", label: "유통 보관 기간" },
    oxygen: { min: 0, max: 100, fallback: PRESETS.optimal.oxygen, unit: "%", label: "용존 산소·포장 노출" }
  };

  var INQUIRY_TASKS = [
    {
      id: "inq-01",
      subject: "화학",
      unit: "반응 속도와 유효 충돌",
      title: "01. 같은 농도에서 박편 크기와 분산도가 유효 표면적에 미치는 영향",
      question: "질량 농도(C)가 같을 때 초기 분산도 D₀=30%와 90%, 그리고 박편 크기 60 nm와 300 nm는 유효 표면적 A_eff와 반응 속도 k를 어떻게 바꾸는가?",
      guide: "시뮬레이터에서 농도 1.5 wt%를 고정한 채 분산도(30% vs 90%)와 입자 크기를 바꿔 보며 A_eff와 k 변화를 비교하세요.",
      pane: "pane-dispersion",
      patch: { concentration: 1.5, particleSize: 80, dispersion: 90, ph: 5.5, surfactant: 1.5, temperature: 32, storageDays: 10, oxygen: 20 }
    },
    {
      id: "inq-02",
      subject: "화학",
      unit: "산-염기 평형과 표면 전하",
      title: "02. 제형 pH와 등전점(IEP) 붕괴가 콜로이드 안정성에 미치는 임계점 찾기",
      question: "pH가 5.5에서 3.1로 낮아질 때 제타 전위 |ζ_eff|가 어떻게 변하며, 왜 분산도 유지가 무너지는가?",
      guide: "pH를 7.0 → 5.5 → 4.0 → 3.1 순서로 내리면서 |ζ_eff|, D_eff, QC 판정과 바이알 침전 상태를 기록하세요.",
      pane: "pane-dispersion",
      patch: { concentration: 1.8, particleSize: 120, dispersion: 85, ph: 3.1, surfactant: 0.3, temperature: 32, storageDays: 30, oxygen: 25 }
    },
    {
      id: "inq-03",
      subject: "물질과 에너지",
      unit: "분자 간 상호작용과 계면 현상",
      title: "03. 분산제(계면활성제) 적정량과 과잉 투입 시 활성면 차폐 딜레마",
      question: "분산제 함량을 0 wt%에서 5.0 wt%까지 늘리면 제타·입체 안정성과 항산화 효율이 계속 커지는가, 아니면 역전 구간이 생기는가?",
      guide: "분산제를 0.2 → 1.5 → 4.8 wt%로 바꾸며 |ζ_eff|, 점도(QC 탭), A_eff 차폐 손실의 균형점을 찾으세요.",
      pane: "pane-dispersion",
      patch: { concentration: 2.5, particleSize: 120, dispersion: 80, ph: 5.5, surfactant: 4.5, temperature: 32, storageDays: 30, oxygen: 25 }
    },
    {
      id: "inq-04",
      subject: "화학 반응의 세계",
      unit: "촉매와 활성화 에너지",
      title: "04. 활성화 에너지 E_a 감소량이 반응 속도 상수 k에 미치는 지수적 효과",
      question: "반응경로 에너지 다이어그램에서 ΔE_a가 0 → 16 kJ/mol로 적용될 때 k는 몇 배나 증가하며, 왜 선형이 아니라 지수적으로 변하는가?",
      guide: "고분산(D₀=90%)과 응집(D₀=25%) 조건으로 A/B 실험을 실행해 반응경로 SVG와 k 감소율을 비교하세요.",
      pane: "pane-kinetics",
      patch: { concentration: 1.5, particleSize: 120, dispersion: 88, ph: 5.5, surfactant: 1.5, deltaEa: 22, temperature: 32, storageDays: 15, oxygen: 20 }
    },
    {
      id: "inq-05",
      subject: "화학 반응의 세계",
      unit: "아레니우스 식과 반응 속도",
      title: "05. 온도 트레이드오프 곡선으로 찾는 속도-평형-산화 최적점",
      question: "온도 T를 10°C에서 80°C로 높일 때 반응 속도 k는 계속 증가하는데, 왜 공정 효율 그래프는 종형(Bell-shaped) 곡선을 그리는가?",
      guide: "차트 상단의 '온도 트레이드오프' 탭을 켜고 온도 T를 20°C → 38°C → 70°C로 옮기며 전환율과 평형·산화 보정 곡선을 해석하세요.",
      pane: "pane-kinetics",
      patch: { concentration: 1.5, particleSize: 120, dispersion: 88, ph: 5.5, surfactant: 1.5, deltaEa: 16, temperature: 36, storageDays: 45, oxygen: 35 }
    },
    {
      id: "inq-06",
      subject: "화학 반응의 세계",
      unit: "산화-환원 반응과 화학 변화",
      title: "06. Ti₃C₂Tₓ 수계 산화(TiO₂ 변질)에 미치는 용존 산소와 보관 온도의 영향",
      question: "에어리스 용기(산소 노출 10%)와 개방형 단지 용기(산소 노출 90%)에서 90일 보관 후 비산화 잔존율과 항산화 효율은 얼마나 벌어지는가?",
      guide: "보관 기간 90일에서 용존 산소를 90% → 10%로 바꾼 뒤 시뮬레이터 캔버스 입자 색상과 QC 탭 색도 바이알을 비교하세요.",
      pane: "pane-kinetics",
      patch: { concentration: 1.5, particleSize: 80, dispersion: 88, ph: 7.4, surfactant: 0.6, deltaEa: 16, temperature: 45, storageDays: 90, oxygen: 90 }
    },
    {
      id: "inq-07",
      subject: "물질과 에너지",
      unit: "입자 크기와 표면 반응성",
      title: "07. 나노 박편 크기(40 nm vs 400 nm)의 양면성: 초기 활성 vs 장기 산화 안정성",
      question: "박편이 작을수록 초기 유효 표면적은 크지만, 장기 보관 시 가장자리 산화 열화가 빨라지는 이유를 수치로 입증할 수 있는가?",
      guide: "보관 120일·산소 50% 조건에서 박편 크기를 45 nm와 320 nm로 번갈아 적용해 초기(0일)와 120일 후 효율 역전을 확인하세요.",
      pane: "pane-dispersion",
      patch: { concentration: 1.5, particleSize: 45, dispersion: 88, ph: 5.8, surfactant: 1.0, deltaEa: 16, temperature: 35, storageDays: 120, oxygen: 50 }
    },
    {
      id: "inq-08",
      subject: "화학",
      unit: "화학 평형과 가역 반응",
      title: "08. 발열 항산화 반응의 르샤틀리에 평형 이동과 피부 온도(32°C) 제형 설계",
      question: "발열 반응에서 고온이 정반응 전환 속도에는 유리하지만 최종 평형 수득률에는 불리한 이유를 피부 적용 온도(32~37°C)와 연결해 설명하세요.",
      guide: "온도를 32°C(피부 도포 환경)와 65°C(고온 가혹)로 비교하며 평형 보정 계수와 효율 차이를 확인하세요.",
      pane: "pane-kinetics",
      patch: { concentration: 1.5, particleSize: 120, dispersion: 90, ph: 5.5, surfactant: 1.5, deltaEa: 16, temperature: 65, storageDays: 30, oxygen: 25 }
    },
    {
      id: "inq-09",
      subject: "물질과 에너지",
      unit: "유변학과 콜로이드 침강",
      title: "09. 농도 증가에 따른 유효 표면적 포화와 점도 폭주·침강 위험 분석",
      question: "MXene 농도를 1.5 wt%에서 4.5 wt%로 3배 높이면 항산화 효율도 3배 커지는가? 유변학 QC 점도와 침강 위험은 어떻게 변하는가?",
      guide: "농도 4.5 wt% 조건을 적용한 뒤 QC 분석실 탭에서 점도(cP)와 유효 응집 입도, 침강 위험(%)을 점검하세요.",
      pane: "pane-dispersion",
      patch: { concentration: 4.5, particleSize: 200, dispersion: 55, ph: 5.5, surfactant: 3.5, deltaEa: 16, temperature: 32, storageDays: 45, oxygen: 25 }
    },
    {
      id: "inq-10",
      subject: "화학 반응의 세계",
      unit: "실생활 응용 및 지속 가능 화학공학",
      title: "10. 5개 QC 기준을 모두 통과하는 최적 화장품 에멀젼 배합 및 포장 공학 설계",
      question: "원가(농도·분산제), 항산화 효율(≥70%), 제타 안정성(≥30 mV), 산화 잔존율(≥90%), 피부 친화 pH(4.5~6.5)를 모두 만족하는 최적 조건을 도출하세요.",
      guide: "QC 분석실 탭의 5항목 성적서를 확인하면서 최소한의 MXene 농도로 '출하 적합(5/5 PASS)'을 달성하는 조건을 탐색하세요.",
      pane: "pane-dispersion",
      patch: { concentration: 1.2, particleSize: 110, dispersion: 90, ph: 5.4, surfactant: 1.4, deltaEa: 16, temperature: 28, storageDays: 60, oxygen: 15 }
    }
  ];

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function calculateModel(state) {
    var concentration = clamp(Number(state.concentration), 0.1, 5.0);
    var particleSize = clamp(Number(state.particleSize), 40, 500);
    var dispersion = clamp(Number(state.dispersion), 0, 100);
    var ph = clamp(Number(state.ph), 3.0, 9.0);
    var surfactant = clamp(Number(state.surfactant), 0.0, 5.0);
    var deltaEa = clamp(Number(state.deltaEa), 0, 28);
    var temperature = clamp(Number(state.temperature), 10, 80);
    var storageDays = clamp(Number(state.storageDays), 0, 180);
    var oxygen = clamp(Number(state.oxygen), 0, 100);

    // 1. Zeta Potential & Steric Stabilization
    var zetaElec = -46 * (1 - Math.exp(-0.62 * Math.max(0, ph - 2.6)));
    var crowdFactor = Math.max(0.72, 1 - Math.max(0, concentration - 2.0) * 0.08);
    var zetaPotential = zetaElec * crowdFactor;
    var stericBonus = 14 * (1 - Math.exp(-0.95 * surfactant));
    var effectiveZetaAbs = Math.abs(zetaPotential) + stericBonus;

    // 2. Aqueous Oxidation Degradation (Ti3C2Tx -> TiO2)
    var kelvin = temperature + 273.15;
    var fTemp = Math.exp((45000 / GAS_CONSTANT) * (1 / 298.15 - 1 / kelvin));
    var fPhOx = 1 + 0.55 * Math.pow(Math.max(0, ph - 7.0), 2);
    var fEdge = Math.sqrt(120 / particleSize);
    var fShield = 1 - 0.58 * (1 - Math.exp(-0.85 * surfactant));
    var kOx = 0.0022 * fTemp * fPhOx * fEdge * fShield * (0.15 + 0.85 * (oxygen / 100));
    var intactRatio = Math.exp(-kOx * storageDays);
    var oxidationPct = (1 - intactRatio) * 100;
    var intactPct = intactRatio * 100;

    // 3. Effective Dispersion (time-dependent restacking)
    var stabilityScore = clamp((effectiveZetaAbs - 12) / 36, 0, 1);
    var kAgg = 0.018 * Math.pow(1 - stabilityScore, 1.6) * (0.6 + 0.35 * concentration);
    var retention = Math.exp(-kAgg * storageDays);
    var instantPenalty = 1 - 0.45 * Math.max(0, (25 - effectiveZetaAbs) / 25);
    var effectiveDispersion = clamp(dispersion * instantPenalty * retention, 0, 100);
    var dispersionRatio = effectiveDispersion / 100;
    var aggregationIndex = 1 - dispersionRatio;

    // 4. Effective Surface Area (m^2 / L)
    var baseSurfaceArea = 0.18 + (concentration * 9.8) / Math.sqrt(particleSize);
    var dispersionBoost = 0.22 + Math.pow(dispersionRatio, 1.7) * 3.6;
    var aggregationPenalty = 1 - Math.pow(1 - dispersionRatio, 2) * 0.76;
    var surfactantMask = 1 - 0.18 * Math.max(0, surfactant - 2.5) / 2.5;
    var surfaceArea = Math.max(0.10, baseSurfaceArea * dispersionBoost * aggregationPenalty * intactRatio * surfactantMask);
    var idealSurface = Math.max(0.10, baseSurfaceArea * (0.22 + 3.6));
    var surfaceLoss = clamp(((idealSurface - surfaceArea) / idealSurface) * 100, 0, 100);

    // 5. Catalyst Kinetics & Antioxidant Efficiency
    var surfaceContribution = (1.22 * surfaceArea) / (surfaceArea + 1.2);
    var activationDrop = deltaEa * Math.pow(dispersionRatio, 1.15) * surfaceContribution * intactRatio;
    var activationEnergy = Math.max(24.0, BASE_EA_KJ - activationDrop);
    var rateConstant = PRE_EXPONENTIAL * Math.exp(-(activationEnergy * 1000) / (GAS_CONSTANT * kelvin));
    var conversion = 1 - Math.exp(-rateConstant * REACTION_TIME_S);
    var equilibriumFactor = clamp(
      0.90 - Math.max(0, temperature - 30) * 0.0065 + Math.max(0, 30 - temperature) * 0.001 + (dispersionRatio - 0.5) * 0.10,
      0.40,
      0.98
    );
    var processEfficiency = clamp(conversion * equilibriumFactor * 100, 0, 99.2);

    // 6. Rheology, Effective Aggregated Diameter & Sedimentation
    var viscosity = 850 * (1 + 0.22 * concentration + 0.14 * surfactant) * (1 + 1.65 * Math.pow(aggregationIndex, 2) * (0.5 + 0.35 * concentration));
    var effectiveDiameter = particleSize * (1 + 5.5 * Math.pow(aggregationIndex, 1.8));
    var sedimentationRisk = clamp(((Math.pow(effectiveDiameter / 120, 2) * (1200 / viscosity) * (1 + storageDays / 45)) / 8) * 100, 0, 100);

    // 7. 5-item Cosmetic QC Verdict
    var qcItems = [
      {
        id: "zeta",
        name: "콜로이드 안정성 |ζ_eff|",
        spec: "≥ 30.0 mV",
        measured: effectiveZetaAbs.toFixed(1) + " mV",
        status: effectiveZetaAbs >= 30 ? "pass" : effectiveZetaAbs >= 20 ? "warn" : "fail",
        note: effectiveZetaAbs >= 30 ? "반발력 충분" : effectiveZetaAbs >= 20 ? "재응집 주의" : "등전점 응집 위험"
      },
      {
        id: "oxidation",
        name: "MXene 비산화 잔존율",
        spec: "≥ 90.0 %",
        measured: intactPct.toFixed(1) + " %",
        status: intactPct >= 90 ? "pass" : intactPct >= 78 ? "warn" : "fail",
        note: intactPct >= 90 ? "청록 박편 유지" : intactPct >= 78 ? "초기 산화 진행" : "TiO₂ 변색·열화"
      },
      {
        id: "efficiency",
        name: "항산화 공정 효율 (120s)",
        spec: "≥ 70.0 %",
        measured: processEfficiency.toFixed(1) + " %",
        status: processEfficiency >= 70 ? "pass" : processEfficiency >= 45 ? "warn" : "fail",
        note: processEfficiency >= 70 ? "활성 기준 충족" : processEfficiency >= 45 ? "촉매 활성 부족" : "항산화 효능 미달"
      },
      {
        id: "rheology",
        name: "점도 · 침강 안정성",
        spec: "800~3,500 cP / <35%",
        measured: Math.round(viscosity) + " cP / " + sedimentationRisk.toFixed(1) + "%",
        status: (viscosity >= 800 && viscosity <= 3500 && sedimentationRisk < 35)
          ? "pass"
          : (viscosity <= 4500 && sedimentationRisk < 60) ? "warn" : "fail",
        note: viscosity > 3500 ? "점도 폭주(사용감 저하)" : sedimentationRisk >= 35 ? "층분리·침강 위험" : "발림성 양호"
      },
      {
        id: "ph",
        name: "피부 친화 제형 pH",
        spec: "4.5 ~ 6.5",
        measured: "pH " + ph.toFixed(1),
        status: (ph >= 4.5 && ph <= 6.5) ? "pass" : (ph >= 4.0 && ph <= 7.5) ? "warn" : "fail",
        note: ph < 4.5 ? "산성 자극/응집" : ph > 6.5 ? "알칼리 산화 가속" : "피부 약산성 적합"
      }
    ];

    var passCount = qcItems.filter(function (item) { return item.status === "pass"; }).length;
    var failCount = qcItems.filter(function (item) { return item.status === "fail"; }).length;
    var overallStatus = passCount === qcItems.length ? "approved" : failCount === 0 ? "conditional" : "rejected";

    return {
      zetaPotential: zetaPotential,
      stericBonus: stericBonus,
      effectiveZetaAbs: effectiveZetaAbs,
      oxidationPct: oxidationPct,
      intactPct: intactPct,
      intactRatio: intactRatio,
      effectiveDispersion: effectiveDispersion,
      aggregationIndex: aggregationIndex,
      surfaceArea: surfaceArea,
      surfaceLoss: surfaceLoss,
      activationDrop: activationDrop,
      activationEnergy: activationEnergy,
      rateConstant: rateConstant,
      conversion: conversion,
      equilibriumFactor: equilibriumFactor,
      processEfficiency: processEfficiency,
      viscosity: viscosity,
      effectiveDiameter: effectiveDiameter,
      sedimentationRisk: sedimentationRisk,
      qcItems: qcItems,
      passCount: passCount,
      failCount: failCount,
      overallStatus: overallStatus
    };
  }

  var exported = {
    BASE_EA_KJ: BASE_EA_KJ,
    REACTION_TIME_S: REACTION_TIME_S,
    PRESETS: PRESETS,
    RANGES: RANGES,
    INQUIRY_TASKS: INQUIRY_TASKS,
    calculateModel: calculateModel
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  }
  if (globalScope) {
    globalScope.MxeneSim = exported;
  }

  if (typeof document === "undefined") {
    return;
  }

  // ===== Browser UI Controller =====
  var inputs = Array.prototype.slice.call(document.querySelectorAll("[data-key]"));
  var canvas = document.getElementById("particleCanvas");
  var ctx = canvas.getContext("2d");
  var presetSelect = document.getElementById("presetSelect");
  var inputNotice = document.getElementById("inputNotice");
  var resultBody = document.getElementById("resultBody");
  var reportBody = document.getElementById("reportBody");

  var experiments = { dispersed: null, aggregated: null };
  var selectedScenario = "dispersed";
  var chartMode = "conversion";
  var activePfdStep = 1;
  var activeInquiryFilter = "전체";
  var particles = [];
  var rosSeeds = [];
  var animFrame = 0;
  var rafId = null;
  var runAnimId = null;
  var isRunningExperiment = false;
  var lastState = null;
  var lastResult = null;
  var lastCanvasDrawMs = 0;

  function formatRate(val) {
    if (val >= 0.01) {
      return val.toFixed(4);
    }
    return Number(val).toExponential(2);
  }

  function formatDelta(val, digits, unit) {
    var sign = val > 0 ? "+" : "";
    return sign + val.toFixed(digits) + (unit ? " " + unit : "");
  }

  function showNotice(msg) {
    if (!msg) {
      inputNotice.textContent = "";
      inputNotice.classList.add("hidden");
      return;
    }
    inputNotice.textContent = msg;
    inputNotice.classList.remove("hidden");
  }

  function sanitizeValue(key, raw, strict) {
    var spec = RANGES[key];
    var num = Number(raw);
    if (raw === "" || !Number.isFinite(num)) {
      return strict ? { value: spec.fallback, corrected: true, reason: spec.label + " 값이 올바르지 않아 기본값으로 복원했습니다." } : null;
    }
    if (num < spec.min || num > spec.max) {
      var clamped = clamp(num, spec.min, spec.max);
      if (strict) {
        return {
          value: clamped,
          corrected: true,
          reason: spec.label + " 범위(" + spec.min + "~" + spec.max + (spec.unit ? " " + spec.unit : "") + ")로 보정했습니다."
        };
      }
      return null;
    }
    return { value: num, corrected: false, reason: "" };
  }

  function readState() {
    var state = {};
    inputs.forEach(function (input) {
      var key = input.dataset.key;
      if (state[key] === undefined) {
        var res = sanitizeValue(key, input.value, true);
        state[key] = res.value;
      }
    });
    return state;
  }

  function syncInputs(key, value) {
    inputs.forEach(function (input) {
      if (input.dataset.key === key) {
        input.value = value;
      }
    });
  }

  function applyStatePatch(patch) {
    Object.keys(patch).forEach(function (key) {
      if (RANGES[key]) {
        var clamped = clamp(patch[key], RANGES[key].min, RANGES[key].max);
        syncInputs(key, clamped);
      }
    });
  }

  function seedParticles(count) {
    particles = [];
    for (var i = 0; i < count; i += 1) {
      var s1 = Math.sin((i + 1) * 19.37) * 10000;
      var s2 = Math.sin((i + 1) * 41.91) * 10000;
      var s3 = Math.sin((i + 1) * 73.13) * 10000;
      var s4 = Math.sin((i + 1) * 13.79) * 10000;
      particles.push({
        nx: s1 - Math.floor(s1),
        ny: s2 - Math.floor(s2),
        angle: (s3 - Math.floor(s3)) * Math.PI,
        phase: (s4 - Math.floor(s4)) * Math.PI * 2
      });
    }
    if (!rosSeeds.length) {
      for (var r = 0; r < 14; r += 1) {
        var rs1 = Math.sin((r + 1) * 97.1) * 10000;
        var rs2 = Math.sin((r + 1) * 53.7) * 10000;
        rosSeeds.push({
          nx: rs1 - Math.floor(rs1),
          ny: rs2 - Math.floor(rs2),
          phase: r * 0.9
        });
      }
    }
  }

  function drawParticles(state, result) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var rect = canvas.getBoundingClientRect();
    var cssW = Math.max(320, Math.round(rect.width || 620));
    var cssH = Math.max(240, Math.round(rect.height || 296));
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Pure White Scientific Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cssW, cssH);

    // Subtle interior fluid chamber border
    var padX = 16;
    var padTop = 14;
    var chamberW = cssW - padX * 2;
    var chamberH = cssH - padTop - 42;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, padTop, chamberW, chamberH);

    // Oil emulsion droplets (subtle light blue-gray outline circles)
    for (var d = 0; d < 6; d += 1) {
      var ex = padX + 46 + ((d * 137) % Math.max(80, chamberW - 92));
      var ey = padTop + 38 + ((d * 89) % Math.max(70, chamberH - 76));
      var er = 18 + (d % 3) * 8;
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(241, 245, 249, 0.7)";
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    var targetCount = Math.round(24 + state.concentration * 14);
    if (particles.length !== targetCount) {
      seedParticles(targetCount);
    }

    var dRatio = result.effectiveDispersion / 100;
    var oxRatio = result.oxidationPct / 100;
    // Fixed Particle Size Bug: larger particleSize (40->500 nm) draws larger nanosheets!
    var flakeHalfW = 5.5 + ((state.particleSize - 40) / 460) * 11.5;
    var flakeHalfH = Math.max(2.2, flakeHalfW * 0.34);

    // Restacking cluster centers when dispersion drops
    var clusterCount = 4;
    var centers = [];
    for (var c = 0; c < clusterCount; c += 1) {
      centers.push({
        x: padX + chamberW * (0.2 + 0.6 * ((c % 2 === 0 ? 0.15 : 0.85))),
        y: padTop + chamberH * (c < 2 ? 0.34 : 0.72)
      });
    }

    particles.forEach(function (p, idx) {
      var center = centers[idx % clusterCount];
      var stackOffset = ((idx % 6) - 2.5) * (1 - dRatio) * 3.6;
      var driftX = Math.sin(animFrame * 0.03 + p.phase) * (2.5 * dRatio + 0.4);
      var driftY = Math.cos(animFrame * 0.025 + p.phase) * (2.2 * dRatio + 0.4);

      var dispX = padX + 26 + p.nx * (chamberW - 52);
      var dispY = padTop + 24 + p.ny * (chamberH - 48);
      var aggX = center.x + (p.nx - 0.5) * (24 + dRatio * 48);
      var aggY = center.y + (p.ny - 0.5) * (16 + dRatio * 40) + stackOffset;

      var x = aggX * (1 - dRatio) + dispX * dRatio + driftX;
      var y = aggY * (1 - dRatio) + dispY * dRatio + driftY;
      var angle = (p.angle - Math.PI / 2) * dRatio + 0.08 * Math.sin(idx);

      var isOxidized = (idx / particles.length) < oxRatio;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      // Surfactant steric shell halo
      if (state.surfactant >= 0.4) {
        var haloAlpha = Math.min(0.45, 0.12 + state.surfactant * 0.07);
        ctx.strokeStyle = "rgba(13, 116, 144, " + haloAlpha.toFixed(2) + ")";
        ctx.lineWidth = state.surfactant > 2.5 ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.roundRect(-flakeHalfW - 2.5, -flakeHalfH - 2.5, (flakeHalfW + 2.5) * 2, (flakeHalfH + 2.5) * 2, 3);
        ctx.stroke();
      }

      // 2D Ti3C2Tx nanosheet plate (teal intact vs slate-gray oxidized TiO2)
      ctx.beginPath();
      ctx.moveTo(-flakeHalfW, -flakeHalfH * 0.6);
      ctx.lineTo(flakeHalfW * 0.75, -flakeHalfH);
      ctx.lineTo(flakeHalfW, flakeHalfH * 0.6);
      ctx.lineTo(-flakeHalfW * 0.75, flakeHalfH);
      ctx.closePath();

      if (isOxidized) {
        ctx.fillStyle = "#cbd5e1";
        ctx.strokeStyle = "#64748b";
      } else {
        ctx.fillStyle = dRatio > 0.65 ? "#0d7490" : "#3b7a8c";
        ctx.strokeStyle = "#083344";
      }
      ctx.lineWidth = 1.1;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // ROS radicals (amber dots suppressed when processEfficiency is high)
    var visibleRos = Math.max(1, Math.round((1 - result.processEfficiency / 110) * rosSeeds.length));
    for (var j = 0; j < visibleRos; j += 1) {
      var ros = rosSeeds[j];
      var rx = padX + 20 + ros.nx * (chamberW - 40) + Math.cos(animFrame * 0.05 + ros.phase) * 4;
      var ry = padTop + 20 + ros.ny * (chamberH - 40) + Math.sin(animFrame * 0.04 + ros.phase) * 4;
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#d97706";
      ctx.fill();
    }

    // Bottom clean caption strip inside pure-white canvas
    ctx.fillStyle = "#111827";
    ctx.font = "700 11.5px Malgun Gothic, Segoe UI, sans-serif";
    ctx.fillText(
      "실효 분산도 D_eff = " + result.effectiveDispersion.toFixed(1) + "%  |  비산화율 " + result.intactPct.toFixed(1) + "%  |  유효 응집 입도 " + Math.round(result.effectiveDiameter) + " nm",
      padX + 2,
      cssH - 16
    );
    ctx.restore();
  }

  function renderEaDiagram(result) {
    var svg = document.getElementById("eaChartSvg");
    var w = 420;
    var h = 142;
    var reactantY = 82;
    var productY = 114; // Exothermic product level (ΔH < 0)

    var maxPeakY = 24;
    var minPeakY = 66;
    var eaNorm = clamp((result.activationEnergy - 24) / (BASE_EA_KJ - 24), 0, 1);
    var catPeakY = minPeakY - eaNorm * (minPeakY - maxPeakY);

    var uncatPath = "M 32 " + reactantY + " C 96 " + reactantY + ", 140 " + maxPeakY + ", 205 " + maxPeakY + " C 270 " + maxPeakY + ", 310 " + productY + ", 388 " + productY;
    var catPath = "M 32 " + reactantY + " C 96 " + reactantY + ", 140 " + catPeakY.toFixed(1) + ", 205 " + catPeakY.toFixed(1) + " C 270 " + catPeakY.toFixed(1) + ", 310 " + productY + ", 388 " + productY;

    svg.innerHTML =
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#ffffff" />' +
      '<line x1="28" y1="16" x2="28" y2="128" stroke="#cbd5e1" stroke-width="1" />' +
      '<line x1="28" y1="128" x2="398" y2="128" stroke="#cbd5e1" stroke-width="1" />' +
      '<path d="' + uncatPath + '" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4" />' +
      '<path d="' + catPath + '" fill="none" stroke="#0d7490" stroke-width="2.6" />' +
      '<line x1="205" y1="' + maxPeakY + '" x2="205" y2="' + catPeakY.toFixed(1) + '" stroke="#b45309" stroke-width="1.6" stroke-dasharray="2 2" />' +
      '<circle cx="205" cy="' + maxPeakY + '" r="3" fill="#94a3b8" />' +
      '<circle cx="205" cy="' + catPeakY.toFixed(1) + '" r="3.5" fill="#0d7490" />' +
      '<text x="36" y="75" font-size="10" font-weight="700" fill="#475569">반응물 (ROS)</text>' +
      '<text x="328" y="106" font-size="10" font-weight="700" fill="#475569">생성물 (ΔH&lt;0)</text>' +
      '<text x="214" y="23" font-size="10" font-weight="700" fill="#64748b">무촉매 E_a0 = 56.0</text>' +
      '<text x="214" y="' + Math.max(40, catPeakY + 4).toFixed(1) + '" font-size="10.5" font-weight="800" fill="#0d7490">촉매 E_a = ' + result.activationEnergy.toFixed(1) + ' kJ/mol</text>' +
      '<text x="40" y="24" font-size="10.5" font-weight="800" fill="#b45309">ΔE_a 저감: -' + result.activationDrop.toFixed(1) + ' kJ/mol</text>';
  }

  function renderKineticChart(state, result) {
    var svg = document.getElementById("kineticChartSvg");
    var titleEl = document.getElementById("kineticChartTitle");
    var w = 420;
    var h = 146;
    var x0 = 42;
    var x1 = 396;
    var y0 = 122;
    var y1 = 18;
    var plotW = x1 - x0;
    var plotH = y0 - y1;

    var gridSvg =
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#ffffff" />' +
      '<line x1="' + x0 + '" y1="' + y1 + '" x2="' + x0 + '" y2="' + y0 + '" stroke="#cbd5e1" stroke-width="1" />' +
      '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y0 + '" stroke="#cbd5e1" stroke-width="1" />' +
      '<line x1="' + x0 + '" y1="' + (y1 + plotH * 0.5) + '" x2="' + x1 + '" y2="' + (y1 + plotH * 0.5) + '" stroke="#f1f5f9" stroke-width="1" />' +
      '<text x="8" y="' + (y1 + 5) + '" font-size="9.5" fill="#64748b">100%</text>' +
      '<text x="14" y="' + (y1 + plotH * 0.5 + 3) + '" font-size="9.5" fill="#64748b">50%</text>' +
      '<text x="20" y="' + y0 + '" font-size="9.5" fill="#64748b">0%</text>';

    if (chartMode === "conversion") {
      titleEl.textContent = "시간-전환율 곡선 (0~120 s)";
      function buildConvPath(rateConst, eqFactor) {
        var pts = [];
        for (var t = 0; t <= 120; t += 10) {
          var effT = (1 - Math.exp(-rateConst * t)) * eqFactor * 100;
          var px = x0 + (t / 120) * plotW;
          var py = y0 - (clamp(effT, 0, 100) / 100) * plotH;
          pts.push(px.toFixed(1) + "," + py.toFixed(1));
        }
        return "M " + pts.join(" L ");
      }

      var extraPaths = "";
      if (experiments.dispersed) {
        extraPaths += '<path d="' + buildConvPath(experiments.dispersed.result.rateConstant, experiments.dispersed.result.equilibriumFactor) + '" fill="none" stroke="#15803d" stroke-width="1.6" stroke-dasharray="4 3" />';
      }
      if (experiments.aggregated) {
        extraPaths += '<path d="' + buildConvPath(experiments.aggregated.result.rateConstant, experiments.aggregated.result.equilibriumFactor) + '" fill="none" stroke="#b91c1c" stroke-width="1.6" stroke-dasharray="4 3" />';
      }

      var curPath = buildConvPath(result.rateConstant, result.equilibriumFactor);
      var endPy = y0 - (clamp(result.processEfficiency, 0, 100) / 100) * plotH;

      svg.innerHTML =
        gridSvg +
        extraPaths +
        '<path d="' + curPath + '" fill="none" stroke="#0d7490" stroke-width="2.6" />' +
        '<circle cx="' + x1 + '" cy="' + endPy.toFixed(1) + '" r="3.6" fill="#0d7490" />' +
        '<text x="' + x0 + '" y="138" font-size="9.5" fill="#64748b">0 s</text>' +
        '<text x="' + (x0 + plotW * 0.47) + '" y="138" font-size="9.5" fill="#64748b">60 s</text>' +
        '<text x="' + (x1 - 22) + '" y="138" font-size="9.5" fill="#64748b">120 s</text>' +
        '<text x="' + (x0 + 8) + '" y="26" font-size="10" font-weight="800" fill="#0d7490">현재 효율: ' + result.processEfficiency.toFixed(1) + '%</text>';
      return;
    }

    // Temperature Tradeoff Curve (10~80°C)
    titleEl.textContent = "온도 트레이드오프 (10~80 °C)";
    var convPts = [];
    var eqPts = [];
    var effPts = [];
    var bestT = state.temperature;
    var bestEff = -1;

    for (var temp = 10; temp <= 80; temp += 5) {
      var tempState = Object.assign({}, state, { temperature: temp });
      var resT = calculateModel(tempState);
      var pxT = x0 + ((temp - 10) / 70) * plotW;
      var pyConv = y0 - clamp(resT.conversion, 0, 1) * plotH;
      var pyEq = y0 - clamp(resT.equilibriumFactor * resT.intactRatio, 0, 1) * plotH;
      var pyEff = y0 - (clamp(resT.processEfficiency, 0, 100) / 100) * plotH;
      convPts.push(pxT.toFixed(1) + "," + pyConv.toFixed(1));
      eqPts.push(pxT.toFixed(1) + "," + pyEq.toFixed(1));
      effPts.push(pxT.toFixed(1) + "," + pyEff.toFixed(1));
      if (resT.processEfficiency > bestEff) {
        bestEff = resT.processEfficiency;
        bestT = temp;
      }
    }

    var curTx = x0 + ((state.temperature - 10) / 70) * plotW;
    var curEffY = y0 - (clamp(result.processEfficiency, 0, 100) / 100) * plotH;

    svg.innerHTML =
      gridSvg +
      '<path d="M ' + convPts.join(" L ") + '" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3 3" />' +
      '<path d="M ' + eqPts.join(" L ") + '" fill="none" stroke="#b45309" stroke-width="1.6" stroke-dasharray="5 3" />' +
      '<path d="M ' + effPts.join(" L ") + '" fill="none" stroke="#0d7490" stroke-width="2.6" />' +
      '<line x1="' + curTx.toFixed(1) + '" y1="' + y1 + '" x2="' + curTx.toFixed(1) + '" y2="' + y0 + '" stroke="#0d7490" stroke-width="1.2" stroke-dasharray="2 2" />' +
      '<circle cx="' + curTx.toFixed(1) + '" cy="' + curEffY.toFixed(1) + '" r="3.8" fill="#0d7490" />' +
      '<text x="' + x0 + '" y="138" font-size="9.5" fill="#64748b">10°C</text>' +
      '<text x="' + (x0 + plotW * 0.46) + '" y="138" font-size="9.5" fill="#64748b">45°C</text>' +
      '<text x="' + (x1 - 24) + '" y="138" font-size="9.5" fill="#64748b">80°C</text>' +
      '<text x="' + (x0 + 8) + '" y="26" font-size="9.8" font-weight="800" fill="#0d7490">효율 최적: ' + bestT + '°C (' + bestEff.toFixed(1) + '%)</text>' +
      '<text x="' + (x1 - 150) + '" y="26" font-size="9.2" fill="#b45309">점선: 속도(회) / 평형·비산화(황)</text>';
  }

  function renderQcTab(state, result) {
    var banner = document.getElementById("qcBanner");
    var bannerTitle = document.getElementById("qcBannerTitle");
    var bannerSub = document.getElementById("qcBannerSub");
    var bannerPill = document.getElementById("qcBannerPill");
    var railQcBadge = document.getElementById("railQcBadge");

    banner.classList.remove("approved", "conditional", "rejected");
    banner.classList.add(result.overallStatus);

    if (result.overallStatus === "approved") {
      bannerTitle.textContent = "최종 화장품 제형 판정: 출하 적합";
      bannerSub.textContent = "5개 콜로이드 안정성·산화 억제·항산화 효율·유변학·pH 기준을 모두 통과했습니다.";
      bannerPill.className = "status-pill stable";
      bannerPill.textContent = "5 / 5 PASS";
      railQcBadge.className = "status-pill stable";
      railQcBadge.textContent = "출하 적합";
    } else if (result.overallStatus === "conditional") {
      bannerTitle.textContent = "최종 화장품 제형 판정: 조건부 보완";
      bannerSub.textContent = "치명 불량은 없으나 일부 항목이 경고 구간입니다. 분산제·pH·보관 조건 조정이 권장됩니다.";
      bannerPill.className = "status-pill warn";
      bannerPill.textContent = result.passCount + " / 5 PASS";
      railQcBadge.className = "status-pill warn";
      railQcBadge.textContent = "조건부 보완";
    } else {
      var failedNames = result.qcItems.filter(function (i) { return i.status === "fail"; }).map(function (i) { return i.name; }).join(", ");
      bannerTitle.textContent = "최종 화장품 제형 판정: 출하 반려";
      bannerSub.textContent = "부적합 항목: " + failedNames;
      bannerPill.className = "status-pill danger";
      bannerPill.textContent = result.failCount + "건 부적합";
      railQcBadge.className = "status-pill danger";
      railQcBadge.textContent = "출하 반려";
    }

    var tbody = document.getElementById("qcTableBody");
    tbody.innerHTML = result.qcItems.map(function (item) {
      var pillCls = item.status === "pass" ? "stable" : item.status === "warn" ? "warn" : "danger";
      var pillText = item.status === "pass" ? "적합" : item.status === "warn" ? "주의" : "부적합";
      return "<tr>" +
        "<td>" + item.name + "</td>" +
        "<td>" + item.spec + "</td>" +
        "<td><strong>" + item.measured + "</strong></td>" +
        '<td><span class="status-pill ' + pillCls + '">' + pillText + "</span></td>" +
        "<td>" + item.note + "</td>" +
        "</tr>";
    }).join("");

    // Vial visual update
    var vialLiquid = document.getElementById("vialLiquid");
    var vialSediment = document.getElementById("vialSediment");
    var vialStatusPill = document.getElementById("vialStatusPill");
    var vialAppearance = document.getElementById("vialAppearance");

    var oxRatio = result.oxidationPct / 100;
    var r = Math.round(13 + oxRatio * (215 - 13));
    var g = Math.round(116 + oxRatio * (222 - 116));
    var b = Math.round(144 + oxRatio * (230 - 144));
    vialLiquid.style.background = "rgb(" + r + "," + g + "," + b + ")";
    vialSediment.style.height = Math.min(46, Math.round(result.sedimentationRisk * 0.48)) + "%";

    if (oxRatio > 0.22) {
      vialAppearance.textContent = "회백색 TiO₂ 변색 진행";
      vialStatusPill.className = "status-pill danger";
      vialStatusPill.textContent = "산화 변색";
    } else if (result.sedimentationRisk >= 35) {
      vialAppearance.textContent = "하부 입자 침전 · 층분리";
      vialStatusPill.className = "status-pill warn";
      vialStatusPill.textContent = "침강 불량";
    } else {
      vialAppearance.textContent = "청록 균일 분산상";
      vialStatusPill.className = "status-pill stable";
      vialStatusPill.textContent = "외관 양호";
    }

    document.getElementById("qcEffDiam").textContent = Math.round(result.effectiveDiameter) + " nm";
    document.getElementById("qcViscosity").textContent = Math.round(result.viscosity).toLocaleString("ko-KR") + " cP";
    document.getElementById("qcSedimentRisk").textContent = result.sedimentationRisk.toFixed(1) + " %";
    document.getElementById("qcOxidation").textContent = result.oxidationPct.toFixed(1) + " %";
  }

  function renderPfdTab(state, result) {
    var steps = [
      {
        no: 1,
        title: "원료 박리 (Ti₃AlC₂ → Ti₃C₂Tₓ)",
        sub: "초음파·고전단 박리 및 2D 판상 농도 설정",
        metric: state.concentration.toFixed(1) + " wt% · " + state.particleSize + " nm",
        status: state.concentration <= 3.0 ? "stable" : "warn",
        statusLabel: state.concentration <= 3.0 ? "적정 농도" : "고농도 과밀",
        formula: "A_base = 0.18 + 9.8·C / √d_p",
        principle: "층간 Al 식각 후 초음파 박리된 2D Ti₃C₂Tₓ 시트는 크기가 작고 농도가 높을수록 초기 비표면적이 큽니다.",
        chain: "초기 분산도 D₀ 및 pH 제어 단계로 전달되어 실효 분산 면적의 상한선을 결정합니다."
      },
      {
        no: 2,
        title: "pH·제타 전위 안정화",
        sub: "말단기(-OH, -O, -F) 정전기적 반발력 확보",
        metric: "pH " + state.ph.toFixed(1) + " · |ζ_eff| " + result.effectiveZetaAbs.toFixed(1) + " mV",
        status: result.effectiveZetaAbs >= 30 && state.ph >= 4.5 && state.ph <= 6.5 ? "stable" : result.effectiveZetaAbs >= 20 ? "warn" : "danger",
        statusLabel: result.effectiveZetaAbs >= 30 ? "정전기 안정" : "IEP 응집 위험",
        formula: "ζ_elec = -46·(1 - exp(-0.62·max(0, pH - 2.6)))",
        principle: "DLVO 이론상 |ζ_eff| ≥ 30 mV여야 반데르발스 인력을 이기고 입자 간 응집을 억제할 수 있습니다.",
        chain: "pH < 4에서는 등전점에 가까워져 D_eff가 급락하고, pH > 7에서는 수계 산화 속도가 급증합니다."
      },
      {
        no: 3,
        title: "분산제 입체 보호막",
        sub: "고분자·계면활성제 흡착에 의한 입체 반발 & 산화 차폐",
        metric: state.surfactant.toFixed(1) + " wt% · +" + result.stericBonus.toFixed(1) + " mV",
        status: state.surfactant <= 2.5 ? "stable" : "warn",
        statusLabel: state.surfactant <= 2.5 ? "입체 보호 적정" : "과잉 차폐·고점도",
        formula: "Δζ_steric = 14·(1 - exp(-0.95·S)), 과잉(>2.5) 시 활성면 차폐",
        principle: "분산제 사슬이 박편 표면을 둘러싸 재응집과 물·산소 접근을 막지만, 과잉 투입은 촉매 활성점을 가립니다.",
        chain: "점도 η와 유효 표면적 A_eff = " + result.surfaceArea.toFixed(2) + " m²/L에 직접 반영됩니다."
      },
      {
        no: 4,
        title: "ROS 항산화 촉매 반응",
        sub: "활성화 에너지 저감 및 120초 아레니우스 동역학",
        metric: "E_a " + result.activationEnergy.toFixed(1) + " kJ/mol · k = " + formatRate(result.rateConstant) + " s⁻¹",
        status: result.processEfficiency >= 70 ? "stable" : result.processEfficiency >= 45 ? "warn" : "danger",
        statusLabel: result.processEfficiency >= 70 ? "고효율 촉매" : "활성 저하",
        formula: "E_a = 56.0 - ΔE_a·D_eff^1.15·[1.22A/(A+1.2)]·비산화율",
        principle: "노출된 Ti₃C₂Tₓ 활성점이 활성산소(ROS) 제거 반응의 에너지 장벽을 낮춰 속도 상수 k를 지수적으로 키웁니다.",
        chain: "발열 반응 평형 보정(" + (result.equilibriumFactor * 100).toFixed(1) + "%)과 결합해 최종 효율을 결정합니다."
      },
      {
        no: 5,
        title: "보관·산화·침강 추적",
        sub: "Ti₃C₂Tₓ → TiO₂ 수계 산화 및 스토크스 침강 위험",
        metric: state.storageDays + "일 · 산화 " + result.oxidationPct.toFixed(1) + "% · 침강 " + result.sedimentationRisk.toFixed(1) + "%",
        status: result.intactPct >= 90 && result.sedimentationRisk < 35 ? "stable" : result.intactPct >= 78 ? "warn" : "danger",
        statusLabel: result.intactPct >= 90 ? "장기 안정" : "열화·침강 경고",
        formula: "비산화율 = exp(-k_ox(T, pH, d_p, S, O₂) × t_day)",
        principle: "고온·고산소·알칼리 환경에서는 Ti₃C₂Tₓ가 흰색 TiO₂로 산화되어 촉매 활성과 색도를 동시에 잃습니다.",
        chain: "에어리스 포장(산소 노출 감소)과 저온 보관이 QC 출하 성패를 좌우합니다."
      },
      {
        no: 6,
        title: "제형 유변학 & QC 출하",
        sub: "5대 화장품 품질 기준 종합 판정",
        metric: result.passCount + " / 5 PASS · η " + Math.round(result.viscosity) + " cP",
        status: result.overallStatus === "approved" ? "stable" : result.overallStatus === "conditional" ? "warn" : "danger",
        statusLabel: result.overallStatus === "approved" ? "출하 적합" : result.overallStatus === "conditional" ? "조건부 보완" : "출하 반려",
        formula: "QC = { |ζ_eff|≥30, 비산화≥90%, 효율≥70%, 점도/침강, pH 4.5~6.5 }",
        principle: "활성(효율)만 높아도 점도가 폭주하거나 산화·침전이 진행되면 화장품 완제품으로 출하할 수 없습니다.",
        chain: "QC 분석실 탭의 5항목 성적서 및 시료 외관 바이알과 실시간 연동됩니다."
      }
    ];

    document.getElementById("pfdStepsGrid").innerHTML = steps.map(function (s) {
      var activeCls = s.no === activePfdStep ? " active" : "";
      return '<button type="button" class="pfd-node-card' + activeCls + '" data-pfd-step="' + s.no + '">' +
        '<div class="pfd-node-top">' +
        '<span class="pfd-node-no">STEP 0' + s.no + "</span>" +
        '<span class="status-pill ' + s.status + '">' + s.statusLabel + "</span>" +
        "</div>" +
        '<div class="pfd-node-title">' + s.title + "</div>" +
        '<div class="pfd-node-sub">' + s.sub + "</div>" +
        '<div class="pfd-node-metric">' + s.metric + "</div>" +
        "</button>";
    }).join("");

    var current = steps[activePfdStep - 1] || steps[0];
    document.getElementById("pfdActiveStepBadge").textContent = "STEP 0" + current.no + " 선택됨";
    document.getElementById("inspectorTitle").textContent = "STEP 0" + current.no + " · " + current.title;
    var inspStatus = document.getElementById("inspectorStatus");
    inspStatus.className = "status-pill " + current.status;
    inspStatus.textContent = current.statusLabel;
    document.getElementById("inspectorMetric").textContent = current.metric;
    document.getElementById("inspectorFormula").textContent = current.formula;
    document.getElementById("inspectorPrinciple").textContent = current.principle;
    document.getElementById("inspectorChain").textContent = current.chain;
  }

  function renderInquiryTab() {
    var subjects = ["전체", "화학", "물질과 에너지", "화학 반응의 세계"];
    document.getElementById("inquiryFilterBar").innerHTML = subjects.map(function (sub) {
      var cls = sub === activeInquiryFilter ? "filter-btn active" : "filter-btn";
      return '<button type="button" class="' + cls + '" data-subject="' + sub + '">' + sub + "</button>";
    }).join("");

    var filtered = INQUIRY_TASKS.filter(function (task) {
      return activeInquiryFilter === "전체" || task.subject === activeInquiryFilter;
    });

    document.getElementById("inquiryGrid").innerHTML = filtered.map(function (task) {
      return '<article class="inquiry-card">' +
        "<div>" +
        '<div class="inquiry-tags">' +
        '<span class="subject-tag">' + task.subject + "</span>" +
        '<span class="unit-tag">' + task.unit + "</span>" +
        "</div>" +
        "<h3>" + task.title + "</h3>" +
        "<p>" + task.question + "</p>" +
        '<div class="inquiry-guide"><strong>조작 가이드:</strong> ' + task.guide + "</div>" +
        "</div>" +
        '<div><button type="button" class="btn primary small apply-inquiry-btn" data-inquiry-id="' + task.id + '">시뮬레이터 적용</button></div>' +
        "</article>";
    }).join("");
  }

  function updateStatusPills(state, result) {
    var dispPill = document.getElementById("dispersionState");
    var oxPill = document.getElementById("oxidationState");

    if (result.effectiveDispersion >= 70 && result.effectiveZetaAbs >= 30) {
      dispPill.className = "status-pill stable";
      dispPill.textContent = "고분산 안정";
    } else if (result.effectiveDispersion >= 40) {
      dispPill.className = "status-pill warn";
      dispPill.textContent = "부분 응집 주의";
    } else {
      dispPill.className = "status-pill danger";
      dispPill.textContent = "재응집 붕괴";
    }

    if (result.intactPct >= 90) {
      oxPill.className = "status-pill stable";
      oxPill.textContent = "산화 억제";
    } else if (result.intactPct >= 78) {
      oxPill.className = "status-pill warn";
      oxPill.textContent = "초기 산화";
    } else {
      oxPill.className = "status-pill danger";
      oxPill.textContent = "TiO₂ 열화";
    }
  }

  function updateDomOnly(state, result) {
    // Slider labels
    document.getElementById("concentrationValue").textContent = state.concentration.toFixed(1) + " wt%";
    document.getElementById("particleSizeValue").textContent = state.particleSize.toFixed(0) + " nm";
    document.getElementById("dispersionValue").textContent = state.dispersion.toFixed(0) + " %";
    document.getElementById("phValue").textContent = state.ph.toFixed(1);
    document.getElementById("surfactantValue").textContent = state.surfactant.toFixed(1) + " wt%";
    document.getElementById("deltaEaValue").textContent = state.deltaEa.toFixed(1) + " kJ/mol";
    document.getElementById("temperatureValue").textContent = state.temperature.toFixed(0) + " °C";
    document.getElementById("storageDaysValue").textContent = state.storageDays.toFixed(0) + " 일";
    document.getElementById("oxygenValue").textContent = state.oxygen.toFixed(0) + " %";

    // Top 6 KPIs
    document.getElementById("liveEffDispersion").textContent = result.effectiveDispersion.toFixed(1) + " %";
    document.getElementById("liveZeta").textContent = result.effectiveZetaAbs.toFixed(1) + " mV";
    document.getElementById("liveSurface").textContent = result.surfaceArea.toFixed(2) + " m²/L";
    document.getElementById("liveEa").textContent = result.activationEnergy.toFixed(1) + " kJ/mol";
    document.getElementById("liveRate").textContent = formatRate(result.rateConstant) + " s⁻¹";
    document.getElementById("liveYield").textContent = result.processEfficiency.toFixed(1) + " %";

    updateStatusPills(state, result);
    renderEaDiagram(result);
    renderKineticChart(state, result);
    renderQcTab(state, result);
    renderPfdTab(state, result);
    setScenarioSummary(state);
  }

  function updateAll() {
    var state = readState();
    var result = calculateModel(state);
    lastState = state;
    lastResult = result;
    updateDomOnly(state, result);
    drawParticles(state, result);
  }

  function setScenarioSummary(state) {
    document.getElementById("runDispersed").classList.toggle("selected", selectedScenario === "dispersed");
    document.getElementById("runAggregated").classList.toggle("selected", selectedScenario === "aggregated");
    var fixedText = "pH " + state.ph.toFixed(1) + " · T " + state.temperature.toFixed(0) + "°C · 보관 " + state.storageDays.toFixed(0) + "일 · 산소 " + state.oxygen.toFixed(0) + "% 유지";
    document.getElementById("scenarioFixed").textContent = fixedText;
    if (selectedScenario === "dispersed") {
      document.getElementById("scenarioName").textContent = "분산 실험";
      document.getElementById("scenarioChange").textContent = "초기 D₀=30% → D₀=90%";
      if (!isRunningExperiment) {
        document.getElementById("runNarrative").textContent = "분산 실험이 선택되었습니다. 실험 시작을 누르면 D₀=30%에서 D₀=90%로 변화를 보간 실행합니다.";
      }
      return;
    }
    document.getElementById("scenarioName").textContent = "응집 실험";
    document.getElementById("scenarioChange").textContent = "초기 D₀=90% → D₀=30%";
    if (!isRunningExperiment) {
      document.getElementById("runNarrative").textContent = "응집 실험이 선택되었습니다. 실험 시작을 누르면 D₀=90%에서 D₀=30%로 재응집 과정을 보간 실행합니다.";
    }
  }

  function formatRateFactor(before, after) {
    if (before <= 0 || after <= 0) {
      return "비교 불가";
    }
    var factor = after / before;
    if (factor >= 1) {
      return factor.toFixed(1) + "배 증가";
    }
    return (1 / factor).toFixed(1) + "배 감소";
  }

  function classifyFormulation(afterState, before, after) {
    if (after.overallStatus === "approved" && after.processEfficiency >= 70) {
      return {
        name: "출하 적합 · 고분산 MXene 항산화 에멀젼",
        efficiency: "공정 효율이 " + before.processEfficiency.toFixed(1) + "% → " + after.processEfficiency.toFixed(1) + "%로 향상되며 5개 QC 기준을 모두 충족합니다.",
        meaning: "충분한 제타 반발력(|ζ_eff|=" + after.effectiveZetaAbs.toFixed(1) + " mV)과 산화 억제(잔존율 " + after.intactPct.toFixed(1) + "%)로 상품성이 확보되었습니다."
      };
    }
    if (after.effectiveDispersion < 40 || after.sedimentationRisk >= 35) {
      return {
        name: "출하 반려 · 재응집 및 침강 불안정 에멀젼",
        efficiency: "공정 효율이 " + before.processEfficiency.toFixed(1) + "% → " + after.processEfficiency.toFixed(1) + "%로 변했고 유효 표면적 손실이 큽니다.",
        meaning: "박편 재응집으로 유효 입도(" + Math.round(after.effectiveDiameter) + " nm)가 커져 침강 및 항산화 효능 저하가 발생합니다."
      };
    }
    return {
      name: "조건부 보완 · 부분 안정화 에멀젼",
      efficiency: "현재 효율 " + after.processEfficiency.toFixed(1) + "%이며 일부 QC 기준(pH/산화/점도) 보완이 필요합니다.",
      meaning: "QC 분석실 탭에서 주의/부적합 항목을 확인해 분산제, pH 또는 산소 노출을 조정하세요."
    };
  }

  function finalizeExperimentRun(label, beforeState, afterState) {
    var before = calculateModel(beforeState);
    var after = calculateModel(afterState);

    var dDelta = after.effectiveDispersion - before.effectiveDispersion;
    var sDelta = after.surfaceArea - before.surfaceArea;
    var rPct = before.rateConstant > 0 ? ((after.rateConstant - before.rateConstant) / before.rateConstant) * 100 : 0;
    var yDelta = after.processEfficiency - before.processEfficiency;

    document.getElementById("changeDispersion").textContent =
      before.effectiveDispersion.toFixed(1) + "% → " + after.effectiveDispersion.toFixed(1) + "% (" + formatDelta(dDelta, 1, "%p") + ")";
    document.getElementById("changeSurface").textContent =
      before.surfaceArea.toFixed(2) + " → " + after.surfaceArea.toFixed(2) + " m²/L (" + formatDelta(sDelta, 2, "") + ")";
    document.getElementById("changeRate").textContent =
      formatRate(before.rateConstant) + " → " + formatRate(after.rateConstant) + " s⁻¹ (" + formatDelta(rPct, 1, "%") + ")";
    document.getElementById("changeYield").textContent =
      before.processEfficiency.toFixed(1) + "% → " + after.processEfficiency.toFixed(1) + "% (" + formatDelta(yDelta, 1, "%p") + ")";

    var isDispRun = afterState.dispersion > beforeState.dispersion;
    var eaDiff = Math.abs(after.activationEnergy - before.activationEnergy);
    var items = [
      ["관찰", isDispRun
        ? "실효 분산도가 올라가며 유효 표면적이 " + Math.abs(sDelta).toFixed(2) + " m²/L 증가했습니다."
        : "실효 분산도가 떨어지며 유효 표면적이 " + Math.abs(sDelta).toFixed(2) + " m²/L 감소했습니다."],
      ["원인", isDispRun
        ? "2D 박편이 재응집 없이 흩어져 반응물(ROS)이 닿는 활성 표면이 넓어졌습니다."
        : "박편이 적층(restacking)되어 내부 촉매 표면이 가려졌고 유효 응집 입도가 커졌습니다."],
      ["화학 원리", isDispRun
        ? "촉매 노출로 E_a가 " + eaDiff.toFixed(1) + " kJ/mol 낮아져 반응 속도 상수 k가 " + formatRateFactor(before.rateConstant, after.rateConstant) + "했습니다."
        : "노출 표면 감소로 E_a 저감 효과가 약화되어 E_a가 " + eaDiff.toFixed(1) + " kJ/mol 상승했고 k가 " + formatRateFactor(before.rateConstant, after.rateConstant) + "했습니다."],
      ["제형 의미", "유효 제타 전위 " + after.effectiveZetaAbs.toFixed(1) + " mV, 침강 위험 " + after.sedimentationRisk.toFixed(1) + "%, 비산화 잔존율 " + after.intactPct.toFixed(1) + "%로 나타났습니다."]
    ];

    document.getElementById("runExplanation").innerHTML = items.map(function (it) {
      return '<div class="explain-item"><strong>' + it[0] + "</strong>" + it[1] + "</div>";
    }).join("");

    var prod = classifyFormulation(afterState, before, after);
    document.getElementById("finalFormulation").textContent = prod.name;
    document.getElementById("finalEfficiencyMeaning").textContent = prod.efficiency;
    document.getElementById("finalProductMeaning").textContent = prod.meaning;

    var rec = { label: label, state: Object.assign({}, afterState), result: after, recordedAt: new Date() };
    if (isDispRun) {
      experiments.dispersed = rec;
    } else {
      experiments.aggregated = rec;
    }
    renderResultTable();
    if (experiments.dispersed && experiments.aggregated) {
      compareExperiments();
    } else {
      renderSingleReport(rec);
    }
  }

  function runSelectedExperiment() {
    if (runAnimId) {
      window.cancelAnimationFrame(runAnimId);
      runAnimId = null;
    }
    var base = readState();
    var isDisp = selectedScenario === "dispersed";
    var startD = isDisp ? 30 : 90;
    var endD = isDisp ? 90 : 30;
    var label = isDisp ? "정상 분산 실험" : "응집 발생 실험";

    var beforeState = Object.assign({}, base, { dispersion: startD });
    var afterState = Object.assign({}, base, { dispersion: endD });

    isRunningExperiment = true;
    var eventPill = document.getElementById("eventState");
    var percentPill = document.getElementById("runPercent");
    var progressBar = document.getElementById("runProgress");
    var narrative = document.getElementById("runNarrative");

    eventPill.className = "status-pill warn";
    eventPill.textContent = label + " 진행";
    percentPill.className = "status-pill warn";
    percentPill.textContent = "0%";
    narrative.textContent = label + " 실행 중: 초기 분산도 D₀ = " + startD + "% → " + endD + "% 변화에 따른 물성·촉매 활성을 실시간 보간합니다.";

    var durationMs = 2400;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) {
        startTime = timestamp;
      }
      var elapsed = timestamp - startTime;
      var t = Math.min(1, elapsed / durationMs);
      var eased = 1 - Math.pow(1 - t, 3);
      var curD = Math.round(startD + (endD - startD) * eased);

      syncInputs("dispersion", curD);
      progressBar.style.width = Math.round(t * 100) + "%";
      percentPill.textContent = Math.round(t * 100) + "%";
      updateAll();

      if (t < 1) {
        runAnimId = window.requestAnimationFrame(step);
      } else {
        runAnimId = null;
        isRunningExperiment = false;
        syncInputs("dispersion", endD);
        percentPill.className = "status-pill stable";
        percentPill.textContent = "완료";
        eventPill.className = "status-pill stable";
        eventPill.textContent = "실험 완료";
        narrative.textContent = label + " 완료: 전후 변화량과 아래 비교 표가 최신 결과로 갱신되었습니다.";
        finalizeExperimentRun(label, beforeState, afterState);
        updateAll();
      }
    }

    runAnimId = window.requestAnimationFrame(step);
  }

  function renderResultTable() {
    var rows = [experiments.dispersed, experiments.aggregated].filter(Boolean);
    if (!rows.length) {
      resultBody.innerHTML = '<tr><td class="empty" colspan="7">분산 실험과 응집 실험을 순서대로 실행해 기록하세요.</td></tr>';
      return;
    }
    resultBody.innerHTML = rows.map(function (r) {
      return "<tr>" +
        "<td><strong>" + r.label + "</strong></td>" +
        "<td>" + r.result.effectiveDispersion.toFixed(1) + " %</td>" +
        "<td>" + r.result.effectiveZetaAbs.toFixed(1) + " mV</td>" +
        "<td>" + r.result.surfaceArea.toFixed(2) + " m²/L</td>" +
        "<td>" + r.result.activationEnergy.toFixed(1) + " kJ/mol</td>" +
        "<td>" + formatRate(r.result.rateConstant) + "</td>" +
        "<td><strong>" + r.result.processEfficiency.toFixed(1) + " %</strong></td>" +
        "</tr>";
    }).join("");
  }

  function renderSingleReport(record) {
    reportBody.innerHTML =
      "<p><strong>" + record.label + " 기록 완료</strong></p>" +
      "<p>유효 분산도 <strong>" + record.result.effectiveDispersion.toFixed(1) + "%</strong>, 유효 제타 전위 <strong>" +
      record.result.effectiveZetaAbs.toFixed(1) + " mV</strong>, 유효 표면적 <strong>" + record.result.surfaceArea.toFixed(2) +
      " m²/L</strong>, 반응 속도 상수 <strong>k = " + formatRate(record.result.rateConstant) +
      " s⁻¹</strong>, 항산화 공정 효율 <strong>" + record.result.processEfficiency.toFixed(1) + "%</strong>로 기록되었습니다.</p>" +
      '<p class="notice">나머지 실험 조건(분산 또는 응집)을 실행한 뒤 [결과 비교]를 누르면 정량 비교 분석이 생성됩니다.</p>';
  }

  function percentDrop(refVal, targetVal) {
    if (refVal <= 0) return 0;
    return Math.max(0, ((refVal - targetVal) / refVal) * 100);
  }

  function estimateOptimum(baseState) {
    var best = { dispersion: 0, efficiency: -1 };
    for (var d = 0; d <= 100; d += 5) {
      var res = calculateModel(Object.assign({}, baseState, { dispersion: d }));
      if (res.processEfficiency > best.efficiency) {
        best = { dispersion: d, efficiency: res.processEfficiency };
      }
    }
    return best;
  }

  function compareExperiments() {
    var high = experiments.dispersed;
    var low = experiments.aggregated;
    if (!high || !low) {
      reportBody.innerHTML = '<p class="notice">분산 실험과 응집 실험이 모두 기록되어야 A/B 비교 분석이 가능합니다.</p>';
      return;
    }

    var surfaceDrop = percentDrop(high.result.surfaceArea, low.result.surfaceArea);
    var rateDrop = percentDrop(high.result.rateConstant, low.result.rateConstant);
    var effDrop = percentDrop(high.result.processEfficiency, low.result.processEfficiency);
    var eaGap = low.result.activationEnergy - high.result.activationEnergy;
    var optimum = estimateOptimum(high.state);

    document.getElementById("surfaceDropCard").textContent = "-" + surfaceDrop.toFixed(1) + " %";
    document.getElementById("rateDropCard").textContent = "-" + rateDrop.toFixed(1) + " %";
    document.getElementById("optimumCard").textContent = "D₀=" + optimum.dispersion + "% (효율 " + optimum.efficiency.toFixed(1) + "%)";

    reportBody.innerHTML =
      "<p><strong>A/B 정량 비교 결론:</strong> 고분산 상태(D_eff=" + high.result.effectiveDispersion.toFixed(1) +
      "%) 대비 재응집 상태(D_eff=" + low.result.effectiveDispersion.toFixed(1) + "%)에서 유효 표면적은 <strong>" +
      surfaceDrop.toFixed(1) + "%</strong>, 속도 상수 k는 <strong>" + rateDrop.toFixed(1) +
      "%</strong>, 항산화 공정 효율은 <strong>" + effDrop.toFixed(1) + "%</strong> 감소했습니다.</p>" +
      "<p><strong>1. 표면 노출 및 촉매 장벽:</strong> 재응집으로 내부 판상 표면이 가려지면서 활성화 에너지 저감 폭이 <strong>" +
      eaGap.toFixed(1) + " kJ/mol</strong> 손실되었고, 아레니우스 지수 항에 따라 반응 속도가 크게 둔화되었습니다.</p>" +
      "<p><strong>2. 유변학·제형 품질:</strong> 응집 조건에서는 유효 응집 입도가 " + Math.round(low.result.effectiveDiameter) +
      " nm까지 커져 침강 위험(" + low.result.sedimentationRisk.toFixed(1) + "%)과 점도 상승을 유발했습니다.</p>" +
      "<p><strong>3. 최적 배합 제안:</strong> 현재 pH(" + high.state.ph.toFixed(1) + ") 및 온도(" +
      high.state.temperature.toFixed(0) + "°C) 조건에서 최대 효율 지점은 D₀=" + optimum.dispersion + "% (효율 " +
      optimum.efficiency.toFixed(1) + "%)로 추정됩니다.</p>";
  }

  function downloadCsv() {
    var rows = [];
    rows.push([
      "구분", "농도(wt%)", "박편크기(nm)", "초기분산도(%)", "pH", "분산제(wt%)",
      "ΔEa잠재(kJ/mol)", "온도(C)", "보관일(일)", "산소노출(%)",
      "실효분산도(%)", "제타전위|ζ|(mV)", "비산화잔존율(%)", "유효표면적(m2/L)",
      "Ea(kJ/mol)", "속도상수k(s-1)", "공정효율(%)", "점도(cP)", "침강위험(%)", "QC판정"
    ].join(","));

    function pushRow(name, st, res) {
      var statusKo = res.overallStatus === "approved" ? "출하적합" : res.overallStatus === "conditional" ? "조건부보완" : "출하반려";
      rows.push([
        name,
        st.concentration.toFixed(1),
        st.particleSize.toFixed(0),
        st.dispersion.toFixed(0),
        st.ph.toFixed(1),
        st.surfactant.toFixed(1),
        st.deltaEa.toFixed(1),
        st.temperature.toFixed(0),
        st.storageDays.toFixed(0),
        st.oxygen.toFixed(0),
        res.effectiveDispersion.toFixed(1),
        res.effectiveZetaAbs.toFixed(1),
        res.intactPct.toFixed(1),
        res.surfaceArea.toFixed(2),
        res.activationEnergy.toFixed(1),
        res.rateConstant.toExponential(3),
        res.processEfficiency.toFixed(1),
        Math.round(res.viscosity),
        res.sedimentationRisk.toFixed(1),
        statusKo
      ].join(","));
    }

    if (experiments.dispersed) pushRow(experiments.dispersed.label, experiments.dispersed.state, experiments.dispersed.result);
    if (experiments.aggregated) pushRow(experiments.aggregated.label, experiments.aggregated.state, experiments.aggregated.result);
    var curState = readState();
    pushRow("현재조건스냅샷", curState, calculateModel(curState));

    var csvContent = "\uFEFF" + rows.join("\r\n");
    var blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "mxene-emulsion-log.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    document.querySelectorAll(".tab-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === tabId + "Tab");
    });
    if (tabId === "simulator") {
      updateAll();
    }
  }

  function switchConsolePane(paneId) {
    document.querySelectorAll(".console-tab-btn").forEach(function (btn) {
      var active = btn.dataset.consolePane === paneId;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".console-pane").forEach(function (pane) {
      pane.classList.toggle("active", pane.id === paneId);
    });
  }

  function startCanvasAnimation() {
    if (rafId) return;
    function tick(now) {
      var simActive = document.getElementById("simulatorTab").classList.contains("active");
      if (simActive && document.visibilityState === "visible" && now - lastCanvasDrawMs >= 42) {
        lastCanvasDrawMs = now;
        animFrame += 1;
        if (lastState && lastResult) {
          drawParticles(lastState, lastResult);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    }
    rafId = window.requestAnimationFrame(tick);
  }

  // ===== Event Bindings =====
  inputs.forEach(function (input) {
    input.addEventListener("input", function (event) {
      var key = event.target.dataset.key;
      presetSelect.value = "";
      var parsed = sanitizeValue(key, event.target.value, false);
      if (parsed) {
        syncInputs(key, parsed.value);
        showNotice("");
        updateAll();
      }
    });

    function commitNumber(event) {
      var key = event.target.dataset.key;
      var parsed = sanitizeValue(key, event.target.value, true);
      syncInputs(key, parsed.value);
      showNotice(parsed.corrected ? parsed.reason : "");
      updateAll();
    }

    input.addEventListener("change", commitNumber);
    input.addEventListener("blur", commitNumber);
  });

  presetSelect.addEventListener("change", function () {
    var key = presetSelect.value;
    if (!key || !PRESETS[key]) return;
    applyStatePatch(PRESETS[key]);
    showNotice("");
    updateAll();
  });

  document.getElementById("runDispersed").addEventListener("click", function () {
    selectedScenario = "dispersed";
    setScenarioSummary(readState());
  });

  document.getElementById("runAggregated").addEventListener("click", function () {
    selectedScenario = "aggregated";
    setScenarioSummary(readState());
  });

  document.getElementById("startExperiment").addEventListener("click", runSelectedExperiment);
  document.getElementById("compareResults").addEventListener("click", compareExperiments);
  document.getElementById("qcCompareTrigger").addEventListener("click", compareExperiments);
  document.getElementById("downloadCsvBtn").addEventListener("click", downloadCsv);

  document.getElementById("resetExperiment").addEventListener("click", function () {
    if (runAnimId) {
      window.cancelAnimationFrame(runAnimId);
      runAnimId = null;
    }
    isRunningExperiment = false;
    experiments.dispersed = null;
    experiments.aggregated = null;
    presetSelect.value = "optimal";
    applyStatePatch(PRESETS.optimal);
    selectedScenario = "dispersed";
    showNotice("");

    document.getElementById("surfaceDropCard").textContent = "-";
    document.getElementById("rateDropCard").textContent = "-";
    document.getElementById("optimumCard").textContent = "-";
    document.getElementById("changeDispersion").textContent = "-";
    document.getElementById("changeSurface").textContent = "-";
    document.getElementById("changeRate").textContent = "-";
    document.getElementById("changeYield").textContent = "-";
    document.getElementById("runProgress").style.width = "0%";
    document.getElementById("runPercent").className = "status-pill";
    document.getElementById("runPercent").textContent = "대기";
    document.getElementById("eventState").className = "status-pill";
    document.getElementById("eventState").textContent = "실험 대기";
    document.getElementById("finalFormulation").textContent = "실험 시작 후 판정됩니다.";
    document.getElementById("finalEfficiencyMeaning").textContent = "전후 효율 변화 해석이 표시됩니다.";
    document.getElementById("finalProductMeaning").textContent = "안정성 및 산화 열화 요약이 표시됩니다.";

    reportBody.innerHTML =
      "<p>현재 조건에서 Ti₃C₂Tₓ의 제타 전위, 산화 잔존율, 유효 표면적, 활성화 에너지 감소, 공정 효율을 실시간 계산하고 있습니다.</p>" +
      '<p class="notice">분산 실험과 응집 실험을 모두 실행하면 정량 비교 리포트가 생성됩니다.</p>';

    renderResultTable();
    updateAll();
  });

  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.dataset.tab);
    });
  });

  document.getElementById("consoleTabBar").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-console-pane]");
    if (btn) {
      switchConsolePane(btn.dataset.consolePane);
    }
  });

  document.getElementById("kineticModeBar").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-chart-mode]");
    if (!btn) return;
    chartMode = btn.dataset.chartMode;
    document.querySelectorAll("#kineticModeBar [data-chart-mode]").forEach(function (item) {
      item.classList.toggle("active", item === btn);
    });
    updateAll();
  });

  document.getElementById("pfdStepsGrid").addEventListener("click", function (event) {
    var card = event.target.closest("[data-pfd-step]");
    if (!card) return;
    activePfdStep = Number(card.dataset.pfdStep);
    var st = readState();
    renderPfdTab(st, calculateModel(st));
  });

  document.getElementById("inquiryFilterBar").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-subject]");
    if (!btn) return;
    activeInquiryFilter = btn.dataset.subject;
    renderInquiryTab();
  });

  document.getElementById("inquiryGrid").addEventListener("click", function (event) {
    var btn = event.target.closest(".apply-inquiry-btn");
    if (!btn) return;
    var taskId = btn.dataset.inquiryId;
    var task = INQUIRY_TASKS.find(function (t) { return t.id === taskId; });
    if (!task) return;
    presetSelect.value = "";
    applyStatePatch(task.patch);
    switchTab("simulator");
    switchConsolePane(task.pane);
    showNotice("탐구 과제 [" + task.title + "] 조건을 시뮬레이터에 적용했습니다.");
    updateAll();
  });

  window.addEventListener("resize", function () {
    if (document.getElementById("simulatorTab").classList.contains("active")) {
      updateAll();
    }
  });

  // Init
  seedParticles(45);
  applyStatePatch(PRESETS.optimal);
  renderInquiryTab();
  renderResultTable();
  updateAll();
  startCanvasAnimation();
})(typeof window !== "undefined" ? window : globalThis);
