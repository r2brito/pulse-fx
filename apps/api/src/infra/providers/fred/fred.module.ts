import { Module } from '@nestjs/common';
import { FredProvider } from './fred.provider';

@Module({
  providers: [FredProvider],
  exports: [FredProvider],
})
export class FredModule {}
