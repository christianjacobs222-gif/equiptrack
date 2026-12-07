import { CalendarPlus, Edit3, Filter, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { errorMessage, formatDate, formatMoney, todayInput } from '../utils';

const emptyEquipment = {
  assetTag: '', name: '', category: '', serialNumber: '', location: '', description: '', conditionNotes: '',
  status: 'AVAILABLE', purchaseDate: '', purchaseValue: '', lastMaintenanceDate: '', nextMaintenanceDate: '',
};

const emptyReservation = { startDate: todayInput(), endDate: todayInput(), purpose: '' };

export default function EquipmentPage() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ query: '', status: '', availableFrom: '', availableTo: '' });
  const [appliedFilters, setAppliedFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [editor, setEditor] = useState(null);
  const [reservationItem, setReservationItem] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await api.equipment.list(appliedFilters));
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters]);

  useEffect(() => { load(); }, [load]);

  function applyFilters(event) {
    event.preventDefault();
    if ((filters.availableFrom && !filters.availableTo) || (!filters.availableFrom && filters.availableTo)) {
      setNotice({ type: 'error', message: 'Choose both availability dates to search a range.' });
      return;
    }
    setAppliedFilters({ ...filters });
  }

  async function deleteItem(item) {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return;
    try {
      await api.equipment.delete(item.id);
      setNotice({ message: `${item.name} was deleted.` });
      load();
    } catch (requestError) {
      setNotice({ type: 'error', message: errorMessage(requestError) });
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Asset catalog"
        title="Equipment"
        description="Search live inventory, check availability, and manage high-value assets."
        actions={isAdmin && (
          <button className="button button-primary" type="button" onClick={() => setEditor({ item: null })}>
            <Plus size={17} /> Add equipment
          </button>
        )}
      />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      <form className="filter-bar" onSubmit={applyFilters}>
        <label className="search-field">
          <Search size={18} />
          <input aria-label="Search equipment" placeholder="Search name, asset tag, category, or location"
            value={filters.query} onChange={(event) => setFilters({ ...filters, query: event.target.value })} />
        </label>
        <select aria-label="Filter by status" value={filters.status}
          onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
          <option value="">All statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="RESERVED">Reserved</option>
          <option value="CHECKED_OUT">Checked out</option>
          <option value="MAINTENANCE">Maintenance</option>
          <option value="DECOMMISSIONED">Decommissioned</option>
        </select>
        <div className="date-filter">
          <span>Available</span>
          <input type="date" aria-label="Available from" min={todayInput()} value={filters.availableFrom}
            onChange={(event) => setFilters({ ...filters, availableFrom: event.target.value })} />
          <span>to</span>
          <input type="date" aria-label="Available to" min={filters.availableFrom || todayInput()} value={filters.availableTo}
            onChange={(event) => setFilters({ ...filters, availableTo: event.target.value })} />
        </div>
        <button className="button button-secondary" type="submit"><Filter size={16} /> Apply</button>
      </form>

      <div className="result-summary">
        <strong>{items.length}</strong> item{items.length === 1 ? '' : 's'} found
        {Object.values(appliedFilters).some(Boolean) && (
          <button type="button" onClick={() => { setFilters({ query: '', status: '', availableFrom: '', availableTo: '' }); setAppliedFilters({}); }}>
            Clear filters
          </button>
        )}
      </div>

      {loading ? <LoadingState label="Loading equipment…" /> : error ? <ErrorState message={error} onRetry={load} /> : items.length ? (
        <div className="equipment-grid">
          {items.map((item) => (
            <article className="equipment-card" key={item.id}>
              <div className="equipment-card-top">
                <div className="asset-tag">{item.assetTag}</div>
                <StatusBadge status={item.status} />
              </div>
              <div className="equipment-card-body">
                <span className="category-label">{item.category}</span>
                <h2>{item.name}</h2>
                <p>{item.description || 'No description provided.'}</p>
                <div className="equipment-meta"><MapPin size={15} /><span>{item.location}</span></div>
              </div>
              <dl className="equipment-details">
                <div><dt>Serial</dt><dd>{item.serialNumber || '—'}</dd></div>
                <div><dt>Value</dt><dd>{formatMoney(item.purchaseValue)}</dd></div>
                <div><dt>Next service</dt><dd>{formatDate(item.nextMaintenanceDate)}</dd></div>
              </dl>
              <div className="card-actions">
                {!['MAINTENANCE', 'DECOMMISSIONED', 'CHECKED_OUT'].includes(item.status) && (
                  <button className="button button-primary button-small" type="button" onClick={() => setReservationItem(item)}>
                    <CalendarPlus size={16} /> Reserve
                  </button>
                )}
                {isAdmin && (
                  <>
                    <button className="button button-secondary button-small" type="button" onClick={() => setEditor({ item })}>
                      <Edit3 size={15} /> Edit
                    </button>
                    <button className="icon-button danger-button" type="button" onClick={() => deleteItem(item)} aria-label={`Delete ${item.name}`}>
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No equipment matches" message="Try changing the filters or add the first equipment record."
          action={isAdmin && <button className="button button-primary" type="button" onClick={() => setEditor({ item: null })}>Add equipment</button>} />
      )}

      <EquipmentEditor editor={editor} onClose={() => setEditor(null)} onSaved={(message) => {
        setEditor(null); setNotice({ message }); load();
      }} />
      <ReservationDialog item={reservationItem} onClose={() => setReservationItem(null)} onSaved={(message) => {
        setReservationItem(null); setNotice({ message }); load();
      }} />
    </div>
  );
}

function EquipmentEditor({ editor, onClose, onSaved }) {
  const initial = useMemo(() => editor?.item ? {
    ...emptyEquipment,
    ...editor.item,
    purchaseValue: editor.item.purchaseValue ?? '',
    purchaseDate: editor.item.purchaseDate ?? '',
    lastMaintenanceDate: editor.item.lastMaintenanceDate ?? '',
    nextMaintenanceDate: editor.item.nextMaintenanceDate ?? '',
    serialNumber: editor.item.serialNumber ?? '',
    description: editor.item.description ?? '',
    conditionNotes: editor.item.conditionNotes ?? '',
  } : emptyEquipment, [editor]);
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => { setForm(initial); setError(''); setFieldErrors({}); }, [initial]);

  if (!editor) return null;

  function field(name, label, props = {}) {
    return (
      <label className={`field ${fieldErrors[name] ? 'field-invalid' : ''}`}>
        <span>{label}{props.required && ' *'}</span>
        <input {...props} value={form[name] ?? ''} onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
        {fieldErrors[name] && <small>{fieldErrors[name]}</small>}
      </label>
    );
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true); setError(''); setFieldErrors({});
    const payload = {
      ...form,
      purchaseValue: form.purchaseValue === '' ? null : Number(form.purchaseValue),
      purchaseDate: form.purchaseDate || null,
      lastMaintenanceDate: form.lastMaintenanceDate || null,
      nextMaintenanceDate: form.nextMaintenanceDate || null,
    };
    try {
      if (editor.item) {
        await api.equipment.update(editor.item.id, payload);
        onSaved(`${form.name} was updated.`);
      } else {
        await api.equipment.create(payload);
        onSaved(`${form.name} was added.`);
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
      setFieldErrors(requestError.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open title={editor.item ? 'Edit equipment' : 'Add equipment'}
      description="Fields marked with an asterisk are required." onClose={onClose} wide>
      <form onSubmit={submit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-grid form-grid-3">
          {field('assetTag', 'Asset tag', { required: true, maxLength: 60, placeholder: 'CAM-001' })}
          {field('name', 'Equipment name', { required: true, maxLength: 120 })}
          {field('category', 'Category', { required: true, maxLength: 80 })}
          {field('serialNumber', 'Serial number', { maxLength: 120 })}
          {field('location', 'Location', { required: true, maxLength: 100 })}
          <label className="field"><span>Status *</span><select required value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="AVAILABLE">Available</option><option value="RESERVED" disabled>Reserved (managed by reservation)</option>
            <option value="CHECKED_OUT" disabled>Checked out (managed by checkout)</option><option value="MAINTENANCE">Maintenance</option>
            <option value="DECOMMISSIONED">Decommissioned</option>
          </select></label>
          {field('purchaseDate', 'Purchase date', { type: 'date' })}
          {field('purchaseValue', 'Purchase value', { type: 'number', min: 0, step: '0.01' })}
          {field('lastMaintenanceDate', 'Last maintenance', { type: 'date' })}
          {field('nextMaintenanceDate', 'Next maintenance', { type: 'date' })}
        </div>
        <div className="form-grid">
          <label className="field"><span>Description</span><textarea maxLength={1000} rows={3} value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
          <label className="field"><span>Condition notes</span><textarea maxLength={1000} rows={3} value={form.conditionNotes}
            onChange={(event) => setForm({ ...form, conditionNotes: event.target.value })} /></label>
        </div>
        <div className="modal-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save equipment'}</button>
        </div>
      </form>
    </Modal>
  );
}

function ReservationDialog({ item, onClose, onSaved }) {
  const [form, setForm] = useState(emptyReservation);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { setForm(emptyReservation); setError(''); }, [item]);
  if (!item) return null;

  async function submit(event) {
    event.preventDefault(); setSubmitting(true); setError('');
    try {
      await api.reservations.create({ equipmentId: item.id, ...form });
      onSaved(`${item.name} is reserved for ${formatDate(form.startDate)}.`);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open title={`Reserve ${item.name}`} description={`${item.assetTag} · ${item.location}`} onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-grid">
          <label className="field"><span>Start date *</span><input required type="date" min={todayInput()} value={form.startDate}
            onChange={(event) => setForm({ ...form, startDate: event.target.value, endDate: event.target.value > form.endDate ? event.target.value : form.endDate })} /></label>
          <label className="field"><span>End date *</span><input required type="date" min={form.startDate} value={form.endDate}
            onChange={(event) => setForm({ ...form, endDate: event.target.value })} /></label>
        </div>
        <label className="field"><span>Purpose *</span><textarea required maxLength={500} rows={4} placeholder="What will this equipment be used for?"
          value={form.purpose} onChange={(event) => setForm({ ...form, purpose: event.target.value })} /></label>
        <div className="modal-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
          <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Reserving…' : 'Confirm reservation'}</button>
        </div>
      </form>
    </Modal>
  );
}
