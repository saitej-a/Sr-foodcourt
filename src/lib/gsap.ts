import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { CustomEase } from 'gsap/CustomEase'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, ScrollToPlugin, CustomEase, SplitText, Flip)

// Same curve as --ease-out in index.css: cubic-bezier(0.23, 1, 0.32, 1)
CustomEase.create('token-out', 'M0,0 C0.23,1 0.32,1 1,1')

export { gsap, ScrollTrigger, ScrollSmoother, SplitText, Flip }
