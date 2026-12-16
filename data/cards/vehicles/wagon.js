TwentyWar.data.cards.register({
  "id": "wagon",
  "name": "马车",
  "type": "载具",
  "tags": [],
  "art": "vehicles/wagon",
  "rule": "启动人员计入乘员，马匹不攻击。拆解可回收材料。",
  "economy": {
    "basePrice": null,
    "depreciation": 0.05,
    "depreciationExempt": false,
    "provisional": true
  },
  "availability": {
    "status": "craftOnly"
  },
  "combat": {
    "provisional": true,
    "baseStats": {
      "hp": 130,
      "attack": 0,
      "defense": 15,
      "speed": 0
    },
    "rideSpeed": 4
  },
  "transport": {
    "seats": 10,
    "over": 4,
    "min": 2
  },
  "crafting": {
    "recipe": {
      "horse": 2,
      "stick": 4
    },
    "returns": {
      "horse": 2,
      "stick": 4,
      "provisional": true
    },
    "splittable": true
  }
})
