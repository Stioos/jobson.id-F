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
  "Andhra Pradesh": [
    "Alluri Sitharama Raju", "Anakapalli", "Ananthapuramu", "Annamayya", "Bapatla",
    "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur",
    "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR (Vijayawada)", "Palnadu",
    "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai",
    "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR (Kadapa)",
  ],
  "Arunachal Pradesh": [
    "Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Itanagar Capital Complex",
    "Kamle", "Kra Daadi", "Kurung Kumey", "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley",
    "Lower Siang", "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare", "Shi Yomi",
    "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang",
  ],
  Assam: [
    "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar (Silchar)", "Charaideo", "Chirang",
    "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara", "Golaghat",
    "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan (Guwahati)", "Karbi Anglong",
    "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari",
    "Sivasagar", "Sonitpur (Tezpur)", "South Salmara-Mankachar", "Tamulpur", "Tinsukia",
    "Udalguri", "West Karbi Anglong",
  ],
  Bihar: [
    "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar",
    "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur",
    "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger",
    "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur",
    "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran",
  ],
  Chandigarh: ["Chandigarh"],
  Chhattisgarh: [
    "Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur",
    "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa",
    "Jashpur", "Kabirdham", "Kanker", "Khairagarh-Chhuikhadan-Gandai", "Kondagaon", "Korba",
    "Korea", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur", "Mohla-Manpur-Ambagarh Chowki",
    "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sakti", "Sarangarh-Bilaigarh",
    "Sukma", "Surajpur", "Surguja",
  ],
  Delhi: [
    "Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi",
    "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi",
  ],
  Goa: ["North Goa", "South Goa"],
  Gujarat: [
    "Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad",
    "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath",
    "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada",
    "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat",
    "Surendranagar", "Tapi", "Vadodara", "Valsad",
  ],
  Haryana: [
    "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar",
    "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal",
    "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar",
  ],
  "Himachal Pradesh": [
    "Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti",
    "Mandi", "Shimla", "Sirmaur", "Solan", "Una",
  ],
  "Jammu & Kashmir": [
    "Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua",
    "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi",
    "Samba", "Shopian", "Srinagar", "Udhampur",
  ],
  Jharkhand: [
    "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum (Jamshedpur)",
    "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma",
    "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj",
    "Seraikela Kharsawan", "Simdega", "West Singhbhum",
  ],
  Karnataka: [
    "Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar",
    "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga",
    "Dakshina Kannada (Mangaluru)", "Davanagere", "Dharwad (Hubballi-Dharwad)", "Gadag",
    "Hassan", "Haveri", "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru",
    "Raichur", "Ramanagara", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada",
    "Vijayanagara", "Vijayapura", "Yadgir",
  ],
  Kerala: [
    "Alappuzha", "Ernakulam (Kochi)", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam",
    "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad",
  ],
  Ladakh: ["Kargil", "Leh"],
  "Madhya Pradesh": [
    "Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind",
    "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar",
    "Dindori", "Guna", "Gwalior", "Harda", "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa",
    "Khargone", "Maihar", "Mandla", "Mandsaur", "Mauganj", "Morena", "Narmadapuram", "Narsinghpur",
    "Neemuch", "Niwari", "Pandhurna", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar",
    "Satna", "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi",
    "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha",
  ],
  Maharashtra: [
    "Ahilyanagar", "Akola", "Amravati", "Beed", "Bhandara", "Buldhana", "Chandrapur",
    "Chhatrapati Sambhajinagar", "Dharashiv", "Dhule", "Gadchiroli", "Gondia", "Hingoli",
    "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur",
    "Nanded", "Nandurbar", "Nashik", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri",
    "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal",
  ],
  Manipur: [
    "Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam",
    "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong",
    "Tengnoupal", "Thoubal", "Ukhrul",
  ],
  Meghalaya: [
    "East Garo Hills", "East Jaintia Hills", "East Khasi Hills (Shillong)",
    "Eastern West Khasi Hills", "North Garo Hills", "Ri Bhoi", "South Garo Hills",
    "South West Garo Hills", "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills",
  ],
  Mizoram: [
    "Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei",
    "Mamit", "Saiha", "Saitual", "Serchhip",
  ],
  Nagaland: [
    "Chümoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon",
    "Niuland", "Noklak", "Peren", "Phek", "Shamator", "Tseminyü", "Tuensang", "Wokha", "Zunheboto",
  ],
  Odisha: [
    "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh",
    "Dhenkanal", "Gajapati", "Ganjam (Berhampur)", "Jagatsinghpur", "Jajpur", "Jharsuguda",
    "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha (Bhubaneswar)", "Koraput",
    "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada",
    "Sambalpur", "Subarnapur", "Sundargarh (Rourkela)",
  ],
  Puducherry: ["Karaikal", "Mahe", "Puducherry", "Yanam"],
  Punjab: [
    "Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Ferozepur",
    "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Malerkotla", "Mansa",
    "Moga", "Pathankot", "Patiala", "Rupnagar", "SAS Nagar (Mohali)", "Sangrur",
    "Shaheed Bhagat Singh Nagar", "Sri Muktsar Sahib", "Tarn Taran",
  ],
  Rajasthan: [
    "Ajmer", "Alwar", "Anupgarh", "Balotra", "Banswara", "Baran", "Barmer", "Beawar",
    "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Deeg",
    "Dholpur", "Didwana-Kuchaman", "Dudu", "Dungarpur", "Gangapur City", "Hanumangarh",
    "Jaipur", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Karauli", "Kekri",
    "Khairthal-Tijara", "Kota", "Kotputli-Behror", "Nagaur", "Neem Ka Thana", "Pali", "Phalodi",
    "Pratapgarh", "Rajsamand", "Salumbar", "Sanchore", "Sawai Madhopur", "Shahpura", "Sikar",
    "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur",
  ],
  Sikkim: ["Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"],
  "Tamil Nadu": [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul",
    "Erode", "Kallakurichi", "Kancheepuram", "Kanniyakumari", "Karur", "Krishnagiri", "Madurai",
    "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
    "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni",
    "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur",
    "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar",
  ],
  Telangana: [
    "Adilabad", "Bhadradri Kothagudem", "Hanumakonda", "Hyderabad", "Jagtial", "Jangaon",
    "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam",
    "Kumuram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak",
    "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal",
    "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet",
    "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri",
  ],
  Tripura: [
    "Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura (Agartala)",
  ],
  "Uttar Pradesh": [
    "Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya", "Azamgarh",
    "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti",
    "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah",
    "Etawah", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar (Noida)", "Ghaziabad",
    "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun",
    "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi",
    "Kushinagar", "Lakhimpur Kheri", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri",
    "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh",
    "Prayagraj", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur",
    "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi",
  ],
  Uttarakhand: [
    "Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital (Haldwani)",
    "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar", "Uttarkashi",
  ],
  "West Bengal": [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling (Siliguri)",
    "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda",
    "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman (Durgapur)", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur",
  ],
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
  Vijayawada: "520001-520015",
  Guntur: "522001-522007",
  Tirupati: "517501-517507",
  Kakinada: "533001-533005",
  Nellore: "524001-524004",
  Kurnool: "518001-518004",
  Anantapur: "515001-515004",
  Rayadurg: "515865",
  Guntakal: "515801",
  Tadipatri: "515411",
  Gooty: "515401",
  Kadapa: "516001-516004",
  Rajamahendravaram: "533101-533107",
  Eluru: "534001-534007",
  Ongole: "523001-523002",
  Srikakulam: "532001",
  Vizianagaram: "535001-535003",
  Bhimavaram: "534201-534204",
  Nandyal: "518501-518502",
  Madanapalle: "517325",
  Proddatur: "516360",
  Tenali: "522201-522202",
  Mangalagiri: "522503",
  Srikalahasti: "517644",
  Gudur: "524101",
  Puttur: "517583",
};

