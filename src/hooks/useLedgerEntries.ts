import { useState } from 'react'

export interface LedgerEntry {
  id: string
  entryDate: string
  partyName: string
  particulars: string
  billNo: string
  qtyRate?: string
  amountPaise: number
  hodSigned: boolean
  principalSigned: boolean
  signOperator?: string
  signCoordinator?: string
  signHod?: string
  signPrincipal?: string
  attachmentUrl?: string
  attachmentName?: string
  createdAt?: string
}

export const FIGMA_LEDGER_ENTRIES: Record<string, LedgerEntry[]> = {
  'Laboratory Equipments': [
    {
      id: 'le-1',
      entryDate: '2026-06-18',
      partyName: 'TechNova Robotics Pvt. Ltd.',
      particulars: 'Virtual reality kit setup & sensor modules',
      billNo: 'TN-412/15.06.26',
      qtyRate: '2 / 37,250',
      amountPaise: 7450000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'le-2',
      entryDate: '2026-08-11',
      partyName: 'Precision Lab Instruments',
      particulars: 'IoT Edge Compute Kits & Oscilloscope Probes',
      billNo: 'PLI-908/09.08.26',
      qtyRate: '',
      amountPaise: 4178200,
      hodSigned: true,
      principalSigned: true,
    },
  ],
  'Computer Lab Software': [
    {
      id: 'cls-1',
      entryDate: '2026-06-22',
      partyName: 'SoftCore Licensing India',
      particulars: 'MATLAB & Simulink Campus Add-on Toolbox',
      billNo: 'SC-204/20.06.26',
      qtyRate: '1 / 16,000',
      amountPaise: 1600000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'cls-2',
      entryDate: '2026-09-05',
      partyName: 'CloudGrid Services',
      particulars: 'GPU Cloud Compute Credits for AI Lab',
      billNo: 'CG-771/03.09.26',
      qtyRate: '',
      amountPaise: 941900,
      hodSigned: true,
      principalSigned: false,
    },
  ],
  'Laboratory Consumable': [
    {
      id: 'lc-1',
      entryDate: '2026-04-08',
      partyName: 'Prof.V.P.Sahane',
      particulars: '3 pin top multiplug',
      billNo: '1332/4.4.26',
      qtyRate: '1 / 60',
      amountPaise: 6000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'lc-2',
      entryDate: '2026-04-16',
      partyName: 'Ayush Enterprises',
      particulars: 'New toner',
      billNo: '3439/13.4.26',
      qtyRate: '2 / 380',
      amountPaise: 76000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'lc-3',
      entryDate: '2026-06-25',
      partyName: 'Dr.R.R.Bhandari',
      particulars: 'Logitech webcam',
      billNo: 'IN-627/14.06.26',
      qtyRate: '2899',
      amountPaise: 289900,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'lc-4',
      entryDate: '2026-07-09',
      partyName: 'Ayush Enterprises',
      particulars: 'New toner',
      billNo: '3750/08.07.26',
      qtyRate: '',
      amountPaise: 156000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'lc-5',
      entryDate: '2026-08-25',
      partyName: 'Ayush Enterprises',
      particulars: 'New toner',
      billNo: '3925/24.08.026',
      qtyRate: '',
      amountPaise: 76000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'lc-6',
      entryDate: '2026-09-24',
      partyName: 'Minitech Systems',
      particulars: 'Dell mouse USB optical MS116',
      billNo: '2627/N/SAS/1547/17.9.26',
      qtyRate: '',
      amountPaise: 634300,
      hodSigned: true,
      principalSigned: true,
    },
  ],
  'Maintenance & Spares': [
    {
      id: 'ms-1',
      entryDate: '2026-07-14',
      partyName: 'Omkar Power Systems',
      particulars: 'UPS battery terminal & fuse replacement',
      billNo: 'OPS-311/12.07.26',
      qtyRate: '',
      amountPaise: 150000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'ms-2',
      entryDate: '2026-10-03',
      partyName: 'Shree Computer Care',
      particulars: 'SMPS & cooling fan spares for Lab-2',
      billNo: 'SCC-189/01.10.26',
      qtyRate: '',
      amountPaise: 85000,
      hodSigned: true,
      principalSigned: true,
    },
  ],
  'Student R&D': [
    {
      id: 'srd-1',
      entryDate: '2026-08-04',
      partyName: 'Aarav Kulkarni (BE AI&DS)',
      particulars: 'IEEE conference paper registration & prototype PCB',
      billNo: 'SRD-102/02.08.26',
      qtyRate: '',
      amountPaise: 1850000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'srd-2',
      entryDate: '2026-10-12',
      partyName: 'Sneha Deshmukh (TE AI&DS)',
      particulars: 'Edge AI camera module & LiDAR sensor kit',
      billNo: 'SRD-145/10.10.26',
      qtyRate: '',
      amountPaise: 1121400,
      hodSigned: true,
      principalSigned: false,
    },
  ],
  'Faculty R&D': [],
  'Staff Seminar & Workshop': [
    {
      id: 'ssw-1',
      entryDate: '2026-07-19',
      partyName: 'Prof. Sandhya Aghav',
      particulars: 'One-week FDP on Generative AI at IIT Bombay (TA/DA)',
      billNo: 'FDP-088/18.07.26',
      qtyRate: '',
      amountPaise: 1146000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'ssw-2',
      entryDate: '2026-09-28',
      partyName: 'Prof. V. P. Sahane',
      particulars: 'STTP registration fee — MLOps & Data Engineering',
      billNo: 'STTP-214/26.09.26',
      qtyRate: '',
      amountPaise: 650000,
      hodSigned: true,
      principalSigned: true,
    },
  ],
  'Student Seminar & Workshop': [
    {
      id: 'stsw-1',
      entryDate: '2026-06-29',
      partyName: 'DataCraft Academy Pune',
      particulars: '3-day Hands-on Workshop on Deep Learning & LLMs',
      billNo: 'DCA-510/28.06.26',
      qtyRate: '',
      amountPaise: 5400000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'stsw-2',
      entryDate: '2026-08-29',
      partyName: 'Kshitij Tech Events',
      particulars: 'Department Hackathon & Industry Expert Session',
      billNo: 'KTE-332/27.08.26',
      qtyRate: '',
      amountPaise: 4095000,
      hodSigned: true,
      principalSigned: true,
    },
  ],
  'Industrial Visit': [],
  'Miscellaneous Expenses': [
    {
      id: 'me-1',
      entryDate: '2026-05-19',
      partyName: 'Annapurna Catering Services',
      particulars: 'NBA/NAAC Peer Team & BoS Meeting Refreshments',
      billNo: 'ACS-112/18.05.26',
      qtyRate: '',
      amountPaise: 1250000,
      hodSigned: true,
      principalSigned: true,
    },
    {
      id: 'me-2',
      entryDate: '2026-10-16',
      partyName: 'Balaji Xerox & Printing',
      particulars: 'Department brochures, certificates & postal stamps',
      billNo: 'BXP-640/15.10.26',
      qtyRate: '',
      amountPaise: 755300,
      hodSigned: true,
      principalSigned: true,
    },
  ],
  SDG: [
    {
      id: 'sdg-1',
      entryDate: '2026-10-08',
      partyName: 'GreenCampus Initiative',
      particulars: 'E-waste awareness drive & smart energy posters',
      billNo: 'GCI-041/07.10.26',
      qtyRate: '',
      amountPaise: 200000,
      hodSigned: true,
      principalSigned: true,
    },
  ],
}

/**
 * Data hook matching the Figma ledger entry shape.
 * Replace the initial state / effect with a fetch() call to your
 * Google Apps Script web app URL when connecting Google Sheets.
 */
export function useLedgerEntries(category: string) {
  const [data] = useState<LedgerEntry[]>(
    () => FIGMA_LEDGER_ENTRIES[category] ?? [],
  )
  return { data }
}
