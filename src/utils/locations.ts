export interface Region {
  name: string;
  districts: string[];
}

export const TANZANIA_LOCATIONS: Region[] = [
  {
    name: 'Dar es Salaam',
    districts: ['Kinondoni', 'Ilala', 'Temeke', 'Ubungo', 'Kigamboni']
  },
  {
    name: 'Arusha',
    districts: ['Arusha Mjini', 'Meru', 'Karatu', 'Monduli', 'Arumeru', 'Longido']
  },
  {
    name: 'Mwanza',
    districts: ['Nyamagana', 'Ilemela', 'Sengerema', 'Geita', 'Misungwi', 'Magu']
  },
  {
    name: 'Dodoma',
    districts: ['Dodoma Mjini', 'Bahi', 'Chamwino', 'Kondoa', 'Mpwapwa', 'Kongwa']
  },
  {
    name: 'Kilimanjaro',
    districts: ['Moshi Mjini', 'Hai', 'Rombo', 'Same', 'Moshi Vijijini', 'Siha']
  },
  {
    name: 'Morogoro',
    districts: ['Morogoro Mjini', 'Kilosa', 'Kilombero', 'Ulanga', 'Mvomero']
  },
  {
    name: 'Mbeya',
    districts: ['Mbeya Mjini', 'Rungwe', 'Mbarali', 'Chunya', 'Kyela']
  },
  {
    name: 'Tanga',
    districts: ['Tanga Mjini', 'Muheza', 'Korogwe', 'Lushoto', 'Pangani', 'Handeni']
  },
  {
    name: 'Iringa',
    districts: ['Iringa Mjini', 'Mufindi', 'Njombe', 'Kilolo']
  },
  {
    name: 'Zanzibar',
    districts: ['Mjini Magharibi', 'Kaskazini Unguja', 'Kusini Unguja', 'Chake Chake', 'Wete']
  }
];

export const CATEGORIES = [
  { nameEn: 'Properties', nameSw: 'Nyumba', icon: '🏠', value: 'Nyumba' },
  { nameEn: 'Vehicles', nameSw: 'Magari', icon: '🚗', value: 'Magari' },
  { nameEn: 'Plots & Land', nameSw: 'Viwanja', icon: '🌍', value: 'Viwanja' },
  { nameEn: 'Jobs', nameSw: 'Ajira', icon: '💼', value: 'Ajira' },
  { nameEn: 'Phones & Electronics', nameSw: 'Simu & Electronics', icon: '📱', value: 'Simu & Electronics' },
  { nameEn: 'Clothing & Fashion', nameSw: 'Mitumba & Nguo', icon: '👕', value: 'Mitumba & Nguo' },
  { nameEn: 'Furniture', nameSw: 'Samani', icon: '🛋️', value: 'Samani' },
  { nameEn: 'Livestock & Agriculture', nameSw: 'Mifugo & Kilimo', icon: '🐄', value: 'Mifugo & Kilimo' },
  { nameEn: 'Businesses for Sale', nameSw: 'Biashara Zinauzwa', icon: '🏢', value: 'Biashara Zinauzwa' },
  { nameEn: 'Other Goods', nameSw: 'Bidhaa Mbalimbali', icon: '📦', value: 'Bidhaa Mbalimbali' }
];
