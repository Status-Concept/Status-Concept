import src from '../assets/images/kitchen/kitchen-hero.webp'
import w480 from '../assets/images/kitchen/kitchen-hero-480.webp'
import w800 from '../assets/images/kitchen/kitchen-hero-800.webp'
import w1440 from '../assets/images/kitchen/kitchen-hero-1440.webp'

// The Outdoor Kitchens photo, with smaller copies for the category tiles.
export const kitchenHero = {
  src,
  srcSet: `${w480} 480w, ${w800} 800w, ${w1440} 1440w, ${src} 1920w`,
}
