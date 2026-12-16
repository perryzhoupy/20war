TwentyWar.data.cards.register({
  "id": "bike",
  "name": "自行车",
  "type": "载具",
  "tags": [],
  "art": "vehicles/bike",
  "rule": "不可超载，无独立攻击。",
  "economy": {
    "basePrice": 1,
    "depreciation": 0.05,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "active"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 35,
      "attack": 0,
      "defense": 3,
      "speed": 0
    },
    "rideSpeed": 3
  },
  "transport": {
    "seats": 1
  }
})
