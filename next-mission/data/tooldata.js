/* Next Mission: numbers used by the Phase 2 tools.
   Update these once a year. Each block says where the numbers came from and when they were checked. */

/* ---------- VA disability pay (veteran alone, no dependents) ----------
   Source: va.gov/disability/compensation-rates/veteran-rates/ , effective December 1, 2025. Checked 30 Nov 2026.
   VA usually posts new rates each December 1. */
window.NM_RATES = {
  va: {
    effective: '1 Dec 2025',
    url: 'https://www.va.gov/disability/compensation-rates/veteran-rates/',
    alone: { 0: 0, 10: 180.42, 20: 356.66, 30: 552.47, 40: 795.84, 50: 1132.90, 60: 1435.02, 70: 1808.45, 80: 2102.15, 90: 2362.30, 100: 3938.58 }
  },
  /* ---------- Post-9/11 GI Bill ----------
     Source: va.gov/education/benefit-rates/post-9-11-gi-bill-rates/ (Aug 1, 2026 to Jul 31, 2027). Checked 30 Nov 2026. */
  gibill: {
    year: '1 Aug 2026 to 31 Jul 2027',
    url: 'https://www.va.gov/education/benefit-rates/post-9-11-gi-bill-rates/',
    privateCap: 30908.34,   // yearly max tuition and fees, private or foreign schools
    onlineMHA: 1198,        // monthly housing for online-only students (half the national average)
    perCredit: 41.67,       // books and supplies, up to 24 credits a year ($1,000)
    booksMax: 1000,
    tiers: [
      { id: 't100', pct: 100, label: '36 months or more (1,095+ days)' },
      { id: 't100b', pct: 100, label: 'Purple Heart, or discharged for a service-connected disability after 30+ days' },
      { id: 't90', pct: 90, label: '30 to 35 months' },
      { id: 't80', pct: 80, label: '24 to 29 months' },
      { id: 't70', pct: 70, label: '18 to 23 months' },
      { id: 't60', pct: 60, label: '6 to 17 months' },
      { id: 't50', pct: 50, label: '90 days to 5 months' }
    ]
  },
  bahLookup: 'https://www.travel.dod.mil/Allowances/Basic-Allowance-for-Housing/BAH-Rate-Lookup/'
};

/* ---------- States: taxes, cost of living, official veterans office ----------
   mil: how the state treats MILITARY RETIRED PAY for tax year 2026:
     none = no state income tax, exempt = not taxed, partial = partly exempt, taxed = taxed.
   Sources: fedinfo.org/retirement-tax-by-state (checked 16 Nov 2026) and militarytoolkit.com/state-retirement-tax (checked 30 Nov 2026);
   they agree on every state except Utah and North Carolina (noted below).
   col / housing: MERIC cost of living index, third quarter 2026 (U.S. average = 100). meric.mo.gov
   url: state veterans agency, from VA's list at discover.va.gov. */
