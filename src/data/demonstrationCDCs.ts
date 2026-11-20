/**
 * Demonstration Child Development Centres (CDCs) Registry
 *
 * NOTE: All records in this file are clearly labeled demonstration records for prototype evaluation.
 * They represent realistic multidisciplinary clinical team structures in major Indian metropolitan hubs.
 */

import { CdcPartnerInfo } from '../types';

export const DEMO_CDC_PARTNERS: CdcPartnerInfo[] = [
  {
    id: 'cdc-blr-01',
    name: 'ManoSetu Developmental Wellness & CDC — Indiranagar (Demo)',
    isDemoRecord: true,
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
    specialties: [
      'Developmental Pediatrics',
      'Pediatric Speech-Language Pathology',
      'Sensory Integration Occupational Therapy',
      'Early Childhood Clinical Psychology',
    ],
    teamMembers: [
      'Dr. Ananya Rao, MD (Developmental & Behavioral Pediatrics)',
      'Kavitha Nair, MSc (Audiology & Speech-Language Therapy)',
      'Rajesh Menon, BOT, Sensory Integration Specialist',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 3.2,
    contactPhone: '+91 80 4920 1100',
    operatingHours: 'Mon–Sat: 9:00 AM – 6:30 PM',
  },
  {
    id: 'cdc-blr-02',
    name: 'ManoSetu Child Development & Early Intervention — Whitefield (Demo)',
    isDemoRecord: true,
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560066',
    address: 'ITPL Main Road, Hope Farm Junction, Whitefield, Bengaluru 560066',
    specialties: [
      'Speech & Language Therapy',
      'Occupational Therapy & Fine Motor Training',
      'Behavioral Guidance & Parent Training',
    ],
    teamMembers: [
      'Dr. Sumeet Joshi, DNB Pediatrics (Child Guidance)',
      'Pooja Hegde, MASLP (Speech & Swallow Pathologist)',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 12.5,
    contactPhone: '+91 80 4920 1102',
    operatingHours: 'Mon–Sat: 9:30 AM – 7:00 PM',
  },
  {
    id: 'cdc-del-01',
    name: 'ManoSetu Comprehensive CDC — South Extension, New Delhi (Demo)',
    isDemoRecord: true,
    city: 'New Delhi',
    state: 'Delhi NCR',
    pincode: '110049',
    address: 'Ring Road, South Extension Part II, New Delhi, Delhi 110049',
    specialties: [
      'Neurodevelopmental Assessment',
      'Pediatric Speech & Feeding Therapy',
      'Sensory Calming & Motor Planning',
      'Educational & School Readiness Guidance',
    ],
    teamMembers: [
      'Dr. Meenakshi Sharma, MD, DM (Pediatric Neurology Liaison)',
      'Rohit Vashisth, MPT (Pediatric Physiotherapy)',
      'Simran Kaur, MPhil (Clinical Child Psychology)',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 5.4,
    contactPhone: '+91 11 4100 2244',
    operatingHours: 'Mon–Sat: 8:30 AM – 6:00 PM',
  },
  {
    id: 'cdc-ggn-01',
    name: 'ManoSetu Pediatric Guidance Centre — Golf Course Road, Gurugram (Demo)',
    isDemoRecord: true,
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122002',
    address: 'Sector 54, Golf Course Road, Gurugram, Haryana 122002',
    specialties: [
      'Sensory Processing Occupational Therapy',
      'Speech, Articulation & Communication',
      'ADHD Executive Functioning & Focus Support',
    ],
    teamMembers: [
      'Dr. Amit Saxena, MD (Pediatrics & Adolescent Health)',
      'Natasha Grover, MSc (Occupational Therapy)',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 18.0,
    contactPhone: '+91 124 456 7890',
    operatingHours: 'Mon–Sat: 9:00 AM – 7:00 PM',
  },
  {
    id: 'cdc-mum-01',
    name: 'ManoSetu Early Milestones CDC — Bandra West, Mumbai (Demo)',
    isDemoRecord: true,
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    address: 'Hill Road, Near Mehboob Studio, Bandra West, Mumbai 400050',
    specialties: [
      'Infant & Toddler Milestone Tracking',
      'Pediatric Speech-Language Therapy',
      'Gross & Fine Motor Rehabilitation',
      'Parent-Child Interaction Therapy (PCIT)',
    ],
    teamMembers: [
      'Dr. Priya Merchant, MD, DCH (Developmental Pediatrics)',
      'Farhan Shaikh, BASLP (Senior Speech Therapist)',
      'Sneha Kulkarni, MS (Pediatric Occupational Therapy)',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 4.8,
    contactPhone: '+91 22 2640 5500',
    operatingHours: 'Mon–Sat: 9:00 AM – 6:00 PM',
  },
  {
    id: 'cdc-hyd-01',
    name: 'ManoSetu Child Development Institute — Jubilee Hills, Hyderabad (Demo)',
    isDemoRecord: true,
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500033',
    address: 'Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033',
    specialties: [
      'Bilingual Speech-Language Support (Telugu/English/Hindi)',
      'Pediatric Sensory Integration',
      'Gross Motor & Coordination Lab',
    ],
    teamMembers: [
      'Dr. V. Srinivas Reddy, MD (Pediatric Care)',
      'Lakshmi Prasanna, MASLP (Speech-Language Pathologist)',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 6.2,
    contactPhone: '+91 40 2355 4400',
    operatingHours: 'Mon–Sat: 9:00 AM – 7:00 PM',
  },
  {
    id: 'cdc-chn-01',
    name: 'ManoSetu Early Steps CDC — Anna Nagar, Chennai (Demo)',
    isDemoRecord: true,
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600040',
    address: '2nd Avenue, Anna Nagar East, Chennai, Tamil Nadu 600040',
    specialties: [
      'Developmental Surveillance & Early Intervention',
      'Speech & Language Therapy (Tamil/English)',
      'Occupational Therapy & Sensory Integration',
    ],
    teamMembers: [
      'Dr. R. Karthikeyan, MD, MRCPCH',
      'Deepa Sundaram, MSc (Speech & Hearing)',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 7.1,
    contactPhone: '+91 44 2621 3300',
    operatingHours: 'Mon–Sat: 8:30 AM – 6:00 PM',
  },
  {
    id: 'cdc-kol-01',
    name: 'ManoSetu Child Guidance Clinic — Salt Lake, Kolkata (Demo)',
    isDemoRecord: true,
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '700064',
    address: 'Sector 1, Salt Lake City, Bidhannagar, Kolkata 700064',
    specialties: [
      'Developmental Milestone Surveillance',
      'Speech & Expressive Language (Bengali/English/Hindi)',
      'Motor Planning & Sensory Play',
    ],
    teamMembers: [
      'Dr. Soumitra Das, MD (Pediatrics & Neonatal Follow-up)',
      'Debolina Sen, MASLP',
    ],
    consultationTypes: ['in_clinic', 'online_video'],
    estimatedDistanceKm: 8.5,
    contactPhone: '+91 33 2358 1122',
    operatingHours: 'Mon–Sat: 9:30 AM – 6:30 PM',
  },
];

export function findCdcById(id: string): CdcPartnerInfo | undefined {
  return DEMO_CDC_PARTNERS.find((c) => c.id === id);
}

export function searchCdcs(query: string, cityFilter?: string): CdcPartnerInfo[] {
  let list = DEMO_CDC_PARTNERS;

  if (cityFilter && cityFilter !== 'all') {
    list = list.filter((c) => c.city.toLowerCase() === cityFilter.toLowerCase());
  }

  if (query.trim()) {
    const q = query.toLowerCase().trim();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.pincode.includes(q) ||
        c.specialties.some((s) => s.toLowerCase().includes(q))
    );
  }

  return list;
}
