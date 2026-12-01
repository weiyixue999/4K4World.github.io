const phoneDetailRegions = {
  "examples/phone_captured_1": [
    0.47,
    0.36
  ],
  "examples/phone_captured_3": [
    0.69,
    0.39
  ],
  "examples_others/15": [
    0.486,
    0.819
  ],
  "examples_others/1": [
    0.49,
    0.64
  ],
  "examples/phone_captured_5": [
    0.68,
    0.82
  ],
  "examples_others/2": [
    0.56,
    0.52
  ],
  "examples_others/5": [
    0.43,
    0.59
  ],
  "examples_others/7": [
    0.75,
    0.71
  ],
  "examples_others/9": [
    0.6,
    0.7
  ],
  "examples/phone_captured_2": [
    0.53,
    0.29
  ],
  "examples_others/16": [
    0.51,
    0.68
  ],
  "examples_others/18": [
    0.48,
    0.5
  ],
  "examples_others/19": [
    0.12,
    0.69
  ],
  "examples/phone_captured_4": [
    0.54,
    0.34
  ],
  "examples_others/8": [
    0.62,
    0.57
  ],
  "examples_others/phone_captured_test_3": [
    0.43,
    0.5
  ],
  "examples_others/20": [
    0.62,
    0.24
  ],
  "examples_others/21": [
    0.54,
    0.31
  ],
  "examples_others/22": [
    0.48,
    0.48
  ],
  "examples_others/14": [
    0.45,
    0.32
  ],
  "examples_others/11": [
    0.58,
    0.47
  ]
};
(() => {
'use strict';
const video = document.getElementById('phone-spiralVideo');
const clips = JSON.parse(document.getElementById('phone-video-data').textContent);
const select = document.getElementById('phone-videoScene');
const stage = video.closest('.video-stage');
const surface = document.createElement('div');
surface.className = 'phone-detail-surface';
video.before(surface); surface.append(video);
const box = document.createElement('div'); box.className = 'phone-detail-box';
const panel = document.createElement('div'); panel.className = 'phone-detail-panel';
const title = document.createElement('div'); title.textContent = '4K DETAIL · 1:1';
const canvas = document.createElement('canvas'); canvas.setAttribute('aria-label', 'Native 4K video detail');
panel.append(title, canvas); surface.append(box, panel);
const controls = document.createElement('label'); controls.className = 'phone-detail-controls';
const toggle = document.createElement('input'); toggle.type = 'checkbox';
controls.append(toggle, document.createTextNode('4K detail'));
const hint = document.createElement('span'); hint.textContent = 'Click the video to inspect a region.';
controls.append(hint); stage.querySelector('.explore-transport').after(controls);
const context = canvas.getContext('2d', {alpha:false});
let manual = null;
function reset() {
 manual = null; toggle.checked = Boolean(phoneDetailRegions[clips[Number(select.value)].scene]);
 box.hidden = panel.hidden = true;
}
function draw() {
 const clip = clips[Number(select.value)];
 if (!toggle.checked || video.readyState < 2 || video.seeking) {box.hidden = panel.hidden = true; return;}
 const bounds = video.getBoundingClientRect();
 const scale = Math.min(bounds.width/video.videoWidth, bounds.height/video.videoHeight);
 const left = (bounds.width-video.videoWidth*scale)/2, top = (bounds.height-video.videoHeight*scale)/2;
 // Keep the selected image region fixed throughout playback and looping.
 const point = phoneDetailRegions[clip.scene] || [0.5, 0.5];
 const center = manual || [point[0]*video.videoWidth, point[1]*video.videoHeight];
 box.hidden = panel.hidden = false;
 // Match each source pixel to one device pixel, including high-density displays.
 const dpr = window.devicePixelRatio || 1;
 const w = Math.min(video.videoWidth, Math.round(canvas.getBoundingClientRect().width*dpr));
 const h = Math.min(video.videoHeight, Math.round(canvas.getBoundingClientRect().height*dpr));
 if (!w || !h) return;
 if (canvas.width !== w || canvas.height !== h) {canvas.width=w;canvas.height=h;}
 const x = Math.max(0,Math.min(video.videoWidth-w,Math.round(center[0]-w/2)));
 const y = Math.max(0,Math.min(video.videoHeight-h,Math.round(center[1]-h/2)));
 context.drawImage(video,x,y,w,h,0,0,w,h);
 Object.assign(box.style,{left:(left+x*scale)+'px',top:(top+y*scale)+'px',width:(w*scale)+'px',height:(h*scale)+'px'});
}
video.addEventListener('click', e => {
 const r = video.getBoundingClientRect(), scale = Math.min(r.width/video.videoWidth,r.height/video.videoHeight);
 if (!scale || video.readyState < 2) return;
 const x=(e.clientX-r.left-(r.width-video.videoWidth*scale)/2)/scale;
 const y=(e.clientY-r.top-(r.height-video.videoHeight*scale)/2)/scale;
 if(x<0||y<0||x>video.videoWidth||y>video.videoHeight)return;
 manual=[x,y];toggle.checked=true;draw();
});
toggle.addEventListener('change',draw);
video.addEventListener('emptied',reset);
['loadeddata','seeked','timeupdate'].forEach(event=>video.addEventListener(event,draw));
new ResizeObserver(draw).observe(video);
if (video.requestVideoFrameCallback) {
 const update=()=>{draw();video.requestVideoFrameCallback(update);}; video.requestVideoFrameCallback(update);
}
reset();
})();
