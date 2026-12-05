/** Calendar day in Riga ("2027-05-24"), the day boundary every daily limit uses. */
export const rigaDay = (date: Date | string | number = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Riga', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date));
