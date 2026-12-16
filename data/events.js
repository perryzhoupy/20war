TwentyWar.data['events'] = {
  "provisional":true,
  "zooRebuild":{"normal":0.20,"crisis":0.05,"provisional":true},
  "events":[
    {"id":"yuan","name":"金圆券危机","description":"进入持续高通胀，开放以物换钱。","fromRound":10,"probability":0.08,"target":"economy","effect":"crisis","duration":null,"recoverable":false,"permanent":true,"crisis":true,"scope":"global","provisional":true},
    {"id":"breakdown","name":"载具抛锚","description":"随机一辆载具本回合停用，保留乘员。","fromRound":2,"probability":0.12,"target":"载具","effect":"disable","duration":1,"recoverable":true,"permanent":false,"crisis":false,"scope":"player","provisional":true},
    {"id":"betrayal","name":"老蒋叛变","description":"每回合每名老蒋独立判定叛变，离队后装备保留，无转化额度。","fromRound":2,"probability":0.05,"target":"eventSusceptibility","effect":"remove","duration":null,"recoverable":false,"permanent":true,"crisis":false,"scope":"individual","provisional":false}
  ]
}
