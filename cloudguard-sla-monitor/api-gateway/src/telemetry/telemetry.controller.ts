import { Body, Controller, Get, Headers, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { TelemetryService } from './telemetry.service';
import { IngestMetricDto } from './ingest-metric.dto';

@Controller('telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Post()
  ingestMetric(
    @Headers('x-agent-key') agentKey: string,
    @Body() dto: IngestMetricDto,
  ) {
    const expectedKey = process.env.CLOUDGUARD_INGEST_KEY || 'rtds-agent-ingest-secret';
    if (agentKey !== expectedKey) {
      throw new UnauthorizedException('Invalid telemetry agent key');
    }
    return this.telemetryService.ingest(dto);
  }

  @Get('summary')
  getSummary() {
    return this.telemetryService.getFleetSummary();
  }

  @Patch('alerts/:id/ack')
  acknowledge(@Param('id') id: string) {
    return this.telemetryService.acknowledgeAlert(id);
  }
}
