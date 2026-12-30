import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Draggable } from 'gsap/Draggable';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { Observer } from 'gsap/Observer';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(
  useGSAP,
  Observer,
  SplitText,
  DrawSVGPlugin,
  Draggable,
  InertiaPlugin
);

export {
  gsap,
  useGSAP,
  Observer,
  SplitText,
  DrawSVGPlugin,
  Draggable,
  InertiaPlugin,
};
