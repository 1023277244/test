(() => {
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const logoutBtn = document.getElementById('logoutBtn');

  const sidebarItems = Array.from(document.querySelectorAll('.sidebar-item'));
  const pages = Array.from(document.querySelectorAll('.page'));

  function setOverlayVisible(visible) {
    if (!overlay) return;
    overlay.hidden = !visible;
  }

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add('open');
    setOverlayVisible(true);
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove('open');
    setOverlayVisible(false);
  }

  function toggleSidebar(e) {
    e?.stopPropagation?.();
    if (!sidebar) return;
    if (sidebar.classList.contains('open')) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }

  menuToggle?.addEventListener('click', toggleSidebar);
  overlay?.addEventListener('click', closeSidebar);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSidebar();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1100) closeSidebar();
  });

  function refreshMaps() {
    const mapIds = ['sourceMap', 'stationMap', 'routeMap', 'selectionMap', 'logisticsMap'];
    mapIds.forEach((id) => {
      const map = window.maps?.[id];
      if (map) map.invalidateSize();
    });
  }

  function showPage(pageId) {
    pages.forEach((p) => p.classList.toggle('active-page', p.id === pageId));
    sidebarItems.forEach((i) => i.classList.toggle('active', i.dataset.page === pageId));
    closeSidebar();

    setTimeout(refreshMaps, 150);

    if (pageId === 'station') {
      setTimeout(() => window.__stationMapController?.onShow?.(), 180);
    }

    if (pageId === 'cost') {
      setTimeout(() => window.__costController?.onShow?.(), 120);
    }

    if (pageId === 'transport') {
      setTimeout(() => window.__transportController?.onShow?.(), 120);
    }

    if (pageId === 'demand') {
      setTimeout(() => window.__demandController?.onShow?.(), 120);
    }
  }

  sidebarItems.forEach((item) => {
    item.addEventListener('click', () => {
      const pageId = item.dataset.page;
      if (!pageId) return;
      showPage(pageId);
    });
  });

  const overviewLinks = Array.from(document.querySelectorAll('.overview-link'));
  overviewLinks.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pageId = btn.dataset.page;
      if (!pageId) return;
      showPage(pageId);
    });
  });

  const initialItem = sidebarItems.find((i) => i.classList.contains('active')) || sidebarItems[0];
  if (initialItem?.dataset?.page) {
    showPage(initialItem.dataset.page);
  }

  logoutBtn?.addEventListener('click', () => {
    window.alert('已退出。');
  });

  window.maps = window.maps || {};

  function createStationMapController() {
    const UI = {
      crumbNational: document.getElementById('stationCrumbNational'),
      crumbCurrent: document.getElementById('stationCrumbCurrent'),
      backBtn: document.getElementById('stationBackBtn'),
      refreshBtn: document.getElementById('stationRefreshBtn'),
      hint: document.getElementById('stationHint'),
      scope: document.getElementById('stationScope'),
      count: document.getElementById('stationCount'),
      note: document.getElementById('stationNote'),
      list: document.getElementById('stationList'),
    };

    const demoStations = [
      { id: 'sd-jn-1', name: '济南加氢站', province: '山东省', city: '济南', lat: 36.67, lng: 117.02, status: '运营中', type: '中型站' },
      { id: 'sd-qd-1', name: '青岛加氢站', province: '山东省', city: '青岛', lat: 36.08, lng: 120.35, status: '运营中', type: '大型站' },
      { id: 'sd-zb-1', name: '淄博加氢站', province: '山东省', city: '淄博', lat: 36.80, lng: 118.08, status: '运营中', type: '中型站' },
      { id: 'sd-dz-1', name: '德州加氢站', province: '山东省', city: '德州', lat: 37.45, lng: 116.30, status: '规划中', type: '中型站' },
      { id: 'sd-wf-1', name: '潍坊加氢站', province: '山东省', city: '潍坊', lat: 36.70, lng: 119.10, status: '运营中', type: '中型站' },

      { id: 'bj-1', name: '北京示范加氢站', province: '北京市', city: '北京', lat: 39.90, lng: 116.40, status: '运营中', type: '示范站' },
      { id: 'sh-1', name: '上海示范加氢站', province: '上海市', city: '上海', lat: 31.23, lng: 121.47, status: '运营中', type: '示范站' },
      { id: 'gd-gz-1', name: '广州加氢站', province: '广东省', city: '广州', lat: 23.13, lng: 113.27, status: '运营中', type: '大型站' },
      { id: 'gd-sz-1', name: '深圳加氢站', province: '广东省', city: '深圳', lat: 22.55, lng: 114.05, status: '运营中', type: '中型站' },
      { id: 'js-nj-1', name: '南京加氢站', province: '江苏省', city: '南京', lat: 32.06, lng: 118.79, status: '规划中', type: '中型站' },
      { id: 'zj-hz-1', name: '杭州加氢站', province: '浙江省', city: '杭州', lat: 30.27, lng: 120.15, status: '运营中', type: '中型站' },
      { id: 'hb-wh-1', name: '武汉加氢站', province: '湖北省', city: '武汉', lat: 30.59, lng: 114.30, status: '运营中', type: '中型站' },
      { id: 'sc-cd-1', name: '成都加氢站', province: '四川省', city: '成都', lat: 30.67, lng: 104.06, status: '运营中', type: '中型站' },
    ];

    let stations = demoStations;

    function getStationsApiConfig() {
      const cfg = window.APP_CONFIG || {};
      const url = typeof cfg.stationsApiUrl === 'string' ? cfg.stationsApiUrl.trim() : '';
      const headers = cfg.stationsApiHeaders && typeof cfg.stationsApiHeaders === 'object' ? cfg.stationsApiHeaders : {};
      return { url, headers };
    }

    function normalizeStationItem(raw, index) {
      if (!raw || typeof raw !== 'object') return null;

      const lng = Number(raw.longitude ?? raw.lng ?? raw.Longitude ?? raw.LNG);
      const lat = Number(raw.latitude ?? raw.lat ?? raw.Latitude ?? raw.LAT);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;

      const province = String(raw.province ?? raw.Province ?? raw.provinceName ?? raw.province_name ?? '未知省份');
      const city = String(raw.city ?? raw.City ?? raw.cityName ?? raw.city_name ?? '');
      const name = String(raw.name ?? raw.stationName ?? raw.siteName ?? raw.station_name ?? raw.site_name ?? `站点-${index + 1}`);
      const status = String(raw.status ?? raw.state ?? raw.operationStatus ?? '');
      const type = String(raw.type ?? raw.stationType ?? '');
      const id = String(raw.id ?? raw.stationId ?? raw.station_id ?? `${province}-${city}-${name}-${index}`);

      return { id, name, province, city, lat, lng, status, type };
    }

    async function fetchStationsFromApi() {
      const { url, headers } = getStationsApiConfig();
      if (!url) {
        throw new Error('未配置 stationsApiUrl');
      }

      const res = await fetch(url, { method: 'GET', headers });
      if (!res.ok) {
        throw new Error(`接口返回 ${res.status} ${res.statusText}`);
      }

      const json = await res.json();
      const list = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : Array.isArray(json?.items) ? json.items : null;
      if (!list) {
        throw new Error('接口 JSON 结构不符合预期（应为数组，或 {data:[]}/{items:[]}）');
      }

      const normalized = list.map(normalizeStationItem).filter(Boolean);
      if (!normalized.length) {
        throw new Error('未解析到有效站点（请检查 longitude/latitude 字段与坐标范围）');
      }
      return normalized;
    }

    function groupByProvince(list) {
      const map = new Map();
      list.forEach((s) => {
        const key = s.province;
        const entry = map.get(key) || { province: key, count: 0, latSum: 0, lngSum: 0, cities: new Set() };
        entry.count += 1;
        entry.latSum += s.lat;
        entry.lngSum += s.lng;
        entry.cities.add(s.city);
        map.set(key, entry);
      });
      return Array.from(map.values()).map((p) => ({
        province: p.province,
        count: p.count,
        lat: p.latSum / p.count,
        lng: p.lngSum / p.count,
        cities: Array.from(p.cities),
      }));
    }

    function toPopupHtmlStation(s) {
      const safe = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      return [
        `<div style="font-weight:900; margin-bottom:6px;">${safe(s.name)}</div>`,
        `<div style="color:#6b7785; line-height:1.5;">${safe(s.province)} · ${safe(s.city)}</div>`,
        `<div style="color:#6b7785; line-height:1.5;">${safe(s.type)} · ${safe(s.status)}</div>`,
      ].join('');
    }

    function toPopupHtmlProvince(p) {
      const safe = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const cityText = p.cities?.length ? p.cities.slice(0, 5).join('、') : '';
      const suffix = p.cities?.length > 5 ? '…' : '';
      return [
        `<div style="font-weight:900; margin-bottom:6px;">${safe(p.province)}</div>`,
        `<div style="color:#6b7785; line-height:1.5;">站点数量：${safe(p.count)}</div>`,
        cityText ? `<div style="color:#6b7785; line-height:1.5;">覆盖城市：${safe(cityText)}${suffix}</div>` : '',
      ].join('');
    }

    let map = null;
    let baseLayer = null;
    let layerNational = null;
    let layerProvince = null;
    let currentLevel = 'national';
    let currentProvince = null;
    let stationMarkersById = new Map();

    function ensureMap() {
      if (map || typeof L === 'undefined') return;
      const container = document.getElementById('stationMap');
      if (!container) return;

      map = L.map(container, { zoomControl: true }).setView([35.8, 104.2], 4);
      baseLayer = L.tileLayer('https://wprd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&style=7&x={x}&y={y}&z={z}', {
        attribution: '&copy; <a href="https://www.amap.com">高德地图</a>',
        subdomains: ['01', '02', '03', '04'],
        maxZoom: 18,
      });
      baseLayer.addTo(map);

      layerNational = L.layerGroup().addTo(map);
      layerProvince = L.layerGroup();

      window.maps.stationMap = map;
    }

    function setLevelNational() {
      currentLevel = 'national';
      currentProvince = null;
      render();
    }

    function setLevelProvince(provinceName) {
      currentLevel = 'province';
      currentProvince = provinceName;
      render();
    }

    function renderList(list) {
      if (!UI.list) return;
      UI.list.innerHTML = '';

      if (!list.length) {
        const empty = document.createElement('div');
        empty.className = 'muted';
        empty.textContent = '当前范围暂无站点数据。';
        UI.list.appendChild(empty);
        return;
      }

      list.forEach((s) => {
        const item = document.createElement('div');
        item.className = 'station-list-item';

        const main = document.createElement('div');
        main.className = 'station-list-main';
        const name = document.createElement('div');
        name.className = 'station-list-name';
        name.textContent = s.name;
        const meta = document.createElement('div');
        meta.className = 'station-list-meta';
        meta.textContent = `${s.province} · ${s.city} · ${s.type} · ${s.status}`;
        main.appendChild(name);
        main.appendChild(meta);

        const actionWrap = document.createElement('div');
        actionWrap.className = 'station-list-action';
        const btn = document.createElement('button');
        btn.className = 'btn-sm';
        btn.type = 'button';
        btn.textContent = '定位';
        btn.addEventListener('click', () => {
          const marker = stationMarkersById.get(s.id);
          if (!marker || !map) return;
          map.setView([s.lat, s.lng], Math.max(map.getZoom(), 10), { animate: true });
          marker.openPopup();
        });
        actionWrap.appendChild(btn);

        item.appendChild(main);
        item.appendChild(actionWrap);
        UI.list.appendChild(item);
      });
    }

    function updateUI(scopeText, countValue, isProvince) {
      if (UI.crumbCurrent) UI.crumbCurrent.textContent = isProvince ? scopeText : '省级聚合';
      if (UI.scope) UI.scope.textContent = scopeText;
      if (UI.count) UI.count.textContent = String(countValue);
      if (UI.backBtn) UI.backBtn.disabled = !isProvince;
      if (UI.note) {
        UI.note.textContent = '';
      }
      if (UI.hint) {
        UI.hint.textContent = '';
      }
    }

    function renderNational() {
      if (!map || !layerNational) return;
      layerNational.clearLayers();
      if (map.hasLayer(layerProvince)) map.removeLayer(layerProvince);
      if (!map.hasLayer(layerNational)) layerNational.addTo(map);

      stations.forEach((s) => {
        const dot = L.circleMarker([s.lat, s.lng], {
          radius: 4,
          color: '#9aa5b1',
          weight: 1,
          fillColor: '#9aa5b1',
          fillOpacity: 0.45,
        }).addTo(layerNational);
        dot.bindPopup(toPopupHtmlStation(s));
      });

      const provinces = groupByProvince(stations);
      const maxCount = Math.max(...provinces.map((p) => p.count));

      provinces.forEach((p) => {
        const t = maxCount ? p.count / maxCount : 1;
        const radius = 10 + Math.round(t * 14);
        const isDemoProvince = p.province === '山东省';
        const bubble = L.circleMarker([p.lat, p.lng], {
          radius,
          color: isDemoProvince ? '#2b6de5' : '#9aa5b1',
          weight: 2,
          fillColor: isDemoProvince ? '#2b6de5' : '#c3cbd4',
          fillOpacity: isDemoProvince ? 0.22 : 0.18,
        }).addTo(layerNational);

        bubble.bindTooltip(`${p.province}：${p.count} 站`, { direction: 'top', sticky: true });
        bubble.bindPopup(toPopupHtmlProvince(p));
        bubble.on('click', () => {
          if (p.province === '山东省') {
            setLevelProvince('山东省');
          } else {
            bubble.openPopup();
          }
        });
      });

      map.setView([35.8, 104.2], 4);
      updateUI('全国', stations.length, false);
      renderList([]);
    }

    function renderProvince() {
      if (!map) return;
      if (map.hasLayer(layerNational)) map.removeLayer(layerNational);
      if (!map.hasLayer(layerProvince)) layerProvince.addTo(map);
      layerProvince.clearLayers();
      stationMarkersById = new Map();

      const list = stations.filter((s) => s.province === currentProvince);
      list.forEach((s) => {
        const marker = L.marker([s.lat, s.lng]).addTo(layerProvince).bindPopup(toPopupHtmlStation(s));
        stationMarkersById.set(s.id, marker);
      });

      if (list.length) {
        const bounds = L.latLngBounds(list.map((s) => [s.lat, s.lng]));
        map.fitBounds(bounds.pad(0.18));
      } else {
        map.setView([36.6, 118.5], 7);
      }

      updateUI('山东省', list.length, true);
      renderList(list);
    }

    function render() {
      ensureMap();
      if (!map) return;

      if (currentLevel === 'province') {
        renderProvince();
      } else {
        renderNational();
      }
    }

    function bindUI() {
      UI.crumbNational?.addEventListener('click', () => setLevelNational());
      UI.backBtn?.addEventListener('click', () => setLevelNational());

      UI.refreshBtn?.addEventListener('click', async () => {
        const { url } = getStationsApiConfig();
        if (!url) {
          window.alert('尚未配置真实接口：请在 config.js 中填写 window.APP_CONFIG.stationsApiUrl');
          return;
        }

        try {
          UI.refreshBtn.disabled = true;
          const oldText = UI.refreshBtn.textContent;
          UI.refreshBtn.textContent = '加载中…';
          if (UI.hint) UI.hint.textContent = '正在从接口加载站点数据…';

          const fresh = await fetchStationsFromApi();
          stations = fresh;

          if (currentLevel === 'province') {
            const hasProvince = stations.some((s) => s.province === currentProvince);
            if (!hasProvince) {
              currentLevel = 'national';
              currentProvince = null;
            }
          }

          render();
          if (UI.hint) UI.hint.textContent = '';
          UI.refreshBtn.textContent = oldText;
        } catch (err) {
          console.error(err);
          if (UI.hint) UI.hint.textContent = `加载失败：${err?.message || err}`;
        } finally {
          if (UI.refreshBtn) UI.refreshBtn.disabled = false;
          if (UI.refreshBtn && UI.refreshBtn.textContent === '加载中…') UI.refreshBtn.textContent = '刷新数据';
        }
      });
    }

    function onShow() {
      if (!map) return;
      map.invalidateSize();
    }

    return {
      init() {
        bindUI();
        render();
      },
      onShow,
      setLevelNational,
      setLevelProvince,
    };
  }

  function createCostController() {
    const UI = {
      file: document.getElementById('costFile'),
      importBtn: document.getElementById('costImportBtn'),
      loadDemoBtn: document.getElementById('costLoadDemoBtn'),
      clearBtn: document.getElementById('costClearBtn'),
      runBtn: document.getElementById('costRunBtn'),
      copyBtn: document.getElementById('costCopyBtn'),
      status: document.getElementById('costStatus'),
      dataText: document.getElementById('costDataText'),
      msg: document.getElementById('costDataMsg'),
      a1: document.getElementById('costA1'),
      a2: document.getElementById('costA2'),
      a3: document.getElementById('costA3'),
      b: document.getElementById('costB'),
      scale: document.getElementById('costScale'),
      adjust: document.getElementById('costAdjust'),
      year: document.getElementById('costYear'),
      unit: document.getElementById('costUnit'),
      equationText: document.getElementById('costEquationText'),
      kpiCount: document.getElementById('costKpiCount'),
      kpiAvg: document.getElementById('costKpiAvg'),
      kpiRange: document.getElementById('costKpiRange'),
      coefChart: document.getElementById('costCoefChart'),
      cityChart: document.getElementById('costCityChart'),
      tableBody: document.getElementById('costTableBody'),
    };

    let coefChartInstance = null;
    let cityChartInstance = null;
    let lastRows = [];
    let lastResult = [];

    const CSV_DEMO = [
      'city,x1,x2,x3',
      '济南,0.62,0.52,3.12',
      '青岛,0.54,0.46,3.31',
      '潍坊,0.49,0.68,3.05',
      '淄博,0.60,0.56,2.66',
      '烟台,0.55,0.62,3.28',
    ].join('\n');

    function setStatus(text) {
      if (UI.status) UI.status.textContent = text;
    }

    function setMsg(kind, text) {
      if (!UI.msg) return;
      if (!text) {
        UI.msg.hidden = true;
        UI.msg.textContent = '';
        UI.msg.classList.remove('is-error', 'is-ok');
        return;
      }
      UI.msg.hidden = false;
      UI.msg.textContent = text;
      UI.msg.classList.toggle('is-error', kind === 'error');
      UI.msg.classList.toggle('is-ok', kind === 'ok');
    }

    function toNumber(v) {
      const n = Number(String(v ?? '').trim());
      return Number.isFinite(n) ? n : null;
    }

    function readParams() {
      const a1 = toNumber(UI.a1?.value);
      const a2 = toNumber(UI.a2?.value);
      const a3 = toNumber(UI.a3?.value);
      const b = toNumber(UI.b?.value);
      const scale = toNumber(UI.scale?.value);
      const adjustPct = toNumber(UI.adjust?.value);
      const unit = UI.unit?.value || '元/kg';

      if ([a1, a2, a3, b, scale, adjustPct].some((x) => x === null)) {
        throw new Error('参数中存在非数字值，请检查系数/放缩/调整输入。');
      }
      return { a1, a2, a3, b, scale, adjustPct, unit };
    }

    function updateEquationPreview() {
      if (!UI.equationText) return;
      const a1 = UI.a1?.value ?? 'a1';
      const a2 = UI.a2?.value ?? 'a2';
      const a3 = UI.a3?.value ?? 'a3';
      const b = UI.b?.value ?? 'b';
      UI.equationText.textContent = `Y = ${a1}·X1 + ${a2}·X2 + ${a3}·X3 + ${b}`;
    }

    function parseCSV(text) {
      const raw = String(text || '').replace(/\r\n/g, '\n').trim();
      if (!raw) return [];
      const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) return [];

      const header = lines[0].split(/\s*,\s*/).map((h) => h.trim());
      const idx = (names) => names.map((n) => header.findIndex((h) => h.toLowerCase() === n)).find((i) => i >= 0);

      const iCity = idx(['city', '城市', '地区', 'name']);
      const iX1 = idx(['x1', 'coal', 'coalprice', '煤炭', '煤炭价格']);
      const iX2 = idx(['x2', 'electric', 'electricity', 'power', '电价', '用电', '用电价格']);
      const iX3 = idx(['x3', 'gas', 'ng', '天然气', '气价', '天然气价格']);

      const required = [iCity, iX1, iX2, iX3];
      if (required.some((i) => i === undefined)) {
        throw new Error('CSV 表头缺少必需字段：city/x1/x2/x3（或对应别名）。');
      }

      const rows = [];
      for (let i = 1; i < lines.length; i += 1) {
        const cols = lines[i].split(/\s*,\s*/);
        const city = String(cols[iCity] ?? '').trim();
        const x1 = toNumber(cols[iX1]);
        const x2 = toNumber(cols[iX2]);
        const x3 = toNumber(cols[iX3]);
        if (!city || x1 === null || x2 === null || x3 === null) continue;
        rows.push({ city, x1, x2, x3 });
      }
      return rows;
    }

    function parseJSON(text) {
      const obj = JSON.parse(text);
      const list = Array.isArray(obj) ? obj : Array.isArray(obj?.data) ? obj.data : Array.isArray(obj?.items) ? obj.items : null;
      if (!list) return [];

      const pick = (o, keys) => {
        for (const k of keys) {
          if (o && Object.prototype.hasOwnProperty.call(o, k)) return o[k];
        }
        return undefined;
      };

      const rows = [];
      list.forEach((o) => {
        const city = String(pick(o, ['city', '城市', '地区', 'name', 'region']) ?? '').trim();
        const x1 = toNumber(pick(o, ['x1', 'X1', 'coal', '煤炭', '煤炭价格']));
        const x2 = toNumber(pick(o, ['x2', 'X2', 'electric', 'electricity', 'power', '电价', '用电价格']));
        const x3 = toNumber(pick(o, ['x3', 'X3', 'gas', 'ng', '天然气', '天然气价格']));
        if (!city || x1 === null || x2 === null || x3 === null) return;
        rows.push({ city, x1, x2, x3 });
      });
      return rows;
    }

    function parseRowsFromText(text) {
      const t = String(text || '').trim();
      if (!t) return [];

      if (t.startsWith('{') || t.startsWith('[')) {
        return parseJSON(t);
      }
      return parseCSV(t);
    }

    function compute(rows, params) {
      const factor = 1 + params.adjustPct / 100;
      return rows.map((r) => {
        const y = params.a1 * r.x1 + params.a2 * r.x2 + params.a3 * r.x3 + params.b;
        const cost = y * params.scale * factor;
        return { ...r, y, cost };
      });
    }

    function formatNum(n) {
      if (!Number.isFinite(n)) return '-';
      return (Math.round(n * 1000) / 1000).toString();
    }

    function renderKPIs(result, unit) {
      if (!UI.kpiCount || !UI.kpiAvg || !UI.kpiRange) return;
      if (!result.length) {
        UI.kpiCount.textContent = '-';
        UI.kpiAvg.textContent = '-';
        UI.kpiRange.textContent = '-';
        return;
      }
      const costs = result.map((r) => r.cost).filter(Number.isFinite);
      const avg = costs.reduce((a, b) => a + b, 0) / costs.length;
      const min = Math.min(...costs);
      const max = Math.max(...costs);
      UI.kpiCount.textContent = String(result.length);
      UI.kpiAvg.textContent = `${formatNum(avg)} ${unit}`;
      UI.kpiRange.textContent = `${formatNum(min)} ~ ${formatNum(max)} ${unit}`;
    }

    function renderTable(result) {
      if (!UI.tableBody) return;
      UI.tableBody.innerHTML = result
        .map((r) => {
          return (
            '<tr>' +
            `<td>${String(r.city)}</td>` +
            `<td>${formatNum(r.x1)}</td>` +
            `<td>${formatNum(r.x2)}</td>` +
            `<td>${formatNum(r.x3)}</td>` +
            `<td>${formatNum(r.y)}</td>` +
            `<td>${formatNum(r.cost)}</td>` +
            '</tr>'
          );
        })
        .join('');
    }

    function ensureCoefChart(params) {
      if (!UI.coefChart || typeof Chart === 'undefined') return;
      const labels = ['|a1|', '|a2|', '|a3|'];
      const data = [Math.abs(params.a1), Math.abs(params.a2), Math.abs(params.a3)];

      if (!coefChartInstance) {
        coefChartInstance = new Chart(UI.coefChart, {
          type: 'bar',
          data: {
            labels,
            datasets: [
              {
                label: '敏感性（绝对值）',
                data,
                backgroundColor: ['rgba(43,109,229,0.55)', 'rgba(29,84,196,0.55)', 'rgba(255,224,138,0.8)'],
                borderColor: ['rgba(43,109,229,0.9)', 'rgba(29,84,196,0.9)', 'rgba(255,224,138,1)'],
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              x: { grid: { display: false } },
              y: { grid: { color: 'rgba(0,0,0,0.06)' } },
            },
          },
        });
      } else {
        coefChartInstance.data.labels = labels;
        coefChartInstance.data.datasets[0].data = data;
        coefChartInstance.update();
      }
    }

    function ensureCityChart(result, unit, yearText) {
      if (!UI.cityChart || typeof Chart === 'undefined') return;
      const labels = result.map((r) => r.city);
      const data = result.map((r) => r.cost);

      const dataset = {
        label: `${yearText} 预测成本（${unit}）`,
        data,
        backgroundColor: 'rgba(43,109,229,0.35)',
        borderColor: 'rgba(43,109,229,0.85)',
        borderWidth: 1,
      };

      if (!cityChartInstance) {
        cityChartInstance = new Chart(UI.cityChart, {
          type: 'bar',
          data: { labels, datasets: [dataset] },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: true },
              tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatNum(ctx.raw)} ${unit}` } },
            },
            scales: {
              x: { grid: { display: false }, ticks: { maxRotation: 40, minRotation: 0 } },
              y: { grid: { color: 'rgba(0,0,0,0.06)' } },
            },
          },
        });
      } else {
        cityChartInstance.data.labels = labels;
        cityChartInstance.data.datasets = [dataset];
        cityChartInstance.update();
      }
    }

    function run() {
      try {
        const params = readParams();
        const text = UI.dataText?.value || '';
        const rows = parseRowsFromText(text);
        if (!rows.length) {
          setMsg('error', '未解析到有效数据行。请导入 CSV/JSON 或点击“载入示例”。');
          setStatus('未导入数据');
          renderKPIs([], params.unit);
          renderTable([]);
          ensureCoefChart(params);
          return;
        }

        const result = compute(rows, params);
        lastRows = rows;
        lastResult = result;
        setMsg('ok', `已解析 ${rows.length} 行数据，已生成预测结果。`);
        setStatus(`已导入 ${rows.length} 行 · ${UI.year?.value || ''} 年`);
        renderKPIs(result, params.unit);
        renderTable(result);
        ensureCoefChart(params);
        ensureCityChart(result, params.unit, UI.year?.value || '');
      } catch (err) {
        setMsg('error', err?.message || String(err));
      }
    }

    async function handleFile(file) {
      if (!file) return;
      const text = await file.text();
      if (UI.dataText) UI.dataText.value = text;
      run();
    }

    function toCsv(result) {
      const header = ['city', 'x1', 'x2', 'x3', 'y', 'cost'];
      const lines = [header.join(',')];
      result.forEach((r) => {
        lines.push([r.city, r.x1, r.x2, r.x3, r.y, r.cost].map((v) => String(v)).join(','));
      });
      return lines.join('\n');
    }

    async function copyCsv() {
      if (!lastResult.length) {
        setMsg('error', '暂无结果可复制，请先生成预测。');
        return;
      }
      const text = toCsv(lastResult);
      try {
        await navigator.clipboard.writeText(text);
        setMsg('ok', '已复制 CSV 到剪贴板。');
      } catch {
        window.prompt('复制以下 CSV：', text);
      }
    }

    function bindUI() {
      UI.importBtn?.addEventListener('click', () => UI.file?.click());
      UI.file?.addEventListener('change', () => handleFile(UI.file.files?.[0]));

      UI.loadDemoBtn?.addEventListener('click', () => {
        if (UI.dataText) UI.dataText.value = CSV_DEMO;
        setStatus('已载入示例数据');
        run();
      });

      UI.clearBtn?.addEventListener('click', () => {
        if (UI.dataText) UI.dataText.value = '';
        setStatus('未导入数据');
        setMsg(null, null);
        renderKPIs([], UI.unit?.value || '元/kg');
        renderTable([]);
      });

      UI.runBtn?.addEventListener('click', run);
      UI.copyBtn?.addEventListener('click', copyCsv);

      [UI.a1, UI.a2, UI.a3, UI.b].forEach((el) => {
        el?.addEventListener('input', () => {
          updateEquationPreview();
          try {
            const params = readParams();
            ensureCoefChart(params);
          } catch {
          }
        });
      });
    }

    function onShow() {
      try {
        coefChartInstance?.resize?.();
        cityChartInstance?.resize?.();
      } catch {
      }
    }

    return {
      init() {
        bindUI();
        updateEquationPreview();
        try {
          ensureCoefChart(readParams());
        } catch {
        }

        if (UI.dataText && !String(UI.dataText.value || '').trim()) {
          UI.dataText.value = CSV_DEMO;
          setStatus('已载入示例数据');
          run();
        }
      },
      onShow,
      run,
      getState() {
        return { rows: lastRows, result: lastResult };
      },
    };
  }

  function createTransportController() {
    const UI = {
      file: document.getElementById('tpFile'),
      importBtn: document.getElementById('tpImportBtn'),
      loadDemoBtn: document.getElementById('tpLoadDemoBtn'),
      clearBtn: document.getElementById('tpClearBtn'),
      runBtn: document.getElementById('tpRunBtn'),
      copyBtn: document.getElementById('tpCopyBtn'),
      status: document.getElementById('tpStatus'),
      dataText: document.getElementById('tpDataText'),
      msg: document.getElementById('tpDataMsg'),

      equationText: document.getElementById('tpEquationText'),

      gasPreset: document.getElementById('tpGasPreset'),
      gasK: document.getElementById('tpGasK'),
      gasC: document.getElementById('tpGasC'),

      liqPreset: document.getElementById('tpLiqPreset'),
      liqK: document.getElementById('tpLiqK'),
      liqC: document.getElementById('tpLiqC'),

      pipePreset: document.getElementById('tpPipePreset'),
      pipeK: document.getElementById('tpPipeK'),
      pipeC: document.getElementById('tpPipeC'),

      kpiCount: document.getElementById('tpKpiCount'),
      kpiAvgMin: document.getElementById('tpKpiAvgMin'),
      kpiShare: document.getElementById('tpKpiShare'),

      sensitivityChart: document.getElementById('tpSensitivityChart'),
      distanceChart: document.getElementById('tpDistanceChart'),
      routeChart: document.getElementById('tpRouteChart'),

      tableBody: document.getElementById('tpTableBody'),
    };

    let sensitivityChartInstance = null;
    let distanceChartInstance = null;
    let routeChartInstance = null;
    let lastRows = [];
    let lastResult = [];

    const CSV_DEMO = [
      'from,to,distance_km,qty_kg',
      '济南,淄博,80,1200',
      '济南,潍坊,150,1500',
      '济南,青岛,360,1800',
      '济南,烟台,460,1600',
      '青岛,潍坊,210,1300',
      '淄博,东营,260,1100',
      '德州,临沂,520,1400',
    ].join('\n');

    const METHOD_META = {
      gas: { label: '气氢拖车', color: '#0a9396' },
      liquid: { label: '液氢罐车', color: '#e9b741' },
      pipeline: { label: '管道输氢', color: '#005f73' },
    };

    const PRESETS = {
      gas: {
        20: { k: 0.06, c: 5 },
        30: { k: 0.045, c: 4.5 },
        50: { k: 0.03, c: 4 },
      },
      liquid: {
        5: { k: 0.005, c: 10 },
        30: { k: 0.004, c: 9 },
        100: { k: 0.0035, c: 8.2 },
      },
      pipeline: {
        25: { k: 0.02, c: 8.5 },
        50: { k: 0.017, c: 7.5 },
        75: { k: 0.015, c: 6.8 },
      },
    };

    function setStatus(text) {
      if (UI.status) UI.status.textContent = text;
    }

    function setMsg(text, kind = 'ok') {
      if (!UI.msg) return;
      UI.msg.textContent = text;
      UI.msg.classList.toggle('is-error', kind === 'error');
      UI.msg.classList.toggle('is-ok', kind === 'ok');
    }

    function safeNum(v) {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }

    function parseNumInput(el, fallback) {
      if (!el) return fallback;
      const n = safeNum(String(el.value ?? '').trim());
      return n ?? fallback;
    }

    function round2(n) {
      return Math.round(n * 100) / 100;
    }

    function clamp(n, min, max) {
      return Math.min(max, Math.max(min, n));
    }

    function escapeCsvCell(value) {
      const s = String(value ?? '');
      if (/[,\n\r\"]/g.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    }

    function updateEquationPreview() {
      if (!UI.equationText) return;
      UI.equationText.textContent = 'C_method(S) = k·S + c';
    }

    function applyPreset(group, key) {
      const preset = PRESETS[group]?.[key];
      if (!preset) return;
      if (group === 'gas') {
        if (UI.gasK) UI.gasK.value = String(preset.k);
        if (UI.gasC) UI.gasC.value = String(preset.c);
      }
      if (group === 'liquid') {
        if (UI.liqK) UI.liqK.value = String(preset.k);
        if (UI.liqC) UI.liqC.value = String(preset.c);
      }
      if (group === 'pipeline') {
        if (UI.pipeK) UI.pipeK.value = String(preset.k);
        if (UI.pipeC) UI.pipeC.value = String(preset.c);
      }
    }

    function readParams() {
      const gas = { k: parseNumInput(UI.gasK, 0.06), c: parseNumInput(UI.gasC, 5) };
      const liquid = { k: parseNumInput(UI.liqK, 0.005), c: parseNumInput(UI.liqC, 10) };
      const pipeline = { k: parseNumInput(UI.pipeK, 0.02), c: parseNumInput(UI.pipeC, 8.5) };
      return { gas, liquid, pipeline };
    }

    function unitCost(k, c, distanceKm) {
      const s = safeNum(distanceKm);
      if (s === null) return null;
      return k * s + c;
    }

    function normalizeRow(raw, index) {
      if (!raw || typeof raw !== 'object') return null;

      const from = String(raw.from ?? raw.origin ?? raw.source ?? raw.city_from ?? raw.start ?? '').trim();
      const to = String(raw.to ?? raw.destination ?? raw.target ?? raw.city_to ?? raw.end ?? '').trim();

      const dist = safeNum(raw.distance_km ?? raw.distanceKm ?? raw.distance ?? raw.km ?? raw.S ?? raw.s);
      const qty = safeNum(raw.qty_kg ?? raw.qtyKg ?? raw.qty ?? raw.quantity ?? raw.demand_kg ?? raw.demandKg ?? raw.demand);

      const distance_km = dist ?? null;
      if (distance_km === null || distance_km <= 0) return null;
      const qty_kg = qty && qty > 0 ? qty : 1000;

      return {
        from: from || `城市${index + 1}`,
        to: to || `城市${index + 1}-目的地`,
        distance_km,
        qty_kg,
      };
    }

    function parseCSV(text) {
      const lines = String(text || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (!lines.length) return [];

      const header = lines[0].split(',').map((s) => s.trim());
      const rows = [];
      for (let i = 1; i < lines.length; i += 1) {
        const parts = lines[i].split(',');
        const obj = {};
        header.forEach((h, idx) => {
          obj[h] = (parts[idx] ?? '').trim();
        });
        rows.push(obj);
      }
      return rows;
    }

    function parseJSON(text) {
      const json = JSON.parse(text);
      const list = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : Array.isArray(json?.items) ? json.items : null;
      if (!list) throw new Error('JSON 结构不符合预期（应为数组，或 {data:[]}/{items:[]}）');
      return list;
    }

    function parseInput(text) {
      const raw = String(text || '').trim();
      if (!raw) return [];

      if (raw.startsWith('[') || raw.startsWith('{')) {
        return parseJSON(raw);
      }
      return parseCSV(raw);
    }

    function compute(rows, params) {
      const out = [];
      rows.forEach((r) => {
        const gas = unitCost(params.gas.k, params.gas.c, r.distance_km);
        const liquid = unitCost(params.liquid.k, params.liquid.c, r.distance_km);
        const pipeline = unitCost(params.pipeline.k, params.pipeline.c, r.distance_km);
        if (gas === null || liquid === null || pipeline === null) return;

        const candidates = [
          { method: 'gas', value: gas },
          { method: 'liquid', value: liquid },
          { method: 'pipeline', value: pipeline },
        ];
        candidates.sort((a, b) => a.value - b.value);
        const best = candidates[0];
        const min_unit_cost = best.value;
        const total_cost = min_unit_cost * r.qty_kg;

        out.push({
          ...r,
          gas,
          liquid,
          pipeline,
          method: best.method,
          min_unit_cost,
          total_cost,
        });
      });
      return out;
    }

    function renderKPIs(result) {
      if (UI.kpiCount) UI.kpiCount.textContent = result.length ? String(result.length) : '-';

      if (UI.kpiAvgMin) {
        if (!result.length) {
          UI.kpiAvgMin.textContent = '-';
        } else {
          const avg = result.reduce((sum, r) => sum + r.min_unit_cost, 0) / result.length;
          UI.kpiAvgMin.textContent = `${round2(avg)} 元/kg`;
        }
      }

      if (UI.kpiShare) {
        if (!result.length) {
          UI.kpiShare.textContent = '-';
        } else {
          const counts = { gas: 0, liquid: 0, pipeline: 0 };
          result.forEach((r) => {
            if (counts[r.method] !== undefined) counts[r.method] += 1;
          });
          UI.kpiShare.textContent = `气氢 ${counts.gas} / 液氢 ${counts.liquid} / 管道 ${counts.pipeline}`;
        }
      }
    }

    function renderTable(result) {
      if (!UI.tableBody) return;
      UI.tableBody.innerHTML = '';

      if (!result.length) return;
      result.forEach((r) => {
        const tr = document.createElement('tr');
        const cells = [
          r.from,
          r.to,
          round2(r.distance_km),
          round2(r.qty_kg),
          round2(r.gas),
          round2(r.liquid),
          round2(r.pipeline),
          METHOD_META[r.method]?.label ?? r.method,
          round2(r.min_unit_cost),
          Math.round(r.total_cost),
        ];

        cells.forEach((v) => {
          const td = document.createElement('td');
          td.textContent = String(v);
          tr.appendChild(td);
        });
        UI.tableBody.appendChild(tr);
      });
    }

    function ensureSensitivityChart(params) {
      if (!UI.sensitivityChart || typeof Chart === 'undefined') return;

      const data = [Math.abs(params.gas.k), Math.abs(params.liquid.k), Math.abs(params.pipeline.k)];
      const labels = [METHOD_META.gas.label, METHOD_META.liquid.label, METHOD_META.pipeline.label];
      const colors = [METHOD_META.gas.color, METHOD_META.liquid.color, METHOD_META.pipeline.color];

      if (!sensitivityChartInstance) {
        sensitivityChartInstance = new Chart(UI.sensitivityChart, {
          type: 'bar',
          data: {
            labels,
            datasets: [{ label: '|k|', data, backgroundColor: colors }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } },
          },
        });
      } else {
        sensitivityChartInstance.data.datasets[0].data = data;
        sensitivityChartInstance.update();
      }
    }

    function ensureDistanceChart(params, rows) {
      if (!UI.distanceChart || typeof Chart === 'undefined') return;

      let minD = 50;
      let maxD = 600;
      if (rows?.length) {
        const dists = rows.map((r) => r.distance_km).filter((d) => Number.isFinite(d));
        if (dists.length) {
          minD = clamp(Math.floor(Math.min(...dists) / 25) * 25, 0, 20000);
          maxD = clamp(Math.ceil(Math.max(...dists) / 25) * 25, 0, 20000);
          if (maxD - minD < 100) maxD = minD + 100;
        }
      }

      const step = maxD - minD > 1000 ? 100 : 25;
      const xs = [];
      for (let s = minD; s <= maxD; s += step) xs.push(s);

      const series = (k, c) => xs.map((s) => round2(k * s + c));
      const datasets = [
        { label: METHOD_META.gas.label, data: series(params.gas.k, params.gas.c), borderColor: METHOD_META.gas.color, tension: 0.25 },
        { label: METHOD_META.liquid.label, data: series(params.liquid.k, params.liquid.c), borderColor: METHOD_META.liquid.color, tension: 0.25 },
        { label: METHOD_META.pipeline.label, data: series(params.pipeline.k, params.pipeline.c), borderColor: METHOD_META.pipeline.color, tension: 0.25 },
      ];

      if (!distanceChartInstance) {
        distanceChartInstance = new Chart(UI.distanceChart, {
          type: 'line',
          data: { labels: xs.map(String), datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
            scales: {
              x: { title: { display: true, text: '距离 (km)' } },
              y: { title: { display: true, text: '单位运输成本 (元/kg)' }, beginAtZero: true },
            },
          },
        });
      } else {
        distanceChartInstance.data.labels = xs.map(String);
        distanceChartInstance.data.datasets = datasets;
        distanceChartInstance.update();
      }
    }

    function ensureRouteChart(result) {
      if (!UI.routeChart || typeof Chart === 'undefined') return;

      const labels = result.map((r) => `${r.from}→${r.to}`);
      const values = result.map((r) => round2(r.min_unit_cost));
      const colors = result.map((r) => METHOD_META[r.method]?.color ?? '#9aa5b1');

      if (!routeChartInstance) {
        routeChartInstance = new Chart(UI.routeChart, {
          type: 'bar',
          data: {
            labels,
            datasets: [{ label: '最低单位成本 (元/kg)', data: values, backgroundColor: colors }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  afterLabel: (ctx) => {
                    const r = result[ctx.dataIndex];
                    if (!r) return '';
                    return `方案：${METHOD_META[r.method]?.label ?? r.method}（气氢 ${round2(r.gas)} / 液氢 ${round2(r.liquid)} / 管道 ${round2(r.pipeline)}）`;
                  },
                },
              },
            },
            scales: { y: { beginAtZero: true } },
          },
        });
      } else {
        routeChartInstance.data.labels = labels;
        routeChartInstance.data.datasets[0].data = values;
        routeChartInstance.data.datasets[0].backgroundColor = colors;
        routeChartInstance.update();
      }
    }

    function run() {
      if (!UI.dataText) return;
      const raw = String(UI.dataText.value || '').trim();
      if (!raw) {
        lastRows = [];
        lastResult = [];
        setMsg('请先导入或粘贴数据（CSV/JSON）。', 'error');
        setStatus('未导入数据');
        renderKPIs([]);
        renderTable([]);
        const params = readParams();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
        ensureRouteChart([]);
        return;
      }

      let list;
      try {
        list = parseInput(raw);
      } catch (err) {
        lastRows = [];
        lastResult = [];
        setMsg(`解析失败：${err?.message || err}`, 'error');
        setStatus('解析失败');
        renderKPIs([]);
        renderTable([]);
        const params = readParams();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
        ensureRouteChart([]);
        return;
      }

      const rows = list.map(normalizeRow).filter(Boolean);
      if (!rows.length) {
        lastRows = [];
        lastResult = [];
        setMsg('未解析到有效数据：请确认 distance_km 为正数。', 'error');
        setStatus('无有效数据');
        renderKPIs([]);
        renderTable([]);
        const params = readParams();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
        ensureRouteChart([]);
        return;
      }

      const params = readParams();
      const result = compute(rows, params);

      lastRows = rows;
      lastResult = result;

      setMsg(`已解析 ${rows.length} 条线路，已完成计算。`, 'ok');
      setStatus('已生成预测');

      renderKPIs(result);
      renderTable(result);
      ensureSensitivityChart(params);
      ensureDistanceChart(params, rows);
      ensureRouteChart(result);
    }

    async function copyCSV() {
      if (!lastResult.length) {
        window.alert('暂无结果可复制，请先生成预测。');
        return;
      }

      const header = ['from', 'to', 'distance_km', 'qty_kg', 'gas', 'liquid', 'pipeline', 'method', 'min_unit_cost', 'total_cost'];
      const lines = [header.join(',')];
      lastResult.forEach((r) => {
        const row = [
          r.from,
          r.to,
          round2(r.distance_km),
          round2(r.qty_kg),
          round2(r.gas),
          round2(r.liquid),
          round2(r.pipeline),
          r.method,
          round2(r.min_unit_cost),
          Math.round(r.total_cost),
        ].map(escapeCsvCell);
        lines.push(row.join(','));
      });

      const csv = lines.join('\n');
      try {
        await navigator.clipboard.writeText(csv);
        setStatus('已复制 CSV');
      } catch {
        window.prompt('复制下面的 CSV：', csv);
      }
    }

    function bindUI() {
      UI.importBtn?.addEventListener('click', () => UI.file?.click());
      UI.file?.addEventListener('change', async () => {
        const file = UI.file?.files?.[0];
        if (!file) return;
        const text = await file.text();
        if (UI.dataText) UI.dataText.value = text;
        setStatus(`已导入：${file.name}`);
        setMsg('文件已导入，可直接点击“生成预测”。', 'ok');
      });

      UI.loadDemoBtn?.addEventListener('click', () => {
        if (UI.dataText) UI.dataText.value = CSV_DEMO;
        setStatus('已载入示例数据');
        setMsg('示例数据已载入，可直接生成预测。', 'ok');
      });

      UI.clearBtn?.addEventListener('click', () => {
        if (UI.dataText) UI.dataText.value = '';
        if (UI.tableBody) UI.tableBody.innerHTML = '';
        lastRows = [];
        lastResult = [];
        renderKPIs([]);
        const params = readParams();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
        ensureRouteChart([]);
        setStatus('已清空');
        setMsg('已清空数据。', 'ok');
      });

      UI.runBtn?.addEventListener('click', run);
      UI.copyBtn?.addEventListener('click', copyCSV);

      UI.gasPreset?.addEventListener('change', () => {
        applyPreset('gas', UI.gasPreset.value);
        const params = readParams();
        updateEquationPreview();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
      });
      UI.liqPreset?.addEventListener('change', () => {
        applyPreset('liquid', UI.liqPreset.value);
        const params = readParams();
        updateEquationPreview();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
      });
      UI.pipePreset?.addEventListener('change', () => {
        applyPreset('pipeline', UI.pipePreset.value);
        const params = readParams();
        updateEquationPreview();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
      });

      const onParamInput = () => {
        const params = readParams();
        updateEquationPreview();
        ensureSensitivityChart(params);
        ensureDistanceChart(params, lastRows);
      };
      [UI.gasK, UI.gasC, UI.liqK, UI.liqC, UI.pipeK, UI.pipeC].forEach((el) => el?.addEventListener('input', onParamInput));

      UI.dataText?.addEventListener('input', () => {
        setStatus('已编辑数据（未计算）');
      });
    }

    function onShow() {
      sensitivityChartInstance?.resize?.();
      distanceChartInstance?.resize?.();
      routeChartInstance?.resize?.();
    }

    return {
      init() {
        bindUI();
        updateEquationPreview();

        if (UI.dataText && !String(UI.dataText.value || '').trim()) {
          UI.dataText.value = CSV_DEMO;
          setStatus('已载入示例数据');
          run();
        } else {
          const params = readParams();
          ensureSensitivityChart(params);
          ensureDistanceChart(params, lastRows);
        }
      },
      onShow,
      run,
      getState() {
        return { rows: lastRows, result: lastResult };
      },
    };
  }

  function createDemandController() {
    const UI = {
      file: document.getElementById('dmFile'),
      importBtn: document.getElementById('dmImportBtn'),
      loadDemoBtn: document.getElementById('dmLoadDemoBtn'),
      clearBtn: document.getElementById('dmClearBtn'),
      runBtn: document.getElementById('dmRunBtn'),
      copyBtn: document.getElementById('dmCopyBtn'),
      status: document.getElementById('dmStatus'),
      dataText: document.getElementById('dmDataText'),
      msg: document.getElementById('dmDataMsg'),

      inputMode: document.getElementById('dmInputMode'),
      unit: document.getElementById('dmUnit'),
      year: document.getElementById('dmYear'),

      coefG: document.getElementById('dmCoefG'),
      coefR: document.getElementById('dmCoefR'),
      coefL: document.getElementById('dmCoefL'),
      coefP: document.getElementById('dmCoefP'),
      intercept: document.getElementById('dmIntercept'),
      adjust: document.getElementById('dmAdjust'),
      stationCap: document.getElementById('dmStationCap'),

      equationText: document.getElementById('dmEquationText'),

      kpiCount: document.getElementById('dmKpiCount'),
      kpiTotal: document.getElementById('dmKpiTotal'),
      kpiTop: document.getElementById('dmKpiTop'),

      coefChart: document.getElementById('dmCoefChart'),
      cityChart: document.getElementById('dmCityChart'),

      tableBody: document.getElementById('dmTableBody'),
    };

    let coefChartInstance = null;
    let cityChartInstance = null;
    let lastRows = [];
    let lastResult = [];

    const CSV_DEMO = [
      'city,year,g,r,l,p',
      '济南,2025,160000,3.0,62,920',
      '青岛,2025,170000,2.8,58,1030',
      '潍坊,2025,120000,3.2,66,940',
      '淄博,2025,130000,2.7,59,470',
      '烟台,2025,150000,2.9,61,710',
    ].join('\n');

    function setStatus(text) {
      if (UI.status) UI.status.textContent = text;
    }

    function setMsg(text, kind = 'ok') {
      if (!UI.msg) return;
      UI.msg.textContent = text;
      UI.msg.classList.toggle('is-error', kind === 'error');
      UI.msg.classList.toggle('is-ok', kind === 'ok');
    }

    function safeNum(v) {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    }

    function parseNumInput(el, fallback) {
      if (!el) return fallback;
      const n = safeNum(String(el.value ?? '').trim());
      return n ?? fallback;
    }

    function round2(n) {
      return Math.round(n * 100) / 100;
    }

    function escapeCsvCell(value) {
      const s = String(value ?? '');
      if (/[,\n\r\"]/g.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    }

    function updateEquationPreview() {
      if (!UI.equationText) return;
      UI.equationText.textContent = 'lnD = aG·lnG + aR·lnR + aL·lnL + aP·lnP + b + adj';
    }

    function readParams() {
      return {
        inputMode: (UI.inputMode?.value || 'raw').toLowerCase(),
        unit: UI.unit?.value || 'kg/day',
        year: UI.year?.value ? Number(UI.year.value) : null,
        aG: parseNumInput(UI.coefG, 12.576),
        aR: parseNumInput(UI.coefR, -43.853),
        aL: parseNumInput(UI.coefL, 4.808),
        aP: parseNumInput(UI.coefP, 0),
        b: parseNumInput(UI.intercept, -115.418),
        adj: parseNumInput(UI.adjust, 0),
        stationCap: Math.max(1, parseNumInput(UI.stationCap, 1000)),
      };
    }

    function normalizeRow(raw, index) {
      if (!raw || typeof raw !== 'object') return null;
      const city = String(raw.city ?? raw.City ?? raw.name ?? raw.cityName ?? '').trim() || `城市${index + 1}`;
      const year = safeNum(raw.year ?? raw.Year ?? raw.y) ?? null;

      const g = safeNum(raw.g ?? raw.G ?? raw.gdp ?? raw.gdp_pc ?? raw.gdpPerCapita ?? raw.G_pc ?? raw.lnG);
      const r = safeNum(raw.r ?? raw.R ?? raw.road ?? raw.road_pc ?? raw.roadPerCapita ?? raw.lnR);
      const l = safeNum(raw.l ?? raw.L ?? raw.land ?? raw.land_pc ?? raw.landPerCapita ?? raw.lnL);
      const p = safeNum(raw.p ?? raw.P ?? raw.pop ?? raw.population ?? raw.lnP);

      const fe = safeNum(raw.fe ?? raw.offset ?? raw.city_fe ?? raw.cityFE);

      return { city, year, g, r, l, p, fe: fe ?? 0 };
    }

    function parseCSV(text) {
      const lines = String(text || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (!lines.length) return [];

      const header = lines[0].split(',').map((s) => s.trim());
      const rows = [];
      for (let i = 1; i < lines.length; i += 1) {
        const parts = lines[i].split(',');
        const obj = {};
        header.forEach((h, idx) => {
          obj[h] = (parts[idx] ?? '').trim();
        });
        rows.push(obj);
      }
      return rows;
    }

    function parseJSON(text) {
      const json = JSON.parse(text);
      const list = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : Array.isArray(json?.items) ? json.items : null;
      if (!list) throw new Error('JSON 结构不符合预期（应为数组，或 {data:[]}/{items:[]}）');
      return list;
    }

    function parseInput(text) {
      const raw = String(text || '').trim();
      if (!raw) return [];
      if (raw.startsWith('[') || raw.startsWith('{')) return parseJSON(raw);
      return parseCSV(raw);
    }

    function lnOrNull(x) {
      if (x === null || x === undefined) return null;
      const n = Number(x);
      if (!Number.isFinite(n) || n <= 0) return null;
      return Math.log(n);
    }

    function compute(rows, params) {
      const out = [];
      rows.forEach((r) => {
        const lnG = params.inputMode === 'ln' ? r.g : lnOrNull(r.g);
        const lnR = params.inputMode === 'ln' ? r.r : lnOrNull(r.r);
        const lnL = params.inputMode === 'ln' ? r.l : lnOrNull(r.l);
        const lnP = params.aP !== 0 ? (params.inputMode === 'ln' ? r.p : lnOrNull(r.p)) : 0;

        if (lnG === null || lnR === null || lnL === null) return;
        if (params.aP !== 0 && (lnP === null || lnP === undefined)) return;

        const lnD = params.aG * lnG + params.aR * lnR + params.aL * lnL + params.aP * (lnP || 0) + params.b + params.adj + (r.fe || 0);
        const D = Math.exp(lnD);
        const stations = D / params.stationCap;

        out.push({
          ...r,
          lnD,
          D_kg_day: D,
          stations,
        });
      });
      return out;
    }

    function formatDemand(D_kg_day, unit) {
      if (!Number.isFinite(D_kg_day)) return '-';
      if (unit === 't/day') return `${round2(D_kg_day / 1000)} t/day`;
      return `${round2(D_kg_day)} kg/day`;
    }

    function renderKPIs(result, params) {
      if (UI.kpiCount) UI.kpiCount.textContent = result.length ? String(result.length) : '-';

      if (UI.kpiTotal) {
        if (!result.length) {
          UI.kpiTotal.textContent = '-';
        } else {
          const totalKg = result.reduce((sum, r) => sum + r.D_kg_day, 0);
          UI.kpiTotal.textContent = params.unit === 't/day' ? `${round2(totalKg / 1000)} t/day` : `${round2(totalKg)} kg/day`;
        }
      }

      if (UI.kpiTop) {
        if (!result.length) {
          UI.kpiTop.textContent = '-';
        } else {
          const top = [...result].sort((a, b) => b.D_kg_day - a.D_kg_day)[0];
          UI.kpiTop.textContent = `${top.city} · ${formatDemand(top.D_kg_day, params.unit)}`;
        }
      }
    }

    function renderTable(result) {
      if (!UI.tableBody) return;
      UI.tableBody.innerHTML = '';
      if (!result.length) return;

      result.forEach((r) => {
        const tr = document.createElement('tr');
        const cells = [
          r.city,
          r.year ?? '',
          r.g ?? '',
          r.r ?? '',
          r.l ?? '',
          r.p ?? '',
          round2(r.lnD),
          round2(r.D_kg_day),
          round2(r.stations),
        ];
        cells.forEach((v) => {
          const td = document.createElement('td');
          td.textContent = String(v);
          tr.appendChild(td);
        });
        UI.tableBody.appendChild(tr);
      });
    }

    function ensureCoefChart(params) {
      if (!UI.coefChart || typeof Chart === 'undefined') return;
      const labels = ['lnG', 'lnR', 'lnL', 'lnP'];
      const data = [Math.abs(params.aG), Math.abs(params.aR), Math.abs(params.aL), Math.abs(params.aP)];
      const colors = ['#0a9396', '#bb3e03', '#e9b741', '#005f73'];

      if (!coefChartInstance) {
        coefChartInstance = new Chart(UI.coefChart, {
          type: 'bar',
          data: { labels, datasets: [{ label: '|coef|', data, backgroundColor: colors }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } },
        });
      } else {
        coefChartInstance.data.datasets[0].data = data;
        coefChartInstance.update();
      }
    }

    function ensureCityChart(result, params) {
      if (!UI.cityChart || typeof Chart === 'undefined') return;
      const labels = result.map((r) => r.city);
      const values = result.map((r) => (params.unit === 't/day' ? r.D_kg_day / 1000 : r.D_kg_day));
      const label = params.unit === 't/day' ? '需求 (t/day)' : '需求 (kg/day)';

      if (!cityChartInstance) {
        cityChartInstance = new Chart(UI.cityChart, {
          type: 'bar',
          data: { labels, datasets: [{ label, data: values, backgroundColor: '#2b6de5' }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } },
        });
      } else {
        cityChartInstance.data.labels = labels;
        cityChartInstance.data.datasets[0].label = label;
        cityChartInstance.data.datasets[0].data = values;
        cityChartInstance.update();
      }
    }

    function run() {
      if (!UI.dataText) return;
      const raw = String(UI.dataText.value || '').trim();
      const params = readParams();

      if (!raw) {
        lastRows = [];
        lastResult = [];
        setMsg('请先导入或粘贴数据（CSV/JSON）。', 'error');
        setStatus('未导入数据');
        renderKPIs([], params);
        renderTable([]);
        ensureCoefChart(params);
        ensureCityChart([], params);
        return;
      }

      let list;
      try {
        list = parseInput(raw);
      } catch (err) {
        lastRows = [];
        lastResult = [];
        setMsg(`解析失败：${err?.message || err}`, 'error');
        setStatus('解析失败');
        renderKPIs([], params);
        renderTable([]);
        ensureCoefChart(params);
        ensureCityChart([], params);
        return;
      }

      let rows = list.map(normalizeRow).filter(Boolean);
      if (params.year !== null) {
        const hasYear = rows.some((r) => r.year !== null && r.year !== undefined);
        if (hasYear) rows = rows.filter((r) => Number(r.year) === params.year);
      }

      if (!rows.length) {
        lastRows = [];
        lastResult = [];
        setMsg('未解析到有效行（或按年度筛选后为空）。', 'error');
        setStatus('无有效数据');
        renderKPIs([], params);
        renderTable([]);
        ensureCoefChart(params);
        ensureCityChart([], params);
        return;
      }

      const result = compute(rows, params);
      if (!result.length) {
        lastRows = rows;
        lastResult = [];
        setMsg('计算失败：请确认 g/r/l（及启用 lnP 时的 p）为正数，或切换“输入形式”。', 'error');
        setStatus('计算失败');
        renderKPIs([], params);
        renderTable([]);
        ensureCoefChart(params);
        ensureCityChart([], params);
        return;
      }

      lastRows = rows;
      lastResult = result;

      setMsg(`已完成 ${result.length} 个城市的需求估算。`, 'ok');
      setStatus('已生成预测');
      renderKPIs(result, params);
      renderTable(result);
      ensureCoefChart(params);
      ensureCityChart(result, params);
    }

    async function copyCSV() {
      if (!lastResult.length) {
        window.alert('暂无结果可复制，请先生成预测。');
        return;
      }

      const header = ['city', 'year', 'g', 'r', 'l', 'p', 'lnD', 'D_kg_day', 'stations'];
      const lines = [header.join(',')];
      lastResult.forEach((r) => {
        const row = [
          r.city,
          r.year ?? '',
          r.g ?? '',
          r.r ?? '',
          r.l ?? '',
          r.p ?? '',
          round2(r.lnD),
          round2(r.D_kg_day),
          round2(r.stations),
        ].map(escapeCsvCell);
        lines.push(row.join(','));
      });

      const csv = lines.join('\n');
      try {
        await navigator.clipboard.writeText(csv);
        setStatus('已复制 CSV');
      } catch {
        window.prompt('复制下面的 CSV：', csv);
      }
    }

    function bindUI() {
      UI.importBtn?.addEventListener('click', () => UI.file?.click());
      UI.file?.addEventListener('change', async () => {
        const file = UI.file?.files?.[0];
        if (!file) return;
        const text = await file.text();
        if (UI.dataText) UI.dataText.value = text;
        setStatus(`已导入：${file.name}`);
        setMsg('文件已导入，可直接点击“生成预测”。', 'ok');
      });

      UI.loadDemoBtn?.addEventListener('click', () => {
        if (UI.dataText) UI.dataText.value = CSV_DEMO;
        setStatus('已载入示例数据');
        setMsg('示例数据已载入，可直接生成预测。', 'ok');
      });

      UI.clearBtn?.addEventListener('click', () => {
        if (UI.dataText) UI.dataText.value = '';
        if (UI.tableBody) UI.tableBody.innerHTML = '';
        lastRows = [];
        lastResult = [];
        const params = readParams();
        renderKPIs([], params);
        renderTable([]);
        ensureCoefChart(params);
        ensureCityChart([], params);
        setStatus('已清空');
        setMsg('已清空数据。', 'ok');
      });

      UI.runBtn?.addEventListener('click', run);
      UI.copyBtn?.addEventListener('click', copyCSV);

      const onParamInput = () => {
        const params = readParams();
        updateEquationPreview();
        ensureCoefChart(params);
        if (lastResult.length) ensureCityChart(lastResult, params);
      };
      [
        UI.inputMode,
        UI.unit,
        UI.year,
        UI.coefG,
        UI.coefR,
        UI.coefL,
        UI.coefP,
        UI.intercept,
        UI.adjust,
        UI.stationCap,
      ].forEach((el) => el?.addEventListener('input', onParamInput));
      [UI.inputMode, UI.unit, UI.year].forEach((el) => el?.addEventListener('change', onParamInput));

      UI.dataText?.addEventListener('input', () => {
        setStatus('已编辑数据（未计算）');
      });
    }

    function onShow() {
      coefChartInstance?.resize?.();
      cityChartInstance?.resize?.();
    }

    return {
      init() {
        bindUI();
        updateEquationPreview();

        const params = readParams();
        ensureCoefChart(params);

        if (UI.dataText && !String(UI.dataText.value || '').trim()) {
          UI.dataText.value = CSV_DEMO;
          setStatus('已载入示例数据');
          run();
        }
      },
      onShow,
      run,
      getState() {
        return { rows: lastRows, result: lastResult };
      },
    };
  }

  function initMap(containerId, center, markers, polylineCoords = null) {
    const container = document.getElementById(containerId);
    if (!container || typeof L === 'undefined') return null;

    const map = L.map(container).setView(center, 7);
    L.tileLayer('https://wprd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&style=7&x={x}&y={y}&z={z}', {
      attribution: '&copy; <a href="https://www.amap.com">高德地图</a>',
      subdomains: ['01', '02', '03', '04'],
      maxZoom: 18,
    }).addTo(map);

    markers.forEach((m) => L.marker(m.latlng).addTo(map).bindPopup(m.popup));
    if (polylineCoords) L.polyline(polylineCoords, { color: '#ca6702', weight: 4 }).addTo(map);

    return map;
  }

  function initAllMapsOnce() {
    if (window.__mapsInited) return;
    window.__mapsInited = true;

    window.maps.sourceMap = initMap('sourceMap', [36.6, 118.2], [
      { latlng: [36.67, 117.0], popup: '<b>济南氢源站</b>' },
      { latlng: [36.07, 120.33], popup: '<b>青岛炼化站</b>' },
      { latlng: [36.81, 118.05], popup: '<b>淄博能源港</b>' },
      { latlng: [37.45, 116.3], popup: '<b>德州氢能产业园</b>' },
      { latlng: [37.38, 118.0], popup: '<b>滨州氢源站</b>' },
      { latlng: [37.45, 118.5], popup: '<b>东营副产氢站</b>' },
      { latlng: [36.7, 119.1], popup: '<b>潍坊滨海制氢站</b>' },
      { latlng: [36.2, 116.8], popup: '<b>泰安制氢站</b>' },
      { latlng: [36.45, 115.98], popup: '<b>聊城氢源点</b>' },
      { latlng: [37.7, 115.7], popup: '<b>衡水氢能（河北）</b>' },
    ]);

    window.__stationMapController = window.__stationMapController || createStationMapController();
    window.__stationMapController.init();

    window.__costController = window.__costController || createCostController();
    window.__costController.init();

    window.__demandController = window.__demandController || createDemandController();
    window.__demandController.init();

    window.__transportController = window.__transportController || createTransportController();
    window.__transportController.init();

    window.maps.routeMap = initMap(
      'routeMap',
      [36.5, 118.3],
      [
        { latlng: [36.67, 117.0], popup: '济南氢源' },
        { latlng: [36.08, 120.33], popup: '青岛加氢站' },
      ],
      [
        [36.67, 117.0],
        [36.6, 118.5],
        [36.4, 119.3],
        [36.08, 120.33],
      ]
    );

    window.maps.selectionMap = initMap('selectionMap', [36.6, 118.4], [
      { latlng: [36.67, 117.0], popup: '候选站: 济南西' },
      { latlng: [36.65, 117.2], popup: '候选站: 济南东' },
      { latlng: [36.08, 120.4], popup: '候选站: 青岛前湾' },
      { latlng: [36.8, 118.1], popup: '候选站: 淄博高新区' },
      { latlng: [36.7, 119.2], popup: '候选站: 潍坊滨海' },
      { latlng: [37.45, 116.35], popup: '候选站: 德州南' },
    ]);

    window.maps.logisticsMap = initMap(
      'logisticsMap',
      [36.6, 118.5],
      [
        { latlng: [36.67, 117.0], popup: '济南氢源' },
        { latlng: [36.08, 120.33], popup: '青岛加氢站' },
        { latlng: [36.8, 118.08], popup: '淄博加氢站' },
      ],
      [
        [36.67, 117.0],
        [36.8, 118.08],
        [36.5, 118.8],
        [36.08, 120.33],
      ]
    );

    setTimeout(refreshMaps, 300);
  }

  setTimeout(initAllMapsOnce, 200);

  function initChartsOnce() {
    if (window.__chartsInited) return;
    window.__chartsInited = true;
    if (typeof Chart === 'undefined') return;

    const monthly = document.getElementById('monthlyChart');
    if (monthly) {
      new Chart(monthly, {
        type: 'bar',
        data: {
          labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
          datasets: [
            { label: '济南', data: [42, 38, 47, 58, 49, 62], backgroundColor: '#0a9396' },
            { label: '青岛', data: [60, 55, 70, 82, 77, 91], backgroundColor: '#e9b741' },
            { label: '淄博', data: [31, 29, 35, 40, 38, 44], backgroundColor: '#bb3e03' },
          ],
        },
        options: { responsive: true, maintainAspectRatio: false },
      });
    }

    const region = document.getElementById('regionChart');
    if (region) {
      new Chart(region, {
        type: 'pie',
        data: {
          labels: ['济南', '青岛', '淄博', '烟台', '其他'],
          datasets: [
            {
              data: [28, 34, 18, 12, 8],
              backgroundColor: ['#005f73', '#0a9396', '#e9b741', '#ca6702', '#ae2012'],
            },
          ],
        },
      });
    }

    const demand = document.getElementById('demandForecastChart');
    if (demand) {
      new Chart(demand, {
        type: 'line',
        data: {
          labels: ['2024', '2025', '2026', '2027', '2028', '2029', '2030'],
          datasets: [{ label: '万吨', data: [18, 25, 31, 38, 44, 49, 53] }],
        },
      });
    }

    const regionDemand = document.getElementById('regionDemandChart');
    if (regionDemand) {
      new Chart(regionDemand, {
        type: 'bar',
        data: {
          labels: ['济南', '临沂', '青岛', '潍坊', '淄博'],
          datasets: [
            { label: '当前需求', data: [8.2, 3.1, 12.5, 6.2, 5.4], backgroundColor: '#0a9396' },
            { label: '预测需求', data: [15.6, 5.8, 22.3, 12.1, 9.7], backgroundColor: '#e9b741' },
          ],
        },
      });
    }

    const seasonal = document.getElementById('seasonalChart');
    if (seasonal) {
      new Chart(seasonal, {
        type: 'bar',
        data: {
          labels: ['春季', '夏季', '秋季', '冬季'],
          datasets: [{ data: [72, 88, 64, 55], backgroundColor: '#94d2bd' }],
        },
      });
    }

    const costBenefit = document.getElementById('costBenefitChart');
    if (costBenefit) {
      new Chart(costBenefit, {
        type: 'line',
        data: {
          labels: ['100', '120', '140', '160', '180', '200', '220', '240', '260', '280', '300'],
          datasets: [{ label: '运输成本 (元/kg)', data: [21, 24, 28, 32, 37, 42, 49, 56, 65, 76, 88], borderColor: '#ca6702' }],
        },
      });
    }

    const logistics = document.getElementById('logisticsChart');
    if (logistics) {
      new Chart(logistics, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{ label: '运输量 (吨)', data: [32, 45, 38, 51, 47, 58, 62], borderColor: '#0a9396', fill: false }],
        },
        options: { responsive: true, maintainAspectRatio: false },
      });
    }
  }

  initChartsOnce();

  window.addEventListener('load', () => {
    setTimeout(refreshMaps, 300);
  });
})();
