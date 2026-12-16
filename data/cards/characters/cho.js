TwentyWar.data.cards.register({
  "id": "cho",
  "name": "乔巴山",
  "type": "人物",
  "related": ["horse"],
  "tags": [],
  "art": "characters/cho",
  "rule": "仅蒙古文化圈可用。蒙古地方免监禁，骑马时获得额外攻击增益。",
  "economy": {
    "basePrice": 5,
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
    "regionalImmunity": {
      "detention": [
        "mongolia"
      ]
    },
    "modifiers": [
      {
        "when": {
          "mount": "horse"
        },
        "stat": "attack",
        "rate": 0.2
      }
    ]
  },
  "restrictions": {
    "regionTags": ["mongolCulture"]
  }
})
