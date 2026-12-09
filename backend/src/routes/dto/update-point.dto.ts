import { PartialType } from '@nestjs/mapped-types';
import { CreatePointDto } from './create-point.dto.js';

export class UpdatePointDto extends PartialType(CreatePointDto) {}