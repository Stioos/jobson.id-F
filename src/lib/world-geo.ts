import { Country, State, City } from "country-state-city";
import { getSuggestedPinForCity } from "./partner-geo-options";

export interface WorldCountry {
  isoCode: string;
  name: string;
  flag: string;
  dialCode: string;
}

function normalizeDialCode(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  return trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
}

export const WORLD_COUNTRIES: WorldCountry[] = Country.getAllCountries().map((c) => ({
  isoCode: c.isoCode,
  name: c.name,
  flag: c.flag,
  dialCode: normalizeDialCode(c.phonecode),
}));

export function findWorldCountryByIso(isoCode?: string): WorldCountry | undefined {
  const norm = (isoCode || "").trim().toUpperCase();
  if (!norm) return undefined;
  return WORLD_COUNTRIES.find((c) => c.isoCode === norm);
}

export function findWorldCountryByName(name?: string): WorldCountry | undefined {
  const norm = (name || "").trim().toLowerCase();
  if (!norm) return undefined;
  return WORLD_COUNTRIES.find((c) => c.name.toLowerCase() === norm);
}

export function findWorldCountryByDialCode(
  dialCode?: string,
  preferredCountryName?: string
): WorldCountry | undefined {
  const normDial = normalizeDialCode(dialCode || "");
  if (!normDial) return undefined;
  if (preferredCountryName) {
    const preferred = findWorldCountryByName(preferredCountryName);
    if (preferred && preferred.dialCode === normDial) return preferred;
  }
  return WORLD_COUNTRIES.find((c) => c.dialCode === normDial);
}

export interface WorldStateOption {
  isoCode: string;
  name: string;
}

export function getStatesForCountry(countryIso?: string): WorldStateOption[] {
  const norm = (countryIso || "").trim().toUpperCase();
  if (!norm) return [];
  return State.getStatesOfCountry(norm).map((s) => ({
    isoCode: s.isoCode,
    name: s.name,
  }));
}

export function getCitiesForCountryAndState(
  countryIso?: string,
  stateName?: string
): string[] {
  const normCountry = (countryIso || "").trim().toUpperCase();
  if (!normCountry) return [];

  const states = State.getStatesOfCountry(normCountry);
  if (states.length === 0) {
    // Countries without subdivisions (e.g. Singapore, Monaco, etc.)
    const all = City.getCitiesOfCountry(normCountry) ?? [];
    return Array.from(new Set(all.map((c) => c.name))).slice(0, 400);
  }

  const normState = (stateName || "").trim().toLowerCase();
  if (!normState) return [];

  const matchedState = states.find((s) => s.name.toLowerCase() === normState);
  if (!matchedState) return [];

  const cities = City.getCitiesOfState(normCountry, matchedState.isoCode) ?? [];
  return Array.from(new Set(cities.map((c) => c.name)));
}

