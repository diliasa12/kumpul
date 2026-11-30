export const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
export const DAYS = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
export const pad = (n) => String(n).padStart(2, '0');
export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const fmtTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const fmtDate = (d) => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function eventsOnDay(events, day) {
  const s = startOfDay(day).getTime(), e = s + 86400000;
  return events
    .filter((ev) => {
      const a = new Date(ev.start).getTime(), b = new Date(ev.end).getTime();
      return (a >= s && a < e) || (a < s && b > s);
    })
    .sort((x, y) => new Date(x.start) - new Date(y.start));
}

export function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}
