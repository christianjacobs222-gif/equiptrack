function csvCell(value) {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function reportToCsv(report) {
  const lines = [
    [report.title],
    ['Generated At', report.generatedAt],
    [],
    report.columns,
    ...report.rows,
  ];
  return lines.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

