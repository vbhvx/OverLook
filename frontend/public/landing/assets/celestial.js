// Live figures for the landing hero and source cards, read from the same-origin API.
// Without an API (a static preview) the countdown says so and the cards keep their written cadence.
const $ = (s, r = document) => r.querySelector(s);
const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

async function getJSON(path) {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

const count = $('[data-countdown]');
let target = null; // ms timestamp of the next USGS fetch

function tick() {
  if (!count || target === null) return;
  const left = Math.round((target - Date.now()) / 1000);
  $('[data-min]', count).textContent = pad(Math.floor(Math.max(left, 0) / 60));
  $('[data-sec]', count).textContent = pad(Math.max(left, 0) % 60);
  if (left <= 0) {
    count.dataset.state = 'due';
    $('[data-count-note]', count).textContent = 'Fetching now';
    if (left < -20) load(); // the worker has run by now: read the new time
  } else {
    count.dataset.state = 'live';
    $('[data-count-note]', count).textContent = 'USGS earthquakes';
  }
}

async function load() {
  try {
    const [sources, layers] = await Promise.all([getJSON('/api/v1/sources'), getJSON('/api/v1/layers')]);
    const list = Array.isArray(sources) ? sources : sources.sources || [];
    const layerList = Array.isArray(layers) ? layers : layers.layers || [];
    for (const src of list) {
      const card = document.querySelector(`[data-source="${src.id}"]`);
      if (!card) continue;
      const n = $('[data-records]', card);
      if (n) n.textContent = Number(src.activeRecordCount).toLocaleString('en');
      const st = $('.cx-status', card);
      if (st) {
        st.toggleAttribute('data-live', src.status === 'active');
        $('span', st).textContent = src.status === 'active' ? 'Live now' : src.status.replace('_', ' ');
      }
    }
    const usgs = list.find((s) => s.id === 'usgs-earthquakes');
    const layer = layerList.find((l) => l.sourceId === 'usgs-earthquakes');
    if (usgs?.lastSuccessAt && layer?.refreshIntervalSec) {
      target = new Date(usgs.lastSuccessAt).getTime() + layer.refreshIntervalSec * 1000;
      tick();
    }
  } catch {
    if (count) {
      count.dataset.state = 'offline';
      $('[data-count-note]', count).textContent = 'Every 2 minutes';
    }
  }
}

if (count) setInterval(tick, 1000);
load();
