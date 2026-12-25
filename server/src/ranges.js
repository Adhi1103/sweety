// Works out the start and end date of each report
function getRanges(date) {
  const [year, month] = date.split('-').map(Number);
  const text = (d) => d.toISOString().slice(0, 10);

  // Months start at 0 in JavaScript. Day 0 means "last day of the month before"
  const lastMonthEnd = new Date(Date.UTC(year, month - 1, 0));
  const lastMonthStart = new Date(Date.UTC(year, month - 2, 1));

  return {
    daily: { from: date, to: date },
    monthToDate: { from: `${date.slice(0, 8)}01`, to: date },
    monthly: { from: text(lastMonthStart), to: text(lastMonthEnd) },
  };
}

module.exports = { getRanges };
