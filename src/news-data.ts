/**
 * Structured data model for the Thursday 3 December 2026 front-page edition.
 *
 * PHASE 1 NOTE (2026-12-03):
 * The entries below are structured TEMPLATE / PLACEHOLDER items used to validate
 * typography, illustration framing, map pin placement, 13-region color balance,
 * and 3-column brief density. Final verified 2026-12-03 world news will replace
 * this dataset on 2026-12-04 once the global news day has closed across time zones.
 */

export type RegionKey =
  | 'US'
  | 'Europe'
  | 'UK'
  | 'MidEast'
  | 'Russia/UA'
  | 'E.Asia'
  | 'S.Asia'
  | 'SE.Asia'
  | 'Africa'
  | 'LatAm'
  | 'Canada'
  | 'Oceania'
  | 'Global';

export type ReliabilityCode = 'C' | 'O' | 'R'; // C = Confirmed multi-wire, O = Official/govt, R = Single wire/local

export type IllustrationScene =
  | 'summit_treaty'
  | 'parliament_vote'
  | 'central_bank'
  | 'conflict_strike'
  | 'quake_storm'
  | 'energy_climate'
  | 'tech_ai_chip'
  | 'space_launch'
  | 'shipping_trade'
  | 'court_verdict'
  | 'health_bio'
  | 'protest_civic'
  | 'sports_culture'
  | 'aviation_rail'
  | 'election_ballot';

export interface RegionStyle {
  key: RegionKey;
  label: string;
  color: string;
  tint: string;
}

export const REGION_STYLES: Record<RegionKey, RegionStyle> = {
  US: { key: 'US', label: 'US', color: '#1D4ED8', tint: '#DBEAFE' },
  Europe: { key: 'Europe', label: 'Europe', color: '#0F766E', tint: '#CCFBF1' },
  UK: { key: 'UK', label: 'UK', color: '#4338CA', tint: '#E0E7FF' },
  MidEast: { key: 'MidEast', label: 'MidEast', color: '#B91C1C', tint: '#FEE2E2' },
  'Russia/UA': { key: 'Russia/UA', label: 'RU/UA', color: '#7C2D12', tint: '#FFEDD5' },
  'E.Asia': { key: 'E.Asia', label: 'E.Asia', color: '#C2410C', tint: '#FFEDD5' },
  'S.Asia': { key: 'S.Asia', label: 'S.Asia', color: '#A16207', tint: '#FEF3C7' },
  'SE.Asia': { key: 'SE.Asia', label: 'SE.Asia', color: '#047857', tint: '#D1FAE5' },
  Africa: { key: 'Africa', label: 'Africa', color: '#15803D', tint: '#DCFCE7' },
  LatAm: { key: 'LatAm', label: 'LatAm', color: '#7E22CE', tint: '#F3E8FF' },
  Canada: { key: 'Canada', label: 'Canada', color: '#BE123C', tint: '#FFE4E6' },
  Oceania: { key: 'Oceania', label: 'Oceania', color: '#0369A1', tint: '#E0F2FE' },
  Global: { key: 'Global', label: 'Global', color: '#334155', tint: '#E2E8F0' },
};

export const REGION_ORDER: RegionKey[] = [
  'US',
  'Europe',
  'MidEast',
  'E.Asia',
  'S.Asia',
  'Africa',
  'LatAm',
  'Russia/UA',
  'UK',
  'SE.Asia',
  'Canada',
  'Oceania',
  'Global',
];

export interface KpiStat {
  value: string;
  label: string;
  accent: string;
}

export interface TimelineTick {
  utcHour: number; // 0..24
  timeLabel: string;
  text: string;
  region: RegionKey;
}

export interface LeadStory {
  num: number; // 1..3
  region: RegionKey;
  location: string;
  source: string;
  reliability: ReliabilityCode;
  scene: IllustrationScene;
  statOverlay: string;
  headline: string;
  whyItMatters: string;
  lat: number;
  lon: number;
}

export interface NumberedCardStory {
  num: number; // 4..13
  region: RegionKey;
  location: string;
  source: string;
  reliability: ReliabilityCode;
  scene: IllustrationScene;
  statOverlay: string;
  headline: string;
  lat: number;
  lon: number;
}

