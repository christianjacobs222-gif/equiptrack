import { AlertTriangle, CheckCircle2, ClipboardCheck, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { errorMessage, formatDateTime } from '../utils';

export default function CheckoutsPage() {
  const { isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [tab, setTab] = useState('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [returnRecord, setReturnRecord] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setRecords(await api.checkouts.list()); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const visible = useMemo(() => records.filter((record) => {
    if (tab === 'active') return record.status === 'ACTIVE' || record.status === 'OVERDUE';
    if (tab === 'returned') return record.status === 'RETURNED';
    return true;
  }), [records, tab]);
  const overdue = records.filter((record) => record.status === 'OVERDUE').length;

  return (
    <div className="page">
      <PageHeader eyebrow="Asset custody" title="Checkouts"
        description={isAdmin ? 'Monitor current custody, due times, and completed returns.' : 'Track equipment currently assigned to you and record returns.'} />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      {overdue > 0 && <div className="inline-alert"><AlertTriangle size={20} /><div><strong>{overdue} overdue checkout{overdue === 1 ? '' : 's'}</strong><span>Return or follow up on these items as soon as possible.</span></div></div>}

      <div className="tabs" role="tablist">
        <button className={tab === 'active' ? 'active' : ''} onClick={() => setTab('active')} type="button">Active</button>
        <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')} type="button">All</button>
        <button className={tab === 'returned' ? 'active' : ''} onClick={() => setTab('returned')} type="button">Returned</button>
      </div>

      {loading ? <LoadingState label="Loading checkouts…" /> : error ? <ErrorState message={error} onRetry={load} /> : visible.length ? (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Equipment</th>{isAdmin && <th>Custodian</th>}<th>Checked out</th><th>Due / returned</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{visible.map((record) => (
              <tr key={record.id}>
                <td><div className="table-asset"><span>{record.assetTag.slice(0, 3)}</span><div><strong>{record.equipmentName}</strong><small>{record.assetTag}</small></div></div></td>
                {isAdmin && <td>{record.userName}</td>}
                <td>{formatDateTime(record.checkedOutAt)}<small className="cell-note">{record.checkoutCondition}</small></td>
                <td>{formatDateTime(record.returnedAt || record.dueAt)}{record.returnCondition && <small className="cell-note">{record.returnCondition}</small>}</td>
                <td><StatusBadge status={record.status} /></td>
                <td className="table-action">{record.status !== 'RETURNED' && <button className="button button-secondary button-small" type="button" onClick={() => setReturnRecord(record)}><RotateCcw size={15} /> Return</button>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <EmptyState title="No checkouts here" message={tab === 'active' ? 'There is no equipment currently checked out in this view.' : 'No checkout history matches this view.'} />}

      <ReturnDialog record={returnRecord} onClose={() => setReturnRecord(null)} onSaved={() => {
        setReturnRecord(null); setNotice({ message: 'Return recorded and equipment availability updated.' }); load();
      }} />
    </div>
  );
}

function ReturnDialog({ record, onClose, onSaved }) {
  const [condition, setCondition] = useState('Good condition; all accessories returned.');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { setCondition('Good condition; all accessories returned.'); setError(''); }, [record]);
  if (!record) return null;

  async function submit(event) {
    event.preventDefault(); setSubmitting(true); setError('');
    try { await api.checkouts.returnItem(record.id, { returnCondition: condition }); onSaved(); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setSubmitting(false); }
  }

  return (
    <Modal open title={`Return ${record.equipmentName}`} description={`${record.assetTag} · Checked out to ${record.userName}`} onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        <label className="field"><span>Condition at return *</span><textarea required rows={5} maxLength={800} value={condition}
          onChange={(event) => setCondition(event.target.value)} /></label>
        <div className="condition-note"><CheckCircle2 size={18} /><span>This note becomes the equipment's current condition record.</span></div>
        <div className="modal-actions"><button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Recording…' : 'Complete return'}</button></div>
      </form>
    </Modal>
  );
}
