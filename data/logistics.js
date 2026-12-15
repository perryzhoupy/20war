TwentyWar.data['logistics'] = {
  "provisional": true,
  "supportOrder": "ratio",
  "equipmentOrder": "inventory",
  "reserveSupport": 0,
  "includeReserves": false,
  "deployment": {
    "keepLao": 0,
    "maxPeople": null,
    "keepMei": false,
    "allowTank": true,
    "fillCrew": true,
    "preferHealthy": true,
    "respectReserves": false
  },
  "ruleDefaults": {
    "phase": "region",
    "job": "heal",
    "enabled": true,
    "fieldOnly": true,
    "scope": "all",
    "thresholds": {
      "heal": 50,
      "repair": 50,
      "equip": 1
    },
    "provisional": true
  }
}