export async function fetchPostalCodeForCity(
  city: string,
  state: string,
  countryName: string,
  countryIso: string
): Promise<string> {
  const trimmedCity = (city || "").trim();
  const iso = (countryIso || "").trim().toUpperCase();
  if (!trimmedCity) return "";

  if (iso === "IN") {
    const localPin = getSuggestedPinForCity(trimmedCity);
    if (localPin) return localPin;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(
        `https://api.postalpincode.in/postoffice/${encodeURIComponent(trimmedCity)}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as Array<{
          Status?: string;
          PostOffice?: Array<{ Pincode?: string; State?: string }>;
        }>;
        const offices = json?.[0]?.PostOffice ?? [];
        const stateMatch = state.trim()
          ? offices.find(
              (o) => (o.State || "").toLowerCase() === state.trim().toLowerCase()
            )
          : undefined;
        const pin = (stateMatch?.Pincode || offices[0]?.Pincode || "").trim();
        if (pin) return pin;
      }
    } catch {
      // fall through to Nominatim
    }
  }

  try {
    const query = [trimmedCity, state.trim(), countryName.trim()]
      .filter(Boolean)
      .join(", ");
    const params = new URLSearchParams({
      q: query,
      format: "json",
      addressdetails: "1",
      limit: "8",
    });
    if (iso) params.set("countrycodes", iso.toLowerCase());

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);
    if (res.ok) {
      const results = (await res.json()) as Array<{ address?: { postcode?: string } }>;
      for (const item of results) {
        const code = item?.address?.postcode?.trim();
        if (code) return code;
      }
    }
  } catch {
    // fall through to coordinate reverse lookup
  }

  // Fallback: reverse-geocode city coordinates from country-state-city
  try {
    if (!iso) return "";
    const states = State.getStatesOfCountry(iso);
    const matchedState = state.trim()
      ? states.find((s) => s.name.toLowerCase() === state.trim().toLowerCase())
      : undefined;
    const pool = matchedState
      ? City.getCitiesOfState(iso, matchedState.isoCode) ?? []
      : City.getCitiesOfCountry(iso) ?? [];
    const cityObj = pool.find(
      (c) => c.name.toLowerCase() === trimmedCity.toLowerCase()
    );
    if (cityObj?.latitude && cityObj?.longitude) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const revRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(
          cityObj.latitude
        )}&lon=${encodeURIComponent(cityObj.longitude)}&format=json&addressdetails=1`,
        { signal: controller.signal, headers: { Accept: "application/json" } }
      );
      clearTimeout(timer);
      if (revRes.ok) {
        const revJson = (await revRes.json()) as { address?: { postcode?: string } };
        const code = revJson?.address?.postcode?.trim();
        if (code) return code;
      }
    }
  } catch {
    // ignore
  }

  return "";
}

export interface PostalLocationResult {
  state: string;
  district: string;
  city: string;
  cities?: string[];
}

function matchBestStateName(countryIso: string, rawState?: string): string {
  const norm = (rawState || "").trim().toLowerCase();
  if (!norm || !countryIso) return rawState?.trim() || "";
  const states = State.getStatesOfCountry(countryIso);
  const exact = states.find(
    (s) =>
      s.name.toLowerCase() === norm ||
      s.name.toLowerCase().replace(/&/g, "and") === norm.replace(/&/g, "and")
  );
  return exact ? exact.name : rawState?.trim() || "";
}

function matchBestIndianDistrict(stateName: string, rawDistrict?: string): string {
  const norm = (rawDistrict || "").trim().toLowerCase();
  if (!norm) return "";
  const list = getDistrictsForIndianState(stateName);
  const exact = list.find((d) => d.toLowerCase() === norm);
  if (exact) return exact;
  const partial = list.find(
    (d) => d.toLowerCase().includes(norm) || norm.includes(d.toLowerCase())
  );
  return partial || rawDistrict?.trim() || "";
}

