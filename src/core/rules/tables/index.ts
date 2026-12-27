import { openings } from './openings';
import { responses } from './responses';
import { rebids } from './rebids';
import { responder } from './responder';
import { notrump } from './notrump';
import { strong } from './strong';
import { defence } from './defence';
import { competition } from './competition';

/** All rule tables by the situation they cover. */
export const TABLES = {
  ...openings,
  ...responses,
  ...rebids,
  ...responder,
  ...notrump,
  ...strong,
  ...defence,
  ...competition,
};

/** Name of a rule table. */
export type TableId = keyof typeof TABLES;
