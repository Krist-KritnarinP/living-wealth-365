import { ROUTES } from './routes';

export const HERO_IMAGE_ASPECT_CLASSES = {
  '16:9': 'aspect-[16/9]',
  '4:3': 'aspect-[4/3]',
  '4:5': 'aspect-[4/5]',
};

export const SUBPAGE_HERO_SLOTS = [
  { key: 'wellbeing', label: 'Wellbeing (สุขภาพ)', route: ROUTES.WELLBEING },
  { key: 'wealth', label: 'Wealth & ประกัน AIA', route: ROUTES.WEALTH },
  { key: 'earthEnergy', label: 'Earth & Energy (แร่ธาตุ)', route: ROUTES.EARTH_ENERGY },
  { key: 'life', label: 'Life Map (ออกแบบชีวิต)', route: ROUTES.LIFE },
  { key: 'innerLife', label: 'Inner Life (โลกภายใน)', route: ROUTES.INNER_LIFE },
  { key: 'about', label: 'About Us (เกี่ยวกับเรา)', route: ROUTES.ABOUT },
  { key: 'workshops', label: 'Workshops (เวิร์กชอป)', route: ROUTES.WORKSHOPS },
  { key: 'nonLife', label: 'ประกันวินาศภัย', route: ROUTES.NON_LIFE },
  { key: 'tax', label: 'คำนวณภาษี 2569', route: ROUTES.TAX },
  { key: 'tools', label: 'ศูนย์รวมเครื่องมือ', route: ROUTES.TOOLS },
];
