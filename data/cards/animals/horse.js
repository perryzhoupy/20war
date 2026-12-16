TwentyWar.data.cards.register({
  "id": "horse",
  "name": "马",
  "type": "动物",
  "tags": [
    "mount"
  ],
  "art": "animals/horse",
  "rule": "可独立冲撞，骑乘时自身攻击归零。可合成马车。",
  "economy": {
    "basePrice": 5,
    "depreciation": 0.04,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 120,
      "attack": 31,
      "defense": 10,
      "speed": 28
    },
    "variation": 0.1,
    "rideSpeed": 9
  },
  "abilities": {
    "provisional": true,
    "independentCombat": true,
    "passiveWhenRidden": true
  },
  "transport": {
    "seats": 1
  },
  "provisional": true
})
