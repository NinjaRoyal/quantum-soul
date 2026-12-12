import {startParticles as fallback} from './royal-fallback.js';
import {startParticles as cinematic} from './cinematic.js';
export function startParticles(canvas,a,b){cinematic(canvas,a,b).catch(error=>{console.warn('WebGL unavailable; using Royal Dimensions',error);const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);fallback(replacement,a,b);});}
