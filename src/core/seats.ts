/** Seats in clockwise order, which is also the order of bidding and dealing. */
export const SEATS = ['north', 'east', 'south', 'west'] as const;
/** One of the four seats. */
export type Seat = (typeof SEATS)[number];

/**
 * Finds the seat a number of steps further round the table.
 *
 * @param seat - Starting seat.
 * @param steps - Steps clockwise; 1 is the next player, 2 the partner.
 * @returns The seat reached.
 */
export function seatAfter(seat: Seat, steps = 1): Seat {
  return SEATS[(SEATS.indexOf(seat) + steps) % 4] as Seat;
}

/**
 * Tells whether two seats play together.
 *
 * @param a - First seat.
 * @param b - Second seat.
 * @returns True for the same seat and for partners.
 */
export function sameSide(a: Seat, b: Seat): boolean {
  return SEATS.indexOf(a) % 2 === SEATS.indexOf(b) % 2;
}