export function getDistrictsForState(stateName: string): string[] {
  const norm = stateName.trim().toLowerCase();
  const key = Object.keys(DISTRICTS_BY_STATE).find((k) => k.toLowerCase() === norm);
  return key ? DISTRICTS_BY_STATE[key] : [];
}

export const CITIES_BY_DISTRICT: Record<string, string[]> = {
  // Andhra Pradesh
  Tirupati: ["Tirupati", "Srikalahasti", "Gudur", "Puttur", "Sullurpeta", "Naidupeta", "Venkatagiri"],
  "NTR (Vijayawada)": ["Vijayawada", "Nandigama", "Jaggayyapeta", "Tiruvuru", "Mylavaram"],
  Visakhapatnam: ["Visakhapatnam", "Bheemunipatnam", "Gajuwaka"],
  Guntur: ["Guntur", "Tenali", "Mangalagiri", "Tadepalle", "Ponnur"],
  Kakinada: ["Kakinada", "Samalkot", "Peddapuram", "Tuni", "Pithapuram"],
  Ananthapuramu: ["Anantapur", "Guntakal", "Tadipatri", "Gooty", "Rayadurg"],
  Chittoor: ["Chittoor", "Nagari", "Palamaner", "Kuppam"],
  "Sri Potti Sriramulu Nellore": ["Nellore", "Kavali", "Atmakur", "Kandukur"],
  Kurnool: ["Kurnool", "Adoni", "Yemmiganur"],
  Nandyal: ["Nandyal", "Dhone", "Allagadda", "Atmakur"],
  "East Godavari": ["Rajamahendravaram", "Kovvur", "Nidadavole"],
  "West Godavari": ["Bhimavaram", "Tadepalligudem", "Tanuku", "Narasapuram", "Palakollu"],
  "YSR (Kadapa)": ["Kadapa", "Proddatur", "Jammalamadugu", "Pulivendula"],
  Annamayya: ["Rayachoti", "Madanapalle", "Rajampet"],
  Prakasam: ["Ongole", "Markapur", "Giddalur", "Kanigiri"],
  Srikakulam: ["Srikakulam", "Amadalavalasa", "Ichchapuram", "Palasa"],
  Vizianagaram: ["Vizianagaram", "Bobbili", "Cheepurupalli"],
  Eluru: ["Eluru", "Jangareddygudem", "Nuzvid"],
  // Tamil Nadu
  Chennai: ["Chennai", "Guindy", "Tambaram", "Ambattur", "Adyar", "Velachery"],
  Coimbatore: ["Coimbatore", "Pollachi", "Mettupalayam", "Valparai", "Sulur"],
  Madurai: ["Madurai", "Melur", "Thirumangalam", "Usilampatti"],
  Tiruchirappalli: ["Tiruchirappalli", "Srirangam", "Lalgudi", "Manapparai", "Thuraiyur"],
  Salem: ["Salem", "Mettur", "Attur", "Omalur", "Edappadi"],
  Vellore: ["Vellore", "Katpadi", "Gudiyatham", "Pernambut"],
  Erode: ["Erode", "Gobichettipalayam", "Sathyamangalam", "Bhavani", "Perundurai"],
  Chengalpattu: ["Chengalpattu", "Tambaram", "Pallavaram", "Mahabalipuram", "Maraimalai Nagar"],
  Kancheepuram: ["Kancheepuram", "Sriperumbudur", "Walajabad"],
  // Karnataka
  "Bengaluru Urban": ["Bengaluru", "Yelahanka", "Electronic City", "Whitefield", "Kengeri"],
  "Bengaluru Rural": ["Devanahalli", "Doddaballapura", "Hoskote", "Nelamangala"],
  Mysuru: ["Mysuru", "Nanjangud", "Hunsur", "T. Narasipura"],
  "Dakshina Kannada (Mangaluru)": ["Mangaluru", "Bantwal", "Puttur", "Sullia"],
  "Dharwad (Hubballi-Dharwad)": ["Hubballi", "Dharwad", "Kalghatgi"],
  // Telangana
  Hyderabad: ["Hyderabad", "Secunderabad", "Madhapur", "Gachibowli", "Banjara Hills"],
  Rangareddy: ["Shamshabad", "Rajendranagar", "Ibrahimpatnam", "Shadnagar"],
  "Medchal-Malkajgiri": ["Kompally", "Uppal", "Malkajgiri", "Kukatpally", "Medchal"],
  // Maharashtra
  "Mumbai City": ["Mumbai", "Colaba", "Dadar", "Worli", "Byculla"],
  "Mumbai Suburban": ["Andheri", "Bandra", "Borivali", "Kurla", "Powai"],
  Pune: ["Pune", "Pimpri-Chinchwad", "Hinjewadi", "Baramati", "Lonavala"],
  Nagpur: ["Nagpur", "Kamptee", "Hingna", "Katol"],
  Thane: ["Thane", "Navi Mumbai", "Kalyan-Dombivli", "Bhiwandi", "Ulhasnagar"],
  // Delhi NCR / UP / Haryana
  "Gautam Buddha Nagar (Noida)": ["Noida", "Greater Noida", "Dadri", "Jewar"],
  Gurugram: ["Gurugram", "Sohna", "Manesar", "Pataudi"],
  Faridabad: ["Faridabad", "Ballabgarh"],
  Lucknow: ["Lucknow", "Mohanlalganj", "Malihabad"],
  // Others
  Ahmedabad: ["Ahmedabad", "Sanand", "Dholka", "Bavla"],
  Surat: ["Surat", "Bardoli", "Kamrej", "Hazira"],
  "Ernakulam (Kochi)": ["Kochi", "Aluva", "Kakkanad", "Angamaly", "Perumbavoor"],
  Thiruvananthapuram: ["Thiruvananthapuram", "Neyyattinkara", "Attingal", "Varkala"],
  Jaipur: ["Jaipur", "Chomu", "Kotputli", "Shahpura"],
  Kolkata: ["Kolkata", "Salt Lake", "New Town", "Behala"],
  "Khordha (Bhubaneswar)": ["Bhubaneswar", "Khordha", "Jatni"],
};

