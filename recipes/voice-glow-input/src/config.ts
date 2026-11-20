export const C = {
  fps: 60, duration: 8.8,
  copy: {brand:'cresavo', brandEnd:'.', placeholder:'Ask Cresavo anything...', listening:'Listening...', thinking:'Thinking...', transcript:'Book a haircut with Sara on Friday', greeting:"Hi, I'm Cresavo. What can I book for you?", header:'CRESAVO', headerDivider:' / ', headerSuffix:'ASSISTANT', agent:'Agent', booked:'Booked', appointment:'Fri 14:00 with Sara', details:'Studio Lind · Klippning · 45 min · 590 kr', tagline:'More time. On your terms.', url:'github.com/Cresavo/cresavo', license:'Open source · AGPL', check:'✓', close:'×', add:'+', chevron:'⌄'},
  color: {background:'#0a0a0a', panel:'#1a1a1a', border:'#303030', text:'#f4f2ef', muted:'#999999', accent:'#d7aa87', button:'#303030', buttonBorder:'#424242', buttonText:'#dddddd', greeting:'#d1d1d1', card:'#242321', cardBorder:'#48403a', cardDetail:'#a8a19c', accentText:'#201813', shadow:'rgba(0,0,0,.42)', cursor:'#080808', white:'#ffffff', header:'#777777', agentBorder:'#414141', status:'#a0a0a0', url:'#a9a9a9', bloom:'65,160,218'},
  time: {click:.45, open:.5, type:.9, tilt:1.1, peak:2, returnStart:2.7, result:4.2, think:3, hover:4.6, hoverEnd:6.6, end:7.5, openDuration:.35, morph:.3, closeDuration:.25, hoverIn:.25, hoverOut:6.45, hoverOutDuration:.2, endDuration:.25, cursorMoveEnd:4.4, hoverCameraIn:.35, clickWidth:.07},
  camera: {zoom:1.82, portraitZoom:1.65, hoverZoom:1.04, portraitHoverZoom:1.02, portraitTextShift:0, wideTextShift:45, perspective:1200, rotateX:3, rotateY:7.5, rotateZ:-4.5, chatBlur:9, edgeBlur:3},
  particle: {step:6.5, size:4.5, rows:24, seed:927, height:68, hoverHeight:58, beamHeight:24, beamHueStart:185, beamHueRange:90, beamSweepSpeed:1.67, beamMinBrightness:.88, beamGlowAlpha:.85, canvasHeight:160, hueSpan:430, hueSpeed:30, dustCount:36, bloomAlpha:.24, bloomHeight:40, moundWidth:2.1, rippleFrequency:13, rippleSpeed:10, hoverWidth:.16, dustSpread:.38, dustRise:65, sweepWidth:.19, dither:[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]},
  // Each jump cut is a hard camera change; origin values are percentages.
  cuts: [
    {start:6.6,end:6.9,zoom:2.3,rotateX:0,rotateY:0,rotateZ:-3,originX:50,originY:91,blur:3},
    {start:6.9,end:7.2,zoom:1.02,rotateX:2,rotateY:7,rotateZ:3,originX:50,originY:65,blur:1},
    {start:7.2,end:7.5,zoom:2,rotateX:0,rotateY:-5,rotateZ:3,originX:80,originY:90,blur:4},
  ],
  motion:{easePower:3, cutCursorX:.62},
  endCard:{wideBrand:150,tallBrand:145,wideTagline:42,tallTagline:42,wideUrl:30,tallUrl:32,wideLicense:26,tallLicense:28},
  voice: {syllables:18, minDuration:.12, durationRange:.10, minStrength:.55, strengthRange:.45, samples:120, envelopePower:.65, modulationBase:.78, modulationA:.14, modulationB:.08, frequencyA:17, frequencyB:31, bandBase:.74, bandAmount:.26, bandFrequency:7, bandFrequencyStep:1.4, bandPhase:1.7},
  ui: {idleHeight:124, expandedHeight:270, button:64, radius:32, statusSize:23, bodySize:38, labelSize:24, shadow:'0 24px 70px rgba(0,0,0,.42)', panelSpring:{damping:17,stiffness:180,mass:.7}, resultSpring:{damping:12,stiffness:230,mass:.7}},
  layout: {wide:{frameWidth:1920, frameHeight:1080, width:1250, chatWidth:1090, chatHeight:330, top:175, gap:30, cameraOriginY:530, zoom:1.6}, tall:{frameWidth:1080, frameHeight:1920, width:1015, chatWidth:970, chatHeight:500, top:345, gap:34, cameraOriginY:730, zoom:.98, idleHeight:150, expandedHeight:330, button:84, bodySize:40, statusSize:30, labelSize:30}},
};