function matchBestCityName(
  countryIso: string,
  stateName: string,
  candidates: string[]
): string {
  const cities = getCitiesForCountryAndState(countryIso, stateName);
  for (const cand of candidates) {
    const trimmed = (cand || "").trim();
    if (!trimmed) continue;
    const exact = cities.find((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (exact) return exact;
  }
  return candidates.find((c) => (c || "").trim())?.trim() || "";
}

export async function fetchLocationByPostalCode(
  postalCode: string,
  countryName: string,
  countryIso: string
): Promise<PostalLocationResult | null> {
  const trimmedPin = (postalCode || "").trim();
  const iso = (countryIso || "").trim().toUpperCase();
  if (!trimmedPin || !iso) return null;

  // 1. India PIN code lookup via India Post API
  if (iso === "IN" && /^\d{6}$/.test(trimmedPin)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(
        `https://api.postalpincode.in/pincode/${encodeURIComponent(trimmedPin)}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as Array<{
          Status?: string;
          PostOffice?: Array<{
            State?: string;
            District?: string;
            Block?: string;
            Division?: string;
            Name?: string;
          }>;
        }>;
        const offices = json?.[0]?.PostOffice ?? [];
        const primaryPo =
          offices.find((o) =>
            /head post office|sub post office/i.test(
              (o as { BranchType?: string }).BranchType || ""
            )
          ) || offices[0];
        if (primaryPo) {
          const state = matchBestStateName("IN", primaryPo.State);
          const district = matchBestIndianDistrict(state, primaryPo.District);
          const distLower = (primaryPo.District || "").trim().toLowerCase();
          const clean = (s?: string) =>
            (s || "")
              .replace(/\s*\([^)]*\)\s*/g, " ")
              .replace(/\s+(S\.O|B\.O|H\.O|G\.P\.O)\b/gi, "")
              .trim();
          const block =
            primaryPo.Block && primaryPo.Block !== "NA"
              ? primaryPo.Block.trim()
              : "";
          const primaryName = clean(primaryPo.Name);
          const division = (primaryPo.Division || "").trim();

          // Collect all towns/blocks/post-offices under this PIN code
          const pinPlaces = new Set<string>();
          for (const o of offices) {
            const b = o.Block && o.Block !== "NA" ? o.Block.trim() : "";
            const n = clean(o.Name);
            if (b) pinPlaces.add(b);
            if (n) pinPlaces.add(n);
          }

          // Prefer specific town/block/sub-office over district name so city != district
          let city = "";
          if (block && block.toLowerCase() !== distLower) {
            city = block;
          } else if (primaryName && primaryName.toLowerCase() !== distLower) {
            city = primaryName;
          } else if (division && division.toLowerCase() !== distLower) {
            city = division;
          } else {
            city = matchBestCityName("IN", state, [
              block,
              primaryName,
              primaryPo.District || "",
            ]);
          }

          if (state || district || city) {
            return {
              state,
              district,
              city,
              cities: Array.from(pinPlaces).sort((a, b) => a.localeCompare(b)),
            };
          }
        }
      }
    } catch {
      // fall through
    }
  }

  // 2. International ZIP / postal code via Zippopotam.us
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const zipCodeQuery = iso === "GB" ? trimmedPin.split(" ")[0] : trimmedPin;
    const res = await fetch(
      `https://api.zippopotam.us/${iso.toLowerCase()}/${encodeURIComponent(zipCodeQuery)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        places?: Array<{ "place name"?: string; state?: string }>;
      };
      const places = json?.places ?? [];
      const place = places[0];
      if (place) {
        const state = matchBestStateName(iso, place.state);
        const cityNames = Array.from(
          new Set(places.map((p) => (p["place name"] || "").trim()).filter(Boolean))
        );
        const city = matchBestCityName(iso, state, cityNames);
        if (state || city) {
          return {
            state,
            district: iso === "IN" ? matchBestIndianDistrict(state, city) : "",
            city,
            cities: cityNames,
          };
        }
      }
    }
  } catch {
    // fall through to Nominatim
  }

  // 3. Universal fallback via OpenStreetMap Nominatim
  try {
    const params = new URLSearchParams({
      postalcode: trimmedPin,
      format: "json",
      addressdetails: "1",
      limit: "3",
      countrycodes: iso.toLowerCase(),
    });
    if (countryName.trim()) params.set("country", countryName.trim());
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);
    if (res.ok) {
      const results = (await res.json()) as Array<{
        address?: {
          state?: string;
          region?: string;
          state_district?: string;
          county?: string;
          city?: string;
          town?: string;
          village?: string;
          suburb?: string;
        };
      }>;
      const addr = results?.[0]?.address;
      if (addr) {
        const state = matchBestStateName(iso, addr.state || addr.region || "");
        const rawDistrict = addr.state_district || addr.county || "";
        const district = iso === "IN" ? matchBestIndianDistrict(state, rawDistrict) : "";
        const surrounding = Array.from(
          new Set(
            results
              .flatMap((r) => [
                r.address?.city || "",
                r.address?.town || "",
                r.address?.village || "",
                r.address?.suburb || "",
              ])
              .map((s) => s.trim())
              .filter(Boolean)
          )
        );
        const city = matchBestCityName(iso, state, surrounding);
        if (state || district || city) {
          return { state, district, city, cities: surrounding };
        }
      }
    }
  } catch {
    // ignore
  }

  return null;
}

