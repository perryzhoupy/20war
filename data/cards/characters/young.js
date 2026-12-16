TwentyWar.data.cards.register({
  "id": "young",
  "name": "小蒋",
  "type": "人物",
  "related": ["lao"],
  "tags": [
    "successor"
  ],
  "art": "characters/young",
  "rule": "可按阵亡额度转化并返还现价。长江后浪推前浪，前浪死在沙滩上。待到后浪成前浪，又有后浪推前浪。",
  "economy": {
    "basePrice": 3,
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
      "hp": 95,
      "attack": 24,
      "defense": 12,
      "speed": 22
    },
    "variation": 0.1
  },
  "abilities": {
    "provisional": true,
    "conversion": [
      {
        "pool": "chiang_succession",
        "sources": [
          "lao"
        ],
        "target": "lao",
        "cost": 1,
        "refundRatio": 1
      }
    ]
  }
})
