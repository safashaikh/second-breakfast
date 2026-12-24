export default function newDay(random=Math.random) {
  const memory=[0,1,2].map(id=>({last:-1,cue:(id+Math.floor(random()*4))%4,fed:-100,seen:-100,bond:0}));
  const meals=new Set();
  return {
    minute:420,Meal:0,Treat:0,memory,doubleBreakfast:false,energy:90,hunger:55,
    get over(){return this.minute>=1320},
    get points(){return this.Meal*3+this.Treat},
    get mealtime(){return [420,720,1080].find(m=>this.minute>=m&&this.minute<m+90)},
    advance(seconds,asleep=false,running=false){
      const elapsed=Math.min(1320-this.minute,seconds*(asleep?25:2));
      this.minute+=elapsed;
      this.energy=Math.max(0,Math.min(100,this.energy+elapsed*(asleep?.58:running?-.39:-.08)));
      this.hunger=Math.min(100,this.hunger+elapsed*.21);
    },
    cue(id){return memory[id].cue},
    request(id,move,witnesses=[]){
      if(this.over)return;
      const person=memory[id];
      if(this.minute-person.fed<32)return 'Full';
      if(this.minute-person.seen<32)return 'Witness';
      if(move===person.last)return 'Repeat';
      person.last=move;
      const match=move===person.cue;
      const favourite=[0,3,2][id];
      const result=match&&this.mealtime&&person.fed<this.mealtime?'Meal':match||move===favourite?'Treat':'Miss';
      person.cue=(move+1+Math.floor(random()*3))%4;
      if(result==='Miss')return result;
      this[result]++;
      if(result==='Meal'){
        if(this.mealtime===420&&meals.has(420))this.doubleBreakfast=true;
        meals.add(this.mealtime);
      }
      person.fed=this.minute;person.bond++;
      for(const other of witnesses)memory[other].seen=this.minute;
      return result;
    },
    eat(result){
      this.hunger=Math.max(0,this.hunger-(result==='Meal'?45:12));
      this.energy=Math.min(100,this.energy+(result==='Meal'?18:6));
    }
  };
}
