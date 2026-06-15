import { Module } from '@nestjs/common';
import { BcbProvider } from './bcb.provider';

@Module({
  providers: [BcbProvider],
  exports: [BcbProvider],
})
export class BcbModule {}
