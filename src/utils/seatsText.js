/** "6 seats", or nothing while the showroom has not said it. */
export const seatsText = (seats, pt) => (seats ? `${seats} ${pt ? 'lugar' + (seats > 1 ? 'es' : '') : 'seat' + (seats > 1 ? 's' : '')}` : '')
