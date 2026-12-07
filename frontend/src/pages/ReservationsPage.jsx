import { CalendarDays, CheckCircle2, Clock3, LogOut, XCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { errorMessage, formatDate, todayInput, toLocalDateTimeInput } from '../utils';

export default function ReservationsPage() {
  const { isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [checkoutReservation, setCheckoutReservation] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setRecords(await api.reservations.list()); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => records.filter((record) => {
    if (tab === 'upcoming') return record.status === 'CONFIRMED' && record.endDate >= todayInput();
    if (tab === 'history') return record.status !== 'CONFIRMED' || record.endDate < todayInput();
    return true;
  }), [records, tab]);

  async function cancel(record) {
    if (!window.confirm(`Cancel the reservation for ${record.equipmentName}?`)) return;
    try {
      await api.reservations.cancel(record.id);
      setNotice({ message: 'Reservation cancelled.' });
      load();
    } catch (requestError) {
      setNotice({ type: 'error', message: errorMessage(requestError) });
    }
  }

  function canCheckout(record) {
    const today = todayInput();
    return record.status === 'CONFIRMED' && today >= record.startDate && today <= record.endDate;
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Scheduling" title="Reservations"
        description={isAdmin ? 'Review every scheduled asset reservation across the organization.' : 'Manage your upcoming equipment reservations and checkout windows.'} />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="tabs" role="tablist">
        <button className={tab === 'upcoming' ? 'active' : ''} onClick={() => setTab('upcoming')} type="button">Upcoming</button>
        <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')} type="button">All</button>
        <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')} type="button">History</button>
      </div>

      {loading ? <LoadingState label="Loading reservations…" /> : error ? <ErrorState message={error} onRetry={load} /> : visible.length ? (
        <div className="record-list">
          {visible.map((record) => (
            <article className="record-card" key={record.id}>
              <div className="record-icon"><CalendarDays size={21} /></div>
              <div className="record-main">
                <div className="record-title"><h2>{record.equipmentName}</h2><StatusBadge status={record.status} /></div>
                <div className="record-subtitle"><span>{record.assetTag}</span>{isAdmin && <span>Reserved by {record.userName}</span>}</div>
                <p>{record.purpose}</p>
              </div>
              <div className="record-schedule">
                <div><span>From</span><strong>{formatDate(record.startDate)}</strong></div>
                <div className="schedule-line" />
                <div><span>Through</span><strong>{formatDate(record.endDate)}</strong></div>
              </div>
              <div className="record-actions">
                {canCheckout(record) && <button className="button button-primary button-small" type="button" onClick={() => setCheckoutReservation(record)}><LogOut size={16} /> Check out</button>}
                {record.status === 'CONFIRMED' && <button className="button button-ghost button-small danger-text" type="button" onClick={() => cancel(record)}><XCircle size={16} /> Cancel</button>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No reservations here" message={tab === 'upcoming' ? 'Browse available equipment to schedule your next reservation.' : 'No reservation history matches this view.'} />
      )}

      <CheckoutDialog reservation={checkoutReservation} onClose={() => setCheckoutReservation(null)} onSaved={() => {
        setCheckoutReservation(null); setNotice({ message: 'Equipment checked out successfully.' }); load();
      }} />
    </div>
  );
}

function CheckoutDialog({ reservation, onClose, onSaved }) {
  const defaultDue = useMemo(() => {
    if (!reservation) return '';
    const suggested = new Date();
    suggested.setHours(Math.min(suggested.getHours() + 2, 17), 0, 0, 0);
    if (suggested <= new Date()) suggested.setHours(suggested.getHours() + 1);
    return toLocalDateTimeInput(suggested);
  }, [reservation]);
  const [form, setForm] = useState({ dueAt: '', checkoutCondition: 'Good condition; all listed accessories present.' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    setForm({ dueAt: defaultDue, checkoutCondition: 'Good condition; all listed accessories present.' });
    setError('');
  }, [defaultDue]);
  if (!reservation) return null;

  async function submit(event) {
    event.preventDefault(); setSubmitting(true); setError('');
    try {
      await api.checkouts.create({
        reservationId: reservation.id,
        dueAt: new Date(form.dueAt).toISOString(),
        checkoutCondition: form.checkoutCondition,
      });
      onSaved();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open title={`Check out ${reservation.equipmentName}`} description={`${reservation.assetTag} · Reserved through ${formatDate(reservation.endDate)}`} onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        <label className="field"><span>Return due *</span><input required type="datetime-local" value={form.dueAt}
          onChange={(event) => setForm({ ...form, dueAt: event.target.value })} /></label>
        <label className="field"><span>Condition at checkout *</span><textarea required rows={4} maxLength={800} value={form.checkoutCondition}
          onChange={(event) => setForm({ ...form, checkoutCondition: event.target.value })} /></label>
        <div className="condition-note"><CheckCircle2 size={18} /><span>Confirm that serial number and accessories match before releasing the item.</span></div>
        <div className="modal-actions"><button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Checking out…' : 'Complete checkout'}</button></div>
      </form>
    </Modal>
  );
}

