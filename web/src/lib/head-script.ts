import { BASE_PATH } from './base-path'

export const RGB_KEY = 'qcore-rgb'
export const GRAPHICS_KEY = 'qcore-graphics'
export const BOOT_KEY = 'qcore-boot'
export const MOTION_KEY = 'qcore-motion'
/**
 * The loading drawing never lasts longer than 1.8 seconds (plan M3-01). This timer comes earlier, because a busy
 * page can delay it. The CSS animation boot-end finishes the picture in time even when no script can run.
 */
export const BOOT_LIMIT = 1500

/**
 * Runs in <head> before the first paint, so there is no flash of the wrong lighting. Pages stay static.
 * Older visits saved the colour as { night, day }, from the time when there was a light version of the site.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement,s,a;
try{s=JSON.parse(localStorage.getItem('${RGB_KEY}')||'null')}catch(e){}
a=s&&s.accent&&(s.accent.night||s.accent);
if(/^#[0-9a-f]{6}$/.test(a))d.style.setProperty('--accent',a);
if(s&&/^(static|breathing|wave|reactive)$/.test(s.mode))d.dataset.rgb=s.mode;
try{if(localStorage.getItem('${GRAPHICS_KEY}')==='off')d.dataset.quality='off'}catch(e){}
if(navigator.connection&&navigator.connection.saveData)d.dataset.quality='off';
var less=matchMedia('(prefers-reduced-motion: reduce)').matches;try{less=less||localStorage.getItem('${MOTION_KEY}')==='less'}catch(e){}
if(less)d.dataset.motion='less';
var seen=0;try{seen=sessionStorage.getItem('${BOOT_KEY}')}catch(e){}
if(!seen&&location.pathname==='${BASE_PATH}/'&&d.dataset.quality!=='off'&&!/[?&]freeze=1/.test(location.search)&&!less){d.dataset.boot='on';try{sessionStorage.setItem('${BOOT_KEY}','1')}catch(e){}d.style.setProperty('--boot','0.08');setTimeout(function(){if(d.dataset.boot==='on')d.dataset.boot='done'},${BOOT_LIMIT})}})()`
