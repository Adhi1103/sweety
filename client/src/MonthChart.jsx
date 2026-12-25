import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SLOTS } from './slots.js';

const COLORS = { fasting: '#9b2c5c', after_breakfast: '#d97706', after_lunch: '#0f766e', after_dinner: '#4338ca' };

export default function MonthChart({ trend = [] }) {
  // Turn a list of readings into one row per day: { day, fasting, after_lunch, ... }
  const days = {};
  for (const { date, slot, value } of trend) {
    days[date] = { ...days[date], day: Number(date.slice(8)), [slot]: value };
  }
  const data = Object.values(days);

  return (
    <section className="box">
      <h2>This month&rsquo;s chart (mg/dl)</h2>
      {data.length === 0 ? <p>No readings to show yet.</p> : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data} margin={{ left: -20, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Legend />
            {Object.entries(SLOTS).map(([key, name]) => (
              <Line key={key} dataKey={key} name={name} stroke={COLORS[key]} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
