/**
 * Inline, render-blocking script (buildPlan §7.2): sets data-mode, data-phase, data-scene and
 * data-theme on <html> before first paint, so there is no theme flash. It must be a plain string,
 * so it repeats the rules in ./sky.ts; tests/shell/theme-script.test.ts keeps the two identical.
 */
export const THEME_SCRIPT = `(function(){try{
var m=localStorage.getItem('mode');if(m!=='day'&&m!=='night')m='auto';
var d=new Date(),h=d.getHours()+d.getMinutes()/60;
var p=h>=5&&h<7?'dawn':h>=7&&h<17?'day':h>=17&&h<18?'golden':h>=18&&h<19?'dusk':'night';
var w=['dawn','day','golden'];
var s=m==='night'?'night':m==='day'?(w.indexOf(p)>-1?p:'day'):p;
var e=document.documentElement;
e.dataset.mode=m;e.dataset.phase=p;e.dataset.scene=s;e.dataset.theme=w.indexOf(s)>-1?'light':'dark';
}catch(_){}})()`
