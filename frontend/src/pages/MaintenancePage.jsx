import { AlertTriangle, CheckCircle2, Plus, Wrench } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import PageHeader from '../components/PageHeader';
import { errorMessage, formatDate, formatMoney, todayInput } from '../utils';

const emptyForm = {
  equipmentId: '', type: 'PREVENTIVE', performedDate: todayInput(), nextDueDate: '',
  performedBy: '', notes: '', cost: '',
};

export default function MaintenancePage() {
  const [logs, setLogs] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [recording, setRecording] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [logData, equipmentData, alertData] = await Promise.all([
        api.maintenance.list(), api.equipment.list(), api.equipment.alerts(30),
      ]);
      setLogs(logData); setEquipment(equipmentData); setAlerts(alertData);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const overdue = useMemo(() => alerts.filter((item) => item.nextMaintenanceDate < todayInput()), [alerts]);

  return (
    <div className="page">
      <PageHeader eyebrow="Asset health" title="Maintenance"
        description="Act on service alerts and preserve a complete maintenance history."
        actions={<button className="button button-primary" type="button" onClick={() => setRecording(true)}><Plus size={17} /> Record maintenance</button>} />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      {loading ? <LoadingState label="Loading maintenance records…" /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <>
          <section className="maintenance-summary">
            <article><div className="metric-icon amber"><AlertTriangle size={21} /></div><div><strong>{alerts.length}</strong><span>Due within 30 days</span></div></article>
            <article><div className="metric-icon red"><AlertTriangle size={21} /></div><div><strong>{overdue.length}</strong><span>Currently overdue</span></div></article>
            <article><div className="metric-icon green"><CheckCircle2 size={21} /></div><div><strong>{logs.length}</strong><span>Completed services</span></div></article>
          </section>

          <section className="panel maintenance-watch-panel">
            <div className="panel-heading"><div><h2>Service alerts</h2><p>Upcoming and overdue maintenance dates</p></div></div>
            {alerts.length ? <div className="alert-card-grid">{alerts.map((item) => {
              const isOverdue = item.nextMaintenanceDate < todayInput();
              return (
                <article className={`service-alert-card ${isOverdue ? 'overdue' : ''}`} key={item.id}>
                  <div><span className="asset-tag">{item.assetTag}</span><strong>{item.name}</strong><small>{item.location}</small></div>
                  <div className="service-date"><span>{isOverdue ? 'Overdue since' : 'Due'}</span><strong>{formatDate(item.nextMaintenanceDate)}</strong></div>
                  <button className="button button-secondary button-small" type="button" onClick={() => setRecording(item.id)}>Record service</button>
                </article>
              );
            })}</div> : <div className="quiet-state"><CheckCircle2 size={24} /><span>No service is due within 30 days.</span></div>}
          </section>

          <section className="section-block">
            <div className="section-heading"><div><h2>Maintenance history</h2><p>Completed inspection, calibration, preventive, and repair work</p></div></div>
            {logs.length ? <div className="timeline">{logs.map((log) => (
              <article className="timeline-item" key={log.id}>
                <div className="timeline-marker"><Wrench size={17} /></div>
                <div className="timeline-content">
                  <div className="timeline-title"><div><strong>{log.equipmentName}</strong><span>{log.assetTag} · {log.type.toLowerCase()}</span></div><time>{formatDate(log.performedDate)}</time></div>
                  <p>{log.notes}</p>
                  <div className="timeline-meta"><span>Performed by {log.performedBy}</span><span>Cost {formatMoney(log.cost)}</span><span>Next due {formatDate(log.nextDueDate)}</span></div>
                </div>
              </article>
            ))}</div> : <EmptyState title="No maintenance history" message="Record the first service event to begin the equipment maintenance trail." />}
          </section>
        </>
      )}

      <MaintenanceDialog open={Boolean(recording)} initialEquipmentId={typeof recording === 'number' ? recording : ''} equipment={equipment}
        onClose={() => setRecording(false)} onSaved={() => { setRecording(false); setNotice({ message: 'Maintenance recorded and service dates updated.' }); load(); }} />
    </div>
  );
}

function MaintenanceDialog({ open, initialEquipmentId, equipment, onClose, onSaved }) {
  const initial = useMemo(() => ({ ...emptyForm, equipmentId: initialEquipmentId || '' }), [initialEquipmentId]);
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { setForm(initial); setError(''); }, [initial]);

  async function submit(event) {
    event.preventDefault(); setSubmitting(true); setError('');
    try {
      await api.maintenance.create({
        ...form,
        equipmentId: Number(form.equipmentId),
        nextDueDate: form.nextDueDate || null,
        cost: form.cost === '' ? null : Number(form.cost),
      });
      onSaved();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} title="Record maintenance" description="Completing maintenance updates the asset's last and next service dates." onClose={onClose} wide>
      <form onSubmit={submit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-grid form-grid-3">
          <label className="field"><span>Equipment *</span><select required value={form.equipmentId} onChange={(event) => setForm({ ...form, equipmentId: event.target.value })}>
            <option value="">Select equipment</option>{equipment.filter((item) => item.status !== 'DECOMMISSIONED').map((item) => <option key={item.id} value={item.id}>{item.assetTag} — {item.name}</option>)}</select></label>
          <label className="field"><span>Maintenance type *</span><select required value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
            <option value="INSPECTION">Inspection</option><option value="PREVENTIVE">Preventive</option><option value="REPAIR">Repair</option><option value="CALIBRATION">Calibration</option>
          </select></label>
          <label className="field"><span>Performed date *</span><input required type="date" max={todayInput()} value={form.performedDate} onChange={(event) => setForm({ ...form, performedDate: event.target.value })} /></label>
          <label className="field"><span>Next due date</span><input type="date" min={form.performedDate} value={form.nextDueDate} onChange={(event) => setForm({ ...form, nextDueDate: event.target.value })} /></label>
          <label className="field"><span>Performed by *</span><input required maxLength={120} value={form.performedBy} onChange={(event) => setForm({ ...form, performedBy: event.target.value })} /></label>
          <label className="field"><span>Cost</span><input type="number" min="0" step="0.01" value={form.cost} onChange={(event) => setForm({ ...form, cost: event.target.value })} /></label>
        </div>
        <label className="field"><span>Service notes *</span><textarea required rows={4} maxLength={1200} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label>
        <div className="modal-actions"><button className="button button-secondary" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save maintenance record'}</button></div>
      </form>
    </Modal>
  );
}

