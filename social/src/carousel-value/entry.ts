import {createElement} from 'react';
import {registerRoot, Still} from 'remotion';
import {H, slidesOf, ValueSlide, W} from './ValueSlide';
import type {ValueCarousel} from './ValueSlide';

// Its own root (render-value.mjs): the whole bundle is this one slide. The carousel comes as a prop.
const Slide = ({carousel, n}: {carousel: ValueCarousel; n: number}) => createElement(ValueSlide, {slide: slidesOf(carousel)[n], cover: n === 0});
registerRoot(() => createElement(Still as any, {id: 'value', component: Slide, width: W, height: H}));
