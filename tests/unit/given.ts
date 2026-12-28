import { type Call } from '../../src/core/auction';
import { applyCall, positionOf, type Bidding } from '../../src/core/rules/bidding';
import { tableInForce } from '../../src/core/rules/decide';
import { fallbackMeaning } from '../../src/core/rules/fallback';
import { commonMeaning } from '../../src/core/rules/meaning';
import { situationOf } from '../../src/core/rules/situation';
import { meaningOf, rulesBehind } from '../../src/core/rules/table';

/** Adds a call of a player whose hand is not known. */
export function addGiven(bidding: Bidding, call: Call): Bidding {
  const position = positionOf(bidding);
  const possible = rulesBehind(tableInForce(position), position, call);
  const first = possible[0]?.rule;
  const jump =
    call.type === 'bid' ? call.level - (position.bidIn(call.strain)?.level ?? call.level) : 0;
  return applyCall(bidding, {
    ...fallbackMeaning(position, call),
    ...(first && {
      meaning: commonMeaning(possible.map(({ rule, chosen }) => meaningOf(rule, position, chosen))),
      forcing: first.forcing,
    }),
    call,
    jump,
    ruleId: first?.id ?? '',
    task: first?.task ?? '',
    table: situationOf(position),
  });
}
