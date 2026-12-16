TwentyWar.data.cards.register({
  "id": "mei",
  "name": "美龄",
  "type": "人物",
  "related": ["lao", "tyson"],
  "tags": [
    "medic"
  ],
  "art": "characters/mei",
  "rule": "基础攻击为零，可装备。辅助名额取决于老蒋与林森人数，可治疗人物和动物、维修载具并降低叛变风险。",
  "economy": {
    "basePrice": 1,
    "depreciation": 0,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 55,
      "attack": 0,
      "defense": 4,
      "speed": 20
    },
    "variation": 0.1
  },
  "abilities": {
    "provisional": true,
    "requireSupport": {
      "pool": "general",
      "amount": 1
    },
    "heal": {
      "amount": 30,
      "types": [
        "人物",
        "动物"
      ]
    },
    "repair": {
      "amount": 45,
      "types": [
        "载具"
      ]
    },
    "sharedUses": 1,
    "eventResistance": {
      "betrayal": 0.5
    }
  }
})
