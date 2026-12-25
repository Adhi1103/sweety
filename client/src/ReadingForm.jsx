import { useState } from 'react';
import { SLOTS } from './slots.js';

// Used for both adding and editing
export default function ReadingForm({ date, editing, onSave, onCancel }) {
  const [slot, setSlot] = useState(editing?.slot || 'fasting');
  const [value, setValue] = useState(editing?.value ?? '');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await onSave({ date, slot, value });
      setValue('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="box" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit reading' : 'Add reading'}</h2>
      <label>
        Time slot
        <select value={slot} onChange={(e) => setSlot(e.target.value)}>
          {Object.entries(SLOTS).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
        </select>
      </label>
      <label>
        Glucose (mg/dl)
        <input type="number" value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button>Save reading</button>
      {editing && <button type="button" className="link" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
