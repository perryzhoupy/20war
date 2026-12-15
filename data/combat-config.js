TwentyWar.data['combat-config'] = {
  "provisional": true,
  "difficulty":{
    "provisional":true,
    "reference":"ordinary",
    "modes":[
      {"id":"easy","name":"简单模式","factor":0.55},
      {"id":"medium","name":"中等模式","factor":1},
      {"id":"hard","name":"困难模式","factor":1.55},
      {"id":"super","name":"超级模式","factor":2.5}
    ]
  },
  "maxTurns": 80,
  "order": "speed",
  "target": "random",
  "hit": {"ally":0.9,"tiger":0.85},
  "damage": {"scale":100,"variation":[0.85,1.15],"minimum":1},
  "variation": 0.1,
  "injuredAttack": 0.85,
  "mountedBasis":"attack",
  "dogRisk":{"death":0.05,"injury":0.15,"overload":1.5,"injuryTurns":1},
  "support":{"heal":30,"repair":45,"uses":1},
  "profiles": {
    "lao":{"hp":65,"attack":13,"defense":6,"speed":17},
    "mei":{"hp":55,"attack":0,"defense":4,"speed":20},
    "young":{"hp":95,"attack":24,"defense":12,"speed":22},
    "tyson":{"hp":165,"attack":50,"defense":26,"speed":29},
    "dog":{"hp":70,"attack":25,"defense":7,"speed":27},
    "horse":{"hp":120,"attack":31,"defense":10,"speed":28},
    "bike":{"hp":35,"attack":0,"defense":3,"speed":0},
    "moto":{"hp":65,"attack":0,"defense":12,"speed":0},
    "jeep":{"hp":150,"attack":0,"defense":30,"speed":0},
    "dogcart":{"hp":90,"attack":0,"defense":10,"speed":0},
    "wagon":{"hp":130,"attack":0,"defense":15,"speed":0},
    "tank":{"hp":550,"attack":250,"defense":180,"speed":16}
  },
  "equipment":{
    "stick":{"attack":6},"spear":{"attack":14},"pistol":{"attack":19},
    "ak":{"attack":45},"armor":{"defense":65}
  },
  "rideSpeed":{"horse":9,"bike":3,"moto":8,"jeep":6,"wagon":4,"dogcart":5}
}
