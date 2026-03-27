export interface SafetyCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const safetyCategories: SafetyCategory[] = [
  {
    id: 'fall-protection',
    name: 'Fall Protection',
    icon: 'arrow-down-to-line',
    color: '#ef4444',
  },
  {
    id: 'hazard-communication',
    name: 'Hazard Communication (HazCom)',
    icon: 'triangle-alert',
    color: '#f59e0b',
  },
  {
    id: 'electrical-safety',
    name: 'Electrical Safety',
    icon: 'zap',
    color: '#eab308',
  },
  {
    id: 'machine-guarding',
    name: 'Machine Guarding & LOTO',
    icon: 'lock-keyhole',
    color: '#84cc16',
  },
  {
    id: 'ppe',
    name: 'Personal Protective Equipment (PPE)',
    icon: 'shield-check',
    color: '#22c55e',
  },
  {
    id: 'scaffolding-aerial',
    name: 'Scaffolding & Aerial Lift',
    icon: 'building-2',
    color: '#10b981',
  },
  {
    id: 'respiratory-protection',
    name: 'Respiratory Protection',
    icon: 'wind',
    color: '#14b8a6',
  },
  {
    id: 'fire-safety',
    name: 'Fire Safety & Emergency Preparedness',
    icon: 'flame',
    color: '#06b6d4',
  },
  {
    id: 'powered-industrial-trucks',
    name: 'Powered Industrial Trucks (Forklifts)',
    icon: 'truck',
    color: '#0ea5e9',
  },
  {
    id: 'ladders-stairways',
    name: 'Ladders & Stairways',
    icon: 'stairs',
    color: '#3b82f6',
  },
  {
    id: 'cranes-hoists',
    name: 'Cranes, Hoists & Rigging',
    icon: 'webhook',
    color: '#6366f1',
  },
  {
    id: 'confined-space',
    name: 'Confined Space Entry',
    icon: 'door-closed',
    color: '#8b5cf6',
  },
  {
    id: 'ergonomics',
    name: 'Ergonomics & Material Handling',
    icon: 'package',
    color: '#a855f7',
  },
  {
    id: 'welding-hot-work',
    name: 'Welding, Cutting & Hot Work',
    icon: 'flame-kindling',
    color: '#d946ef',
  },
  {
    id: 'bloodborne-pathogens',
    name: 'Bloodborne Pathogens',
    icon: 'droplet',
    color: '#ec4899',
  },
  {
    id: 'noise-hearing',
    name: 'Noise & Hearing Conservation',
    icon: 'ear',
    color: '#f43f5e',
  },
  {
    id: 'trenching-excavation',
    name: 'Trenching & Excavation',
    icon: 'shovel',
    color: '#fb7185',
  },
  {
    id: 'housekeeping',
    name: 'General Housekeeping',
    icon: 'sparkles',
    color: '#64748b',
  },
  {
    id: 'process-safety',
    name: 'Process Safety Management (PSM)',
    icon: 'settings',
    color: '#475569',
  },
  {
    id: 'cyber-physical-safety',
    name: 'Cyber-Physical Safety',
    icon: 'laptop',
    color: '#334155',
  },
];