export function getCitiesForDistrict(districtName: string): string[] {
  const trimmed = districtName.trim();
  if (!trimmed) return [];
  const norm = trimmed.toLowerCase();
  const key = Object.keys(CITIES_BY_DISTRICT).find((k) => k.toLowerCase() === norm);
  if (key) return CITIES_BY_DISTRICT[key];
  const parenMatch = /\(([^)]+)\)/.exec(trimmed);
  const cleaned = trimmed.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  const fallback = parenMatch ? [parenMatch[1].trim(), cleaned] : [cleaned];
  return Array.from(new Set(fallback.filter(Boolean)));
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

const CITY_TO_STATE_DISTRICT: Record<string, { state: string; district: string }> = {
  Chennai: { state: "Tamil Nadu", district: "Chennai" },
  Coimbatore: { state: "Tamil Nadu", district: "Coimbatore" },
  Madurai: { state: "Tamil Nadu", district: "Madurai" },
  Bengaluru: { state: "Karnataka", district: "Bengaluru Urban" },
  Mysuru: { state: "Karnataka", district: "Mysuru" },
  Hyderabad: { state: "Telangana", district: "Hyderabad" },
  Mumbai: { state: "Maharashtra", district: "Mumbai City" },
  Pune: { state: "Maharashtra", district: "Pune" },
  Nagpur: { state: "Maharashtra", district: "Nagpur" },
  "New Delhi": { state: "Delhi", district: "New Delhi" },
  Gurugram: { state: "Haryana", district: "Gurugram" },
  Noida: { state: "Uttar Pradesh", district: "Gautam Buddha Nagar (Noida)" },
  Kolkata: { state: "West Bengal", district: "Kolkata" },
  Ahmedabad: { state: "Gujarat", district: "Ahmedabad" },
  Surat: { state: "Gujarat", district: "Surat" },
  Kochi: { state: "Kerala", district: "Ernakulam (Kochi)" },
  Jaipur: { state: "Rajasthan", district: "Jaipur" },
  Lucknow: { state: "Uttar Pradesh", district: "Lucknow" },
  Indore: { state: "Madhya Pradesh", district: "Indore" },
  Bhubaneswar: { state: "Odisha", district: "Khordha (Bhubaneswar)" },
  Visakhapatnam: { state: "Andhra Pradesh", district: "Visakhapatnam" },
};

