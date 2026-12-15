// Fictional Wayline campaigns. Each send is a separate configuration.
export function campaign(coastal = false) {
  const titles = coastal
    ? ['A weekend by the sea', 'Find a quiet cove', 'Stay near the shore', 'Last call for the coast']
    : ['Escape to the peaks', 'Wake up above the clouds', 'A cabin for the weekend', 'Last call for the mountains'];
  return titles.map((title, i) => ({
    title, date: '2027-03-' + (10 + 2 * i), discount: coastal ? 25 : 35,
    art: coastal ? 'coast' : 'peaks', island: coastal ? '' : 'coast',
    size: coastal ? 'Compact' : 'Large', clock: i === 3
  }));
}

export function validate(c) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.date) || c.date < '2020-01-01' || c.date > '2099-12-31'
      || !Number.isFinite(Date.parse(c.date)) || new Date(c.date).toISOString().slice(0,10) !== c.date)
    return ['date', 'Enter a valid send date between 2020 and 2099.'];
  if (!c.title.trim() || c.title.length > 36 || /["<>\r\n]|%%/.test(c.title))
    return ['title', 'Enter a headline of 1–36 characters without double quotes, angle brackets or double percent signs.'];
  if (!Number.isInteger(c.discount) || c.discount < 1 || c.discount > 90)
    return ['discount', 'Enter a whole number from 1 to 90 for the discount.'];
}

export function proof(c, island, booked) {
  return {
    art: island && c.island || c.art,
    offer: booked ? 'All set' : c.discount + '% off',
    title: booked ? 'Your trip is booked' : c.title,
    cta: booked ? 'View itinerary' : 'Explore stays',
    clock: c.clock && !booked
  };
}

// Emit illustrative SFMC variables, using the same creative decisions as the preview.
export function compile(c) {
  const issue = validate(c);
  if (issue) throw new Error(issue[1]);
  const base = proof(c, false, false);
  const returning = proof(c, false, true);
  const art = name => 'https://gygaty.github.io/projects/creative-automation/' + name + '.svg';
  const fields = view => [
    '  SET @offer = "' + view.offer + '"',
    '  SET @headline = "' + view.title + '"',
    '  SET @button = "' + view.cta + '"',
    '  SET @showTimer = ' + Number(view.clock)
  ];
  return [
    '%%[',
    'VAR @sendDate, @artwork, @typeSize, @headline, @offer, @button, @showTimer',
    'SET @sendDate = "' + c.date + '"',
    'SET @typeSize = "' + c.size + '"',
    'SET @artwork = "' + art(base.art) + '"',
    ...(c.island ? [
      'IF AttributeValue("TravelRegion") == "Island" THEN',
      '  SET @artwork = "' + art(proof(c,true,false).art) + '"',
      'ENDIF'
    ] : []),
    '',
    'IF AttributeValue("TripBooked") == "Y" THEN',
    ...fields(returning), 'ELSE', ...fields(base), 'ENDIF',
    ']%%'
  ].join('\n');
}