window.NM_STATES = [
  { code: 'AL', name: 'Alabama', mil: 'exempt', col: 86.9, housing: 69.7, url: 'https://va.alabama.gov/' },
  { code: 'AK', name: 'Alaska', mil: 'none', col: 127.1, housing: 128.8, url: 'https://veterans.alaska.gov/home/' },
  { code: 'AZ', name: 'Arizona', mil: 'exempt', col: 107.8, housing: 119.9, url: 'https://dvs.az.gov/' },
  { code: 'AR', name: 'Arkansas', mil: 'exempt', col: 89.1, housing: 77.7, url: 'https://www.veterans.arkansas.gov/' },
  { code: 'CA', name: 'California', mil: 'partial', note: 'Up to $20,000 excluded (2025 to 2029) if federal AGI is $125,000 or less ($250,000 joint).', col: 137.9, housing: 183.6, url: 'https://www.calvet.ca.gov/' },
  { code: 'CO', name: 'Colorado', mil: 'partial', note: 'Under 55: up to $15,000 (through 2028). 55 and older: general pension subtraction ($20,000 at 55 to 64, $24,000 at 65+).', col: 102.6, housing: 108.0, url: 'https://vets.colorado.gov/' },
  { code: 'CT', name: 'Connecticut', mil: 'exempt', col: 114.1, housing: 124.8, url: 'https://portal.ct.gov/dva' },
  { code: 'DE', name: 'Delaware', mil: 'partial', note: 'Under 60: up to $12,500 in 2026, rising to $25,000 by 2029. 60 and older: up to $12,500 of retirement income.', col: 101.6, housing: 100.7, url: 'https://vets.delaware.gov/' },
  { code: 'DC', name: 'District of Columbia', mil: 'taxed', note: 'Taxed as ordinary income.', col: 135.3, housing: 193.6, url: 'https://communityaffairs.dc.gov/mova' },
  { code: 'FL', name: 'Florida', mil: 'none', col: 101.6, housing: 103.8, url: 'https://www.floridavets.org/' },
  { code: 'GA', name: 'Georgia', mil: 'partial', note: 'Under 62: $17,500 excluded, plus up to $17,500 more with Georgia earned income. 62 and older: larger general retirement exclusion.', col: 91.0, housing: 78.2, url: 'https://veterans.georgia.gov/' },
  { code: 'HI', name: 'Hawaii', mil: 'exempt', col: 186.0, housing: 307.1, url: 'https://dod.hawaii.gov/ovs/' },
  { code: 'ID', name: 'Idaho', mil: 'partial', note: 'Retirement benefits deduction if 62+, disabled, or under 62 and working. Capped and reduced by Social Security.', col: 98.0, housing: 99.6, url: 'https://veterans.idaho.gov/' },
  { code: 'IL', name: 'Illinois', mil: 'exempt', col: 95.2, housing: 84.4, url: 'https://veterans.illinois.gov/' },
  { code: 'IN', name: 'Indiana', mil: 'exempt', col: 90.6, housing: 78.6, url: 'https://www.in.gov/dva/' },
  { code: 'IA', name: 'Iowa', mil: 'exempt', col: 89.1, housing: 76.1, url: 'https://dva.iowa.gov/' },
  { code: 'KS', name: 'Kansas', mil: 'exempt', col: 88.8, housing: 77.1, url: 'https://kcva.ks.gov/' },
  { code: 'KY', name: 'Kentucky', mil: 'partial', note: 'Up to $31,110 per person excluded; the share earned before 1998 is fully excluded.', col: 93.0, housing: 79.0, url: 'https://veterans.ky.gov/Pages/index.aspx' },
  { code: 'LA', name: 'Louisiana', mil: 'exempt', col: 91.8, housing: 82.9, url: 'https://www.vetaffairs.la.gov/' },
  { code: 'ME', name: 'Maine', mil: 'exempt', col: 114.0, housing: 133.3, url: 'https://www.maine.gov/veterans/' },
  { code: 'MD', name: 'Maryland', mil: 'partial', note: 'Up to $12,500 excluded under age 55, $20,000 at 55 and older.', col: 119.9, housing: 146.7, url: 'https://veterans.maryland.gov/' },
  { code: 'MA', name: 'Massachusetts', mil: 'exempt', col: 148.6, housing: 215.6, url: 'https://www.mass.gov/orgs/executive-office-of-veterans-services' },
  { code: 'MI', name: 'Michigan', mil: 'exempt', col: 92.5, housing: 83.5, url: 'https://www.michigan.gov/mvaa' },
  { code: 'MN', name: 'Minnesota', mil: 'exempt', col: 93.8, housing: 80.1, url: 'https://mn.gov/mdva/' },
  { code: 'MS', name: 'Mississippi', mil: 'exempt', col: 86.6, housing: 71.3, url: 'https://www.msva.ms.gov/' },
  { code: 'MO', name: 'Missouri', mil: 'exempt', col: 88.8, housing: 78.9, url: 'https://mvc.dps.mo.gov/' },
  { code: 'MT', name: 'Montana', mil: 'partial', note: 'Up to 50% excluded (limited by Montana earned income) for 5 years.', col: 109.6, housing: 124.7, url: 'https://veterans.mt.gov/' },
  { code: 'NE', name: 'Nebraska', mil: 'exempt', col: 90.9, housing: 77.8, url: 'https://veterans.nebraska.gov/' },
  { code: 'NV', name: 'Nevada', mil: 'none', col: 102.3, housing: 111.8, url: 'https://veterans.nv.gov/' },
  { code: 'NH', name: 'New Hampshire', mil: 'none', col: 109.6, housing: 116.0, url: 'https://www.dmavs.nh.gov/' },
  { code: 'NJ', name: 'New Jersey', mil: 'exempt', col: 116.4, housing: 140.4, url: 'https://www.nj.gov/military/' },
  { code: 'NM', name: 'New Mexico', mil: 'partial', note: 'Up to $30,000 per retiree excluded (2024 to 2026). Check whether it continues after 2026.', col: 91.1, housing: 84.1, url: 'https://www.dvs.nm.gov/' },
  { code: 'NY', name: 'New York', mil: 'exempt', col: 127.2, housing: 178.5, url: 'https://veterans.ny.gov/' },
  { code: 'NC', name: 'North Carolina', mil: 'partial', note: 'Fully exempt with 20+ years of service or a medical retirement. Otherwise taxed, unless protected by the Bailey settlement.', col: 96.6, housing: 89.9, url: 'https://www.milvets.nc.gov/' },
  { code: 'ND', name: 'North Dakota', mil: 'exempt', col: 91.0, housing: 78.3, url: 'https://www.veterans.nd.gov/' },
  { code: 'OH', name: 'Ohio', mil: 'exempt', col: 92.3, housing: 83.7, url: 'https://dvs.ohio.gov/' },
  { code: 'OK', name: 'Oklahoma', mil: 'exempt', col: 83.8, housing: 66.8, url: 'https://oklahoma.gov/veterans.html' },
  { code: 'OR', name: 'Oregon', mil: 'partial', note: 'Only the share earned for service before Oct 1, 1991 is exempt.', col: 110.8, housing: 120.0, url: 'https://www.oregon.gov/ODVA/Pages/default.aspx' },
  { code: 'PA', name: 'Pennsylvania', mil: 'exempt', col: 97.0, housing: 88.2, url: 'https://www.pa.gov/agencies/dmva' },
  { code: 'RI', name: 'Rhode Island', mil: 'exempt', col: 112.3, housing: 119.0, url: 'https://vets.ri.gov/' },
  { code: 'SC', name: 'South Carolina', mil: 'exempt', col: 92.6, housing: 80.1, url: 'https://scdva.sc.gov/' },
  { code: 'SD', name: 'South Dakota', mil: 'none', col: 91.9, housing: 85.6, url: 'https://vetaffairs.sd.gov/default.aspx' },
  { code: 'TN', name: 'Tennessee', mil: 'none', col: 90.0, housing: 81.7, url: 'https://www.tn.gov/veteran.html' },
  { code: 'TX', name: 'Texas', mil: 'none', col: 91.1, housing: 78.0, url: 'https://www.tvc.texas.gov/' },
  { code: 'UT', name: 'Utah', mil: 'exempt', note: 'Through a tax credit that offsets the state tax on military retired pay. Sources describe it differently, so check your return.', col: 100.2, housing: 107.8, url: 'https://veterans.utah.gov/' },
  { code: 'VT', name: 'Vermont', mil: 'partial', note: 'Fully exempt if federal AGI is $125,000 or less, phasing out completely at $175,000.', col: 114.2, housing: 129.6, url: 'https://veterans.vermont.gov/' },
  { code: 'VA', name: 'Virginia', mil: 'partial', note: 'Up to $40,000 subtracted, at any age.', col: 99.4, housing: 99.2, url: 'https://www.dvs.virginia.gov/' },
  { code: 'WA', name: 'Washington', mil: 'none', col: 113.3, housing: 120.2, url: 'https://www.dva.wa.gov/' },
  { code: 'WV', name: 'West Virginia', mil: 'exempt', col: 87.9, housing: 70.7, url: 'https://veterans.wv.gov/' },
  { code: 'WI', name: 'Wisconsin', mil: 'exempt', col: 97.8, housing: 96.5, url: 'https://dva.wi.gov/Pages/Home.aspx' },
  { code: 'WY', name: 'Wyoming', mil: 'none', col: 93.3, housing: 84.9, url: 'https://www.wyomilitary.wyo.gov/resources/veteran/veterans-commission/' }
];
window.NM_STATE_SOURCES = {
  tax: 'Tax year 2026. Sources: FedInfo and Military Toolkit state retirement tax guides, checked Nov 2026.',
  col: 'MERIC cost of living index, third quarter 2026. U.S. average = 100.',
  colUrl: 'https://meric.mo.gov/data/cost-living-data-series'
};

