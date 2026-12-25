import { useEffect, useState } from 'react';
import { api } from './api.js';
import MonthChart from './MonthChart.jsx';
import ReadingForm from './ReadingForm.jsx';
import { SLOTS } from './slots.js';

// Today's date as YYYY-MM-DD in local time
const today = () => new Date().toLocaleDateString('en-CA');
const TITLES = { daily: 'Daily', monthToDate: 'Month to date', monthly: 'Previous month' };

export default function Dashboard({ name, onLogout }) {
  const [date, setDate] = useState(today());
  const [report, setReport] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // change it to reload reports

  useEffect(() => {
    let current = true; // ignore answers for an older date
    setReport(null);
    setError('');
    api(`/reports?date=${date}`)
      .then((data) => current && setReport(data))
      .catch((err) => current && setError(err.message));
    return () => { current = false; };
  }, [date, version]);

  const reload = () => { setEditing(null); setVersion((v) => v + 1); };

  async function save(reading) {
    const path = editing ? `/readings/${editing.id}` : '/readings';
    await api(path, { method: editing ? 'PUT' : 'POST', body: reading });
    reload();
  }

  async function remove(id) {
    if (!window.confirm('Delete this reading?')) return;
    try {
      await api(`/readings/${id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <p>Hello, {name}. <button className="link" onClick={onLogout}>Log out</button></p>
      <label>
        Date
        <input type="date" value={date} max={today()}
          onChange={(e) => { setEditing(null); setDate(e.target.value || today()); }} />
      </label>

      <ReadingForm key={editing?.id || 'new'} date={date} editing={editing}
        onSave={save} onCancel={() => setEditing(null)} />

      {error && <p className="error" role="alert">{error}</p>}
      {report && (
        <>
          <section className="box">
            <h2>Readings on this date</h2>
            {report.daily.readings.length === 0 && <p>No readings yet. Add your first one with the form.</p>}
            {report.daily.readings.map((r) => (
              <div className="row" key={r.id}>
                <span>{SLOTS[r.slot]}</span>
                <strong>{r.value} mg/dl</strong>
                <button className="link" onClick={() => setEditing(r)}>Edit</button>
                <button className="link" onClick={() => remove(r.id)}>Delete</button>
              </div>
            ))}
          </section>

          <MonthChart trend={report.trend} />

          {Object.entries(TITLES).map(([key, title]) => {
            const r = report[key];
            return (
              <section className="box" key={key}>
                <h2>{title} report</h2>
                <p>{r.from === r.to ? r.from : `${r.from} to ${r.to}`}</p>
                {r.count === 0 ? <p>No readings in this period.</p> : (
                  <p>Highest <strong>{r.highest}</strong>, lowest <strong>{r.lowest}</strong>,
                    average <strong>{r.average.toFixed(1)}</strong>, readings <strong>{r.count}</strong></p>
                )}
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
