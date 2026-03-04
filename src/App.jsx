import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  backlogActions,
  customers,
  devices,
  documentLinks,
  initialInterventions,
  interventionHistory,
  partsCatalog,
  statusStyles,
  technician,
  weekTemplate,
} from './mockData';

const tabs = ['Vandaag', 'Week', 'Kaart', 'Werkbonnen', 'KPI'];
const menuItems = ['Klanten', 'Toestellen', 'Onderdelen', 'Instellingen', 'Dispatcher view'];
const statuses = ['Gepland', 'Onderweg', 'Bezig', 'Wacht op onderdelen', 'Klaar'];
const quickPhrases = [
  'Gestart koelinstallatie',
  'Lek gevonden',
  'Onderdeel vervangen',
  'Preventief onderhoud',
  'Klant geïnformeerd',
];

const customerCoords = {
  'cust-1': [51.2194, 4.4025],
  'cust-2': [51.2093, 3.2247],
  'cust-3': [51.0543, 3.7174],
  'cust-4': [51.0259, 4.4776],
};

const cls = (...v) => v.filter(Boolean).join(' ');

const toDateKey = (dateObj) => dateObj.toISOString().slice(0, 10);

const addDays = (dateObj, days) => {
  const date = new Date(dateObj);
  date.setDate(date.getDate() + days);
  return date;
};

const getMonday = (dateObj) => {
  const date = new Date(dateObj);
  const day = date.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  return addDays(date, diff);
};

const timeToMinutes = (value) => {
  if (!value) return 0;
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
};

const minutesToTime = (minutes) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = String(Math.floor(m / 60)).padStart(2, '0');
  const min = String(m % 60).padStart(2, '0');
  return `${h}:${min}`;
};

function Header({ isOnline, onToggleOnline, onToggleMenu, title }) {
  return (
    <header className="sticky top-0 z-30 border-b bg-white p-3">
      <div className="flex items-center justify-between">
        <button
          className="min-h-11 min-w-11 rounded-lg border border-slate-300 px-3 text-lg"
          onClick={onToggleMenu}
          type="button"
        >
          ☰
        </button>
        <div className="text-center">
          <p className="text-xs text-slate-500">Bossuyt Technieker</p>
          <p className="text-sm font-semibold">{title}</p>
        </div>
        <button
          className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-3"
          onClick={onToggleOnline}
          type="button"
        >
          <span className={cls('h-3 w-3 rounded-full', isOnline ? 'bg-green-500' : 'bg-red-500')} />
          <span className="text-xs">{isOnline ? 'Online' : 'Offline'}</span>
        </button>
      </div>
    </header>
  );
}

function BottomTabs({ activeTab, onTab }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 mx-auto flex w-full max-w-[430px] border-t bg-white">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onTab(tab)}
          className={cls(
            'flex-1 min-h-11 border-r px-2 text-xs font-semibold',
            activeTab === tab ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
          )}
        >
          {tab}
        </button>
      ))}
    </nav>
  );
}

