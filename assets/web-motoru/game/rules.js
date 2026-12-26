// The rules of the example game. Each one lives here and nowhere else: what kind of play it is, how it lays a
// row, and what is said about it. A row lists its stones, and every stone says itself whether it holds. The
// player's landing, the bot, the tests and the picture all read that same list, so they cannot disagree.
//
// lay({x,r,i,n,roll,rows,s}) → {stones,wind}
//  x: where a good stone would be within reach, r: the size this stage asks for, roll: the only dice allowed.
// choice: a wrong stone has to be within reach as well, or there would be nothing to choose.
// Families: D aim at something narrow, S choose the right one, A act at the right moment, R hold against a pull.
const stone=(x,r,more)=>({x,r,ok:true,...more});
const RULES={
 narrow:{family:'D',name:['Dar taş','Narrow stones'],say:['Taşların tam üstüne in.','Land right on the stones.'],
  lay:({x,r})=>({stones:[stone(x,r*.86)]})},
 moss:{family:'S',choice:true,name:['Yosunlu taş','Mossy stones'],say:['Yosunlu taş kaydırır. Kuru olana in.','Mossy stones are slippery. Land on the dry one.'],
  lay({x,r,roll,s}){
   // The dry stone lies inside or outside at random. If it always lay on one side, nobody would have to look.
   const step=()=>2*r+9+roll()*8,side=roll()<.5?-1:1,wet=[x+side*step()];
   if(roll()<(s.third??.4))wet.push(roll()<.5?x-side*step():wet[0]+side*step());
   return {stones:[stone(x,r),...wet.map(x=>stone(x,r*(.94+roll()*.1),{ok:false,moss:true}))]}
  }},
 gap:{family:'A',name:['Eksik taş','Missing stone'],say:['Taş yoksa dokun: top bir sıra öteye sıçrar.','No stone ahead? Tap, and the ball leaps one row further.'],
  lay({x,r,i,n,roll,rows}){
   const free=rows.at(-1).stones.length&&i>1&&i<n-1;
   return {stones:free&&roll()<.45?[]:[stone(x,r)]}
  }},
 wind:{family:'R',name:['Rüzgâr','Wind'],say:['Rüzgâr topu iter. Karşı yöne çek.','The wind pushes the ball. Pull against it.'],
  lay({x,r,i,roll,rows}){
   // It keeps its side for three rows, long enough to be understood.
   const old=rows.at(-1).wind;return {stones:[stone(x,r)],wind:i%3!==1&&old?old:(roll()<.5?-1:1)*(26+roll()*16)}
  }}
};
const FAULTS={
 water:['Burada taş yoktu.','There was no stone here.'],beside:['Taşın kenarından kaydı.','It slipped past the edge.'],
 moss:['Yosunlu taş kaydırdı.','The mossy stone was slippery.'],gap:['Taş eksikti. Dokunup sıçraman gerekiyordu.','A stone was missing. A tap would have carried you over.']
};
// Where the ball may land in a row, and whether it did. The only judge of the game.
const spots=row=>row.stones.filter(q=>q.ok);
function judge(row,x){
 const under=row.stones.filter(q=>abs(x-q.x)<=q.r).sort((a,b)=>abs(x-a.x)-abs(x-b.x))[0];
 if(under)return under.ok?{stone:under}:{fault:under.moss?'moss':'water'};
 return {fault:!row.stones.length?'gap':row.stones.some(q=>abs(x-q.x)<q.r+14)?'beside':'water'}
}
