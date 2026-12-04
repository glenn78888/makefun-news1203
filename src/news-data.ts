/**
 * Verified structured data model for the Thursday 3 December 2026 front-page edition.
 *
 * Every story below occurred or was first reported on Thursday, 3 December 2026 (UTC±12)
 * and was cross-checked against wire/official reporting. Adjacent-day carryover items
 * (e.g. Nov 28 Kunar blast, Dec 1 Royal Society post, Dec 2 Kenya oil & US Senate bill)
 * are explicitly excluded.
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
  | 'kyiv_strike_diplomacy'
  | 'senate_chip_hearing'
  | 'mideast_gaza_riyadh'
  | 'crypto_quantum_drop'
  | 'france_haiti_vote'
  | 'court_verdict'
  | 'nepal_flood_toll'
  | 'venezuela_return'
  | 'canada_parliament'
  | 'sudan_quad_exit'
  | 'uk_bbc_review'
  | 'shipping_trade'
  | 'space_flyby';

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
 * Final verified Thursday 3 December 2026 edition:
 * 49 stories across 13 regions (3 lead cards + 10 numbered cards + 36 briefs).
 */
export const EDITION: EditionData = {
  dateHeading: 'Thursday 3 December 2026',
  redSubtitle:
    'Kyiv mall hit & Berlin summons envoy · Nvidia CEO grilled in Senate · Bitcoin falls under $52K',
  editionNote: 'FINAL',
  kpis: [
    { value: '4 / 26+', label: 'Kyiv mall toll', accent: '#7C2D12' },
    { value: '< $52K', label: 'Bitcoin 2-yr low', accent: '#1D4ED8' },
    { value: '500', label: 'Gaza ISF troops', accent: '#B91C1C' },
    { value: '3,915', label: 'Nepal dead list', accent: '#A16207' },
    { value: '134–0', label: 'France-Haiti', accent: '#0F766E' },
    { value: '169–153', label: 'Canada Bill C-39', accent: '#BE123C' },
  ],
  timeline: [
    { utcHour: 1.5, timeLabel: '01:30', text: 'Seoul 5-yr ruling', region: 'E.Asia' },
    { utcHour: 6.0, timeLabel: '06:00', text: 'Nepal 3,915 list', region: 'S.Asia' },
    { utcHour: 7.0, timeLabel: '07:00', text: 'Kyiv mall struck', region: 'Russia/UA' },
    { utcHour: 13.0, timeLabel: '13:00', text: 'Gaza 500 troops', region: 'MidEast' },
    { utcHour: 16.0, timeLabel: '16:00', text: 'Huang testifies', region: 'US' },
    { utcHour: 21.0, timeLabel: '21:00', text: 'Clipper flyby', region: 'Global' },
  ],
  leads: [
    {
      num: 1,
      region: 'Russia/UA',
      location: 'Kyiv / Berlin',
      source: 'Guardian · Pravda',
      reliability: 'C',
      scene: 'kyiv_strike_diplomacy',
      statOverlay: '4 KILLED · 26+ HURT',
      headline: 'Russian strike hits Kyiv mall; Berlin summons Moscow envoy',
      whyItMatters: 'Daytime Obolon blast follows German Embassy damage, drawing Europe-wide escalation warnings.',
      lat: 50.45,
      lon: 30.52,
    },
    {
      num: 2,
      region: 'US',
      location: 'Washington',
      source: 'Guardian · PBS',
      reliability: 'C',
      scene: 'senate_chip_hearing',
      statOverlay: 'SENATE HEARING',
      headline: 'Nvidia CEO Jensen Huang grilled by Senate on China chips',
      whyItMatters: 'Concedes smuggled AI chips reached China, testing US export controls and tech markets.',
      lat: 38.89,
      lon: -77.01,
    },
    {
      num: 3,
      region: 'MidEast',
      location: 'Rafah / Riyadh',
      source: 'Guardian · ToI',
      reliability: 'C',
      scene: 'mideast_gaza_riyadh',
      statOverlay: '500 ISF TROOPS',
      headline: 'US sets 60-day Gaza troop plan; missile hits Riyadh tower',
      whyItMatters: 'First multinational Rafah base nears launch as Houthi missile debris injures 4 in central Riyadh.',
      lat: 31.28,
      lon: 34.25,
    },
  ],
  cards: [
    {
      num: 4,
      region: 'US',
      location: 'New York',
      source: 'WaPo · AJ',
      reliability: 'C',
      scene: 'crypto_quantum_drop',
      statOverlay: 'BTC < $52,000',
      headline: 'Bitcoin hits 2-yr low after NSA post-quantum alert',
      lat: 40.71,
      lon: -74.01,
    },
    {
      num: 5,
      region: 'Europe',
      location: 'Paris',
      source: 'Nouvelliste · HL',
      reliability: 'C',
      scene: 'france_haiti_vote',
      statOverlay: '134–0 VOTE',
      headline: 'France Assembly votes to review 1825 Haiti debt',
      lat: 48.86,
      lon: 2.35,
    },
    {
      num: 6,
      region: 'E.Asia',
      location: 'Seoul',
      source: 'ST · AA',
      reliability: 'C',
      scene: 'court_verdict',
      statOverlay: '5-YR PRISON',
      headline: 'South Korea top court upholds Kim Keon Hee term',
      lat: 37.56,
      lon: 126.97,
    },
    {
      num: 7,
      region: 'S.Asia',
      location: 'Kathmandu',
      source: 'SA Herald',
      reliability: 'O',
      scene: 'nepal_flood_toll',
      statOverlay: '3,915 DEAD',
      headline: 'Nepal declares 3,915 flood missing deceased',
      lat: 27.71,
      lon: 85.32,
    },
    {
      num: 8,
      region: 'LatAm',
      location: 'Caracas',
      source: 'AP · AJ',
      reliability: 'C',
      scene: 'venezuela_return',
      statOverlay: 'EXILE ENDS',
      headline: "Venezuela's Edmundo González returns from Spain",
      lat: 10.48,
      lon: -66.9,
    },
    {
      num: 9,
      region: 'Canada',
      location: 'Ottawa',
      source: 'CTV · Narwhal',
      reliability: 'C',
      scene: 'canada_parliament',
      statOverlay: '169–153 PASS',
      headline: "PM Carney's Bill C-39 clears House of Commons",
      lat: 45.42,
      lon: -75.7,
    },
    {
      num: 10,
      region: 'Africa',
      location: 'Khartoum',
      source: 'ToI · AllAfrica',
      reliability: 'C',
      scene: 'sudan_quad_exit',
      statOverlay: 'QUITS QUAD',
      headline: 'UAE exits 4-nation Sudan peace Quad mediation',
      lat: 15.5,
      lon: 32.56,
    },
    {
      num: 11,
      region: 'UK',
      location: 'London',
      source: 'Guardian · AN',
      reliability: 'C',
      scene: 'uk_bbc_review',
      statOverlay: '1-YR REVIEW',
      headline: 'BBC launches Israel-Gaza news coverage review',
      lat: 51.51,
      lon: -0.13,
    },
    {
      num: 12,
      region: 'Oceania',
      location: 'Wellington',
      source: 'NZ Govt · AB',
      reliability: 'O',
      scene: 'shipping_trade',
      statOverlay: '3 NEW BIDS',
      headline: 'CPTPP opens talks for UAE, Indonesia, Philippines',
      lat: -41.29,
      lon: 174.78,
    },
    {
      num: 13,
      region: 'Global',
      location: 'Pasadena / Space',
      source: 'NASA',
      reliability: 'O',
      scene: 'space_flyby',
      statOverlay: '3,228 KM PASS',
      headline: 'NASA Europa Clipper nails Earth gravity assist',
      lat: 34.2,
      lon: -118.2,
    },
  ],
  briefs: [
    // Column 1 (12 stories: Americas & Europe)
    { region: 'US', tag: 'US', text: 'Trump signs BAAJA permitting & energy bill', source: 'WH', reliability: 'O' },
    { region: 'US', tag: 'US', text: 'Witkoff, Kushner hold E3 Ukraine talks', source: 'RFE/RL', reliability: 'C' },
    { region: 'US', tag: 'US', text: 'FinCEN cuts off Pakistan UBL UAE units', source: 'ANI', reliability: 'O' },
    { region: 'US', tag: 'US', text: 'Trump Media logs $450M crypto debt refi', source: 'Forbes', reliability: 'C' },
    { region: 'US', tag: 'US', text: 'US opens Syria eligibility for military aid', source: 'ToI', reliability: 'O' },
    { region: 'Canada', tag: 'CA', text: 'Carney unveils 2050 Net-Zero Action Plan', source: 'PMO', reliability: 'O' },
    { region: 'LatAm', tag: 'GF', text: 'Paris returns 6 1892 Guiana remains', source: 'AP', reliability: 'C' },
    { region: 'LatAm', tag: 'MX', text: 'Israel summons Mexico envoy over safety', source: 'ToI', reliability: 'C' },
    { region: 'Europe', tag: 'FR', text: 'France charges ex-Syria Gen. al-Hassan', source: 'FIDH', reliability: 'C' },
    { region: 'Europe', tag: 'EU', text: 'ECB sets 2027 digital euro beta roadmap', source: 'ECB', reliability: 'O' },
    { region: 'Europe', tag: 'EU', text: 'EBA: 99% EU banks use AI; warns quantum', source: 'EBA', reliability: 'O' },
    { region: 'Europe', tag: 'RS', text: 'Serbia & allies arrest 2 in crypto ring', source: 'AP', reliability: 'C' },

    // Column 2 (12 stories: UK, MidEast, Russia/UA, E.Asia)
    { region: 'UK', tag: 'UK', text: 'Old Bailey convicts 8 over Kent site raid', source: 'ToI', reliability: 'C' },
    { region: 'UK', tag: 'UK', text: 'ESA Phi-Lab UK funds orbital refueling', source: 'UKRI', reliability: 'O' },
    { region: 'Europe', tag: 'VA', text: 'Pope Leo XIV condemns W. Bank arson', source: 'RNS', reliability: 'C' },
    { region: 'MidEast', tag: 'SA', text: '4 Syria officers, navy chief die in Saudi', source: 'AP', reliability: 'C' },
    { region: 'MidEast', tag: 'PS', text: 'Rains flood Gaza camps; 60% lack aid', source: 'IOM', reliability: 'O' },
    { region: 'MidEast', tag: 'IL', text: '6 Bennett MPs break ranks in Eisenkot bid', source: 'Axios', reliability: 'C' },
    { region: 'MidEast', tag: 'IR', text: 'IRGC cites tanker mine blast off Hormuz', source: 'JS', reliability: 'R' },
    { region: 'Russia/UA', tag: 'UA', text: 'UK & EU warn of Russian hybrid sabotage', source: 'Guard.', reliability: 'C' },
    { region: 'E.Asia', tag: 'CN', text: 'Kim Jong Un wraps Beijing-Tianjin visit', source: 'CNA', reliability: 'C' },
    { region: 'E.Asia', tag: 'KR', text: 'S. Korea passes 825T won 2027 budget', source: 'KH', reliability: 'C' },
    { region: 'E.Asia', tag: 'JP', text: 'Japan, Australia, PH hold defense talks', source: 'Nippon', reliability: 'C' },
    { region: 'E.Asia', tag: 'CN', text: 'IMF chief warns Shanghai forum on AI', source: 'IMF', reliability: 'O' },

    // Column 3 (12 stories: S.Asia, SE.Asia, Africa, Oceania, Global)
    { region: 'S.Asia', tag: 'BD', text: 'Sylhet shopping mall fire kills 1, hurts 15', source: 'TBS', reliability: 'C' },
    { region: 'S.Asia', tag: 'IN', text: 'USTR lists India & 13 for Sec. 301 probe', source: 'KPMG', reliability: 'O' },
    { region: 'SE.Asia', tag: 'PH', text: 'ASEAN ministers expand single air market', source: 'ASEAN', reliability: 'O' },
    { region: 'SE.Asia', tag: 'SG', text: 'IBM & AWS launch 5-yr APAC AI center', source: 'IBM', reliability: 'O' },
    { region: 'SE.Asia', tag: 'ID', text: 'Rights groups warn of Papua clashes', source: 'AN', reliability: 'R' },
    { region: 'Africa', tag: 'LY', text: 'UNHCR gives Nansen Prize to T. Lamloum', source: 'UNHCR', reliability: 'O' },
    { region: 'Africa', tag: 'ZA', text: 'MeerKAT+ unveils Africa Nebula image', source: 'SARAO', reliability: 'O' },
    { region: 'Africa', tag: 'EG', text: 'Egypt, Baker Hughes sign 100-well deal', source: 'WAM', reliability: 'O' },
    { region: 'Africa', tag: 'ZA', text: "South Africa elected 2027 Int'l IDEA chair", source: 'IDEA', reliability: 'O' },
    { region: 'Oceania', tag: 'AU', text: 'M5.2 Coral Sea quake shakes Queensland', source: 'NewsAU', reliability: 'R' },
    { region: 'Oceania', tag: 'AU', text: 'Flinders Island fire tops 17,000 hectares', source: 'TasGov', reliability: 'O' },
    { region: 'Global', tag: 'UN', text: 'UN climate chief urges post-COP31 unity', source: 'UNFCCC', reliability: 'O' },
  ],
  dateCheckLine:
    'DATE CHECK (2026-12-03 UTC±12): All 49 stories verified for Thu Dec 3. Excluded: Nov 28 Kunar blast, Dec 1 Royal Society post, Dec 2 Kenya oil & US Senate bill.',
  footerLine:
    'TRUST: [C] Multi-source confirmed · [O] Official/agency · [R] Single/local.  |  13 illustrations drawn in code (deterministic Node 22, zero AI image models).',
};