function SideMenu({ visible, onClose, onSelect }) {
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/30" onClick={onClose}>
      <aside className="h-full w-72 bg-white p-4" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-semibold">Menu</p>
          <button className="min-h-11 min-w-11 rounded border" onClick={onClose} type="button">
            ✕
          </button>
        </div>
        <div className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item}
              className="w-full rounded-lg border border-slate-300 px-3 text-left"
              type="button"
              onClick={() => {
                onSelect(item);
                onClose();
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

function DayView({ interventions, customerById, deviceById, onReorder, onOpen, onNavigate, onNew }) {
  const [dragId, setDragId] = useState(null);
  const totalDrive = interventions.reduce((sum, i) => sum + i.driveToNextMin, 0);
  const totalWork = interventions.reduce((sum, i) => sum + i.durationMin, 0);
  const start = Math.min(...interventions.map((i) => timeToMinutes(i.plannedTime)));
  const expectedEnd = minutesToTime(start + totalDrive + totalWork);
  const lateExists = interventions.some((i, idx) => idx > 0 && timeToMinutes(i.plannedTime) - i.durationMin < 0);
  const overload = totalDrive + totalWork > 480;

  return (
    <div className="space-y-3 p-3 pb-24">
      <section className="rounded-xl border p-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Woensdag 18 februari 2026</h2>
          <span className="text-xs text-slate-500">{interventions.length} interventies</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <p className="rounded bg-slate-100 p-2">Rijtijd: {Math.round(totalDrive)} min</p>
          <p className="rounded bg-slate-100 p-2">Werktijd: {Math.round(totalWork)} min</p>
          <p className="rounded bg-slate-100 p-2">Eindtijd: {expectedEnd}</p>
          <p className={cls('rounded p-2 font-semibold', overload ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700')}>
            {overload ? 'Overbelasting >8u' : 'Planning OK'}
          </p>
        </div>
      </section>

      {lateExists && <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">⚠️ Eén of meerdere interventies lopen vertraging op.</div>}

      {interventions.map((it, index) => {
        const customer = customerById[it.customerId];
        const device = deviceById[it.deviceId];
        const style = statusStyles[it.status];
        return (
          <article
            key={it.id}
            draggable
            onDragStart={() => setDragId(it.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragId && dragId !== it.id) onReorder(dragId, it.id);
              setDragId(null);
            }}
            className={cls('rounded-xl border-l-4 border p-3 shadow-sm', style.border)}
          >
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="rounded bg-slate-900 px-2 py-1 text-white">#{index + 1}</span>
              <span className={cls('rounded px-2 py-1 text-white', `bg-${style.color}`)}>{it.status}</span>
            </div>
            <p className="font-semibold">{customer.name} · {customer.city}</p>
            <p className="text-sm text-slate-600">{device.brand} {device.model}</p>
            <p className="text-sm text-slate-600">{it.plannedTime} · {it.durationMin} min</p>
            <p className="text-xs text-slate-500">Rit naar volgende: {it.driveToNextMin} min</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <button className="rounded-lg border border-slate-300 text-xs" type="button" onClick={() => onOpen(it.id)}>
                Open
              </button>
              <button className="rounded-lg border border-slate-300 text-xs" type="button" onClick={() => onNavigate(it.id)}>
                Navigeer
              </button>
              <button className="rounded-lg border border-slate-300 text-xs" type="button" title="Sleep om te herordenen">
                ⠿
              </button>
            </div>
          </article>
        );
      })}

      <button
        className="fixed bottom-16 right-4 z-30 rounded-full bg-slate-900 px-4 text-sm font-semibold text-white shadow-lg"
        type="button"
        onClick={onNew}
      >
        + Nieuwe interventie
      </button>
    </div>
  );
}

function WeekView({ monday, interventions, onMoveWeek, onOpenDetail, onOpenDay }) {
  const days = Array.from({ length: 5 }, (_, index) => addDays(monday, index));

  return (
    <div className="space-y-3 p-3 pb-24">
      <div className="flex items-center justify-between">
        <button className="rounded border px-3" type="button" onClick={() => onMoveWeek(-7)}>← Vorige</button>
        <h2 className="font-semibold">Weekplanning</h2>
        <button className="rounded border px-3" type="button" onClick={() => onMoveWeek(7)}>Volgende →</button>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {days.map((day) => {
          const key = toDateKey(day);
          const dayInterventions = interventions.filter((i) => i.date === key);
          const ext = weekTemplate[key] ?? [];
          const all = [
            ...dayInterventions.map((i) => ({ id: i.id, customer: i.customerName, time: i.plannedTime, status: i.status, hours: i.durationMin / 60, isCurrent: true })),
            ...ext,
          ];
          const totalHours = all.reduce((sum, it) => sum + it.hours, 0);
          return (
            <section key={key} className="rounded-xl border p-3">
              <div className="mb-2 flex items-center justify-between">
                <button className="text-left font-semibold" type="button" onClick={() => onOpenDay(key)}>
                  {day.toLocaleDateString('nl-BE', { weekday: 'long', day: '2-digit', month: '2-digit' })}
                </button>
                <span className="text-xs text-slate-500">{all.length} · {totalHours.toFixed(1)}u</span>
              </div>
              <div className="space-y-2">
                {all.map((item) => (
                  <button
                    key={item.id}
                    className={cls('flex w-full items-center justify-between rounded-lg border px-3 text-left', item.status === 'Klaar' ? 'bg-emerald-50' : item.status === 'Bezig' ? 'bg-orange-50' : 'bg-slate-50')}
                    type="button"
                    onClick={() => item.isCurrent && onOpenDetail(item.id)}
                  >
                    <span className="text-sm">{item.time} · {item.customer}</span>
                    <span className="text-xs">{item.status}</span>
                  </button>
                ))}
                {all.length === 0 && <p className="text-sm text-slate-400">Geen interventies</p>}
              </div>
            </section>
          );
        })}
      </div>
      <section className="rounded-xl border p-3">
        <h3 className="mb-2 font-semibold">Ongeplande opvolging</h3>
        <div className="space-y-2 text-sm">
          {backlogActions.map((item) => (
            <p key={item.id} className="rounded bg-amber-50 p-2">{item.priority === 'Dringend' ? '🔴' : '🟡'} {item.label}</p>
          ))}
        </div>
      </section>
    </div>
  );
}

function MapView({ interventions, customerById, deviceById, technicianPosition, onReorder, onNavigate }) {
  const mapRef = useRef(null);
  const leafletMapRef = useRef(null);
  const [dragId, setDragId] = useState(null);

  useEffect(() => {
    if (!mapRef.current) return undefined;
    if (!leafletMapRef.current) {
      leafletMapRef.current = L.map(mapRef.current, { zoomControl: false }).setView([51.0, 4.0], 8);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
      }).addTo(leafletMapRef.current);
    }
    const map = leafletMapRef.current;
    const overlays = [];

    const routePoints = interventions.map((it, index) => {
      const customer = customerById[it.customerId];
      const coord = customerCoords[it.customerId];
      const color = it.status === 'Klaar' ? '#16a34a' : it.status === 'Bezig' ? '#f97316' : it.status === 'Onderweg' ? '#2563eb' : '#6b7280';
      const icon = L.divIcon({
        html: `<div style="background:${color};color:white;border-radius:999px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:700">${index + 1}</div>`,
        className: '',
        iconSize: [30, 30],
      });
      const marker = L.marker(coord, { icon })
        .addTo(map)
        .bindPopup(`<b>${customer.name}</b><br/>${customer.address}<br/>${deviceById[it.deviceId].brand} ${deviceById[it.deviceId].model}<br/>Aankomst: ${it.plannedTime}<br/><button style="margin-top:8px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px">Navigeer</button>`);
      overlays.push(marker);
      return coord;
    });

    const techIcon = L.divIcon({
      html: '<div style="background:#0f172a;color:white;border-radius:10px;padding:4px 8px;font-size:12px">TECH</div>',
      className: '',
      iconSize: [48, 24],
    });
    overlays.push(L.marker([technicianPosition.lat, technicianPosition.lng], { icon: techIcon }).addTo(map));

    if (routePoints.length > 1) {
      overlays.push(L.polyline(routePoints, { color: '#1e293b', weight: 3, dashArray: '6,4' }).addTo(map));
      map.fitBounds(routePoints, { padding: [20, 20] });
    }

    return () => {
      overlays.forEach((layer) => map.removeLayer(layer));
    };
  }, [customerById, deviceById, interventions, technicianPosition]);

  const totalDistance = interventions.reduce((sum, it) => sum + it.travelDistanceKm, 0);
  const totalDrive = interventions.reduce((sum, it) => sum + it.driveToNextMin, 0);

  return (
    <div className="space-y-3 p-3 pb-24">
      <div className="map-container" ref={mapRef} />
      <section className="rounded-xl border p-3">
        <p className="text-sm font-semibold">Route-overzicht</p>
        <p className="text-sm text-slate-600">Afstand: {totalDistance} km · Rijtijd: {totalDrive} min</p>
        <button className="mt-2 w-full rounded-lg border border-slate-300" type="button">Reken optimale volgorde</button>
        <div className="mt-3 space-y-2">
          {interventions.map((it, idx) => (
            <div
              key={it.id}
              draggable
              onDragStart={() => setDragId(it.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragId && dragId !== it.id) onReorder(dragId, it.id);
                setDragId(null);
              }}
              className="flex items-center justify-between rounded-lg bg-slate-50 p-2 text-sm"
            >
              <span>{idx + 1}. {customerById[it.customerId].name}</span>
              <button className="rounded border px-2 text-xs" type="button" onClick={() => onNavigate(it.id)}>Navigeer</button>
            </div>
          ))}
        </div>
        <p className="mt-2 rounded bg-amber-50 p-2 text-xs text-amber-700">⚠️ Verkeerswaarschuwing: +12 min vertraging richting Brugge.</p>
      </section>
    </div>
  );
}

function DetailScreen({ data, customer, device, history, onUpdate, onClose }) {
  const [docLastOpened, setDocLastOpened] = useState({});
  const [notes, setNotes] = useState('');
  const [checklist, setChecklist] = useState({
    verdamper: '',
    condensor: '',
    drukHoog: '',
    drukLaag: '',
    afdichtingen: false,
    condensorReinigd: false,
    waterafvoer: false,
    staat: 'Goed',
  });
  const [partsUsed, setPartsUsed] = useState([]);
  const [partsToOrder, setPartsToOrder] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [extraCosts, setExtraCosts] = useState([{ label: 'Parking', amount: 0 }]);
  const [signature, setSignature] = useState('');
  const [pdfReady, setPdfReady] = useState(false);

  const partTotal = partsUsed.reduce((sum, part) => sum + part.quantity * part.unitPrice, 0);
  const extrasTotal = extraCosts.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const actualDuration = data.workStartTime && data.workEndTime ? Math.max(0, timeToMinutes(data.workEndTime) - timeToMinutes(data.workStartTime)) : 0;

  const setStatus = (status) => {
    const patch = { status };
    if (status === 'Aangekomen') {
      patch.status = 'Onderweg';
      patch.arrivalTime = minutesToTime(new Date().getHours() * 60 + new Date().getMinutes());
    }
    onUpdate(patch);
  };

  return (
    <div className="space-y-3 p-3 pb-24 text-sm">
      <button className="rounded border px-3" type="button" onClick={onClose}>← Terug</button>

      <section className="rounded-xl border p-3">
        <h2 className="font-semibold">{customer.name}</h2>
        <p>{customer.address}</p>
        <a className="text-blue-700 underline" href={`tel:${customer.phone}`}>{customer.contact} · {customer.phone}</a>
        <p className="mt-1">{device.brand} {device.model} · SN {device.serial}</p>
        <p>Installatie: {device.installationDate}</p>
        <p className="mt-1 text-xs text-slate-500">Interventie {data.id} · {data.date}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {['Gepland', 'Aangekomen', 'Bezig', 'Wacht op onderdelen', 'Klaar'].map((s) => (
            <button
              key={s}
              className={cls('rounded border px-2 text-xs', (s === data.status || (s === 'Aangekomen' && data.arrivalTime)) ? 'bg-slate-900 text-white' : '')}
              type="button"
              onClick={() => setStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Tijdsregistratie</h3>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs">Aankomst
            <input className="mt-1 w-full rounded border px-2" value={data.arrivalTime || ''} onChange={(e) => onUpdate({ arrivalTime: e.target.value })} />
          </label>
          <label className="text-xs">Start werk
            <input className="mt-1 w-full rounded border px-2" value={data.workStartTime || ''} onChange={(e) => onUpdate({ workStartTime: e.target.value })} />
          </label>
          <label className="text-xs">Einde werk
            <input className="mt-1 w-full rounded border px-2" value={data.workEndTime || ''} onChange={(e) => onUpdate({ workEndTime: e.target.value })} />
          </label>
          <label className="text-xs">Reisafstand (km)
            <input className="mt-1 w-full rounded border px-2" value={data.travelDistanceKm} onChange={(e) => onUpdate({ travelDistanceKm: Number(e.target.value || 0) })} />
          </label>
        </div>
        <p className="mt-2 text-xs">Gepland {data.durationMin} min · Werkelijk {actualDuration} min</p>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Documenten</h3>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[
            ['exploded', '📋 Exploded View'],
            ['elektrisch', '⚡ Elektrisch Schema'],
            ['handleiding', '📖 Handleiding'],
            ['service', '🔧 Service Manual'],
          ].map(([key, label]) => (
            <button
              key={key}
              className="rounded-lg border px-2 text-left"
              onClick={() => {
                window.open(documentLinks[key], '_blank');
                setDocLastOpened((prev) => ({ ...prev, [key]: new Date().toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' }) }));
              }}
              type="button"
            >
              <span>{label}</span>
              {docLastOpened[key] && <p className="text-xs text-slate-500">Laatst geopend: {docLastOpened[key]}</p>}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Historiek toestel</h3>
        {(history?.length ?? 0) === 0 ? (
          <p className="text-xs text-slate-500">Eerste bezoek</p>
        ) : (
          <div className="space-y-2">
            {history.map((item) => (
              <div key={item.date} className="rounded bg-slate-50 p-2 text-xs">
                <p>{item.date} · {item.technician}</p>
                <p>{item.issue}</p>
                <p>Onderdelen: {item.parts}</p>
                <p>Duur: {item.duration}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Inspectiechecklist</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <label>Verdamper °C<input className="mt-1 w-full rounded border px-2" value={checklist.verdamper} onChange={(e) => setChecklist((prev) => ({ ...prev, verdamper: e.target.value }))} /></label>
          <label>Condensor °C<input className="mt-1 w-full rounded border px-2" value={checklist.condensor} onChange={(e) => setChecklist((prev) => ({ ...prev, condensor: e.target.value }))} /></label>
          <label>Druk hoog bar<input className="mt-1 w-full rounded border px-2" value={checklist.drukHoog} onChange={(e) => setChecklist((prev) => ({ ...prev, drukHoog: e.target.value }))} /></label>
          <label>Druk laag bar<input className="mt-1 w-full rounded border px-2" value={checklist.drukLaag} onChange={(e) => setChecklist((prev) => ({ ...prev, drukLaag: e.target.value }))} /></label>
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2 text-xs">
          {[
            ['afdichtingen', 'Afdichtingen visueel OK'],
            ['condensorReinigd', 'Condensor gereinigd'],
            ['waterafvoer', 'Waterafvoer vrij'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 rounded border p-2">
              <input type="checkbox" checked={checklist[key]} onChange={(e) => setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))} />
              {label}
            </label>
          ))}
          <label>Algemene staat
            <select className="mt-1 w-full rounded border px-2" value={checklist.staat} onChange={(e) => setChecklist((prev) => ({ ...prev, staat: e.target.value }))}>
              <option>Goed</option><option>Matig</option><option>Slecht</option>
            </select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Werkbeschrijving</h3>
        <textarea className="w-full rounded border p-2" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button className="mt-2 rounded border px-3" type="button">🎤 Voice-to-text</button>
        <div className="mt-2 flex flex-wrap gap-2">
          {quickPhrases.map((phrase) => (
            <button key={phrase} className="rounded border px-2 text-xs" type="button" onClick={() => setNotes((prev) => `${prev}${prev ? '\n' : ''}${phrase}`)}>{phrase}</button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Foto's</h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded border p-2 text-xs">Voor</div>
          <div className="rounded border p-2 text-xs">Na</div>
          <div className="rounded border p-2 text-xs">Detail</div>
          <div className="rounded border p-2 text-xs">Fout</div>
        </div>
        <button className="mt-2 w-full rounded border" type="button">Voeg foto toe (camera / galerij)</button>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Verbruikte onderdelen</h3>
        <button
          className="mb-2 rounded border px-3"
          type="button"
          onClick={() => {
            const sample = partsCatalog[Math.floor(Math.random() * partsCatalog.length)];
            setPartsUsed((prev) => [...prev, { ...sample, quantity: 1, unitPrice: sample.price }]);
          }}
        >
          + Onderdeel toevoegen (barcode scan)
        </button>
        <div className="space-y-2 text-xs">
          {partsUsed.map((part, idx) => (
            <div key={`${part.code}-${idx}`} className="flex items-center justify-between rounded bg-slate-50 p-2">
              <span>{part.code} · {part.description} · x{part.quantity}</span>
              <button className="rounded border px-2" type="button" onClick={() => setPartsUsed((prev) => prev.filter((_, i) => i !== idx))}>Swipe verwijder</button>
            </div>
          ))}
        </div>
        <p className="mt-2 font-semibold">Totaal: € {partTotal.toFixed(2)}</p>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Te bestellen onderdelen</h3>
        <button className="rounded border px-3" type="button" onClick={() => setPartsToOrder((prev) => [...prev, { code: '', description: '', qty: 1, priority: 'Normaal', eta: '' }])}>+ Toevoegen</button>
        <div className="mt-2 space-y-2">
          {partsToOrder.map((part, idx) => (
            <div key={idx} className="rounded bg-slate-50 p-2 text-xs">
              <select className="w-full rounded border px-2" value={part.priority} onChange={(e) => setPartsToOrder((prev) => prev.map((row, i) => (i === idx ? { ...row, priority: e.target.value } : row)))}>
                <option>Dringend</option><option>Normaal</option>
              </select>
              <input className="mt-1 w-full rounded border px-2" placeholder="Artikelcode" value={part.code} onChange={(e) => setPartsToOrder((prev) => prev.map((row, i) => (i === idx ? { ...row, code: e.target.value } : row)))} />
              <input className="mt-1 w-full rounded border px-2" placeholder="Beschrijving" value={part.description} onChange={(e) => setPartsToOrder((prev) => prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row)))} />
              <input className="mt-1 w-full rounded border px-2" placeholder="Levertijd" value={part.eta} onChange={(e) => setPartsToOrder((prev) => prev.map((row, i) => (i === idx ? { ...row, eta: e.target.value } : row)))} />
            </div>
          ))}
        </div>
        <button className="mt-2 w-full rounded border border-slate-900 bg-slate-900 text-white" type="button">Stuur naar kantoor</button>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Vervolgacties</h3>
        <button className="rounded border px-3" type="button" onClick={() => setFollowUps((prev) => [...prev, { description: '', type: 'Terugkomst gepland', priority: 'Normaal', due: '', assignee: technician.name }])}>+ Actie toevoegen</button>
        <div className="mt-2 space-y-2 text-xs">
          {followUps.map((item, idx) => (
            <div key={idx} className="rounded bg-slate-50 p-2">
              <input className="w-full rounded border px-2" placeholder="Omschrijving" value={item.description} onChange={(e) => setFollowUps((prev) => prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row)))} />
              <select className="mt-1 w-full rounded border px-2" value={item.type} onChange={(e) => setFollowUps((prev) => prev.map((row, i) => (i === idx ? { ...row, type: e.target.value } : row)))}>
                <option>Terugkomst gepland</option><option>Onderdelen besteld</option><option>Preventief onderhoud</option><option>Klant informeren</option><option>Kantoor actie</option>
              </select>
              <input className="mt-1 w-full rounded border px-2" placeholder="Toegewezen aan" value={item.assignee} onChange={(e) => setFollowUps((prev) => prev.map((row, i) => (i === idx ? { ...row, assignee: e.target.value } : row)))} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Reiskosten & extra</h3>
        <p className="text-xs">Kilometers: {data.travelDistanceKm} km (bewerkbaar in tijdsregistratie)</p>
        <div className="mt-2 space-y-2 text-xs">
          {extraCosts.map((item, idx) => (
            <div key={idx} className="flex gap-2">
              <input className="flex-1 rounded border px-2" value={item.label} onChange={(e) => setExtraCosts((prev) => prev.map((row, i) => (i === idx ? { ...row, label: e.target.value } : row)))} />
              <input className="w-20 rounded border px-2" value={item.amount} onChange={(e) => setExtraCosts((prev) => prev.map((row, i) => (i === idx ? { ...row, amount: e.target.value } : row)))} />
              <button className="rounded border px-2" type="button">📷</button>
            </div>
          ))}
        </div>
        <p className="mt-2 font-semibold">Extra: € {extrasTotal.toFixed(2)}</p>
      </section>

      <section className="rounded-xl border p-3">
        <h3 className="font-semibold">Klanthandtekening & afsluiting</h3>
        <div className="rounded bg-slate-50 p-2 text-xs">
          <p><strong>Samenvatting:</strong> {notes || 'Nog geen beschrijving.'}</p>
          <p>Onderdelen gebruikt: {partsUsed.length} · Te bestellen: {partsToOrder.length}</p>
          <p>Checklist staat: {checklist.staat}</p>
        </div>
        <input className="mt-2 w-full rounded border px-2" placeholder="Naam klant" />
        <input className="mt-2 w-full rounded border px-2" placeholder="Handtekening (typ naam als mock)" value={signature} onChange={(e) => setSignature(e.target.value)} />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button className="rounded border" type="button" onClick={() => setSignature('')}>Wis handtekening</button>
          <button className="rounded border" type="button" onClick={() => setPdfReady(true)}>Genereer PDF werkbon</button>
          <button className="rounded border" type="button">Verstuur naar klant</button>
          <button className="rounded border border-emerald-700 bg-emerald-700 text-white" type="button" onClick={() => onUpdate({ status: 'Klaar' })}>Markeer als Klaar</button>
        </div>
        {pdfReady && (
          <div className="mt-2 rounded border border-slate-300 p-2 text-xs">
            <p className="font-semibold">PDF Preview · Bossuyt Technieker</p>
            <p>{customer.name} · {device.brand} {device.model}</p>
            <p>Technieker: {technician.name}</p>
            <p>Checklist, onderdelen, foto's, kosten en handtekening inbegrepen.</p>
            <p>Technieker handtekening: _____________________</p>
          </div>
        )}
      </section>
    </div>
  );
}

function WorkordersView({ interventions, onOpen }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Alle');

  const filtered = interventions.filter((it) => {
    const text = `${it.customerName} ${it.deviceName} ${it.status} ${it.date}`.toLowerCase();
    const matchText = text.includes(search.toLowerCase());
    const matchStatus = statusFilter === 'Alle' || statusFilter === it.status;
    return matchText && matchStatus;
  });

  return (
    <div className="space-y-3 p-3 pb-24">
      <input className="w-full rounded border px-3" placeholder="Zoeken..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <select className="w-full rounded border px-3" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option>Alle</option>
        {statuses.map((s) => <option key={s}>{s}</option>)}
      </select>
      <div className="space-y-2">
        {filtered.map((it) => (
          <button key={it.id} className="w-full rounded-xl border p-3 text-left" type="button" onClick={() => onOpen(it.id)}>
            <p className="font-semibold">{it.date} · {it.customerName}</p>
            <p className="text-sm text-slate-600">{it.deviceName} · {it.status}</p>
            <p className="text-xs text-slate-500">Technieker: {technician.name} · 📄 PDF</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function KPIView({ interventions }) {
  const done = interventions.filter((i) => i.status === 'Klaar').length;
  const waiting = interventions.filter((i) => i.status === 'Wacht op onderdelen').length;
  const planned = interventions.length;
  const drive = interventions.reduce((sum, i) => sum + i.driveToNextMin, 0);
  const work = interventions.reduce((sum, i) => sum + i.durationMin, 0);
  const donut = Math.round((drive / (drive + work || 1)) * 100);

  return (
    <div className="space-y-3 p-3 pb-24 text-sm">
      <h3 className="font-semibold">Dagelijkse KPI's</h3>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded border bg-emerald-50 p-2">Gepland: {planned}</div>
        <div className="rounded border bg-green-50 p-2">Voltooid: {done}</div>
        <div className="rounded border bg-amber-50 p-2">Wacht op onderdelen: {waiting}</div>
        <div className="rounded border bg-slate-50 p-2">Verwachte eindtijd: 18:10</div>
      </div>
      <div className="rounded-xl border p-3">
        <p className="mb-2 font-semibold">Reistijd vs werktijd</p>
        <div className="mx-auto h-24 w-24 rounded-full" style={{ background: `conic-gradient(#1d4ed8 ${donut}%, #16a34a 0)` }} />
        <p className="mt-2 text-center text-xs">Rijtijd {donut}% · Werktijd {100 - donut}%</p>
      </div>

      <h3 className="font-semibold">Wekelijkse KPI's</h3>
      <div className="space-y-2">
        {['Ma', 'Di', 'Wo', 'Do', 'Vr'].map((day, idx) => (
          <div key={day} className="rounded border p-2">
            <div className="mb-1 flex justify-between text-xs"><span>{day}</span><span>{2 + idx} interventies</span></div>
            <div className="h-3 rounded bg-slate-200"><div className="h-3 rounded bg-slate-900" style={{ width: `${30 + idx * 12}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded border p-2">Gem. duur: 1u42</div>
        <div className="rounded border p-2">First-time fix: 82%</div>
        <div className="rounded border p-2">Kilometers: 274 km</div>
        <div className="rounded border p-2">Onderdelen hit rate: 76%</div>
      </div>

      <h3 className="font-semibold">Historische inzichten</h3>
      <div className="space-y-2 text-xs">
        <p className="rounded bg-slate-50 p-2">Rational SCC WE gemiddeld 1u45</p>
        <p className="rounded bg-slate-50 p-2">Meest bezochte klant: Brasserie De Kroon</p>
        <p className="rounded bg-slate-50 p-2">Meest voorkomende storing: temperatuursensor defect</p>
        <p className="rounded bg-slate-50 p-2">Vaak besteld: Filterdroger 1/4</p>
      </div>
    </div>
  );
}

function DispatcherView({ interventions, onCreate, technicians, onEmergency, onReassign }) {
  const [form, setForm] = useState({
    customer: customers[0].id,
    device: devices[0].id,
    problem: '',
    priority: 'Normaal',
    tech: technicians[0].name,
    plannedTime: '11:00',
    durationMin: 90,
  });
  const [dragId, setDragId] = useState(null);

  return (
    <div className="space-y-3 p-3 pb-24 text-sm">
      <h3 className="font-semibold">Dispatcher view</h3>
      <section className="rounded-xl border p-3">
        <p className="font-semibold">Techniekers status</p>
        {technicians.map((tech, idx) => (
          <div key={tech.name} className="mt-2 flex items-center justify-between rounded bg-slate-50 p-2">
            <span>{tech.name}</span>
            <span className={idx === 0 ? 'text-red-600' : 'text-green-600'}>{idx === 0 ? 'Overloaded' : 'Vrij slot'}</span>
          </div>
        ))}
      </section>

      <section className="rounded-xl border p-3">
        <p className="font-semibold">Nieuwe interventie</p>
        <select className="mt-2 w-full rounded border px-2" value={form.customer} onChange={(e) => setForm((prev) => ({ ...prev, customer: e.target.value }))}>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="mt-2 w-full rounded border px-2" value={form.device} onChange={(e) => setForm((prev) => ({ ...prev, device: e.target.value }))}>
          {devices.map((d) => <option key={d.id} value={d.id}>{d.brand} {d.model}</option>)}
        </select>
        <textarea className="mt-2 w-full rounded border px-2" rows={2} placeholder="Probleembeschrijving" value={form.problem} onChange={(e) => setForm((prev) => ({ ...prev, problem: e.target.value }))} />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <select className="rounded border px-2" value={form.priority} onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}><option>Dringend</option><option>Normaal</option></select>
          <select className="rounded border px-2" value={form.tech} onChange={(e) => setForm((prev) => ({ ...prev, tech: e.target.value }))}>{technicians.map((t) => <option key={t.name}>{t.name}</option>)}</select>
          <input className="rounded border px-2" value={form.plannedTime} onChange={(e) => setForm((prev) => ({ ...prev, plannedTime: e.target.value }))} />
          <input className="rounded border px-2" value={form.durationMin} onChange={(e) => setForm((prev) => ({ ...prev, durationMin: Number(e.target.value || 0) }))} />
        </div>
        <button className="mt-2 w-full rounded border border-slate-900 bg-slate-900 text-white" type="button" onClick={() => onCreate(form)}>Interventie aanmaken</button>
        <button className="mt-2 w-full rounded border border-red-600 bg-red-600 text-white" type="button" onClick={onEmergency}>⚠️ Noodinterventie nu invoegen</button>
      </section>

      <section className="rounded-xl border p-3">
        <p className="font-semibold">Sleep tussen techniekers/dagen</p>
        {interventions.map((it) => (
          <div
            key={it.id}
            draggable
            onDragStart={() => setDragId(it.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => dragId && onReassign(dragId, it.id)}
            className="mt-2 rounded bg-slate-50 p-2 text-xs"
          >
            {it.customerName} · {it.plannedTime} · {it.status}
          </div>
        ))}
      </section>
    </div>
  );
}

function CustomersView({ records }) {
  return (
    <div className="space-y-3 p-3 pb-24 text-sm">
      {records.map((customer) => (
        <article key={customer.id} className="rounded-xl border p-3">
          <p className="font-semibold">{customer.name}</p>
          <p>{customer.address}</p>
          <p>BTW: {customer.vat}</p>
          <p>{customer.contact} · {customer.phone}</p>
          <p>{customer.email} · Taal {customer.language}</p>
        </article>
      ))}
    </div>
  );
}

function DevicesView({ records, customerById }) {
  return (
    <div className="space-y-3 p-3 pb-24 text-sm">
      {records.map((device) => (
        <article key={device.id} className="rounded-xl border p-3">
          <p className="font-semibold">{device.brand} {device.model}</p>
          <p>Serienummer: {device.serial}</p>
          <p>Installatie: {device.installationDate} · Garantie: {device.warrantyExpiry}</p>
          <p>Klant: {customerById[device.customerId]?.name}</p>
        </article>
      ))}
    </div>
  );
}

function PartsView() {
  return (
    <div className="space-y-3 p-3 pb-24 text-sm">
      {partsCatalog.map((part) => (
        <div key={part.code} className="rounded-xl border p-3">
          <p className="font-semibold">{part.code}</p>
          <p>{part.description}</p>
          <p>Stock: {part.stock} · € {part.price.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}

function SettingsView() {
  return (
    <div className="space-y-3 p-3 pb-24 text-sm">
      <section className="rounded-xl border p-3">
        <p className="font-semibold">Instellingen</p>
        <label className="mt-2 flex items-center justify-between rounded border p-2">Push notificaties <input type="checkbox" defaultChecked /></label>
        <label className="mt-2 flex items-center justify-between rounded border p-2">Offline cache <input type="checkbox" defaultChecked /></label>
        <label className="mt-2 flex items-center justify-between rounded border p-2">Taal NL-BE <input type="checkbox" defaultChecked /></label>
      </section>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('Vandaag');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMenuView, setActiveMenuView] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [selectedInterventionId, setSelectedInterventionId] = useState(null);
  const [weekStart, setWeekStart] = useState(getMonday(new Date('2026-02-18')));
  const [interventions, setInterventions] = useState(initialInterventions);

  const customerById = useMemo(() => Object.fromEntries(customers.map((c) => [c.id, c])), []);
  const deviceById = useMemo(() => Object.fromEntries(devices.map((d) => [d.id, d])), []);

  const mappedInterventions = useMemo(() => {
    return interventions
      .slice()
      .sort((a, b) => a.sequence - b.sequence)
      .map((item) => ({
        ...item,
        customerName: customerById[item.customerId]?.name,
        deviceName: `${deviceById[item.deviceId]?.brand} ${deviceById[item.deviceId]?.model}`,
      }));
  }, [customerById, deviceById, interventions]);

  const selected = mappedInterventions.find((i) => i.id === selectedInterventionId);

  const updateIntervention = (id, patch) => {
    setInterventions((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const reorderByDrop = (dragId, targetId) => {
    setInterventions((prev) => {
      const ordered = prev.slice().sort((a, b) => a.sequence - b.sequence);
      const dragIndex = ordered.findIndex((i) => i.id === dragId);
      const targetIndex = ordered.findIndex((i) => i.id === targetId);
      if (dragIndex === -1 || targetIndex === -1) return prev;
      const [moved] = ordered.splice(dragIndex, 1);
      ordered.splice(targetIndex, 0, moved);
      return ordered.map((item, idx) => ({ ...item, sequence: idx + 1 }));
    });
  };

  const openIntervention = (id) => {
    setSelectedInterventionId(id);
    setActiveMenuView(null);
  };

  const navigateMock = (id) => {
    const item = mappedInterventions.find((i) => i.id === id);
    if (!item) return;
    const customer = customerById[item.customerId];
    window.alert(`Google Maps simulatie:\n${customer.name}\n${customer.address}`);
  };

  const addIntervention = () => {
    const base = mappedInterventions[mappedInterventions.length - 1];
    const newItem = {
      id: `int-${Date.now()}`,
      sequence: mappedInterventions.length + 1,
      customerId: 'cust-1',
      deviceId: 'dev-5',
      date: '2026-02-18',
      plannedTime: minutesToTime(timeToMinutes(base?.plannedTime || '17:00') + 90),
      durationMin: 60,
      driveToNextMin: 0,
      status: 'Gepland',
      travelDistanceKm: 20,
      problem: 'Nieuw ingeplande interventie',
      arrivalTime: '',
      workStartTime: '',
      workEndTime: '',
    };
    setInterventions((prev) => [...prev, newItem]);
  };

  const title = selected ? `Interventie ${selected.id}` : activeMenuView || activeTab;

  const mainView = () => {
    if (selected) {
      return (
        <DetailScreen
          data={selected}
          customer={customerById[selected.customerId]}
          device={deviceById[selected.deviceId]}
          history={interventionHistory[selected.deviceId]}
          onUpdate={(patch) => updateIntervention(selected.id, patch)}
          onClose={() => setSelectedInterventionId(null)}
        />
      );
    }

    if (activeMenuView === 'Dispatcher view') {
      return (
        <DispatcherView
          interventions={mappedInterventions}
          technicians={[technician, { name: 'Lars Vermeulen' }, { name: 'Mila De Smet' }]}
          onCreate={(payload) => {
            const record = {
              id: `int-${Date.now()}`,
              sequence: mappedInterventions.length + 1,
              customerId: payload.customer,
              deviceId: payload.device,
              date: '2026-02-18',
              plannedTime: payload.plannedTime,
              durationMin: payload.durationMin,
              driveToNextMin: 20,
              status: 'Gepland',
              travelDistanceKm: 22,
              problem: payload.problem,
              arrivalTime: '',
              workStartTime: '',
              workEndTime: '',
            };
            setInterventions((prev) => [...prev, record]);
          }}
          onEmergency={() => {
            const emergency = {
              id: `int-emergency-${Date.now()}`,
              sequence: 1,
              customerId: 'cust-4',
              deviceId: 'dev-4',
              date: '2026-02-18',
              plannedTime: '07:30',
              durationMin: 75,
              driveToNextMin: 25,
              status: 'Onderweg',
              travelDistanceKm: 12,
              problem: 'Noodoproep: koelinstallatie volledig uit',
              arrivalTime: '',
              workStartTime: '',
              workEndTime: '',
            };
            setInterventions((prev) => [emergency, ...prev].map((item, idx) => ({ ...item, sequence: idx + 1 })));
            window.alert('Noodinterventie verzonden naar technieker app.');
          }}
          onReassign={reorderByDrop}
        />
      );
    }

    if (activeMenuView === 'Klanten') return <CustomersView records={customers} />;
    if (activeMenuView === 'Toestellen') return <DevicesView records={devices} customerById={customerById} />;
    if (activeMenuView === 'Onderdelen') return <PartsView />;
    if (activeMenuView === 'Instellingen') return <SettingsView />;

    if (activeTab === 'Vandaag') {
      return (
        <DayView
          interventions={mappedInterventions.filter((i) => i.date === '2026-02-18')}
          customerById={customerById}
          deviceById={deviceById}
          onReorder={reorderByDrop}
          onOpen={openIntervention}
          onNavigate={navigateMock}
          onNew={addIntervention}
        />
      );
    }

    if (activeTab === 'Week') {
      return (
        <WeekView
          monday={weekStart}
          interventions={mappedInterventions}
          onMoveWeek={(days) => setWeekStart((prev) => addDays(prev, days))}
          onOpenDetail={openIntervention}
          onOpenDay={() => setActiveTab('Vandaag')}
        />
      );
    }

    if (activeTab === 'Kaart') {
      return (
        <MapView
          interventions={mappedInterventions.filter((i) => i.date === '2026-02-18')}
          customerById={customerById}
          deviceById={deviceById}
          technicianPosition={technician.currentPosition}
          onReorder={reorderByDrop}
          onNavigate={navigateMock}
        />
      );
    }

    if (activeTab === 'Werkbonnen') {
      return <WorkordersView interventions={mappedInterventions} onOpen={openIntervention} />;
    }

    return <KPIView interventions={mappedInterventions} />;
  };

  return (
    <div className="app-shell">
      <Header
        isOnline={isOnline}
        onToggleOnline={() => setIsOnline((prev) => !prev)}
        onToggleMenu={() => setMenuOpen(true)}
        title={title}
      />
      <SideMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSelect={(view) => {
          setActiveMenuView(view);
          setSelectedInterventionId(null);
        }}
      />

      {mainView()}

      {!selectedInterventionId && activeMenuView !== 'Dispatcher view' && (
        <BottomTabs
          activeTab={activeTab}
          onTab={(tab) => {
            setActiveTab(tab);
            setActiveMenuView(null);
          }}
        />
      )}
      {!selectedInterventionId && activeMenuView === 'Dispatcher view' && (
        <button
          className="fixed bottom-0 left-0 right-0 mx-auto w-full max-w-[430px] border-t bg-white p-3 text-sm font-semibold"
          type="button"
          onClick={() => setActiveMenuView(null)}
        >
          Terug naar technieker tabs
        </button>
      )}
    </div>
  );
}
