const bcrypt = require('bcryptjs');

const makeObjectId = (prefix, num) => {
  const hex = num.toString(16).padStart(4, '0');
  return `${prefix}${hex}`.padEnd(24, '0').slice(0, 24);
};

const CITIES = [
  { _id: '660000000000000000000101', name: 'Mumbai', state: 'Maharashtra', isPopular: true },
  { _id: '660000000000000000000102', name: 'Delhi NCR', state: 'Delhi', isPopular: true },
  { _id: '660000000000000000000103', name: 'Bengaluru', state: 'Karnataka', isPopular: true },
  { _id: '660000000000000000000104', name: 'Hyderabad', state: 'Telangana', isPopular: true },
  { _id: '660000000000000000000105', name: 'Chennai', state: 'Tamil Nadu', isPopular: true },
  { _id: '660000000000000000000106', name: 'Kolkata', state: 'West Bengal', isPopular: true },
  { _id: '660000000000000000000107', name: 'Pune', state: 'Maharashtra', isPopular: true },
  { _id: '660000000000000000000108', name: 'Ahmedabad', state: 'Gujarat', isPopular: true },
  { _id: '660000000000000000000109', name: 'Kochi', state: 'Kerala', isPopular: true },
  { _id: '660000000000000000000110', name: 'Jaipur', state: 'Rajasthan', isPopular: true },
];

