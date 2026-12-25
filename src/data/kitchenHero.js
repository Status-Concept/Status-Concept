import src from '../assets/images/kitchen/kitchen-hero.webp'
import w480 from '../assets/images/kitchen/kitchen-hero-480.webp'
import w800 from '../assets/images/kitchen/kitchen-hero-800.webp'
import w1200 from '../assets/images/kitchen/kitchen-hero-1200.webp'
import w1440 from '../assets/images/kitchen/kitchen-hero-1440.webp'
import black480 from '../assets/images/kitchen/black-stainless-steel-lifestyle-480.webp'
import black800 from '../assets/images/kitchen/black-stainless-steel-lifestyle-800.webp'
import black1200 from '../assets/images/kitchen/black-stainless-steel-lifestyle-1200.webp'
import black1440 from '../assets/images/kitchen/black-stainless-steel-lifestyle-1440.webp'
import blackFull from '../assets/images/kitchen/black-stainless-steel-lifestyle.webp'
import carbon480 from '../assets/images/kitchen/carbon-line-teak-lifestyle-480.webp'
import carbon800 from '../assets/images/kitchen/carbon-line-teak-lifestyle-800.webp'
import carbon1200 from '../assets/images/kitchen/carbon-line-teak-lifestyle-1200.webp'
import carbon1440 from '../assets/images/kitchen/carbon-line-teak-lifestyle-1440.webp'
import carbonFull from '../assets/images/kitchen/carbon-line-teak-lifestyle.webp'

// The Outdoor Kitchens photo, with smaller copies for the category tiles.
export const kitchenHero = {
  src,
  srcSet: `${w480} 480w, ${w800} 800w, ${w1200} 1200w, ${w1440} 1440w, ${src} 1920w`,
}

// One photograph for each kitchen collection, by collection slug.
export const kitchenCollectionPhotos = {
  'black-stainless-steel': {
    src: blackFull, srcSet: `${black480} 480w, ${black800} 800w, ${black1200} 1200w, ${black1440} 1440w, ${blackFull} 2560w`, width: 2560, height: 1440,
  },
  'carbon-line-teak': {
    src: carbonFull, srcSet: `${carbon480} 480w, ${carbon800} 800w, ${carbon1200} 1200w, ${carbon1440} 1440w, ${carbonFull} 1800w`, width: 1800, height: 1013,
  },
  teak: { ...kitchenHero, width: 1920, height: 1209 },
}
