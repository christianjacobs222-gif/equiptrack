import { Download, FileBarChart, Printer, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api';
import { ErrorState } from '../components/DataState';
import PageHeader from '../components/PageHeader';
import { reportToCsv } from '../reportUtils';
import { errorMessage, formatDateTime } from '../utils';

const descriptions = {
  equipment: 'Current equipment details, location, value, status, service date, and update timestamp.',
  checkouts: 'Complete checkout history with custodian, status, checkout, due, and return timestamps.',
  maintenance: 'Service history with type, dates, provider, and cost.',
};

export default function ReportsPage() {
  const [type, setType] = useState('equipment');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function generate() {
    setLoading(true); setError('');
    try { setReport(await api.reports.generate(type)); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setLoading(false); }
  }

  function download() {
    const blob = new Blob([reportToCsv(report)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${type}-report-${report.generatedAt.slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page reports-page">
      <PageHeader eyebrow="Operational intelligence" title="Reports"
        description="Generate titled, timestamped operational reports for review, printing, or CSV download." />

      <section className="report-controls panel">
        <div className="report-selector">
          <label className="field"><span>Report type</span><select value={type} onChange={(event) => { setType(event.target.value); setReport(null); }}>
            <option value="equipment">Equipment inventory</option>
            <option value="checkouts">Checkout history</option>
            <option value="maintenance">Maintenance history</option>
          </select></label>
          <p>{descriptions[type]}</p>
        </div>
        <button className="button button-primary" type="button" onClick={generate} disabled={loading}>
          {loading ? <RefreshCw className="spin" size={17} /> : <FileBarChart size={17} />}
          {loading ? 'Generating…' : report ? 'Regenerate report' : 'Generate report'}
        </button>
      </section>

      {error && <ErrorState message={error} onRetry={generate} />}

      {!report && !error && (
        <div className="report-placeholder"><FileBarChart size={31} /><h2>No report generated</h2><p>Select a report type and generate it to display the current database results.</p></div>
      )}

      {report && (
        <section className="report-document">
          <header className="report-document-header">
            <div><div className="report-brand">EquipTrack</div><h2>{report.title}</h2><p>Generated {formatDateTime(report.generatedAt)}</p></div>
            <div className="report-actions"><button className="button button-secondary button-small" type="button" onClick={download}><Download size={15} /> Download CSV</button><button className="button button-secondary button-small" type="button" onClick={() => window.print()}><Printer size={15} /> Print</button></div>
          </header>
          <div className="report-summary"><strong>{report.rows.length}</strong><span>database row{report.rows.length === 1 ? '' : 's'} included</span><span>{report.columns.length} report columns</span></div>
          <div className="table-wrap report-table-wrap">
            <table className="data-table report-table">
              <thead><tr>{report.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
              <tbody>{report.rows.length ? report.rows.map((row, rowIndex) => <tr key={`${row[0]}-${rowIndex}`}>{row.map((value, columnIndex) => <td key={`${report.columns[columnIndex]}-${columnIndex}`}>{value || '—'}</td>)}</tr>) : <tr><td colSpan={report.columns.length} className="report-empty-row">No database rows are available for this report.</td></tr>}</tbody>
            </table>
          </div>
          <footer className="report-footer"><span>EquipTrack operational report</span><span>Generated at {report.generatedAt}</span></footer>
        </section>
      )}
    </div>
  );
}
