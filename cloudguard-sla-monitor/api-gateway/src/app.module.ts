import { Module } from '@nestjs/common';
import { TelemetryController } from './telemetry/telemetry.controller';
import { TelemetryService } from './telemetry/telemetry.service';

@Module({
  controllers: [TelemetryController],
  providers: [TelemetryService],
})
export class AppModule {}
