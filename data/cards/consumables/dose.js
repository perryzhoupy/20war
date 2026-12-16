TwentyWar.data.cards.register({
  "id": "dose",
  "name": "肾上腺素",
  "type": "消耗品",
  "tags": [],
  "art": "consumables/dose",
  "rule": "一次性。过期禁售，有副作用风险，完全失效后消失。使用后仅本回合有效。",
  "economy": {
    "basePrice": 1,
    "depreciation": 0,
    "depreciationExempt": true,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "abilities": {
    "provisional": true,
    "consumable": {
      "fresh": 3,
      "grace": 2,
      "risk": [
        0.05,
        0.2
      ],
      "attackBonus": 12,
      "penalty": 0.7,
      "types": [
        "人物"
      ],
      "duration": 1
    }
  }
})
