TwentyWar.data.cards.register({
  "id": "lao",
  "name": "老蒋",
  "type": "人物",
  "related": ["mei", "young"],
  "tags": [
    "commander"
  ],
  "art": "characters/lao",
  "rule": "有叛变风险。被动阵亡产生代际转化额度，解雇无补偿。",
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
      "hp": 65,
      "attack": 13,
      "defense": 6,
      "speed": 17
    },
    "variation": 0.1
  },
  "abilities": {
    "provisional": true,
    "provideSupport": {
      "pool": "general",
      "amount": 1
    },
    "command": true,
    "eventSusceptibility": [
      "betrayal"
    ],
    "deathConversion": [
      {
        "pool": "chiang_succession",
        "users": [
          "young"
        ],
        "amount": 1
      }
    ]
  }
})