/* ---------- Certifications by career field ---------- */
window.NM_FIELDS = [
  { id: 'it', name: 'IT and cybersecurity', certs: [
    ['CompTIA A+', 'Entry-level IT support and help desk.'],
    ['CompTIA Network+', 'Networking basics. A common next step after A+.'],
    ['CompTIA Security+', 'The baseline security cert many DoD and contractor jobs require.'],
    ['Cisco CCNA', 'Hands-on networking for network technician and admin roles.'],
    ['(ISC)2 CISSP', 'Senior security roles. Requires about 5 years of experience.']] },
  { id: 'health', name: 'Health care', certs: [
    ['NREMT (EMT or Paramedic)', 'National EMS certification. Medics and corpsmen often qualify for testing.'],
    ['Certified Nursing Assistant (CNA)', 'State certification for patient care roles.'],
    ['Certified Medical Assistant', 'Clinic and doctor\'s office roles.'],
    ['Pharmacy Technician (PTCB CPhT)', 'Retail and hospital pharmacy work.'],
    ['Phlebotomy Technician', 'Blood draws in labs, clinics and hospitals.']] },
  { id: 'trades', name: 'Skilled trades and construction', certs: [
    ['OSHA 10 or 30', 'Job-site safety cards most construction employers ask for.'],
    ['NCCER credentials', 'Nationally recognized construction craft credentials.'],
    ['EPA Section 608', 'Required to work with refrigerants in HVAC.'],
    ['State electrician or plumber license', 'Earned through apprenticeship hours; military time may count.'],
    ['AWS Certified Welder', 'Welding qualification recognized by employers.']] },
  { id: 'transport', name: 'Transportation and logistics', certs: [
    ['CDL Class A', 'Commercial driving. FMCSA\'s Military Skills Test Waiver can let qualified military drivers skip the road test.'],
    ['Hazmat endorsement', 'Added to a CDL for hazardous loads (fuel, chemicals).'],
    ['MSSC Certified Logistics Associate / Technician', 'Warehouse and supply chain roles.'],
    ['ASCM (APICS) CPIM or CSCP', 'Supply chain planning and management.'],
    ['Forklift operator certification', 'Warehouse and distribution jobs.']] },
  { id: 'aviation', name: 'Aviation maintenance', certs: [
    ['FAA Airframe and Powerplant (A&P)', 'The core aircraft mechanic certificate. Military maintenance experience can count toward eligibility.'],
    ['FCC General Radiotelephone Operator License', 'Often required for avionics work.'],
    ['NCATT Aircraft Electronics Technician', 'Avionics credential recognized by employers.']] },
  { id: 'security', name: 'Law enforcement and security', certs: [
    ['State police officer certification (POST)', 'Required to become a sworn officer; some states credit military police training.'],
    ['ASIS Certified Protection Professional (CPP)', 'Senior security management.'],
    ['ASIS Physical Security Professional (PSP)', 'Physical security assessment and design.'],
    ['State security guard license', 'Required for most private security jobs; armed roles need extra licensing.']] },
  { id: 'business', name: 'Business, HR and management', certs: [
    ['PMP or CAPM', 'Project management. Military planning experience often counts toward PMP hours.'],
    ['SHRM-CP or aPHR', 'Human resources.'],
    ['Lean Six Sigma Green Belt', 'Process improvement in operations and manufacturing.'],
    ['Certified Bookkeeper or QuickBooks certification', 'Finance and office roles.']] }
];
window.NM_COOL = {
  army: 'https://www.cool.osd.mil/army/', navy: 'https://www.cool.osd.mil/usn/', airforce: 'https://www.cool.osd.mil/usaf/',
  spaceforce: 'https://www.cool.osd.mil/usaf/', marines: 'https://www.cool.osd.mil/usmc/', coastguard: 'https://www.cool.osd.mil/uscg/'
};

