import { BASE_PATH } from './base-path'
import { beirutClock } from './beirut'

export type ThemeChoice = 'auto' | 'day' | 'night'
export type Theme = 'day' | 'night'
export const THEME_KEY = 'qcore-theme'
export const RGB_KEY = 'qcore-rgb'
export const GRAPHICS_KEY = 'qcore-graphics'
export const BOOT_KEY = 'qcore-boot'
export const MOTION_KEY = 'qcore-motion'
/**
 * The loading drawing never lasts longer than 1.8 seconds (plan M3-01). This timer comes earlier, because a busy
 * page can delay it. The CSS animation boot-end finishes the picture in time even when no script can run.
 */
export const BOOT_LIMIT = 1500

/** Day is 06:30 to 18:30 in Beirut. */
export const beirutTheme = (now: Date): Theme => {
  const { minutes } = beirutClock(now)
  return minutes >= 390 && minutes < 1110 ? 'day' : 'night'
}
export const resolveTheme = (choice: ThemeChoice, now: Date): Theme =>
  choice === 'auto' ? beirutTheme(now) : choice

/**
 * Runs in <head> before the first paint, so there is no flash of the wrong theme or lighting.
 * Pages stay static. theme.test.ts checks that it always agrees with resolveTheme().
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement,c='auto',s;
try{c=localStorage.getItem('${THEME_KEY}')||'auto'}catch(e){}
if(c!=='day'&&c!=='night'){var p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Beirut',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':'),m=p[0]*60+ +p[1];c=m>=390&&m<1110?'day':'night'}
d.dataset.theme=c;
try{s=JSON.parse(localStorage.getItem('${RGB_KEY}')||'null')}catch(e){}
if(s&&s.accent&&/^#[0-9a-f]{6}$/.test(s.accent.night)&&/^#[0-9a-f]{6}$/.test(s.accent.day)){d.style.setProperty('--accent-night',s.accent.night);d.style.setProperty('--accent-day',s.accent.day)}
if(s&&/^(static|breathing|wave|reactive)$/.test(s.mode))d.dataset.rgb=s.mode;
try{if(localStorage.getItem('${GRAPHICS_KEY}')==='off')d.dataset.quality='off'}catch(e){}
if(navigator.connection&&navigator.connection.saveData)d.dataset.quality='off';
var less=matchMedia('(prefers-reduced-motion: reduce)').matches;try{less=less||localStorage.getItem('${MOTION_KEY}')==='less'}catch(e){}
if(less)d.dataset.motion='less';
var seen=0;try{seen=sessionStorage.getItem('${BOOT_KEY}')}catch(e){}
if(!seen&&location.pathname==='${BASE_PATH}/'&&d.dataset.quality!=='off'&&!/[?&]freeze=1/.test(location.search)&&!less){d.dataset.boot='on';try{sessionStorage.setItem('${BOOT_KEY}','1')}catch(e){}d.style.setProperty('--boot','0.08');setTimeout(function(){if(d.dataset.boot==='on')d.dataset.boot='done'},${BOOT_LIMIT})}})()`
