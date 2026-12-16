TwentyWar.data.cards.register({
  "id": "dog",
  "name": "藏獒",
  "type": "动物",
  "tags": [],
  "art": "animals/dog",
  "rule": "可独立作战或合成狗拉车，有伤人风险。",
  "economy": {
    "basePrice": 3,
    "depreciation": 0,
    "depreciationExempt": true,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 70,
      "attack": 25,
      "defense": 7,
      "speed": 27
    },
    "variation": 0.1
  },
  "abilities": {
    "provisional": true,
    "independentCombat": true,
    "friendlyFire": {
      "death": 0.05,
      "injury": 0.15,
      "overload": 1.5,
      "injuryTurns": 1
    }
  }
})