/* ---------- Military jobs to civilian careers (common codes) ----------
   For any code not listed, the tool links to My Next Move for Veterans (U.S. Department of Labor). */
window.NM_JOBS = [
  // Army MOS
  { code: '11B', branch: 'army', title: 'Infantryman', field: 'security', civ: ['Police officer', 'Corrections officer', 'Security supervisor', 'Construction or operations supervisor', 'Emergency management specialist'] },
  { code: '12B', branch: 'army', title: 'Combat Engineer', field: 'trades', civ: ['Construction supervisor', 'Heavy equipment operator', 'Blaster or explosives worker', 'Civil engineering technician'] },
  { code: '15T', branch: 'army', title: 'UH-60 Helicopter Repairer', field: 'aviation', civ: ['Aircraft mechanic', 'Helicopter maintenance technician', 'Aviation inspector'] },
  { code: '25B', branch: 'army', title: 'Information Technology Specialist', field: 'it', civ: ['IT support specialist', 'Systems administrator', 'Network administrator', 'Cybersecurity analyst'] },
  { code: '25U', branch: 'army', title: 'Signal Support Systems Specialist', field: 'it', civ: ['Telecommunications technician', 'Radio and network technician', 'IT field technician'] },
  { code: '27D', branch: 'army', title: 'Paralegal Specialist', field: 'business', civ: ['Paralegal', 'Legal assistant', 'Compliance specialist'] },
  { code: '31B', branch: 'army', title: 'Military Police', field: 'security', civ: ['Police officer', 'Detective or investigator', 'Corrections officer', 'Security manager'] },
  { code: '35F', branch: 'army', title: 'Intelligence Analyst', field: 'it', civ: ['Intelligence analyst', 'Data or business analyst', 'Fraud investigator', 'Market research analyst'] },
  { code: '36B', branch: 'army', title: 'Financial Management Technician', field: 'business', civ: ['Accounting clerk', 'Payroll specialist', 'Bookkeeper', 'Budget analyst'] },
  { code: '42A', branch: 'army', title: 'Human Resources Specialist', field: 'business', civ: ['HR specialist', 'Payroll clerk', 'Office manager', 'Recruiting coordinator'] },
  { code: '68W', branch: 'army', title: 'Combat Medic', field: 'health', civ: ['EMT or paramedic', 'Licensed practical nurse (with school)', 'Medical assistant', 'Emergency room technician'] },
  { code: '68Q', branch: 'army', title: 'Pharmacy Specialist', field: 'health', civ: ['Pharmacy technician', 'Pharmacy inventory specialist'] },
  { code: '74D', branch: 'army', title: 'CBRN Specialist', field: 'trades', civ: ['Hazardous materials technician', 'Environmental health and safety specialist', 'Emergency management specialist'] },
  { code: '88M', branch: 'army', title: 'Motor Transport Operator', field: 'transport', civ: ['Truck driver (CDL)', 'Dispatcher', 'Logistics coordinator'] },
  { code: '91B', branch: 'army', title: 'Wheeled Vehicle Mechanic', field: 'trades', civ: ['Diesel mechanic', 'Automotive technician', 'Fleet maintenance supervisor'] },
  { code: '92A', branch: 'army', title: 'Automated Logistical Specialist', field: 'transport', civ: ['Warehouse supervisor', 'Inventory or supply chain specialist', 'Purchasing agent'] },
  { code: '92F', branch: 'army', title: 'Petroleum Supply Specialist', field: 'transport', civ: ['Fuel technician', 'Tanker truck driver (CDL with hazmat)', 'Plant operator'] },
  { code: '92G', branch: 'army', title: 'Culinary Specialist', field: 'business', civ: ['Cook or chef', 'Food service manager', 'Catering manager'] },
  // Navy ratings
  { code: 'HM', branch: 'navy', title: 'Hospital Corpsman', field: 'health', civ: ['EMT or paramedic', 'Licensed practical nurse (with school)', 'Medical assistant', 'Surgical technologist'] },
  { code: 'IT', branch: 'navy', title: 'Information Systems Technician', field: 'it', civ: ['IT support specialist', 'Network administrator', 'Cybersecurity analyst'] },
  { code: 'CTN', branch: 'navy', title: 'Cryptologic Technician (Networks)', field: 'it', civ: ['Cybersecurity analyst', 'Penetration tester', 'Network security engineer'] },
  { code: 'MA', branch: 'navy', title: 'Master-at-Arms', field: 'security', civ: ['Police officer', 'Security supervisor', 'Corrections officer'] },
  { code: 'MM', branch: 'navy', title: "Machinist's Mate", field: 'trades', civ: ['Industrial machinery mechanic', 'Power plant operator', 'HVAC technician'] },
  { code: 'EM', branch: 'navy', title: "Electrician's Mate", field: 'trades', civ: ['Electrician', 'Electrical technician', 'Maintenance electrician'] },
  { code: 'ET', branch: 'navy', title: 'Electronics Technician', field: 'it', civ: ['Electronics technician', 'Telecommunications technician', 'Field service technician'] },
  { code: 'AD', branch: 'navy', title: "Aviation Machinist's Mate", field: 'aviation', civ: ['Aircraft mechanic', 'Jet engine technician'] },
  { code: 'AT', branch: 'navy', title: 'Aviation Electronics Technician', field: 'aviation', civ: ['Avionics technician', 'Electronics technician'] },
  { code: 'LS', branch: 'navy', title: 'Logistics Specialist', field: 'transport', civ: ['Supply chain specialist', 'Warehouse supervisor', 'Purchasing agent'] },
  { code: 'CS', branch: 'navy', title: 'Culinary Specialist', field: 'business', civ: ['Cook or chef', 'Food service manager'] },
  { code: 'YN', branch: 'navy', title: 'Yeoman', field: 'business', civ: ['Administrative assistant', 'Office manager', 'HR assistant'] },
  { code: 'OS', branch: 'navy', title: 'Operations Specialist', field: 'security', civ: ['Emergency dispatcher', 'Operations coordinator', 'Radar or air traffic support'] },
  { code: 'BM', branch: 'navy', title: "Boatswain's Mate", field: 'transport', civ: ['Merchant mariner (deck)', 'Port or harbor operations', 'Crane and rigging operator'] },
  // Air Force AFSC
  { code: '3D0X2', branch: 'airforce', title: 'Cyber Systems Operations', field: 'it', civ: ['Systems administrator', 'IT support specialist', 'Cloud administrator'] },
  { code: '3D1X2', branch: 'airforce', title: 'Cyber Transport Systems', field: 'it', civ: ['Network technician', 'Network engineer', 'Telecommunications specialist'] },
  { code: '1B4X1', branch: 'airforce', title: 'Cyber Warfare Operations', field: 'it', civ: ['Cybersecurity analyst', 'Penetration tester', 'Incident responder'] },
  { code: '1N0X1', branch: 'airforce', title: 'All Source Intelligence Analyst', field: 'it', civ: ['Intelligence analyst', 'Data analyst', 'Risk analyst'] },
  { code: '1C1X1', branch: 'airforce', title: 'Air Traffic Control', field: 'aviation', civ: ['Air traffic controller (FAA)', 'Airport operations specialist'] },
  { code: '2A5X1', branch: 'airforce', title: 'Airlift/Special Mission Aircraft Maintenance (Crew Chief)', field: 'aviation', civ: ['Aircraft mechanic', 'Aircraft maintenance supervisor'] },
  { code: '2A6X1', branch: 'airforce', title: 'Aerospace Propulsion', field: 'aviation', civ: ['Aircraft engine mechanic', 'Turbine technician'] },
  { code: '2S0X1', branch: 'airforce', title: 'Materiel Management', field: 'transport', civ: ['Inventory specialist', 'Warehouse supervisor', 'Supply chain analyst'] },
  { code: '2T1X1', branch: 'airforce', title: 'Ground Transportation', field: 'transport', civ: ['Truck or bus driver (CDL)', 'Dispatcher', 'Fleet coordinator'] },
  { code: '3E0X1', branch: 'airforce', title: 'Electrical Systems', field: 'trades', civ: ['Electrician', 'Electrical technician'] },
  { code: '3E1X1', branch: 'airforce', title: 'Heating, Ventilation, AC and Refrigeration', field: 'trades', civ: ['HVAC technician', 'Building maintenance technician'] },
  { code: '3E7X1', branch: 'airforce', title: 'Fire Protection', field: 'security', civ: ['Firefighter', 'Fire inspector', 'EMT'] },
  { code: '3F0X1', branch: 'airforce', title: 'Personnel', field: 'business', civ: ['HR specialist', 'Administrative services manager'] },
  { code: '3P0X1', branch: 'airforce', title: 'Security Forces', field: 'security', civ: ['Police officer', 'Security supervisor', 'Corrections officer'] },
  { code: '4N0X1', branch: 'airforce', title: 'Aerospace Medical Service', field: 'health', civ: ['EMT', 'Licensed practical nurse (with school)', 'Medical assistant'] },
  // Marine Corps MOS
  { code: '0311', branch: 'marines', title: 'Rifleman', field: 'security', civ: ['Police officer', 'Corrections officer', 'Security supervisor', 'Operations supervisor'] },
  { code: '0111', branch: 'marines', title: 'Administrative Specialist', field: 'business', civ: ['Administrative assistant', 'HR assistant', 'Office manager'] },
  { code: '0231', branch: 'marines', title: 'Intelligence Specialist', field: 'it', civ: ['Intelligence analyst', 'Data analyst', 'Investigator'] },
  { code: '0621', branch: 'marines', title: 'Field Radio Operator', field: 'it', civ: ['Radio or telecom technician', 'Dispatcher', 'Network technician'] },
  { code: '0651', branch: 'marines', title: 'Cyber Network Operator', field: 'it', civ: ['Network administrator', 'Systems administrator', 'IT support specialist'] },
  { code: '1141', branch: 'marines', title: 'Electrician', field: 'trades', civ: ['Electrician', 'Electrical technician'] },
  { code: '1371', branch: 'marines', title: 'Combat Engineer', field: 'trades', civ: ['Construction supervisor', 'Carpenter', 'Heavy equipment operator'] },
  { code: '3043', branch: 'marines', title: 'Supply Administration and Operations Specialist', field: 'transport', civ: ['Supply chain specialist', 'Inventory control specialist', 'Purchasing agent'] },
  { code: '3521', branch: 'marines', title: 'Automotive Maintenance Technician', field: 'trades', civ: ['Diesel mechanic', 'Automotive technician'] },
  { code: '3531', branch: 'marines', title: 'Motor Vehicle Operator', field: 'transport', civ: ['Truck driver (CDL)', 'Dispatcher'] },
  { code: '5811', branch: 'marines', title: 'Military Police', field: 'security', civ: ['Police officer', 'Detective', 'Security manager'] },
  // Coast Guard ratings
  { code: 'BM', branch: 'coastguard', title: "Boatswain's Mate", field: 'transport', civ: ['Merchant mariner (deck officer track)', 'Port operations', 'Marine safety specialist'] },
  { code: 'MK', branch: 'coastguard', title: 'Machinery Technician', field: 'trades', civ: ['Marine mechanic', 'Diesel technician', 'Power plant operator'] },
  { code: 'ME', branch: 'coastguard', title: 'Maritime Enforcement Specialist', field: 'security', civ: ['Police officer', 'Customs and border officer', 'Security supervisor'] },
  { code: 'HS', branch: 'coastguard', title: 'Health Services Technician', field: 'health', civ: ['EMT', 'Medical assistant', 'Licensed practical nurse (with school)'] },
  { code: 'AMT', branch: 'coastguard', title: 'Aviation Maintenance Technician', field: 'aviation', civ: ['Aircraft mechanic', 'Aviation maintenance inspector'] },
  // Space Force SFSC
  { code: '5S0X1', branch: 'spaceforce', title: 'Space Systems Operations', field: 'it', civ: ['Satellite operator', 'Ground station technician', 'Aerospace operations analyst'] }
];

