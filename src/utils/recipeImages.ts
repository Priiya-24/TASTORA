export const HERO_IMAGE = '/src/assets/images/hero_tastora_feast_1797572104992.jpg';

export const RECIPE_PHOTOS: Record<string, string> = {
  'paneer-butter-masala': '/src/assets/images/recipe_paneer_butter_masala_1797572106295.jpg',
  'vegetable-biryani': '/src/assets/images/recipe_vegetable_biryani_1797572106424.jpg',
  'creamy-mushroom-pasta': '/src/assets/images/recipe_mushroom_pasta_1797572105818.jpg',
  'korean-bibimbap': '/src/assets/images/recipe_korean_bibimbap_1797572107319.jpg',
  'chocolate-brownies': '/src/assets/images/recipe_chocolate_brownies_1797572107702.jpg',
};

export interface DishPalette {
  bg: string;
  accent: string;
  secondary: string;
  plate: string;
  motif:
    | 'curry'
    | 'rice'
    | 'dosa'
    | 'chole'
    | 'greens'
    | 'dal'
    | 'paratha'
    | 'idli'
    | 'pasta'
    | 'pizza'
    | 'sushi'
    | 'tacos'
    | 'salad'
    | 'lasagna'
    | 'hummus'
    | 'pancakes'
    | 'brownies';
}

export const DISH_VISUAL_THEMES: Record<string, DishPalette> = {
  'paneer-butter-masala': { bg: '#F4EAE0', accent: '#B84A27', secondary: '#702C3C', plate: '#FAF6F0', motif: 'curry' },
  'vegetable-biryani': { bg: '#F2E7D8', accent: '#C68B2C', secondary: '#556B3D', plate: '#FAF6F0', motif: 'rice' },
  'masala-dosa': { bg: '#F3EADF', accent: '#B97E37', secondary: '#4F6A40', plate: '#FAF6F0', motif: 'dosa' },
  'chole-bhature': { bg: '#EFE4D6', accent: '#6F3B2B', secondary: '#C48A3A', plate: '#FAF6F0', motif: 'chole' },
  'palak-paneer': { bg: '#E9EDE6', accent: '#3F6A44', secondary: '#FAF6F0', plate: '#FAF6F0', motif: 'greens' },
  'dal-tadka': { bg: '#F5EBDC', accent: '#CE8C25', secondary: '#8E352E', plate: '#FAF6F0', motif: 'dal' },
  'aloo-paratha': { bg: '#F3E8D8', accent: '#A86E34', secondary: '#5A7145', plate: '#FAF6F0', motif: 'paratha' },
  'chicken-chettinad': { bg: '#F1E3DF', accent: '#8F2D27', secondary: '#4E5D39', plate: '#FAF6F0', motif: 'curry' },
  'idli-sambar': { bg: '#F4ECE2', accent: '#BD6B2C', secondary: '#4B6941', plate: '#FAF6F0', motif: 'idli' },
  'vegetable-pulao': { bg: '#F2ECE0', accent: '#5D7A47', secondary: '#C98A3B', plate: '#FAF6F0', motif: 'rice' },
  'butter-chicken': { bg: '#F4E5DF', accent: '#B34125', secondary: '#E8D4B7', plate: '#FAF6F0', motif: 'curry' },
  'masala-khichdi': { bg: '#F4ECD9', accent: '#C68A2A', secondary: '#5B7448', plate: '#FAF6F0', motif: 'dal' },
  'creamy-mushroom-pasta': { bg: '#EFEAE3', accent: '#7A5F47', secondary: '#4D613D', plate: '#FAF6F0', motif: 'pasta' },
  'margherita-pizza': { bg: '#F4E8E1', accent: '#B83D2B', secondary: '#486F40', plate: '#FAF6F0', motif: 'pizza' },
  'vegetable-sushi': { bg: '#EAECE8', accent: '#334039', secondary: '#D97B48', plate: '#FAF6F0', motif: 'sushi' },
  'korean-bibimbap': { bg: '#F0E7E2', accent: '#A8382B', secondary: '#4D6D42', plate: '#FAF6F0', motif: 'rice' },
  'mexican-tacos': { bg: '#F5E9DC', accent: '#BC4B2B', secondary: '#5D7B3B', plate: '#FAF6F0', motif: 'tacos' },
  'thai-green-curry': { bg: '#E9EDE5', accent: '#4C7343', secondary: '#C97B35', plate: '#FAF6F0', motif: 'curry' },
  'greek-salad': { bg: '#EBF0EC', accent: '#702C3C', secondary: '#4E7342', plate: '#FAF6F0', motif: 'salad' },
  'vegetable-lasagna': { bg: '#F3E7E1', accent: '#A83C28', secondary: '#4F6E42', plate: '#FAF6F0', motif: 'lasagna' },
  'hummus-and-pita': { bg: '#F4ECE0', accent: '#C69E63', secondary: '#A83F28', plate: '#FAF6F0', motif: 'hummus' },
  'fried-rice': { bg: '#F2EAD9', accent: '#B57B32', secondary: '#4E7043', plate: '#FAF6F0', motif: 'rice' },
  'pancakes': { bg: '#F5ECE1', accent: '#B37133', secondary: '#702C3C', plate: '#FAF6F0', motif: 'pancakes' },
  'chocolate-brownies': { bg: '#EDE4DF', accent: '#4A2B24', secondary: '#702C3C', plate: '#FAF6F0', motif: 'brownies' },
};
