/** Edit this file to customize the video. To use the fictional barber example,
 * change the final export below from defaultConfig to barberConfig.
 * Timing values are seconds; fps and duration determine the composition length.
 */
import {barberConfig} from './config.barber.example';

const defaultConfig = {
  brand: {productName:'Cresavo', wordmark:'cresavo', dot:'.', tagline:'More time. On your terms.', url:'github.com/Cresavo/cresavo', licence:'Open source · AGPL'},
  status: {before:'Gateway · connected', after:'Booking created'},
  booking: {
    label:{before:'Request via ChatGPT',after:'Booking confirmed'},
    request:'“Book a haircut Friday 14:00”', title:{before:'Klippning with Sara',after:'Your appointment'},
    badge:'Booked', subtitle:'Studio Lind · Fri 14:00',
    rows:[
      {before:{label:'Service',value:'Klippning'},after:{label:'Stylist',value:'Sara'}},
      {before:{label:'When',value:'Fri 14:00'},after:{label:'Duration',value:'45 min'}},
      {before:{label:'Duration',value:'45 min'},after:{label:'Price',value:'590 kr'}},
      {before:{label:'Price',value:'590 kr'},after:{label:'Confirmation SMS',value:'Queued'}},
    ], button:{before:'Yes, book it',after:'Booked'},
  },
  calendar:{title:'This week',range:'12:00–16:00', weekdays:['Mon','Tue','Wed','Thu','Fri'],times:['12:00','13:00','14:00','15:00','16:00'],slot:{column:4,row:2,before:'Free',after:['Klippning','Sara']}},
  reminder:{title:{before:'Reminder SMS · Thu 14:00',after:'Reminder set'},button:{before:'Send',after:'✓  Sent'}},
  palette:{card:'#1c1c1e',text:'#f6f5f3',muted:'#a5a3a2',accent:'#d7aa87',sand:'#efc191',check:'#e1b78b',
    endGlow:'#7b493d66',
    shader:{base:[.105,.105,.112], glow:[.10,.075,.072], amber:[.86,.48,.25], rose:[.55,.22,.28], teal:[.13,.40,.37]}},
  fontFamily:'Inter, sans-serif',
  timeline:{fps:60,duration:8, heroCut:.8, pillCut:3.65, finalCut:5.35, endCut:6.25, endFadeEnd:6.5,
    heroWave:{start:1.32,end:2.2},pillWave:{start:4.12,end:4.82},heroPress:{start:1.12,peak:1.2,end:1.32},pillPress:{start:3.96,peak:4.03,end:4.12},heroCursor:{start:.8,end:1.2},pillCursor:{start:3.65,end:4.03}},
};
export type VideoConfig = typeof defaultConfig;
// Switch this one line to `barberConfig` to render the example.
export const config: VideoConfig = defaultConfig;

