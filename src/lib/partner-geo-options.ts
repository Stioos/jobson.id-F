export const INDIAN_STATES: string[] = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Chandigarh",
  "Other / International",
];

export const DISTRICTS_BY_STATE: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada (NTR)", "Guntur", "Tirupati", "Kakinada", "Kurnool", "Nellore", "Anantapur"],
  Assam: ["Kamrup Metropolitan (Guwahati)", "Dibrugarh", "Jorhat", "Silchar (Cachar)", "Tezpur (Sonitpur)"],
  Bihar: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia"],
  Chandigarh: ["Chandigarh"],
  Chhattisgarh: ["Raipur", "Durg", "Bilaspur", "Korba", "Rajnandgaon"],
  Delhi: ["Central Delhi", "New Delhi", "South Delhi", "East Delhi", "North Delhi", "West Delhi", "South West Delhi"],
  Goa: ["North Goa", "South Goa"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar", "Jamnagar"],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar", "Karnal", "Rohtak"],
  "Himachal Pradesh": ["Shimla", "Kangra", "Solan", "Mandi", "Kullu"],
  "Jammu & Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur"],
  Jharkhand: ["Ranchi", "East Singhbhum (Jamshedpur)", "Dhanbad", "Bokaro", "Hazaribagh"],
  Karnataka: ["Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Dakshina Kannada (Mangaluru)", "Hubballi-Dharwad", "Belagavi", "Kalaburagi", "Tumakuru"],
  Kerala: ["Ernakulam (Kochi)", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kottayam", "Kannur", "Kollam"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar"],
  Maharashtra: ["Mumbai City", "Mumbai Suburban", "Pune", "Nagpur", "Thane", "Nashik", "Chhatrapati Sambhajinagar", "Kolhapur"],
  Odisha: ["Khordha (Bhubaneswar)", "Cuttack", "Sundargarh (Rourkela)", "Sambalpur", "Puri", "Ganjam (Berhampur)"],
  Puducherry: ["Puducherry", "Karaikal"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "SAS Nagar (Mohali)", "Bathinda"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore", "Erode", "Thanjavur", "Chengalpattu", "Kancheepuram"],
  Telangana: ["Hyderabad", "Rangareddy", "Medchal-Malkajgiri", "Warangal", "Karimnagar", "Nizamabad", "Khammam"],
  "Uttar Pradesh": ["Lucknow", "Gautam Buddha Nagar (Noida)", "Ghaziabad", "Kanpur Nagar", "Varanasi", "Agra", "Prayagraj", "Meerut"],
  Uttarakhand: ["Dehradun", "Haridwar", "Nainital (Haldwani)", "Udham Singh Nagar", "Roorkee"],
  "West Bengal": ["Kolkata", "North 24 Parganas", "South 24 Parganas", "Howrah", "Darjeeling (Siliguri)", "Paschim Bardhaman (Durgapur)", "Hooghly"],
};

export const CITIES_BY_STATE: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Kakinada", "Nellore"],
  Delhi: ["New Delhi", "Dwarka", "Rohini", "Saket"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Karnal"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi", "Tumakuru"],
  Kerala: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kottayam"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Thane", "Navi Mumbai", "Nashik"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela"],
  Punjab: ["Chandigarh", "Mohali", "Ludhiana", "Amritsar", "Jalandhar"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Vellore", "Erode"],
  Telangana: ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad"],
  "Uttar Pradesh": ["Noida", "Lucknow", "Ghaziabad", "Kanpur", "Varanasi", "Agra", "Prayagraj"],
  Uttarakhand: ["Dehradun", "Haridwar", "Haldwani"],
  "West Bengal": ["Kolkata", "Siliguri", "Durgapur", "Howrah"],
};

export const SUGGESTED_PINS_BY_CITY: Record<string, string> = {
  Chennai: "600001-600119",
  Coimbatore: "641001-641045",
  Madurai: "625001-625020",
  Bengaluru: "560001-560103",
  Mysuru: "570001-570030",
  Hyderabad: "500001-500090",
  Mumbai: "400001-400104",
  Pune: "411001-411062",
  Nagpur: "440001-440037",
  "New Delhi": "110001-110096",
  Gurugram: "122001-122018",
  Noida: "201301-201310",
  Kolkata: "700001-700156",
  Ahmedabad: "380001-380063",
  Surat: "395001-395017",
  Kochi: "682001-682042",
  Jaipur: "302001-302039",
  Lucknow: "226001-226031",
  Indore: "452001-452020",
  Bhubaneswar: "751001-751030",
  Visakhapatnam: "530001-530048",
};

export function getDistrictsForState(stateName: string): string[] {
  const norm = stateName.trim().toLowerCase();
  const key = Object.keys(DISTRICTS_BY_STATE).find((k) => k.toLowerCase() === norm);
  return key ? DISTRICTS_BY_STATE[key] : [];
}

export function getCitiesForState(stateName: string): string[] {
  const norm = stateName.trim().toLowerCase();
  const key = Object.keys(CITIES_BY_STATE).find((k) => k.toLowerCase() === norm);
  return key ? CITIES_BY_STATE[key] : [];
}

export function getSuggestedPinForCity(cityName: string): string | null {
  const norm = cityName.trim().toLowerCase();
  const key = Object.keys(SUGGESTED_PINS_BY_CITY).find((k) => k.toLowerCase() === norm);
  return key ? SUGGESTED_PINS_BY_CITY[key] : null;
}

const SINGLE_PIN_RE = /^[1-9][0-9]{5}$/;
const RANGE_PIN_RE = /^([1-9][0-9]{5})\s*[-–]\s*([1-9][0-9]{5})$/;

/**
 * Validate Target PIN Codes: accepts single 6-digit Indian PINs (`641001`),
 * comma-separated lists (`641001, 641002`), or 6-digit ranges (`641001-641014`),
 * rejecting malformed codes and duplicate tokens.
 */
export function validatePinCodesInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const tokens = trimmed
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;

  const seen = new Set<string>();
  for (const token of tokens) {
    const norm = token.replace(/\s+/g, "");
    if (seen.has(norm)) {
      return `Duplicate PIN entry "${token}" detected. Please remove duplicates.`;
    }
    seen.add(norm);

    const rangeMatch = RANGE_PIN_RE.exec(token);
    if (rangeMatch) {
      if (Number(rangeMatch[2]) < Number(rangeMatch[1])) {
        return `Invalid PIN range "${token}": ending PIN must be >= starting PIN.`;
      }
      continue;
    }
    if (!SINGLE_PIN_RE.test(token)) {
      return `Invalid PIN "${token}". Use 6-digit format (e.g. 641001 or 641001-641014).`;
    }
  }
  return null;
}