export const INDIA_DISTRICTS_BY_STATE: Record<string, string[]> = {
  "Andaman and Nicobar Islands": ["Nicobar", "North and Middle Andaman", "South Andaman"],
  "Andhra Pradesh": [
    "Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu", "Annamayya", "Bapatla",
    "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur",
    "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu", "Parvathipuram Manyam",
    "Prakasam", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai", "Srikakulam",
    "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa",
  ],
  "Arunachal Pradesh": [
    "Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kamle",
    "Kra Daadi", "Kurung Kumey", "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley",
    "Lower Siang", "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare",
    "Shi Yomi", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri",
    "West Kameng", "West Siang",
  ],
  "Assam": [
    "Bajali", "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo",
    "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara",
    "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan",
    "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon",
    "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar",
    "Tamulpur", "Tinsukia", "Udalguri", "West Karbi Anglong",
  ],
  "Bihar": [
    "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur",
    "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad",
    "Kaimur", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura",
    "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia",
    "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi",
    "Siwan", "Supaul", "Vaishali", "West Champaran",
  ],
  "Chandigarh": ["Chandigarh"],
  "Chhattisgarh": [
    "Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur",
    "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi",
    "Janjgir-Champa", "Jashpur", "Kabirdham", "Kanker", "Khairagarh-Chhuikhadan-Gandai",
    "Kondagaon", "Korba", "Korea", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur",
    "Mohla-Manpur-Ambagarh Chowki", "Mungeli", "Narayanpur", "Raigarh", "Raipur",
    "Rajnandgaon", "Sakti", "Sarangarh-Bilaigarh", "Sukma", "Surajpur", "Surguja",
  ],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
  "Delhi": [
    "Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi",
    "North West Delhi", "Shahdara", "South Delhi", "South East Delhi",
    "South West Delhi", "West Delhi",
  ],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": [
    "Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar",
    "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar",
    "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana",
    "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot",
    "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad",
  ],
  "Haryana": [
    "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram",
    "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh",
    "Nuh", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat",
    "Yamunanagar",
  ],
  "Himachal Pradesh": [
    "Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti",
    "Mandi", "Shimla", "Sirmaur", "Solan", "Una",
  ],
  "Jammu and Kashmir": [
    "Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu",
    "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri",
    "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur",
  ],
  "Jharkhand": [
    "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa",
    "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma",
    "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj",
    "Seraikela Kharsawan", "Simdega", "West Singhbhum",
  ],
  "Karnataka": [
    "Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar",
    "Chamarajanagar", "Chikkaballapura", "Chikkamagaluru", "Chitradurga",
    "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri",
    "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur",
    "Ramanagara", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada",
    "Vijayanagara", "Vijayapura", "Yadgir",
  ],
  "Kerala": [
    "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam",
    "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram",
    "Thrissur", "Wayanad",
  ],
  "Ladakh": ["Kargil", "Leh"],
  "Lakshadweep": ["Lakshadweep"],
  "Madhya Pradesh": [
    "Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul",
    "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia",
    "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Hoshangabad", "Indore",
    "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Maihar", "Mandla",
    "Mandsaur", "Mauganj", "Morena", "Narsinghpur", "Neemuch", "Niwari", "Pandhurna",
    "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore",
    "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli",
    "Tikamgarh", "Ujjain", "Umaria", "Vidisha",
  ],
  "Maharashtra": [
    "Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara", "Buldhana",
    "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna",
    "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded",
    "Nandurbar", "Nashik", "Osmanabad", "Palghar", "Parbhani", "Pune", "Raigad",
    "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha",
    "Washim", "Yavatmal",
  ],
  "Manipur": [
    "Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam",
    "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong",
    "Tengnoupal", "Thoubal", "Ukhrul",
  ],
  "Meghalaya": [
    "East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "Eastern West Khasi Hills",
    "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills",
    "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills",
  ],
  "Mizoram": [
    "Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei",
    "Mamit", "Saiha", "Saitual", "Serchhip",
  ],
  "Nagaland": [
    "Chümoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon",
    "Niuland", "Noklak", "Peren", "Phek", "Shamator", "Tseminyü", "Tuensang",
    "Wokha", "Zunheboto",
  ],
  "Odisha": [
    "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack",
    "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur",
    "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha",
    "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada",
    "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh",
  ],
  "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"],
  "Punjab": [
    "Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka",
    "Ferozepur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana",
    "Malerkotla", "Mansa", "Moga", "Pathankot", "Patiala", "Rupnagar",
    "Sahibzada Ajit Singh Nagar", "Sangrur", "Shaheed Bhagat Singh Nagar",
    "Sri Muktsar Sahib", "Tarn Taran",
  ],
  "Rajasthan": [
    "Ajmer", "Alwar", "Anupgarh", "Balotra", "Banswara", "Baran", "Barmer", "Beawar",
    "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa",
    "Deeg", "Dholpur", "Didwana-Kuchaman", "Dudu", "Dungarpur", "Gangapur City",
    "Hanumangarh", "Jaipur", "Jaipur Rural", "Jaisalmer", "Jalore", "Jhalawar",
    "Jhunjhunu", "Jodhpur", "Jodhpur Rural", "Karauli", "Kekri", "Khairthal-Tijara",
    "Kota", "Kotputli-Behror", "Nagaur", "Neem Ka Thana", "Pali", "Phalodi",
    "Pratapgarh", "Rajsamand", "Salumbar", "Sanchore", "Sawai Madhopur", "Shahpura",
    "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur",
  ],
  "Sikkim": ["Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"],
  "Tamil Nadu": [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri",
    "Dindigul", "Erode", "Kallakurichi", "Kancheepuram", "Kanniyakumari", "Karur",
    "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal",
    "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem",
    "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli",
    "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai",
    "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar",
  ],
  "Telangana": [
    "Adilabad", "Bhadradri Kothagudem", "Hanumakonda", "Hyderabad", "Jagtial",
    "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy",
    "Karimnagar", "Khammam", "Kumuram Bheem Asifabad", "Mahabubabad",
    "Mahabubnagar", "Mancherial", "Medak", "Medchal–Malkajgiri", "Mulugu",
    "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli",
    "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet", "Suryapet",
    "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri",
  ],
  "Tripura": [
    "Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura",
    "Unakoti", "West Tripura",
  ],
  "Uttar Pradesh": [
    "Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya",
    "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki",
    "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli",
    "Chitrakoot", "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad",
    "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur",
    "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj",
    "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kheri", "Kushinagar",
    "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau",
    "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh",
    "Prayagraj", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar",
    "Shahjahanpur", "Shamli", "Shrawasti", "Siddharthnagar", "Sitapur", "Sonbhadra",
    "Sultanpur", "Unnao", "Varanasi",
  ],
  "Uttarakhand": [
    "Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar",
    "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal",
    "Udham Singh Nagar", "Uttarkashi",
  ],
  "West Bengal": [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur",
    "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong",
    "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas",
    "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur",
    "Purulia", "South 24 Parganas", "Uttar Dinajpur",
  ],
};

