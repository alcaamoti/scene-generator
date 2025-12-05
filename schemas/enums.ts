import { z } from 'zod';

export const TimeOfDayEnum = z.enum(['DAY', 'NIGHT', 'MORNING', 'AFTERNOON', 'EVENING', 'DUSK', 'DAWN']);
export const LocationPrefixEnum = z.enum(['INTERIOR', 'EXTERIOR', 'MIXED']);