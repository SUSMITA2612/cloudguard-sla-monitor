import { Injectable } from '@nestjs/common';
import { IngestMetricDto } from './ingest-metric.dto';

export interface HostSnapshot extends IngestMetricDto {
  slaStatus: 'HEALTHY' | 'WARNING' | 'CRITICAL_BREACH';
  updatedAt: string;
}

export interface SlaAlert {
  id: string;
  hostId: string;
  tenantName: string;
  severity: 'HIGH' | 'CRITICAL';
  reason: string;
  acknowledged: boolean;
  createdAt: string;
}

@Injectable()
export class TelemetryService {
  private readonly hostMap = new Map<string, HostSnapshot>();
  private readonly alerts: SlaAlert[] = [];

  ingest(dto: IngestMetricDto): HostSnapshot {
    let slaStatus: HostSnapshot['slaStatus'] = 'HEALTHY';

    if (dto.cpuUsagePercent >= 85 || dto.apiLatencyMs >= 200) {
      slaStatus = 'CRITICAL_BREACH';
      this.alerts.unshift({
        id: `alt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        hostId: dto.hostId,
        tenantName: dto.tenantName,
        severity: 'CRITICAL',
        reason: `SLA Threshold Exceeded (CPU: ${dto.cpuUsagePercent}%, Latency: ${dto.apiLatencyMs}ms)`,
        acknowledged: false,
        createdAt: new Date().toISOString(),
      });
    } else if (dto.cpuUsagePercent >= 70) {
      slaStatus = 'WARNING';
    }

    const snapshot: HostSnapshot = {
      ...dto,
      slaStatus,
      updatedAt: new Date().toISOString(),
    };
    this.hostMap.set(dto.hostId, snapshot);
    return snapshot;
  }

  getFleetSummary() {
    const hosts = Array.from(this.hostMap.values());
    const healthyCount = hosts.filter((h) => h.slaStatus === 'HEALTHY').length;
    const uptimeSla = hosts.length === 0 ? 100 : Number(((healthyCount / hosts.length) * 100).toFixed(2));
    return {
      uptimeSlaPercent: uptimeSla,
      totalMonitoredHosts: hosts.length,
      hosts,
      recentAlerts: this.alerts.slice(0, 15),
    };
  }

  acknowledgeAlert(alertId: string) {
    const alert = this.alerts.find((a) => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
    }
    return alert;
  }
}
