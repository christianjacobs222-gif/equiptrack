import { describe, expect, it } from 'vitest';
import { reportToCsv } from './reportUtils';

describe('reportToCsv', () => {
  it('includes a title, timestamp, multiple columns, and multiple rows', () => {
    const csv = reportToCsv({
      title: 'Equipment Inventory Report',
      generatedAt: '2026-07-18T18:00:00Z',
      columns: ['Asset Tag', 'Equipment', 'Status'],
      rows: [
        ['CAM-001', 'Cinema Camera, "A-kit"', 'AVAILABLE'],
        ['DRN-014', 'Inspection Drone', 'RESERVED'],
      ],
    });

    expect(csv).toContain('Equipment Inventory Report');
    expect(csv).toContain('Generated At,2026-07-18T18:00:00Z');
    expect(csv).toContain('Asset Tag,Equipment,Status');
    expect(csv).toContain('CAM-001,"Cinema Camera, ""A-kit""",AVAILABLE');
    expect(csv).toContain('DRN-014,Inspection Drone,RESERVED');
  });
});
