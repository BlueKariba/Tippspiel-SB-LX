export const EVENT = {
  name: 'Super Bowl LX',
  date: '8. Februar 2026',
  teams: 'New England Patriots vs Seattle Seahawks',
  overUnder: '45.5'
};

export const OPTIONS = {
  winner: ['New England Patriots', 'Seattle Seahawks'],
  overUnder: ['Over 45.5', 'Under 45.5'],
  mvp: [
    'Drake Maye (Patriots, QB)',
    'Sam Darnold (Seahawks, QB)',
    'Kenneth Walker III (Seahawks, RB)',
    'Jaxon Smith-Njigba (Seahawks, WR)',
    'Cooper Kupp (Seahawks, WR)',
    'Rashid Shaheed (Seahawks, WR)',
    'AJ Barner (Seahawks, TE)',
    'Elijah Arroyo (Seahawks, TE)',
    'Rhamondre Stevenson (Patriots, RB)',
    'Kayshon Boutte (Patriots, WR)'
  ],
  receivingYards: [
    'Jaxon Smith-Njigba (SEA)',
    'Cooper Kupp (SEA)',
    'Rashid Shaheed (SEA)',
    'Jake Bobo (SEA)',
    'AJ Barner (SEA)',
    'Elijah Arroyo (SEA)',
    'Kayshon Boutte (NE)',
    'Hunter Henry (NE)',
    'Rhamondre Stevenson (NE)',
    'Efton Chism III (NE)'
  ],
  rushingYards: [
    'Kenneth Walker III (SEA)',
    'George Holani (SEA)',
    'Zach Charbonnet (SEA)',
    'Sam Darnold (SEA)',
    'Drew Lock (SEA)',
    'Drake Maye (NE)',
    'Joshua Dobbs (NE)',
    'Rhamondre Stevenson (NE)',
    'TreVeyon Henderson (NE)',
    'Tommy DeVito (NE)'
  ],
  badBunny: ['Ja', 'Nein', 'Unklar / nicht passiert'],
  patriotsReason: [
    'Brady-Ära / Dynasty-Vibes (auch wenn heute anderes Team)',
    '“Defense wins championships”-Mindset',
    'Ich liebe Understatement & effizienten Football',
    'Fan seit Kindheit / Family Tradition',
    'Ich feiere die Pats-Uniformen & Logo',
    'Ich bin Team “AFC East Chaos”',
    'Ich mag den Underdog-Arc dieser Saison',
    'Ich bin wegen Drake Maye dabei',
    'Ich mag das Run-Game (Stevenson/Henderson)',
    '“Patriot Pride” – einfach Gefühlssache'
  ]
};

export type SubmissionPayload = {
  name: string;
  winner: string;
  overUnder: string;
  mvp: string;
  receivingYards: string;
  rushingYards: string;
  badBunny: string;
  patriotsReason: string;
};
