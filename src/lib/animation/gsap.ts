/**
 * Single place where GSAP plugins are registered. Always import gsap,
 * ScrollTrigger and useGSAP from here so registration happens exactly once.
 */
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export { gsap, ScrollTrigger, useGSAP }
