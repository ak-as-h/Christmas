import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Observer } from 'gsap/Observer';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  SplitText,
  MotionPathPlugin,
  CustomEase,
  Observer
);

ScrollTrigger.config({
  ignoreMobileResize: true,
});

CustomEase.create('storybookOut', 'M0,0 C0.16,1 0.3,1 1,1');

export { gsap, useGSAP, ScrollTrigger, SplitText, MotionPathPlugin, CustomEase, Observer };