const MOVIES = [
  {
    _id: '660000000000000000001002',
    title: 'Ramayana: Part 1',
    description:
      'Directed by Nitesh Tiwari, this monumental cinematic adaptation of Valmiki’s Ramayana chronicles Lord Rama’s noble journey with Sita and Lakshmana, culminating in the clash of dharma against Ravana on an unprecedented IMAX scale.',
    genre: ['Drama', 'Adventure', 'Fantasy'],
    language: ['Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'English'],
    format: ['IMAX', '3D', '2D', '4DX'],
    duration: 195, // 3h 15m
    rating: 'U',
    releaseDate: '2026-11-05T00:00:00.000Z',
    posterUrl: '/posters/ramayana-part-1.jpg',
    bannerUrl: '/posters/ramayana-part-1.jpg',
    trailerUrl: 'https://www.youtube.com/embed/d9MyW72ELq0',
    director: 'Nitesh Tiwari',
    cast: [
      { name: 'Ranbir Kapoor', role: 'Lord Rama', image: '/actors/ranbir-kapoor.jpg' },
      { name: 'Yash', role: 'Ravana', image: '/actors/yash.jpg' },
      { name: 'Sai Pallavi', role: 'Sita', image: '/actors/sai-pallavi.jpg' },
      { name: 'Sunny Deol', role: 'Lord Hanuman', image: '/actors/sunny-deol.jpg' },
      { name: 'Ravi Dubey', role: 'Lakshmana', image: '/actors/ravi-dubey.jpg' },
    ],
    crew: [
      { name: 'Hans Zimmer', role: 'Original Score' },
      { name: 'A. R. Rahman', role: 'Music Composer' },
      { name: 'Namit Malhotra', role: 'Producer' },
    ],
    isTrending: true,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'mega',
    boxOfficeTag: '#1 Trending on BookMyShow • 18M+ Tickets',
    avgRating: 4.9,
    numReviews: 18420,
  },
  {
    _id: '660000000000000000001001',
    title: 'Dhurandhar 2: The Revenge',
    description:
      'Aditya Dhar’s high-octane espionage sequel follows covert operative Hamza Ali Mazari as he infiltrates deeper into cross-border terror networks for a relentless, nearly 4-hour big-screen action reckoning.',
    genre: ['Action', 'Thriller', 'Drama'],
    language: ['Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam'],
    format: ['2D', 'IMAX', '4DX'],
    duration: 229, // 3h 49m
    rating: 'A',
    releaseDate: '2026-03-19T00:00:00.000Z',
    posterUrl: '/posters/dhurandhar-2.jpg',
    bannerUrl: '/posters/dhurandhar-2.jpg',
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    director: 'Aditya Dhar',
    cast: [
      { name: 'Ranveer Singh', role: 'Jaskirat Singh Rangi / Hamza', image: '/actors/ranveer-singh.jpg' },
      { name: 'Arjun Rampal', role: 'Major Iqbal', image: '/actors/arjun-rampal.jpg' },
      { name: 'Sanjay Dutt', role: 'SP Chaudhary Aslam', image: '/actors/sanjay-dutt.jpg' },
      { name: 'R. Madhavan', role: 'Ajay Sanyal', image: '/actors/r-madhavan.jpg' },
    ],
    crew: [{ name: 'Shashwat Sachdev', role: 'Music Composer' }],
    isTrending: true,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'mega',
    boxOfficeTag: 'All-Time Record Grosser • Housefull',
    avgRating: 4.9,
    numReviews: 14890,
  },
  {
    _id: '660000000000000000001005',
    title: 'Pushpa 2: The Rule',
    description:
      'Allu Arjun returns as Pushpa Raj, expanding his red sandalwood syndicate across borders while clashing head-on with SP Bhanwar Singh Shekhawat in Sukumar’s pan-India mass phenomenon.',
    genre: ['Action', 'Drama', 'Thriller'],
    language: ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam'],
    format: ['2D', '3D', 'IMAX', '4DX'],
    duration: 200, // 3h 20m
    rating: 'UA',
    releaseDate: '2024-12-05T00:00:00.000Z',
    posterUrl: '/posters/pushpa-2.jpg',
    bannerUrl: '/posters/pushpa-2.jpg',
    trailerUrl: 'https://www.youtube.com/embed/1kVK0MZlbI4',
    director: 'Sukumar',
    cast: [
      { name: 'Allu Arjun', role: 'Pushpa Raj', image: '/actors/allu-arjun.jpg' },
      { name: 'Rashmika Mandanna', role: 'Srivalli', image: '/actors/rashmika-mandanna.jpg' },
      { name: 'Fahadh Faasil', role: 'Bhanwar Singh Shekhawat', image: '/actors/fahadh-faasil.jpg' },
    ],
    crew: [{ name: 'Devi Sri Prasad', role: 'Music Composer' }],
    isTrending: true,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'mega',
    boxOfficeTag: 'Pan-India Mega Blockbuster',
    avgRating: 4.8,
    numReviews: 16250,
  },
  {
    _id: '660000000000000000001004',
    title: 'Chhaava',
    description:
      'Laxman Utekar’s stirring historical epic brings to life the valour, sacrifice, and indomitable legacy of Chhatrapati Sambhaji Maharaj defending the Maratha Empire.',
    genre: ['Action', 'Drama', 'Period'],
    language: ['Hindi', 'Marathi', 'Telugu'],
    format: ['2D', 'IMAX', '4DX'],
    duration: 161, // 2h 41m
    rating: 'UA',
    releaseDate: '2025-02-14T00:00:00.000Z',
    posterUrl: '/posters/chhaava.jpg',
    bannerUrl: '/posters/chhaava.jpg',
    trailerUrl: 'https://www.youtube.com/embed/77vRyWNqZjM',
    director: 'Laxman Utekar',
    cast: [
      { name: 'Vicky Kaushal', role: 'Chhatrapati Sambhaji Maharaj', image: '/actors/vicky-kaushal.jpg' },
      { name: 'Rashmika Mandanna', role: 'Yesubai Bhonsale', image: '/actors/rashmika-mandanna.jpg' },
      { name: 'Akshaye Khanna', role: 'Aurangzeb', image: '/actors/akshaye-khanna.jpg' },
    ],
    crew: [{ name: 'A. R. Rahman', role: 'Music Composer' }],
    isTrending: true,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'blockbuster',
    boxOfficeTag: 'Super Hit Historical Epic',
    avgRating: 4.9,
    numReviews: 9840,
  },
  {
    _id: '660000000000000000001006',
    title: 'Kantara: Chapter 1',
    description:
      'Rishab Shetty’s grand prequel set during the Kadamba dynasty explores the mystical origins of the Daiva belief system and a warrior’s fierce stand to safeguard his sacred homeland.',
    genre: ['Action', 'Adventure', 'Fantasy', 'Drama'],
    language: ['Kannada', 'Hindi', 'Telugu', 'Tamil', 'Malayalam'],
    format: ['2D', '3D', 'IMAX'],
    duration: 169, // 2h 49m
    rating: 'UA',
    releaseDate: '2025-10-02T00:00:00.000Z',
    posterUrl: '/posters/kantara-chapter-1.jpg',
    bannerUrl: '/posters/kantara-chapter-1.jpg',
    trailerUrl: 'https://www.youtube.com/embed/8mrVmf239GU',
    director: 'Rishab Shetty',
    cast: [
      { name: 'Rishab Shetty', role: 'Berme', image: '/actors/rishab-shetty.jpg' },
      { name: 'Jayaram', role: 'King Vijayendra', image: '/actors/jayaram.jpg' },
    ],
    crew: [{ name: 'B. Ajaneesh Loknath', role: 'Music Composer' }],
    isTrending: true,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'blockbuster',
    boxOfficeTag: 'Blockbuster Folklore Spectacle',
    avgRating: 4.9,
    numReviews: 8420,
  },
  {
    _id: '660000000000000000001009',
    title: 'Avatar: Fire and Ash',
    description:
      'James Cameron returns to Pandora as Jake Sully and Neytiri encounter the fierce volcanic Ash People, igniting a visually breathtaking battle for the planet’s survival.',
    genre: ['Sci-Fi', 'Action', 'Fantasy', 'Adventure'],
    language: ['English', 'Hindi', 'Tamil', 'Telugu'],
    format: ['3D', 'IMAX', '4DX', '2D'],
    duration: 197, // 3h 17m
    rating: 'UA',
    releaseDate: '2025-12-19T00:00:00.000Z',
    posterUrl: '/posters/avatar-fire-and-ash.jpg',
    bannerUrl: '/posters/avatar-fire-and-ash.jpg',
    trailerUrl: 'https://www.youtube.com/embed/d9MyW72ELq0',
    director: 'James Cameron',
    cast: [
      { name: 'Sam Worthington', role: 'Jake Sully', image: '/actors/sam-worthington.jpg' },
      { name: 'Zoe Saldana', role: 'Neytiri', image: '/actors/zoe-saldana.jpg' },
      { name: 'Sigourney Weaver', role: 'Kiri', image: '/actors/sigourney-weaver.jpg' },
    ],
    crew: [{ name: 'Simon Franglen', role: 'Music Composer' }],
    isTrending: true,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'blockbuster',
    boxOfficeTag: 'Global IMAX 3D Blockbuster',
    avgRating: 4.8,
    numReviews: 7120,
  },
  {
    _id: '660000000000000000001007',
    title: 'Coolie',
    description:
      'Superstar Rajinikanth teams up with Lokesh Kanagaraj in a stylized action-thriller revolving around a former port union leader taking on an international smuggling cartel.',
    genre: ['Action', 'Thriller', 'Crime'],
    language: ['Tamil', 'Hindi', 'Telugu', 'Kannada'],
    format: ['2D', 'IMAX'],
    duration: 170, // 2h 50m
    rating: 'UA',
    releaseDate: '2025-08-14T00:00:00.000Z',
    posterUrl: '/posters/coolie.jpg',
    bannerUrl: '/posters/coolie.jpg',
    trailerUrl: 'https://www.youtube.com/embed/g8evyE9TuYk',
    director: 'Lokesh Kanagaraj',
    cast: [
      { name: 'Rajinikanth', role: 'Deva', image: '/actors/rajinikanth.jpg' },
      { name: 'Nagarjuna Akkineni', role: 'Simon', image: '/actors/nagarjuna.jpg' },
      { name: 'Shruti Haasan', role: 'Preethi', image: '/actors/shruti-haasan.jpg' },
    ],
    crew: [{ name: 'Anirudh Ravichander', role: 'Music Composer' }],
    isTrending: false,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'hit',
    boxOfficeTag: 'South Box Office Hit',
    avgRating: 4.7,
    numReviews: 5340,
  },
  {
    _id: '660000000000000000001008',
    title: 'War 2',
    description:
      'Major Kabir Dhaliwal locks horns with a formidable new adversary in the YRF Spy Universe, spanning high-speed chases and explosive action across continents.',
    genre: ['Action', 'Thriller', 'Adventure'],
    language: ['Hindi', 'Telugu', 'Tamil'],
    format: ['2D', 'IMAX', '4DX'],
    duration: 173, // 2h 53m
    rating: 'UA',
    releaseDate: '2025-08-14T00:00:00.000Z',
    posterUrl: '/posters/war-2.jpg',
    bannerUrl: '/posters/war-2.jpg',
    trailerUrl: 'https://www.youtube.com/embed/tQ0mzXRk-oM',
    director: 'Ayan Mukerji',
    cast: [
      { name: 'Hrithik Roshan', role: 'Major Kabir Dhaliwal', image: '/actors/hrithik-roshan.jpg' },
      { name: 'N. T. Rama Rao Jr.', role: 'Vikram', image: '/actors/ntr-jr.jpg' },
      { name: 'Kiara Advani', role: 'Kavya', image: '/actors/kiara-advani.jpg' },
    ],
    crew: [{ name: 'Pritam', role: 'Music Composer' }],
    isTrending: false,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'hit',
    boxOfficeTag: 'YRF Spy Universe Hit',
    avgRating: 4.5,
    numReviews: 4290,
  },
  {
    _id: '660000000000000000001012',
    title: 'Jana Nayagan',
    description:
      'Thalapathy Vijay headlines H. Vinoth’s rousing political action entertainer about a fearless people’s champion challenging entrenched corruption.',
    genre: ['Action', 'Drama'],
    language: ['Tamil', 'Hindi', 'Telugu'],
    format: ['2D', 'IMAX'],
    duration: 183, // 3h 03m
    rating: 'UA',
    releaseDate: '2026-07-23T00:00:00.000Z',
    posterUrl: '/posters/jana-nayagan.jpg',
    bannerUrl: '/posters/jana-nayagan.jpg',
    trailerUrl: 'https://www.youtube.com/embed/g8evyE9TuYk',
    director: 'H. Vinoth',
    cast: [
      { name: 'Vijay', role: 'Vetri', image: '/actors/vijay.jpg' },
      { name: 'Pooja Hegde', role: 'Ananya', image: '/actors/pooja-hegde.jpg' },
    ],
    crew: [{ name: 'Anirudh Ravichander', role: 'Music Composer' }],
    isTrending: false,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'hit',
    boxOfficeTag: 'Mass Festival Hit',
    avgRating: 4.7,
    numReviews: 4680,
  },
  {
    _id: '660000000000000000001011',
    title: 'The Raja Saab',
    description:
      'Prabhas stars in Maruthi’s grand horror-comedy entertainer where a young heir uncovers quirky supernatural mysteries inside a sprawling royal palace.',
    genre: ['Horror', 'Comedy', 'Fantasy'],
    language: ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam'],
    format: ['2D', 'IMAX'],
    duration: 183, // 3h 03m
    rating: 'UA',
    releaseDate: '2026-01-09T00:00:00.000Z',
    posterUrl: '/posters/the-raja-saab.jpg',
    bannerUrl: '/posters/the-raja-saab.jpg',
    trailerUrl: 'https://www.youtube.com/embed/zSWdZVtXT7E',
    director: 'Maruthi',
    cast: [
      { name: 'Prabhas', role: 'Raja Saab', image: '/actors/prabhas.jpg' },
      { name: 'Malavika Mohanan', role: 'Bhairavi', image: '/actors/malavika-mohanan.jpg' },
      { name: 'Sanjay Dutt', role: 'Kanakaraju', image: '/actors/sanjay-dutt.jpg' },
    ],
    crew: [{ name: 'Thaman S', role: 'Music Composer' }],
    isTrending: false,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'hit',
    boxOfficeTag: 'Family Entertainer',
    avgRating: 4.4,
    numReviews: 3180,
  },
  {
    _id: '660000000000000000001003',
    title: 'Toxic: A Fairy Tale for Grown-Ups',
    description:
      'Yash headlines Geetu Mohandas’s dark gangster period drama set in Goa’s shadowy underworld, exploring power, cartel rivalries, and family betrayal.',
    genre: ['Action', 'Crime', 'Thriller'],
    language: ['Kannada', 'Hindi', 'English', 'Tamil', 'Telugu'],
    format: ['2D', 'IMAX'],
    duration: 194, // 3h 14m
    rating: 'A',
    releaseDate: '2026-08-26T00:00:00.000Z',
    posterUrl: '/posters/toxic.jpg',
    bannerUrl: '/posters/toxic.jpg',
    trailerUrl: 'https://www.youtube.com/embed/JKa05nyUmuQ',
    director: 'Geetu Mohandas',
    cast: [
      { name: 'Yash', role: 'Raya', image: '/actors/yash.jpg' },
      { name: 'Kiara Advani', role: 'Nadia', image: '/actors/kiara-advani.jpg' },
      { name: 'Nayanthara', role: 'Ganga', image: '/actors/nayanthara.jpg' },
    ],
    crew: [{ name: 'Ravi Basrur', role: 'Music Composer' }],
    isTrending: false,
    isNowShowing: true,
    isUpcoming: false,
    performanceTier: 'moderate',
    boxOfficeTag: 'Limited Circuit Screening',
    avgRating: 3.9,
    numReviews: 2910,
  },
  {
    _id: '660000000000000000001010',
    title: 'Avengers: Doomsday',
    description:
      'As Doctor Doom threatens the collapse of the multiverse, Earth’s Mightiest Heroes unite with the Fantastic Four and X-Men in the Russo Brothers’ monumental Marvel event.',
    genre: ['Action', 'Sci-Fi', 'Adventure'],
    language: ['English', 'Hindi', 'Tamil', 'Telugu'],
    format: ['IMAX', '3D', '4DX', '2D'],
    duration: 150, // 2h 30m
    rating: 'UA',
    releaseDate: '2026-12-18T00:00:00.000Z',
    posterUrl: '/posters/avengers-doomsday.jpg',
    bannerUrl: '/posters/avengers-doomsday.jpg',
    trailerUrl: 'https://www.youtube.com/embed/TcMBFSGVi1c',
    director: 'Anthony & Joe Russo',
    cast: [
      { name: 'Robert Downey Jr.', role: 'Victor Von Doom', image: '/actors/rdj.jpg' },
      { name: 'Chris Hemsworth', role: 'Thor', image: '/actors/chris-hemsworth.jpg' },
      { name: 'Pedro Pascal', role: 'Reed Richards', image: '/actors/pedro-pascal.jpg' },
    ],
    crew: [{ name: 'Alan Silvestri', role: 'Music Composer' }],
    isTrending: true,
    isNowShowing: false,
    isUpcoming: true,
    performanceTier: 'upcoming',
    boxOfficeTag: 'Releasing Dec 18 • High Interest',
    avgRating: 4.9,
    numReviews: 6450,
  },
];

// 72 Real Theatres across 10 major Indian cities
const RAW_THEATRES = [
  // Mumbai (10)
  { city: '660000000000000000000101', name: 'PVR ICON: Phoenix Palladium (IMAX)', address: 'High Street Phoenix, Lower Parel, Mumbai', location: 'Lower Parel', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000101', name: 'Miraj IMAX: Wadala', address: 'Anik Wadala Link Rd, Bhakti Park, Mumbai', location: 'Wadala', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000101', name: 'Cinepolis: Fun Republic Mall', address: 'New Link Rd, Andheri West, Mumbai', location: 'Andheri West', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000101', name: 'PVR: Citi Mall Andheri West', address: 'Link Road, Veera Desai Industrial Estate, Mumbai', location: 'Andheri West', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Recliner Seats'] },
  { city: '660000000000000000000101', name: 'INOX: Inorbit Mall Malad', address: 'New Link Road, Malad West, Mumbai', location: 'Malad West', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000101', name: 'Maison PVR: Jio World Drive BKC', address: 'Maker Maxity, Bandra Kurla Complex, Mumbai', location: 'BKC', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000101', name: 'INOX: R-City Mall Ghatkopar', address: 'LBS Marg, Ghatkopar West, Mumbai', location: 'Ghatkopar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000101', name: 'Cinepolis: Viviana Mall Thane', address: 'Eastern Express Hwy, Thane West, Mumbai', location: 'Thane', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000101', name: 'PVR: Oberoi Mall Goregaon', address: 'Western Express Hwy, Goregaon East, Mumbai', location: 'Goregaon', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Recliner Seats'] },
  { city: '660000000000000000000101', name: 'Sterling Cineplex: Fort', address: 'Murzban Road, Azad Maidan, Fort, Mumbai', location: 'Fort', facilities: ['M-Ticket', 'Food Court', 'Dolby Atmos'] },

  // Delhi NCR (10)
  { city: '660000000000000000000102', name: "PVR: Director's Cut Ambience Vasant Kunj", address: 'Ambience Mall, Nelson Mandela Marg, New Delhi', location: 'Vasant Kunj', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000102', name: 'Cinepolis: DLF Avenue Saket', address: 'DLF Avenue Mall, Press Enclave Marg, Saket, New Delhi', location: 'Saket', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000102', name: 'PVR: Select Citywalk (IMAX)', address: 'Select Citywalk Mall, Saket, New Delhi', location: 'Saket', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000102', name: 'PVR: Priya IMAX Laser Vasant Vihar', address: 'Basant Lok Market, Vasant Vihar, New Delhi', location: 'Vasant Vihar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000102', name: 'INOX: Insignia Epicuria Nehru Place', address: 'Nehru Place Metro Station Complex, New Delhi', location: 'Nehru Place', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Recliner Seats'] },
  { city: '660000000000000000000102', name: 'PVR: Ambience Mall Gurugram (IMAX 4DX)', address: 'Ambience Island, NH-48, Gurugram', location: 'Gurugram', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000102', name: 'INOX: WorldMark Sector 65', address: 'WorldMark Mall, Maidawas Rd, Gurugram', location: 'Gurugram', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Recliner Seats'] },
  { city: '660000000000000000000102', name: 'PVR: Superplex Mall of India (IMAX)', address: 'DLF Mall of India, Sector 18, Noida', location: 'Noida', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000102', name: 'Cinepolis: Grand Venice Mall', address: 'Plot SH3, Surajpur Site IV, Greater Noida', location: 'Greater Noida', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000102', name: 'Delite Cinema: Asaf Ali Road', address: 'Asaf Ali Road, Daryaganj, New Delhi', location: 'Central Delhi', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },

  // Bengaluru (10)
  { city: '660000000000000000000103', name: 'PVR: Orion Mall (IMAX 3D)', address: 'Brigade Gateway, Dr. Rajkumar Rd, Rajajinagar, Bengaluru', location: 'Rajajinagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000103', name: 'INOX: Forum Rex Walk Brigade Road', address: 'Brigade Road, Shanthala Nagar, Bengaluru', location: 'Brigade Road', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000103', name: 'PVR: Nexus Mall (Forum) Koramangala', address: 'Hosur Road, Koramangala, Bengaluru', location: 'Koramangala', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000103', name: 'Cinepolis: Nexus Shantiniketan', address: 'Whitefield Main Rd, Krishnarajapura, Bengaluru', location: 'Whitefield', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000103', name: 'PVR: Phoenix Marketcity (4DX)', address: 'Whitefield Main Rd, Mahadevapura, Bengaluru', location: 'Whitefield', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000103', name: 'INOX: Mantri Square Mall', address: 'Sampige Road, Malleshwaram, Bengaluru', location: 'Malleshwaram', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000103', name: 'PVR: Vega City Mall (IMAX 4DX)', address: 'Bannerghatta Main Rd, Bilekahalli, Bengaluru', location: 'Bannerghatta', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000103', name: 'INOX: Garuda Mall Magrath Road', address: 'Magrath Road, Ashok Nagar, Bengaluru', location: 'MG Road', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000103', name: 'Cinepolis: Royal Meenakshi Mall', address: 'Bannerghatta Road, Hulimavu, Bengaluru', location: 'Bannerghatta', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible'] },
  { city: '660000000000000000000103', name: 'Urvashi Digital 4K Cinema', address: 'Lalbagh Road, Sudhama Nagar, Bengaluru', location: 'Lalbagh', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },

  // Hyderabad (8)
  { city: '660000000000000000000104', name: 'AMB Cinemas: Gachibowli', address: 'Sarath City Capital Mall, Kondapur, Hyderabad', location: 'Gachibowli', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000104', name: "Prasad's Multiplex (PCX Screen)", address: 'NTR Marg, Necklace Road, Hyderabad', location: 'Necklace Road', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000104', name: 'PVR: Nexus Hyderabad Mall', address: 'KPHB Phase 6, Kukatpally, Hyderabad', location: 'Kukatpally', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000104', name: 'INOX: GVK One Mall Banjara Hills', address: 'Road No. 1, Banjara Hills, Hyderabad', location: 'Banjara Hills', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Recliner Seats'] },
  { city: '660000000000000000000104', name: 'AAA Cinemas: Ameerpet', address: 'Satyam Theatre Rd, Ameerpet, Hyderabad', location: 'Ameerpet', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000104', name: 'PVR: Next Galleria Mall Irrum Manzil', address: 'Panjagutta, Irrum Manzil, Hyderabad', location: 'Panjagutta', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000104', name: 'Cinepolis: Mantra Mall Attapur', address: 'PV Narasimha Rao Expy, Attapur, Hyderabad', location: 'Attapur', facilities: ['Parking', 'Food Court', 'M-Ticket'] },
  { city: '660000000000000000000104', name: 'Sudarshan 35mm Dolby Atmos', address: 'RTC X Roads, Chikkadpally, Hyderabad', location: 'RTC X Roads', facilities: ['Parking', 'M-Ticket', 'Dolby Atmos'] },

  // Chennai (8)
  { city: '660000000000000000000105', name: 'PVR Sathyam Cinemas: Royapettah', address: '8, Thiru Vi Ka Rd, Royapettah, Chennai', location: 'Royapettah', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Wheelchair Accessible'] },
  { city: '660000000000000000000105', name: 'PVR: VR Chennai (IMAX)', address: 'Jawaharlal Nehru Rd, Anna Nagar, Chennai', location: 'Anna Nagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000105', name: 'Palazzo (PVR INOX): Nexus Vijaya Mall', address: 'NSK Salai, Vadapalani, Chennai', location: 'Vadapalani', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000105', name: 'AGS Cinemas: T. Nagar', address: 'GN Chetty Rd, T. Nagar, Chennai', location: 'T. Nagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000105', name: 'Escape Cinemas: Express Avenue', address: 'Whites Road, Royapettah, Chennai', location: 'Royapettah', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000105', name: 'INOX: Marina Mall OMR', address: 'Old Mahabalipuram Rd, Egattur, Chennai', location: 'OMR', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible'] },
  { city: '660000000000000000000105', name: 'Rohini Silver Screens: Koyambedu', address: 'Poonamallee High Rd, Koyambedu, Chennai', location: 'Koyambedu', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000105', name: 'Vettri Theatres 4K Atmos', address: 'GST Road, Chromepet, Chennai', location: 'Chromepet', facilities: ['Parking', 'M-Ticket', 'Dolby Atmos'] },

  // Kolkata (7)
  { city: '660000000000000000000106', name: 'INOX: South City Mall (IMAX)', address: 'Prince Anwar Shah Rd, Jadavpur, Kolkata', location: 'Jadavpur', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000106', name: 'INOX: Quest Mall (Insignia)', address: 'Syed Amir Ali Ave, Ballygunge, Kolkata', location: 'Ballygunge', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Recliner Seats', 'Dolby Atmos'] },
  { city: '660000000000000000000106', name: 'Cinepolis: Acropolis Mall', address: 'Rajdanga Main Rd, Kasba, Kolkata', location: 'Kasba', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible'] },
  { city: '660000000000000000000106', name: 'PVR: Mani Square Mall', address: 'EM Bypass, Kankurgachi, Kolkata', location: 'EM Bypass', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000106', name: 'PVR: Diamond Plaza Nagerbazar', address: 'Jessore Road, Nagerbazar, Kolkata', location: 'Nagerbazar', facilities: ['Parking', 'Food Court', 'M-Ticket'] },
  { city: '660000000000000000000106', name: 'Priya Cinema: Deshapriya Park', address: 'Rashbehari Avenue, Deshapriya Park, Kolkata', location: 'Deshapriya Park', facilities: ['M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000106', name: 'Navina Cinema: Tollygunge', address: 'Prince Anwar Shah Rd, Tollygunge, Kolkata', location: 'Tollygunge', facilities: ['Parking', 'M-Ticket', 'Dolby Atmos'] },

  // Pune (7)
  { city: '660000000000000000000107', name: 'PVR ICON: The Pavilion (IMAX)', address: 'Senapati Bapat Rd, Shivajinagar, Pune', location: 'Shivajinagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000107', name: 'Cinepolis: Seasons Mall', address: 'Magarpatta City, Hadapsar, Pune', location: 'Hadapsar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000107', name: 'PVR: Phoenix Marketcity Viman Nagar', address: 'Nagar Road, Viman Nagar, Pune', location: 'Viman Nagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible', 'Dolby Atmos'] },
  { city: '660000000000000000000107', name: 'Cinepolis: Nexus Westend Mall (IMAX)', address: 'Parihar Chowk, Aundh, Pune', location: 'Aundh', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000107', name: 'INOX: Phoenix Mall of the Millennium', address: 'Wakad, Pimpri-Chinchwad, Pune', location: 'Wakad', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Recliner Seats'] },
  { city: '660000000000000000000107', name: 'City Pride: Kothrud', address: 'Paud Road, Kothrud, Pune', location: 'Kothrud', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000107', name: 'E-Square Multiplex: University Road', address: 'Ganeshkhind Rd, Shivajinagar, Pune', location: 'University Road', facilities: ['Parking', 'Food Court', 'M-Ticket'] },

  // Ahmedabad (4)
  { city: '660000000000000000000108', name: 'Cinepolis: Nexus Ahmedabad One (IMAX)', address: 'Vastrapur Lake Rd, Vastrapur, Ahmedabad', location: 'Vastrapur', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000108', name: 'PVR: Acropolis Mall Thaltej', address: 'SG Highway, Thaltej, Ahmedabad', location: 'Thaltej', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000108', name: 'INOX: Himalaya Mall', address: 'Drive-In Road, Memnagar, Ahmedabad', location: 'Drive-In Road', facilities: ['Parking', 'Food Court', 'M-Ticket'] },
  { city: '660000000000000000000108', name: 'PVR: Motera Sangath Mall', address: 'Sabarmati, Motera, Ahmedabad', location: 'Motera', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible'] },

  // Kochi (4)
  { city: '660000000000000000000109', name: 'PVR: Lulu Mall (4DX Atmos)', address: 'NH 544, Edappally, Kochi', location: 'Edappally', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000109', name: 'Cinepolis: Centre Square Mall (IMAX)', address: 'MG Road, Shenoys, Kochi', location: 'MG Road', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000109', name: 'Vanitha Vineetha Cineplex', address: 'Edappally Toll Junction, Kochi', location: 'Edappally', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000109', name: 'Shenoys Theatre 4K Atmos', address: 'MG Road, Padma Junction, Kochi', location: 'MG Road', facilities: ['Parking', 'M-Ticket', 'Dolby Atmos'] },

  // Jaipur (4)
  { city: '660000000000000000000110', name: 'Raj Mandir Cinema: Heritage Theatre', address: 'C-16, Bhagwan Das Rd, Panch Batti, Jaipur', location: 'MI Road', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000110', name: 'INOX: GT Central Mall', address: 'Gaurav Tower, Malviya Nagar, Jaipur', location: 'Malviya Nagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos', 'Recliner Seats'] },
  { city: '660000000000000000000110', name: 'Cinepolis: World Trade Park', address: 'JLN Marg, Malviya Nagar, Jaipur', location: 'Malviya Nagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Dolby Atmos'] },
  { city: '660000000000000000000110', name: 'PVR: Mall of Jaipur', address: 'Gandhi Path, Vaishali Nagar, Jaipur', location: 'Vaishali Nagar', facilities: ['Parking', 'Food Court', 'M-Ticket', 'Wheelchair Accessible'] },
];

const THEATRES = RAW_THEATRES.map((t, idx) => ({
  _id: makeObjectId('66000000000000000000', 0x2001 + idx),
  ...t,
  isActive: true,
}));

// Create 3 Screens per Theatre (216 screens total)
const SCREENS = [];
THEATRES.forEach((theatre, tIdx) => {
  const screenConfigs = [
    { name: 'Screen 1 - IMAX Laser', soundType: 'Dolby Atmos', projectionType: 'IMAX 4K' },
    { name: 'Screen 2 - 4DX Atmos', soundType: 'Dolby Atmos', projectionType: '4DX' },
    { name: 'Screen 3 - Audi 3 Dolby 7.1', soundType: 'Dolby 7.1', projectionType: 'Standard 2D' },
  ];
  screenConfigs.forEach((cfg, sIdx) => {
    SCREENS.push({
      _id: makeObjectId('66000000000000000000', 0x3001 + tIdx * 3 + sIdx),
      name: cfg.name,
      theatre: theatre._id,
      soundType: cfg.soundType,
      projectionType: cfg.projectionType,
      totalSeats: 80,
      totalRows: 8,
      totalCols: 10,
    });
  });
});

const COUPONS = [
  {
    _id: '660000000000000000004001',
    code: 'CINEFIRST50',
    description: 'Get 50% Instant Discount on your first booking up to ₹150.',
    discountType: 'Percentage',
    discountValue: 50,
    minBookingAmount: 300,
    maxDiscount: 150,
    validTill: '2027-12-31T23:59:59.000Z',
    isActive: true,
  },
  {
    _id: '660000000000000000004002',
    code: 'WEEKEND100',
    description: 'Flat ₹100 discount on blockbuster movie tickets.',
    discountType: 'Fixed',
    discountValue: 100,
    minBookingAmount: 500,
    maxDiscount: 100,
    validTill: '2027-12-31T23:59:59.000Z',
    isActive: true,
  },
  {
    _id: '660000000000000000004003',
    code: 'BMSUPI20',
    description: '20% off up to ₹120 on UPI & Card payments.',
    discountType: 'Percentage',
    discountValue: 20,
    minBookingAmount: 250,
    maxDiscount: 120,
    validTill: '2027-12-31T23:59:59.000Z',
    isActive: true,
  },
  {
    _id: '660000000000000000004004',
    code: 'BLOCKBUSTER75',
    description: 'Flat ₹75 instant cashback discount on orders above ₹350.',
    discountType: 'Fixed',
    discountValue: 75,
    minBookingAmount: 350,
    maxDiscount: 75,
    validTill: '2027-12-31T23:59:59.000Z',
    isActive: true,
  },
];

const buildInitialUsers = () => {
  const salt = bcrypt.genSaltSync(10);
  return [
    {
      _id: '660000000000000000000001',
      name: 'CineBook Admin',
      email: 'admin@cinebook.com',
      password: bcrypt.hashSync('admin123', salt),
      role: 'admin',
      phone: '+91 9876543210',
      avatar: '/actors/ranbir-kapoor.jpg',
      loyaltyPoints: 500,
      wishlist: [],
    },
    {
      _id: '660000000000000000000002',
      name: 'Demo User',
      email: 'demo@cinebook.com',
      password: bcrypt.hashSync('demo123', salt),
      role: 'user',
      phone: '+91 9123456789',
      avatar: '/actors/yash.jpg',
      loyaltyPoints: 250,
      wishlist: [],
    },
  ];
};

const TIER_SHOWTIMES = {
  mega: ['09:30 AM', '12:45 PM', '03:45 PM', '06:45 PM', '09:30 PM'],
  blockbuster: ['10:15 AM', '01:45 PM', '06:00 PM', '09:45 PM'],
  hit: ['11:00 AM', '04:00 PM', '08:30 PM'],
  moderate: ['01:15 PM', '07:00 PM'],
};

const TIER_THEATRE_LIMIT = {
  mega: 72,       // All 72 theatres across India
  blockbuster: 50, // 50 theatres across India
  hit: 36,         // 36 theatres across major metros & regional hubs
  moderate: 20,    // 20 select multiplexes
};

const generateShowsForWindow = (movies = MOVIES, theatres = THEATRES, screens = SCREENS) => {
  const now = new Date();
  const shows = [];
  let counter = 1;

  const screensByTheatre = new Map();
  screens.forEach((sc) => {
    const key = String(sc.theatre);
    if (!screensByTheatre.has(key)) screensByTheatre.set(key, []);
    screensByTheatre.get(key).push(sc);
  });

  const nowShowing = movies.filter((m) => m.isNowShowing);

  for (let dayOffset = 0; dayOffset <= 2; dayOffset++) {
    const showDate = new Date(now);
    showDate.setHours(12, 0, 0, 0);
    showDate.setDate(showDate.getDate() + dayOffset);
    const dateISO = showDate.toISOString();

    for (const movie of nowShowing) {
      const tier = movie.performanceTier || (movie.isTrending ? 'blockbuster' : 'hit');
      const timesList = TIER_SHOWTIMES[tier] || TIER_SHOWTIMES.hit;
      const maxTheatres = Math.min(theatres.length, TIER_THEATRE_LIMIT[tier] || 36);

      // Spread evenly across all 10 cities by picking theatres with stride/modulus or slice
      const selectedTheatres =
        maxTheatres >= theatres.length
          ? theatres
          : theatres.filter((_, idx) => Math.floor((idx * maxTheatres) / theatres.length) !== Math.floor(((idx - 1) * maxTheatres) / theatres.length));

      for (let tIdx = 0; tIdx < selectedTheatres.length; tIdx++) {
        const theatre = selectedTheatres[tIdx];
        const theatreScreens = screensByTheatre.get(String(theatre._id)) || [screens[0]];

        for (let sIdx = 0; sIdx < timesList.length; sIdx++) {
          const time = timesList[sIdx];
          const screen = theatreScreens[sIdx % theatreScreens.length];
          const isPrime = sIdx >= Math.floor(timesList.length / 2);
          const format = movie.format[sIdx % movie.format.length] || '2D';

          shows.push({
            _id: makeObjectId('66000000000000000001', counter++),
            movie: movie._id,
            theatre: theatre._id,
            screen: screen._id,
            date: dateISO,
            startTime: time,
            format,
            language: movie.language[0] || 'Hindi',
            ticketPrices:
              tier === 'mega'
                ? isPrime
                  ? { VIP: 550, Premium: 390, Gold: 280, Silver: 200 }
                  : { VIP: 480, Premium: 340, Gold: 240, Silver: 180 }
                : isPrime
                ? { VIP: 490, Premium: 350, Gold: 250, Silver: 190 }
                : { VIP: 420, Premium: 300, Gold: 220, Silver: 160 },
            bookedSeats:
              tier === 'mega'
                ? ['A3', 'A4', 'A5', 'B4', 'B5', 'C4', 'C5', 'C6', 'D4', 'D5', 'E6']
                : tier === 'blockbuster'
                ? ['A4', 'B5', 'C5', 'C6', 'D4', 'D5']
                : ['C4', 'C5'],
            status: 'Active',
          });
        }
      }
    }
  }
  return shows;
};

const INITIAL_REVIEWS = [
  {
    _id: '660000000000000000005001',
    movie: '660000000000000000001002',
    user: '660000000000000000000002',
    rating: 5,
    comment: 'Ranbir Kapoor as Lord Rama, Yash as Ravana, and Sai Pallavi as Sita deliver pure magic. Watching all 3h 15m in IMAX 3D is unforgettable!',
    createdAt: new Date().toISOString(),
  },
  {
    _id: '660000000000000000005002',
    movie: '660000000000000000001001',
    user: '660000000000000000000002',
    rating: 5,
    comment: 'Nearly 4 hours of gripping espionage! Ranveer Singh and R. Madhavan are extraordinary on the big screen.',
    createdAt: new Date().toISOString(),
  },
  {
    _id: '660000000000000000005003',
    movie: '660000000000000000001005',
    user: '660000000000000000000002',
    rating: 5,
    comment: 'Wildfire mass entertainer! Theatre erupted during every single elevation block.',
    createdAt: new Date().toISOString(),
  },
];

module.exports = {
  CITIES,
  MOVIES,
  THEATRES,
  SCREENS,
  COUPONS,
  INITIAL_REVIEWS,
  buildInitialUsers,
  generateShowsForWindow,
};
