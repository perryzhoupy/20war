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
  "injuredAttack": 0.85
}