export function lookupPinLocation(pin: string): { state: string; district: string; city: string } | null {
  const num = Number(pin);
  if (!Number.isInteger(num) || pin.length !== 6) return null;
  for (const [city, range] of Object.entries(SUGGESTED_PINS_BY_CITY)) {
    const [startStr, endStr] = range.split("-");
    const start = Number(startStr);
    const end = Number(endStr ?? startStr);
    if (num >= start && num <= end) {
      const meta = CITY_TO_STATE_DISTRICT[city];
      if (meta) return { state: meta.state, district: meta.district, city };
    }
  }
  return null;
}

export function matchCanonicalState(rawState: string): string {
  const norm = rawState.trim().toLowerCase();
  if (!norm) return "";
  return INDIAN_STATES.find((s) => s.toLowerCase() === norm) ?? rawState.trim();
}

const DISTRICT_ALIASES: Record<string, string> = {
  anantapur: "Ananthapuramu",
  kadapa: "YSR (Kadapa)",
  ysr: "YSR (Kadapa)",
  nellore: "Sri Potti Sriramulu Nellore",
  vijayawada: "NTR (Vijayawada)",
  ntr: "NTR (Vijayawada)",
  bangalore: "Bengaluru Urban",
  "bangalore urban": "Bengaluru Urban",
  "bangalore rural": "Bengaluru Rural",
  mysore: "Mysuru",
  gurgaon: "Gurugram",
  allahabad: "Prayagraj",
  faizabad: "Ayodhya",
  aurangabad: "Chhatrapati Sambhajinagar",
  osmanabad: "Dharashiv",
  ahmednagar: "Ahilyanagar",
};

