import { IsNumber, IsString, Max, Min } from 'class-validator';

export class IngestMetricDto {
  @IsString()
  hostId: string;

  @IsString()
  tenantName: string;

  @IsString()
  serviceType: string;

  @IsNumber()
  @Min(0)
  @Max(100)
  cpuUsagePercent: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  memoryUsagePercent: number;

  @IsNumber()
  @Min(0)
  apiLatencyMs: number;
}
