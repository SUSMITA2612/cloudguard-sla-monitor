import { TelemetryService } from './telemetry.service';

describe('TelemetryService SLA Engine', () => {
  let service: TelemetryService;

  beforeEach(() => {
    service = new TelemetryService();
  });

  it('marks host as CRITICAL_BREACH and creates alert when CPU >= 85%', () => {
    const snap = service.ingest({
      hostId: 'ace-fin-01',
      tenantName: 'Test CPA',
      serviceType: 'Hosted-Desktop',
      cpuUsagePercent: 91.2,
      memoryUsagePercent: 60.0,
      apiLatencyMs: 45,
    });

    expect(snap.slaStatus).toBe('CRITICAL_BREACH');
    const summary = service.getFleetSummary();
    expect(summary.recentAlerts.length).toBe(1);
    expect(summary.recentAlerts[0].acknowledged).toBe(false);
  });

  it('acknowledges an open SLA alert', () => {
    service.ingest({
      hostId: 'ace-fin-01',
      tenantName: 'Test CPA',
      serviceType: 'Hosted-Desktop',
      cpuUsagePercent: 95,
      memoryUsagePercent: 70,
      apiLatencyMs: 50,
    });
    const alertId = service.getFleetSummary().recentAlerts[0].id;
    const updated = service.acknowledgeAlert(alertId);
    expect(updated?.acknowledged).toBe(true);
  });
});
