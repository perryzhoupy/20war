TwentyWar.data.cards.register({
  "id": "tank",
  "name": "虎式坦克",
  "type": "载具",
  "tags": [
    "protected"
  ],
  "art": "vehicles/tank",
  "rule": "乘员免普通外部直接伤害，摧毁时全员阵亡。无需美龄在车内。",
  "economy": {
    "basePrice": 20,
    "depreciation": 0.03,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 550,
      "attack": 250,
      "defense": 180,
      "speed": 16
    }
  },
  "abilities": {
    "provisional": true,
    "crewProtection": true,
    "crewIndependentAction": false,
    "crewLossOnDestruction": true,
    "crewCommandEnabled": false
  },
  "transport": {
    "seats": 5,
    "min": 5
  }
})
