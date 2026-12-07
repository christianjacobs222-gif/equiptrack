import { Edit3, Plus, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { EmptyState, ErrorState, LoadingState } from '../components/DataState';
import Modal from '../components/Modal';
import Notice from '../components/Notice';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { errorMessage, formatDate } from '../utils';

const emptyUser = { email: '', fullName: '', password: '', role: 'USER', enabled: true };

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);
  const [editor, setEditor] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setUsers(await api.users.list()); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="page">
      <PageHeader eyebrow="Access control" title="Users & roles" description="Manage account access and role-based permissions."
        actions={<button className="button button-primary" type="button" onClick={() => setEditor({ user: null })}><Plus size={17} /> Add user</button>} />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      {loading ? <LoadingState label="Loading users…" /> : error ? <ErrorState message={error} onRetry={load} /> : users.length ? (
        <div className="user-grid">{users.map((user) => (
          <article className={`user-card ${!user.enabled ? 'disabled-card' : ''}`} key={user.id}>
            <div className="user-card-head"><div className={`user-avatar ${user.role === 'ADMIN' ? 'admin' : ''}`}>{user.fullName.split(' ').slice(0, 2).map((part) => part[0]).join('')}</div><StatusBadge status={user.role} /></div>
            <h2>{user.fullName}</h2><p>{user.email}</p>
            <div className="user-card-meta"><span>{user.enabled ? <UserCheck size={15} /> : <Users size={15} />}{user.enabled ? 'Active account' : 'Disabled account'}</span><span>Added {formatDate(user.createdAt)}</span></div>
            <button className="button button-secondary button-full" type="button" onClick={() => setEditor({ user })}><Edit3 size={15} /> Edit account</button>
          </article>
        ))}</div>
      ) : <EmptyState title="No user accounts" message="Add an administrator or standard user to begin." />}

      <UserDialog editor={editor} onClose={() => setEditor(null)} onSaved={(message) => { setEditor(null); setNotice({ message }); load(); }} />
    </div>
  );
}

function UserDialog({ editor, onClose, onSaved }) {
  const initial = useMemo(() => editor?.user ? { ...emptyUser, ...editor.user, password: '' } : emptyUser, [editor]);
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => { setForm(initial); setError(''); setFieldErrors({}); }, [initial]);
  if (!editor) return null;

  async function submit(event) {
    event.preventDefault(); setSubmitting(true); setError(''); setFieldErrors({});
    try {
      if (editor.user) {
        await api.users.update(editor.user.id, { fullName: form.fullName, role: form.role, enabled: form.enabled, password: form.password || null });
        onSaved(`${form.fullName}'s account was updated.`);
      } else {
        await api.users.create(form);
        onSaved(`${form.fullName}'s account was created.`);
      }
    } catch (requestError) {
      setError(errorMessage(requestError)); setFieldErrors(requestError.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open title={editor.user ? 'Edit user account' : 'Add user account'} description="Administrators manage inventory and users; standard users reserve and check out equipment." onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="form-error" role="alert">{error}</div>}
        {!editor.user && <label className={`field ${fieldErrors.email ? 'field-invalid' : ''}`}><span>Email address *</span><input required type="email" maxLength={150} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />{fieldErrors.email && <small>{fieldErrors.email}</small>}</label>}
        <label className={`field ${fieldErrors.fullName ? 'field-invalid' : ''}`}><span>Full name *</span><input required maxLength={120} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />{fieldErrors.fullName && <small>{fieldErrors.fullName}</small>}</label>
        <label className="field"><span>Role *</span><select required value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option value="USER">Standard user</option><option value="ADMIN">Administrator</option></select></label>
        <label className={`field ${fieldErrors.password ? 'field-invalid' : ''}`}><span>{editor.user ? 'New password (optional)' : 'Temporary password *'}</span><input required={!editor.user} type="password" minLength={10} maxLength={100} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />{fieldErrors.password && <small>{fieldErrors.password}</small>}</label>
        {editor.user && <label className="toggle-row"><input type="checkbox" checked={form.enabled} onChange={(event) => setForm({ ...form, enabled: event.target.checked })} /><span><strong>Account enabled</strong><small>Disabled users cannot sign in.</small></span></label>}
        <div className="role-note"><ShieldCheck size={18} /><span>Passwords are stored as BCrypt hashes and never returned by the API.</span></div>
        <div className="modal-actions"><button className="button button-secondary" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save user'}</button></div>
      </form>
    </Modal>
  );
}