export function matchCanonicalDistrict(stateName: string, rawDistrict: string): string {
  const norm = rawDistrict.trim().toLowerCase();
  if (!norm) return "";
  const list = getDistrictsForState(stateName);
  const aliased = DISTRICT_ALIASES[norm];
  if (aliased && list.includes(aliased)) return aliased;
  return (
    list.find((d) => d.toLowerCase() === norm) ??
    list.find((d) => d.toLowerCase().includes(norm) || norm.includes(d.replace(/\s*\([^)]*\)/g, "").trim().toLowerCase())) ??
    rawDistrict.trim()
  );
}

const SINGLE_PIN_RE = /^[a-z0-9][a-z0-9\s-]{2,9}$/i;
const RANGE_PIN_RE = /^([1-9][0-9]{4,5})\s*[-–]\s*([1-9][0-9]{4,5})$/;

interface CountryPostalRule {
  regex: RegExp;
  message: (token: string) => string;
}

const COUNTRY_POSTAL_RULES: Record<string, CountryPostalRule> = {
  // 5-digit numeric countries
  "united states": {
    regex: /^\d{5}(?:-\d{4})?$/,
    message: (t) => `Invalid ZIP code "${t}". Use 5-digit format (e.g. 90068 or 90068-1234).`,
  },
  germany: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 10115).`,
  },
  france: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 75001).`,
  },
  spain: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 28001).`,
  },
  italy: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 00184).`,
  },
  malaysia: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postcode "${t}". Use 5-digit format (e.g. 50000).`,
  },
  thailand: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 10110).`,
  },
  indonesia: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 10110).`,
  },
  mexico: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 06000).`,
  },
  pakistan: {
    regex: /^\d{5}$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 44000).`,
  },
  saudi_arabia: {
    regex: /^\d{5}(?:-\d{4})?$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 11564).`,
  },
  "saudi arabia": {
    regex: /^\d{5}(?:-\d{4})?$/,
    message: (t) => `Invalid postal code "${t}". Use 5-digit format (e.g. 11564).`,
  },
  // 4-digit numeric countries
  australia: {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postcode "${t}". Use 4-digit format (e.g. 2000).`,
  },
  "new zealand": {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postcode "${t}". Use 4-digit format (e.g. 6011).`,
  },
  switzerland: {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use 4-digit format (e.g. 8001).`,
  },
  austria: {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use 4-digit format (e.g. 1010).`,
  },
  belgium: {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use 4-digit format (e.g. 1000).`,
  },
  denmark: {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use 4-digit format (e.g. 1050).`,
  },
  norway: {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use 4-digit format (e.g. 0150).`,
  },
  "south africa": {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use 4-digit format (e.g. 2000).`,
  },
  bangladesh: {
    regex: /^\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use 4-digit format (e.g. 1000).`,
  },
  // 6-digit numeric countries
  singapore: {
    regex: /^\d{6}$/,
    message: (t) => `Invalid postal code "${t}". Use 6-digit format (e.g. 018956).`,
  },
  china: {
    regex: /^\d{6}$/,
    message: (t) => `Invalid postal code "${t}". Use 6-digit format (e.g. 100000).`,
  },
  russia: {
    regex: /^\d{6}$/,
    message: (t) => `Invalid postal code "${t}". Use 6-digit format (e.g. 101000).`,
  },
  // Alphanumeric postal formats
  "united kingdom": {
    regex: /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$|^[A-Z]{1,2}\d[A-Z\d]?$/i,
    message: (t) => `Invalid postcode "${t}". Use UK postcode format (e.g. SW1A 1AA).`,
  },
  canada: {
    regex: /^[A-Z]\d[A-Z]\s*\d[A-Z]\d$/i,
    message: (t) => `Invalid postal code "${t}". Use Canadian format (e.g. M5V 3L9).`,
  },
  netherlands: {
    regex: /^\d{4}\s*[A-Z]{2}$/i,
    message: (t) => `Invalid postcode "${t}". Use Dutch format (e.g. 1012 AB).`,
  },
  japan: {
    regex: /^\d{3}-?\d{4}$/,
    message: (t) => `Invalid postal code "${t}". Use Japanese format (e.g. 100-0001).`,
  },
  brazil: {
    regex: /^\d{5}-?\d{3}$/,
    message: (t) => `Invalid CEP "${t}". Use Brazilian format (e.g. 01001-000).`,
  },
};

/**
 * Validate Target PIN / ZIP Codes: accepts 5- or 6-digit postal/ZIP codes,
 * international alphanumeric postcodes, comma-separated lists, or numeric ranges.
 */
export function validatePinCodesInput(raw: string, countryName?: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const tokens = trimmed
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return null;

  const normCountry = (countryName || "").trim().toLowerCase();
  const isIndia = !normCountry || normCountry === "india";

  const seen = new Set<string>();
  for (const token of tokens) {
    const norm = token.replace(/\s+/g, "").toUpperCase();
    if (seen.has(norm)) {
      return `Duplicate postal/PIN entry "${token}" detected. Please remove duplicates.`;
    }
    seen.add(norm);

    if (isIndia) {
      const rangeMatch = RANGE_PIN_RE.exec(token);
      if (rangeMatch) {
        if (Number(rangeMatch[2]) < Number(rangeMatch[1])) {
          return `Invalid PIN range "${token}": ending PIN must be >= starting PIN.`;
        }
        continue;
      }
      if (!/^\d{5,6}$/.test(token)) {
        return `Invalid PIN "${token}". Use 5- or 6-digit format (e.g. 641001).`;
      }
      continue;
    }

    if (/^\d{5,6}$/.test(token)) continue;

    const rule = COUNTRY_POSTAL_RULES[normCountry];
    if (rule) {
      if (!rule.regex.test(token)) {
        return rule.message(token);
      }
    } else if (!/^[A-Z0-9][A-Z0-9\s-]{1,10}[A-Z0-9]$/i.test(token)) {
      return `Invalid postal/ZIP code "${token}". Enter a valid postal code for ${countryName}.`;
    }
  }
  return null;
}

export const STATES_BY_COUNTRY: Record<string, string[]> = {
  India: INDIAN_STATES.filter((s) => s !== "Other / International"),
  "United States": [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
    "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois",
    "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts",
    "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada",
    "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota",
    "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina",
    "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington",
    "West Virginia", "Wisconsin", "Wyoming",
  ],
  "United Kingdom": ["England", "Scotland", "Wales", "Northern Ireland"],
  Canada: [
    "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
    "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island",
    "Quebec", "Saskatchewan", "Yukon",
  ],
  Australia: [
    "Australian Capital Territory", "New South Wales", "Northern Territory", "Queensland",
    "South Australia", "Tasmania", "Victoria", "Western Australia",
  ],
  "United Arab Emirates": [
    "Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain",
  ],
  Singapore: ["Central Region", "East Region", "North Region", "North-East Region", "West Region"],
  Germany: [
    "Baden-Württemberg", "Bavaria", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hesse",
    "Lower Saxony", "Mecklenburg-Vorpommern", "North Rhine-Westphalia", "Rhineland-Palatinate",
    "Saarland", "Saxony", "Saxony-Anhalt", "Schleswig-Holstein", "Thuringia",
  ],
  Malaysia: [
    "Johor", "Kedah", "Kelantan", "Kuala Lumpur", "Labuan", "Malacca", "Negeri Sembilan",
    "Pahang", "Penang", "Perak", "Perlis", "Putrajaya", "Sabah", "Sarawak", "Selangor", "Terengganu",
  ],
  Indonesia: [
    "Aceh", "Bali", "Banten", "Central Java", "East Java", "Jakarta", "North Sumatra",
    "Riau", "South Sulawesi", "West Java", "Yogyakarta",
  ],
  "Saudi Arabia": [
    "Asir", "Eastern Province", "Jazan", "Madinah", "Makkah", "Qassim", "Riyadh", "Tabuk",
  ],
  "South Africa": [
    "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga",
    "North West", "Northern Cape", "Western Cape",
  ],
  Nigeria: [
    "Abuja (FCT)", "Anambra", "Delta", "Edo", "Enugu", "Kano", "Kaduna", "Lagos", "Ogun", "Oyo", "Rivers",
  ],
  Japan: [
    "Aichi", "Chiba", "Fukuoka", "Hokkaido", "Hyogo", "Kanagawa", "Kyoto", "Osaka", "Saitama", "Tokyo",
  ],
  France: [
    "Auvergne-Rhône-Alpes", "Brittany", "Grand Est", "Hauts-de-France", "Île-de-France",
    "Normandy", "Nouvelle-Aquitaine", "Occitanie", "Pays de la Loire", "Provence-Alpes-Côte d'Azur",
  ],
  Brazil: [
    "Bahia", "Ceará", "Distrito Federal", "Goiás", "Minas Gerais", "Paraná",
    "Pernambuco", "Rio de Janeiro", "Rio Grande do Sul", "Santa Catarina", "São Paulo",
  ],
};

export function getStatesForCountry(country?: string): string[] {
  const key = (country || "").trim();
  if (!key) return [];
  const exact = STATES_BY_COUNTRY[key];
  if (exact) return exact;
  const lower = key.toLowerCase();
  const match = Object.entries(STATES_BY_COUNTRY).find(([k]) => k.toLowerCase() === lower);
  return match ? match[1] : [];
}

const fetchedStatesCache = new Map<string, string[]>();

export async function fetchStatesForCountry(country: string): Promise<string[]> {
  const key = country.trim();
  if (!key) return [];
  const local = getStatesForCountry(key);
  if (local.length > 0) return local;
  const cached = fetchedStatesCache.get(key.toLowerCase());
  if (cached) return cached;
  try {
    const res = await fetch("https://countriesnow.space/api/v0.1/countries/states", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: key }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { error?: boolean; data?: { states?: Array<{ name?: string }> } };
    const list = (json.data?.states ?? []).map((s) => s.name?.trim() || "").filter(Boolean);
    if (list.length > 0) fetchedStatesCache.set(key.toLowerCase(), list);
    return list;
  } catch {
    return [];
  }
}

const fetchedCitiesCache = new Map<string, string[]>();

export async function fetchCitiesForState(country: string, state: string): Promise<string[]> {
  const cKey = country.trim();
  const sKey = state.trim();
  if (!cKey || !sKey) return [];
  if (cKey.toLowerCase() === "india") {
    const local = getCitiesForState(sKey);
    if (local.length > 0) return local;
  }
  const cacheKey = `${cKey.toLowerCase()}::${sKey.toLowerCase()}`;
  const cached = fetchedCitiesCache.get(cacheKey);
  if (cached) return cached;
  try {
    const res = await fetch("https://countriesnow.space/api/v0.1/countries/state/cities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: cKey, state: sKey }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { error?: boolean; data?: string[] };
    const list = (json.data ?? []).map((c) => c.trim()).filter(Boolean);
    if (list.length > 0) fetchedCitiesCache.set(cacheKey, list);
    return list;
  } catch {
    return [];
  }
}
