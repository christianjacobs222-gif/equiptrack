import { AlertTriangle, ArrowRight, Boxes, CalendarDays, CheckCircle2, ClipboardCheck, Clock3 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { ErrorState, LoadingState } from '../components/DataState';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { errorMessage, formatDate, formatDateTime } from '../utils';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setData(await api.dashboard());
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (!data && !error) return <LoadingState label="Loading your workspace…" />;
  if (!data) return <ErrorState message={error} onRetry={load} />;

  const available = data.equipmentByStatus?.AVAILABLE || 0;
  const attention = (data.equipmentByStatus?.MAINTENANCE || 0) + data.overdueCheckouts;

  return (
    <div className="page">
      <PageHeader
        eyebrow={new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}
        title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, ${user.fullName.split(' ')[0]}`}
        description={isAdmin ? 'Here is the current state of your equipment operation.' : 'Your reservations and equipment activity are ready.'}
        actions={<Link className="button button-primary" to="/equipment"><Boxes size={17} /> Browse equipment</Link>}
      />

      <section className="metric-grid" aria-label="Equipment summary">
        <article className="metric-card">
          <div className="metric-icon teal"><Boxes size={21} /></div>
          <div><span>Total assets</span><strong>{data.totalEquipment}</strong><small>Tracked inventory</small></div>
        </article>
        <article className="metric-card">
          <div className="metric-icon green"><CheckCircle2 size={21} /></div>
          <div><span>Available now</span><strong>{available}</strong><small>{data.totalEquipment ? Math.round((available / data.totalEquipment) * 100) : 0}% of inventory</small></div>
        </article>
        <article className="metric-card">
          <div className="metric-icon blue"><ClipboardCheck size={21} /></div>
          <div><span>Active checkouts</span><strong>{data.activeCheckouts}</strong><small>{data.overdueCheckouts ? `${data.overdueCheckouts} overdue` : 'All on schedule'}</small></div>
        </article>
        <article className="metric-card">
          <div className={`metric-icon ${attention ? 'amber' : 'green'}`}><AlertTriangle size={21} /></div>
          <div><span>Needs attention</span><strong>{attention}</strong><small>Maintenance or overdue</small></div>
        </article>
      </section>

      <div className="dashboard-grid">
        <section className="panel panel-large">
          <div className="panel-heading">
            <div><h2>Recent checkout activity</h2><p>Latest equipment movements</p></div>
            <Link to="/checkouts" className="text-link">View all <ArrowRight size={15} /></Link>
          </div>
          {data.recentCheckouts.length ? (
            <div className="activity-list">
              {data.recentCheckouts.map((checkout) => (
                <div className="activity-row" key={checkout.id}>
                  <div className="asset-monogram">{checkout.assetTag.slice(0, 3)}</div>
                  <div className="activity-main">
                    <strong>{checkout.equipmentName}</strong>
                    <span>{checkout.userName} · {checkout.assetTag}</span>
                  </div>
                  <div className="activity-time">
                    <StatusBadge status={checkout.status} />
                    <span>Due {formatDateTime(checkout.dueAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="quiet-state"><ClipboardCheck size={24} /><span>No checkout activity yet.</span></div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div><h2>{isAdmin ? 'Maintenance watch' : 'Upcoming reservations'}</h2><p>{isAdmin ? 'Due in the next 30 days' : `${data.upcomingReservations} confirmed`}</p></div>
            <Link to={isAdmin ? '/maintenance' : '/reservations'} className="text-link">Open <ArrowRight size={15} /></Link>
          </div>
          {isAdmin ? (
            data.maintenanceAlerts.length ? (
              <div className="watch-list">
                {data.maintenanceAlerts.slice(0, 4).map((item) => {
                  const overdue = new Date(`${item.nextMaintenanceDate}T23:59:59`) < new Date();
                  return (
                    <div className="watch-row" key={item.id}>
                      <div className={`watch-dot ${overdue ? 'danger' : ''}`} />
                      <div><strong>{item.name}</strong><span>{item.assetTag} · {item.location}</span></div>
                      <time>{overdue ? 'Overdue' : formatDate(item.nextMaintenanceDate, { year: false })}</time>
                    </div>
                  );
                })}
              </div>
            ) : <div className="quiet-state"><CheckCircle2 size={24} /><span>Nothing due soon.</span></div>
          ) : (
            <div className="reservation-summary">
              <div className="reservation-number"><CalendarDays size={28} /><strong>{data.upcomingReservations}</strong></div>
              <p>Confirmed equipment reservations on your schedule.</p>
              <Link to="/reservations" className="button button-secondary button-full">Review reservations</Link>
            </div>
          )}
        </section>
      </div>

      {data.overdueCheckouts > 0 && (
        <div className="attention-banner">
          <Clock3 size={22} />
          <div><strong>{data.overdueCheckouts} checkout{data.overdueCheckouts === 1 ? '' : 's'} overdue</strong><span>Review the checkout log and coordinate return.</span></div>
          <Link to="/checkouts" className="button button-small button-light">Review now</Link>
        </div>
      )}
    </div>
  );
}