export function getDistrictsForIndianState(stateName?: string): string[] {
  const norm = (stateName || "").trim().toLowerCase();
  if (!norm) return [];
  const exact = Object.entries(INDIA_DISTRICTS_BY_STATE).find(
    ([k]) => k.toLowerCase() === norm || k.toLowerCase().replace("&", "and") === norm.replace("&", "and")
  );
  return exact ? exact[1] : [];
}

export interface DistrictPlacesResult {
  places: string[];
  pinByPlace: Record<string, string>;
}

export async function fetchCitiesForIndianDistrictWithPins(
  district: string,
  state: string
): Promise<DistrictPlacesResult> {
  const trimmedDist = (district || "").trim();
  const trimmedState = (state || "").trim();
  if (!trimmedDist) return { places: [], pinByPlace: {} };

  const matchedStateObj = trimmedState
    ? State.getStatesOfCountry("IN").find(
        (s) =>
          s.name.toLowerCase() === trimmedState.toLowerCase() ||
          s.name.toLowerCase().replace(/&/g, "and") ===
            trimmedState.toLowerCase().replace(/&/g, "and")
      )
    : undefined;
  const stateCityObjs = matchedStateObj
    ? City.getCitiesOfState("IN", matchedStateObj.isoCode) ?? []
    : [];
  const stateCities = Array.from(new Set(stateCityObjs.map((c) => c.name)));
  const normDist = trimmedDist.toLowerCase();
  const results = new Set<string>();
  const pinByPlace: Record<string, string> = {};
  const seedTowns = new Set<string>([trimmedDist]);

  for (const c of stateCities) {
    if (c.toLowerCase() === normDist) results.add(c);
  }

  // 1. Find all cities/towns inside the district bounding box
  try {
    const q = [`${trimmedDist} district`, trimmedState, "India"].filter(Boolean).join(", ");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`,
      { signal: controller.signal, headers: { Accept: "application/json" } }
    );
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as Array<{
        boundingbox?: [string, string, string, string];
      }>;
      const bb = json?.[0]?.boundingbox;
      if (bb && bb.length === 4 && stateCityObjs.length > 0) {
        const [south, north, west, east] = bb.map(Number);
        for (const c of stateCityObjs) {
          const lat = Number(c.latitude);
          const lon = Number(c.longitude);
          if (
            Number.isFinite(lat) &&
            Number.isFinite(lon) &&
            lat >= south &&
            lat <= north &&
            lon >= west &&
            lon <= east
          ) {
            results.add(c.name);
            seedTowns.add(c.name);
          }
        }
      }
    }
  } catch {
    // ignore network failure
  }

  // 2. Query India Post for the district + seed towns inside the district in parallel
  const queryTerms = Array.from(seedTowns).slice(0, 12);
  await Promise.all(
    queryTerms.map(async (term) => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4500);
        const res = await fetch(
          `https://api.postalpincode.in/postoffice/${encodeURIComponent(term)}`,
          { signal: controller.signal }
        );
        clearTimeout(timer);
        if (!res.ok) return;
        const json = (await res.json()) as Array<{
          PostOffice?: Array<{
            Name?: string;
            Block?: string;
            District?: string;
            State?: string;
            Pincode?: string;
          }>;
        }>;
        const offices = json?.[0]?.PostOffice ?? [];
        for (const po of offices) {
          const poDist = (po.District || "").trim().toLowerCase();
          const poState = (po.State || "").trim().toLowerCase();
          if (
            trimmedState &&
            poState &&
            poState.replace(/&/g, "and") !==
              trimmedState.toLowerCase().replace(/&/g, "and")
          ) {
            continue;
          }
          if (poDist && !poDist.includes(normDist) && !normDist.includes(poDist)) {
            continue;
          }
          const block = po.Block && po.Block !== "NA" ? po.Block.trim() : "";
          const cleanName = (po.Name || "")
            .replace(/\s*\([^)]*\)\s*/g, " ")
            .replace(/\s+(S\.O|B\.O|H\.O|G\.P\.O)\b/gi, "")
            .trim();
          const pin = (po.Pincode || "").trim();
          if (block) {
            results.add(block);
            if (pin && !pinByPlace[block.toLowerCase()]) pinByPlace[block.toLowerCase()] = pin;
          }
          if (cleanName) {
            results.add(cleanName);
            if (pin && !pinByPlace[cleanName.toLowerCase()]) {
              pinByPlace[cleanName.toLowerCase()] = pin;
            }
          }
        }
      } catch {
        // ignore network failure
      }
    })
  );

  const places =
    results.size > 0
      ? Array.from(results).sort((a, b) => a.localeCompare(b))
      : stateCities;
  return { places, pinByPlace };
}

export async function fetchCitiesForIndianDistrict(
  district: string,
  state: string
): Promise<string[]> {
  const { places } = await fetchCitiesForIndianDistrictWithPins(district, state);
  return places;
}
