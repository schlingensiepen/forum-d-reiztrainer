import { openings } from './openings';
import { responses } from './responses';
import { rebids } from './rebids';
import { responder } from './responder';
import { notrump } from './notrump';
import { strong } from './strong';
import { defence } from './defence';
import { competition } from './competition';
import { competitionPlus } from './competition-plus';
import { defencePlus } from './defence-plus';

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
  ...defencePlus,
  ...competitionPlus,
};

/** Name of a rule table. */
export type TableId = keyof typeof TABLES;
