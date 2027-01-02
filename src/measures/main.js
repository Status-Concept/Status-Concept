import './measures.css'
import { products } from './products.js'
import { showMeasures } from './page.js'

const logo = new URL('../assets/images/logo-status.png', import.meta.url).href
const files = import.meta.glob('./pictures/*.webp', { eager: true, query: '?url&no-inline', import: 'default' })
showMeasures(document.getElementById('measures'), { products, logo, picture: name => files[`./pictures/${name}.webp`] })