export interface BriefStory {
  region: RegionKey;
  tag: string; // 2-3 char geo prefix e.g. DE, JP, BR
  text: string;
  source: string;
  reliability: ReliabilityCode;
}

export interface EditionData {
  dateHeading: string;
  redSubtitle: string;
  editionNote: string;
  kpis: KpiStat[];
  timeline: TimelineTick[];
  leads: LeadStory[];
  cards: NumberedCardStory[];
  briefs: BriefStory[];
  dateCheckLine: string;
  footerLine: string;
}

/**
 * Phase-1 layout template edition (46 stories across 13 regions; 13 code-drawn illustrations).
 * Clearly flagged as template data until final verified 2026-12-03 news lock-in on 2026-12-04.
 */
export const EDITION: EditionData = {
  dateHeading: 'Thursday 3 December 2026',
  redSubtitle:
    'LAYOUT TEMPLATE — Lead 1 diplomatic accord · Lead 2 central bank decision · Lead 3 major maritime corridor shift',
  editionNote: 'TEMPLATE',
  kpis: [
    { value: '186/350', label: 'Budget vote', accent: '#0F766E' },
    { value: '25 bp', label: 'Rate decision', accent: '#1D4ED8' },
    { value: '14', label: 'Rescue tally', accent: '#B91C1C' },
    { value: '54.3%', label: 'Ballot share', accent: '#7E22CE' },
    { value: '$4.2B', label: 'Grid pledge', accent: '#047857' },
    { value: '6.8 M', label: 'Seismic peak', accent: '#C2410C' },
  ],
  timeline: [
    { utcHour: 1.5, timeLabel: '01:30', text: 'Tokyo rate brief', region: 'E.Asia' },
    { utcHour: 6.0, timeLabel: '06:00', text: 'Quake alert issued', region: 'SE.Asia' },
    { utcHour: 10.5, timeLabel: '10:30', text: 'Geneva talks open', region: 'Europe' },
    { utcHour: 14.5, timeLabel: '14:30', text: 'Parliament ballot', region: 'UK' },
    { utcHour: 18.5, timeLabel: '18:30', text: 'Fed chair remarks', region: 'US' },
    { utcHour: 22.0, timeLabel: '22:00', text: 'Polar sat launch', region: 'Global' },
  ],
  leads: [
    {
      num: 1,
      region: 'MidEast',
      location: 'Geneva / Cairo',
      source: 'Reuters · AP',
      reliability: 'C',
      scene: 'summit_treaty',
      statOverlay: '30-DAY PAUSE',
      headline: 'Mediators draft staged corridor deal in Geneva talks',
      whyItMatters: 'Unlocks relief convoys and tests fragile regional security guarantees.',
      lat: 30.0,
      lon: 31.2,
    },
    {
      num: 2,
      region: 'US',
      location: 'Washington',
      source: 'Bloomberg · FT',
      reliability: 'C',
      scene: 'central_bank',
      statOverlay: '25 BP HOLD',
      headline: 'Central banks signal slower easing path into 2027',
      whyItMatters: 'Resets sovereign bond yields and borrowing costs across emerging markets.',
      lat: 38.9,
      lon: -77.0,
    },
    {
      num: 3,
      region: 'Europe',
      location: 'Brussels',
      source: 'Reuters · AFP',
      reliability: 'C',
      scene: 'parliament_vote',
      statOverlay: '186 / 350',
      headline: 'European lawmakers back unified energy grid compact',
      whyItMatters: 'Speeds cross-border storage and cuts winter gas price volatility.',
      lat: 50.8,
      lon: 4.3,
    },
  ],
  cards: [
    {
      num: 4,
      region: 'E.Asia',
      location: 'Tokyo',
      source: 'Nikkei',
      reliability: 'C',
      scene: 'tech_ai_chip',
      statOverlay: '$3.8B FAB',
      headline: 'Chip consortium expands 2nm line in Kyushu',
      lat: 35.7,
      lon: 139.7,
    },
    {
      num: 5,
      region: 'SE.Asia',
      location: 'Manila',
      source: 'AP',
      reliability: 'C',
      scene: 'quake_storm',
      statOverlay: '6.8 QUAKE',
      headline: 'Coastal quake triggers brief tsunami advisory',
      lat: 14.6,
      lon: 121.0,
    },
    {
      num: 6,
      region: 'Russia/UA',
      location: 'Kyiv',
      source: 'Reuters',
      reliability: 'C',
      scene: 'conflict_strike',
      statOverlay: '14 INJURED',
      headline: 'Grid repairs race after overnight drone barrage',
      lat: 50.4,
      lon: 30.5,
    },
    {
      num: 7,
      region: 'S.Asia',
      location: 'New Delhi',
      source: 'PTI · Reuters',
      reliability: 'C',
      scene: 'energy_climate',
      statOverlay: '12 GW SOLAR',
      headline: 'Auction awards record hybrid renewable capacity',
      lat: 28.6,
      lon: 77.2,
    },
    {
      num: 8,
      region: 'LatAm',
      location: 'São Paulo',
      source: 'Reuters',
      reliability: 'C',
      scene: 'election_ballot',
      statOverlay: '54.3% YES',
      headline: 'Municipal fiscal reform clears final senate vote',
      lat: -23.5,
      lon: -46.6,
    },
    {
      num: 9,
      region: 'Africa',
      location: 'Nairobi',
      source: 'AFP',
      reliability: 'C',
      scene: 'health_bio',
      statOverlay: '2.4M DOSES',
      headline: 'Regional vaccine cold-chain hub opens in Kenya',
      lat: -1.3,
      lon: 36.8,
    },
    {
      num: 10,
      region: 'UK',
      location: 'London',
      source: 'BBC · PA',
      reliability: 'C',
      scene: 'court_verdict',
      statOverlay: '£1.2B RULING',
      headline: 'Supreme Court clarifies platform liability standard',
      lat: 51.5,
      lon: -0.1,
    },
    {
      num: 11,
      region: 'Canada',
      location: 'Montréal',
      source: 'CBC',
      reliability: 'O',
      scene: 'aviation_rail',
      statOverlay: '320 KM/H',
      headline: 'High-speed rail financing enters tender',
      lat: 45.5,
      lon: -73.6,
    },
    {
      num: 12,
      region: 'Oceania',
      location: 'Sydney',
      source: 'ABC AU',
      reliability: 'O',
      scene: 'shipping_trade',
      statOverlay: '18 PORTS',
      headline: 'Pacific green-fuel shipping accord signed today',
      lat: -33.9,
      lon: 151.2,
    },
    {
      num: 13,
      region: 'Global',
      location: 'Kourou',
      source: 'ESA',
      reliability: 'O',
      scene: 'space_launch',
      statOverlay: '4 SATS UP',
      headline: 'Weather constellation reaches polar orbit cleanly',
      lat: 5.2,
      lon: -52.8,
    },
  ],
  briefs: [
    // Column 1 (11 stories)
    { region: 'US', tag: 'US', text: 'Treasury auction sees firm foreign bid', source: 'WSJ', reliability: 'C' },
    { region: 'US', tag: 'US', text: 'FAA updates winter runway de-icing rules', source: 'AP', reliability: 'O' },
    { region: 'US', tag: 'US', text: 'Gulf coast LNG terminal clears inspection', source: 'Reuters', reliability: 'C' },
    { region: 'US', tag: 'US', text: 'Senate panel advances grid-permitting bill', source: 'Politico', reliability: 'R' },
    { region: 'Canada', tag: 'CA', text: 'Ottawa unveils Arctic radar upgrade timeline', source: 'CBC', reliability: 'O' },
    { region: 'Europe', tag: 'DE', text: 'Bundestag approves €9B freight rail package', source: 'dpa', reliability: 'C' },
    { region: 'Europe', tag: 'FR', text: 'Paris transit unions pause planned strike', source: 'AFP', reliability: 'C' },
    { region: 'Europe', tag: 'CH', text: 'Zürich bank settles cross-border audit case', source: 'Reuters', reliability: 'C' },
    { region: 'Europe', tag: 'PL', text: 'Gdańsk terminal sets monthly cargo record', source: 'PAP', reliability: 'O' },
    { region: 'UK', tag: 'UK', text: 'Ofgem lifts winter transmission reserve cap', source: 'FT', reliability: 'O' },
    { region: 'UK', tag: 'UK', text: 'NHS pilots rapid sepsis triage at 40 trusts', source: 'BBC', reliability: 'O' },

    // Column 2 (11 stories)
    { region: 'MidEast', tag: 'IL', text: 'Cabinet reviews northern border buffer terms', source: 'Reuters', reliability: 'C' },
    { region: 'MidEast', tag: 'AE', text: 'Abu Dhabi fund backs desert desalination grid', source: 'WAM', reliability: 'O' },
    { region: 'MidEast', tag: 'TR', text: 'Ankara reports annual CPI easing to 29.4%', source: 'TurkStat', reliability: 'O' },
    { region: 'Russia/UA', tag: 'UA', text: 'Black Sea grain corridor clears 42 vessels', source: 'Reuters', reliability: 'C' },
    { region: 'Russia/UA', tag: 'RU', text: 'Central bank tightens retail loan risk weights', source: 'Interfax', reliability: 'R' },
    { region: 'E.Asia', tag: 'CN', text: 'Beijing expands utility green-bond quota', source: 'Xinhua', reliability: 'O' },
    { region: 'E.Asia', tag: 'KR', text: 'Seoul exports rise 6.4% led by memory chips', source: 'Yonhap', reliability: 'O' },
    { region: 'E.Asia', tag: 'TW', text: 'Taipei clears subsea fiber backup cable link', source: 'CNA', reliability: 'O' },
    { region: 'S.Asia', tag: 'IN', text: 'RBI holds liquidity buffer before tax week', source: 'Reuters', reliability: 'C' },
    { region: 'S.Asia', tag: 'PK', text: 'Islamabad signs power-grid debt restructuring', source: 'Dawn', reliability: 'R' },
    { region: 'S.Asia', tag: 'BD', text: 'Dhaka port launches digital customs clearance', source: 'AFP', reliability: 'R' },

    // Column 3 (11 stories)
    { region: 'SE.Asia', tag: 'SG', text: 'MAS publishes cross-border instant FX rails', source: 'CNA', reliability: 'O' },
    { region: 'SE.Asia', tag: 'ID', text: 'Jakarta approves nickel-recycling plant rules', source: 'Reuters', reliability: 'C' },
    { region: 'Africa', tag: 'ZA', text: 'Eskom marks 200 days with no blackouts', source: 'Reuters', reliability: 'C' },
    { region: 'Africa', tag: 'NG', text: 'Lagos refinery hits 85% crude throughput', source: 'Bloomberg', reliability: 'C' },
    { region: 'Africa', tag: 'MA', text: 'Rabat awards 1.5 GW Atlantic wind tender', source: 'AFP', reliability: 'O' },
    { region: 'LatAm', tag: 'MX', text: 'Mexico City unveils water-aquifer meter pact', source: 'AP', reliability: 'C' },
    { region: 'LatAm', tag: 'AR', text: 'Buenos Aires trims export levy on lithium', source: 'Reuters', reliability: 'C' },
    { region: 'LatAm', tag: 'CL', text: 'Santiago metro line 7 completes tunnel bore', source: 'EFE', reliability: 'O' },
    { region: 'Oceania', tag: 'NZ', text: 'Wellington updates biosecurity port screening', source: 'RNZ', reliability: 'O' },
    { region: 'Global', tag: 'UN', text: 'WMO confirms La Niña cooling peak in Pacific', source: 'WMO', reliability: 'O' },
    { region: 'Global', tag: 'WHO', text: 'Malaria report cites vaccine uptake gain', source: 'WHO', reliability: 'O' },
  ],
  dateCheckLine:
    'DATE CHECK (2026-12-03 UTC±12): Layout template only — final verified Dec 3 stories lock Dec 4. Excluded: pre-Dec-3 carryover items & unresolved live events.',
  footerLine:
    'TRUST: [C] Multi-wire confirmed · [O] Official/agency · [R] Single wire/local.  |  13 illustrations drawn in code (deterministic Node 22, zero AI image models).',
};
