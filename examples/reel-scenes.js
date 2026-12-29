// Shared by the video encoder and the chapter player. Each action plays twice.
const reelScenes=[
 {id:'underrun',title:'UNDERRUN'},
 {id:'basketball',sport:0,title:'BASKETBALL'},
 {id:'duel',title:'MOON DUEL'},
 {id:'cards',title:'VELVET 21'},
 {id:'tennis',sport:2,title:'TENNIS'},
 {id:'football',sport:1,title:'FOOTBALL'},
 {id:'ping',sport:3,title:'TABLE TENNIS'},
 {id:'golf',sport:4,title:'GOLF'}
];
if(typeof module!=='undefined')module.exports=reelScenes;