/* ---------- Resume translator: military terms and civilian wording ----------
   [pattern (regular expression source), replacement, flags, short note]. Applied top to bottom. */
window.NM_RESUME = [
  ['\\bNCOIC\\b', 'supervisor', 'g', 'NCOIC means the enlisted leader in charge'],
  ['\\bOIC\\b', 'manager', 'g', 'OIC means the officer in charge'],
  ['\\bSNCOs?\\b', 'senior supervisor', 'g', 'Senior NCO'],
  ['\\bNCOs\\b', 'supervisors', 'g', ''],
  ['\\bNCO\\b', 'supervisor', 'g', ''],
  ['\\bFirst Sergeant\\b|\\b1SG\\b', 'senior operations manager', 'gi', ''],
  ['\\bSergeant Major\\b', 'senior advisor to executive leadership', 'gi', ''],
  ['\\bPlatoon Sergeant\\b', 'operations supervisor', 'gi', ''],
  ['\\bPlatoon Leader\\b', 'operations manager', 'gi', ''],
  ['\\bSquad Leader\\b', 'team leader', 'gi', ''],
  ['\\bSection Chief\\b', 'section supervisor', 'gi', ''],
  ['\\bCompany Commander\\b', 'director', 'gi', 'A company is usually 100 to 200 people; say the number'],
  ['\\bExecutive Officer\\b|\\bXO\\b', 'deputy director', 'g', ''],
  ['\\bCommanding Officer\\b', 'senior executive', 'gi', ''],
  ['\\bbattalions?\\b', 'organization of 500 to 1,000 people', 'gi', 'Use your real headcount if you know it'],
  ['\\bbrigades?\\b', 'organization of 3,000 to 5,000 people', 'gi', 'Use your real headcount if you know it'],
  ['\\bplatoons?\\b', 'team of 30 to 40', 'gi', 'Use your real headcount if you know it'],
  ['\\bsquads?\\b', 'team of 9 to 13', 'gi', 'Use your real headcount if you know it'],
  ['\\b(?:Soldiers|Marines|Sailors|Airmen|Guardians|troops|service ?members|servicemembers)\\b', 'team members', 'gi', ''],
  ['\\b(?:Soldier|Marine|Sailor|Airman|Guardian)\\b', 'team member', 'g', ''],
  ['\\bPCS(?:ed)?\\b', 'relocation', 'g', ''],
  ['\\b(?:TDY|TAD)\\b', 'business travel', 'g', ''],
  ['\\bdeployments?\\b', 'overseas assignment', 'gi', ''],
  ['\\bdeployed to\\b', 'served overseas in', 'gi', ''],
  ['\\bdeployed\\b', 'served overseas', 'gi', ''],
  ['\\bOPORDs?\\b', 'operations plan', 'g', ''],
  ['\\bAARs?\\b|\\bafter[- ]action reviews?\\b', 'lessons-learned review', 'gi', ''],
  ['\\bSOPs?\\b', 'standard operating procedures', 'g', ''],
  ['\\bFOBs?\\b', 'remote site', 'g', ''],
  ['\\bTOC\\b', 'operations center', 'g', ''],
  ['\\bS-?1\\b|\\bG-?1\\b', 'HR department', 'g', ''],
  ['\\bS-?2\\b|\\bG-?2\\b', 'intelligence and security department', 'g', ''],
  ['\\bS-?3\\b|\\bG-?3\\b', 'operations department', 'g', ''],
  ['\\bS-?4\\b|\\bG-?4\\b', 'logistics department', 'g', ''],
  ['\\bS-?6\\b|\\bG-?6\\b', 'IT and communications department', 'g', ''],
  ['\\bMTOE equipment\\b', 'equipment', 'g', ''],
  ['\\bMTOE\\b', 'equipment inventory', 'g', ''],
  ['\\bhand receipts?\\b', 'equipment accountability records', 'gi', ''],
  ['\\bproperty book\\b', 'asset inventory', 'gi', ''],
  ['\\bPMCS\\b', 'preventive maintenance', 'g', ''],
  ['\\b(?:HMMWVs?|Humvees?)\\b', 'vehicles', 'gi', ''],
  ['\\bMRAPs?\\b', 'armored vehicles', 'g', ''],
  ['\\bconnex(?:es)?\\b', 'shipping containers', 'gi', ''],
  ['\\b(?:NCOERs?|OERs?|EPRs?|FITREPs?)\\b', 'performance evaluations', 'g', ''],
  ['\\bCQ\\b|\\bstaff duty\\b', 'overnight duty supervisor', 'gi', ''],
  ['\\bDFAC\\b|\\bchow hall\\b', 'dining facility', 'gi', ''],
  ['\\bJAG\\b', 'legal office', 'g', ''],
  ['\\bgarrison\\b', 'home base', 'gi', ''],
  ['\\bMOS\\b|\\bAFSC\\b', 'specialty', 'g', ''],
  ['\\bmission[- ]essential\\b', 'critical', 'gi', ''],
  ['\\bmissions\\b', 'projects', 'gi', ''],
  ['\\bmission\\b', 'objective', 'gi', '']
];
