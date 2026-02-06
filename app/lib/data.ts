export const EVENT = {
  title: 'Tobis Superbowl Tippspiel',
  event: 'Super Bowl LX (60)',
  date: 'Sonntag, 8. Februar 2026',
  teams: 'New England Patriots vs. Seattle Seahawks',
  overUnder: '45.5'
};

export const OPTIONS = {
  winner: ['New England Patriots', 'Seattle Seahawks'],
  overUnder: ['Over 45.5', 'Under 45.5'],
  mvp: [
    'Drake Maye (NE, QB)',
    'Sam Darnold (SEA, QB)',
    'Kenneth Walker III (SEA, RB)',
    'Jaxon Smith-Njigba (SEA, WR)',
    'Cooper Kupp (SEA, WR)',
    'Rashid Shaheed (SEA, WR)',
    'AJ Barner (SEA, TE)',
    'Elijah Arroyo (SEA, TE)',
    'Rhamondre Stevenson (NE, RB)',
    'Kayshon Boutte (NE, WR)'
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
    'Brady-Ära / Dynasty-Vibes',
    'Defense wins championships',
    'Ich mag effizienten, disziplinierten Football',
    'Fan seit Kindheit / Family Tradition',
    'Ich feiere Logo & Uniformen',
    'Team Understatement statt Hype',
    'Ich mag den Underdog-Arc dieser Saison',
    'Ich bin wegen Drake Maye dabei',
    'Ich liebe Run-Game & Toughness',
    'Patriot Pride – Gefühlssache'
  ]
};

export type SubmissionPayload = {
  displayName: string;
  winnerPick: string;
  ouPick: string;
  mvpPick: string;
  receivingYardsPick: string;
  rushingYardsPick: string;
  badBunnyPick: string;
  patriotsLoveReasonPick: string;
};
