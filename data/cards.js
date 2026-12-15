TwentyWar.data['cards'] = {
  "items": {
    "lao": {
      "name": "老蒋",
      "type": "人物",
      "price": 1,
      "rule": "有叛变风险。被动阵亡产生代际转化额度，解雇无补偿。"
    },
    "mei": {
      "name": "美龄",
      "type": "人物",
      "price": 1,
      "rule": "基础攻击为零，可装备。辅助名额取决于老蒋与林森人数，可治疗人物和动物、维修载具并降低叛变风险。",
      "attack": 0
    },
    "young": {
      "name": "小蒋",
      "type": "人物",
      "price": 3,
      "rule": "可按阵亡额度转化并返还现价。长江后浪推前浪，前浪死在沙滩上。待到后浪成前浪，又有后浪推前浪。"
    },
    "tyson": {
      "name": "林森",
      "type": "人物",
      "price": 10,
      "rule": "林森和泰森只差一个字，所以林森和泰森的战斗力差不多（笑）。"
    },
    "cho": {
      "name": "乔巴山",
      "type": "人物",
      "price": 5,
      "rule": "仅蒙古文化圈可用。蒙古地方免监禁，骑马时获得额外攻击增益。",
      "regions": [
        "mongolia",
        "chahar",
        "rehe",
        "suiyuan",
        "ningxia",
        "hinggan"
      ],
      "mountedBonus": 0.2,
      "profile": "lao"
    },
    "dog": {
      "name": "藏獒",
      "type": "动物",
      "price": 3,
      "rule": "可独立作战或合成狗拉车，有伤人风险。",
      "exempt": true
    },
    "horse": {
      "name": "马",
      "type": "动物",
      "price": 5,
      "rule": "可独立冲撞，骑乘时自身攻击归零。可合成马车。",
      "provisional": true,
      "seats": 1
    },
    "stick": {
      "name": "木棍",
      "type": "武器",
      "price": 1,
      "rule": "基础近战装备，也是两种车的合成材料。"
    },
    "spear": {
      "name": "长矛",
      "type": "武器",
      "price": 3,
      "rule": "近战装备。"
    },
    "pistol": {
      "name": "手枪",
      "type": "武器",
      "price": 3,
      "rule": "远程装备。"
    },
    "ak": {
      "name": "AK-47",
      "type": "武器",
      "price": 10,
      "rule": "高级远程装备。"
    },
    "armor": {
      "name": "中世纪铠甲",
      "type": "防具",
      "price": 10,
      "rule": "人物防具，装备后提高防御。"
    },
    "bike": {
      "name": "自行车",
      "type": "载具",
      "price": 1,
      "rule": "不可超载，无独立攻击。",
      "seats": 1
    },
    "moto": {
      "name": "摩托车",
      "type": "载具",
      "price": 3,
      "rule": "可加装侧兜，事故风险增加。",
      "seats": 1,
      "attachment": "side"
    },
    "side": {
      "name": "侧兜",
      "type": "配件",
      "price": 2,
      "rule": "可反复装卸，不能单独乘坐。",
      "extra": 1
    },
    "jeep": {
      "name": "越野车",
      "type": "载具",
      "price": 10,
      "rule": "允许超载，事故惩罚待定。",
      "seats": 7,
      "over": 4
    },
    "tank": {
      "name": "虎式坦克",
      "type": "载具",
      "price": 20,
      "rule": "乘员免普通外部直接伤害，摧毁时全员阵亡。无需美龄在车内。",
      "seats": 5,
      "min": 5
    },
    "dose": {
      "name": "肾上腺素",
      "type": "消耗品",
      "price": 1,
      "rule": "一次性。过期禁售，有副作用风险，完全失效后消失。使用后仅本回合有效。",
      "exempt": true
    },
    "dogcart": {
      "name": "狗拉车",
      "type": "载具",
      "price": null,
      "rule": "空载可战斗，超载加剧伤人风险。拆解损失两根木棍。",
      "seats": 4,
      "over": 2,
      "recipe": {
        "dog": 1,
        "stick": 4
      },
      "returns": {
        "dog": 1,
        "stick": 2
      },
      "emptyPower": 0.8
    },
    "wagon": {
      "name": "马车",
      "type": "载具",
      "price": null,
      "rule": "启动人员计入乘员，马匹不攻击。拆解可回收材料。",
      "seats": 10,
      "over": 4,
      "min": 2,
      "recipe": {
        "horse": 2,
        "stick": 4
      },
      "returns": {
        "horse": 2,
        "stick": 4,
        "provisional": true
      }
    }
  },
  "options": {
    "provisional": true,
    "slots": {
      "武器": 1,
      "防具": 1
    },
    "saleRatio": 1,
    "keepExcess": true,
    "cartSale": "materials",
    "stats": null,
    "accident": null,
    "overloadPenalty": null,
    "bonusBase": null,
    "healing": null,
    "shelfLifeConfig": "economy.prototype.dose"
  }
}
