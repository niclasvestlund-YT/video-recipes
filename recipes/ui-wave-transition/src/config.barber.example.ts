import type {VideoConfig} from './config';

// Fictional example. Select it by changing the export in config.ts.
export const barberConfig: VideoConfig = {
  brand: {productName:'Kantklipp', wordmark:'kantklipp', dot:'.', tagline:'Good cuts. More time.', url:'kantklipp.example', licence:'Made for Kantklipp'},
  status: {before:'Gateway · connected', after:'Booking created'},
  booking: {
    label:{before:'Request via ChatGPT',after:'Booking confirmed'},
    request:'“Book a beard trim Saturday 11:00”', title:{before:'Skäggtrim with Joel',after:'Your appointment'},
    badge:'Booked', subtitle:'Kantklipp · Sat 11:00',
    rows:[
      {before:{label:'Service',value:'Skäggtrim'},after:{label:'Stylist',value:'Joel'}},
      {before:{label:'When',value:'Sat 11:00'},after:{label:'Duration',value:'35 min'}},
      {before:{label:'Duration',value:'35 min'},after:{label:'Price',value:'390 kr'}},
      {before:{label:'Price',value:'390 kr'},after:{label:'Confirmation SMS',value:'Queued'}},
    ], button:{before:'Yes, book it',after:'Booked'},
  },
  calendar:{title:'This week',range:'11:00–15:00', weekdays:['Tue','Wed','Thu','Fri','Sat'],times:['11:00','12:00','13:00','14:00','15:00'],slot:{column:4,row:0,before:'Free',after:['Skäggtrim','Joel']}},
  reminder:{title:{before:'Reminder SMS · Fri 11:00',after:'Reminder set'},button:{before:'Send',after:'✓  Sent'}},
  palette:{card:'#1c1c1e',text:'#f6f5f3',muted:'#a5a3a2',accent:'#79c9d1',sand:'#80d5d1',check:'#80d5d1',
    rewardCss:['#70d5d5c9','#4da8c8b3','#688acfa8','#4dbbaaa0','#211d20'],
    shader:{base:[.105,.105,.112], glow:[.10,.075,.072], amber:[.25,.70,.72], rose:[.25,.40,.65], teal:[.13,.55,.48]}},
  fontFamily:'Inter, sans-serif',
  timeline:{fps:60,duration:8, heroCut:.8, pillCut:3.65, finalCut:5.35, endCut:6.25, endFadeEnd:6.5,
    heroWave:{start:1.32,end:2.2},pillWave:{start:4.12,end:4.82},heroPress:{start:1.12,peak:1.2,end:1.32},pillPress:{start:3.96,peak:4.03,end:4.12},heroCursor:{start:.8,end:1.2},pillCursor:{start:3.65,end:4.03}},
};
