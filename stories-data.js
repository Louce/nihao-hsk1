(function () {
  "use strict";

  const STORIES = [
    // ==================== HSK 1 (4 Dialogues) ====================
    {
      id: "hsk1-fruit-stall",
      level: 1,
      title: "Fruit Stall Bargain",
      npc: "Auntie Wang · Market Vendor",
      setting: "A sunny morning fruit stall outside a Beijing neighborhood gate.",
      lines: [
        {
          speaker: "Vendor",
          h: "你好！你想买什么水果？",
          p: "Nǐ hǎo! Nǐ xiǎng mǎi shénme shuǐguǒ?",
          m: "Hello! What fruit would you like to buy?"
        },
        {
          speaker: "You",
          h: "我想买苹果。苹果多少钱？",
          p: "Wǒ xiǎng mǎi píngguǒ. Píngguǒ duōshao qián?",
          m: "I want to buy apples. How much are the apples?"
        },
        {
          speaker: "Vendor",
          h: "大苹果五块钱一个，小苹果三块钱一个。",
          p: "Dà píngguǒ wǔ kuài qián yí gè, xiǎo píngguǒ sān kuài qián yí gè.",
          m: "Big apples are 5 yuan each, and small apples are 3 yuan each."
        },
        {
          speaker: "You",
          h: "这些小苹果很漂亮！我买四个小苹果和一个大苹果。",
          p: "Zhèxiē xiǎo píngguǒ hěn piàoliang! Wǒ mǎi sì gè xiǎo píngguǒ hé yí gè dà píngguǒ.",
          m: "These small apples look lovely! I'll buy four small apples and one big apple."
        },
        {
          speaker: "Vendor",
          h: "好！四个小苹果十二块，一个大苹果五块。",
          p: "Hǎo! Sì gè xiǎo píngguǒ shí'èr kuài, yí gè dà píngguǒ wǔ kuài.",
          m: "Okay! Four small apples are 12 yuan, and one big apple is 5 yuan."
        },
        {
          speaker: "Vendor",
          h: "五个苹果都在这儿，谢谢！",
          p: "Wǔ gè píngguǒ dōu zài zhèr, xièxie!",
          m: "All five apples are right here, thank you!"
        }
      ],
      question: "How much do you owe Auntie Wang for four small apples and one big apple?",
      choices: [
        {
          label: "Pay 15 yuan",
          h: "这是十五块钱，谢谢！",
          correct: false,
          outcome: "Auntie Wang shakes her head — 12 plus 5 is 17, not 15! You scramble to find the missing coins.",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "Pay 17 yuan",
          h: "这是十七块钱，谢谢你！",
          correct: true,
          outcome: "Exact change! Auntie Wang beams and slips an extra crisp apple into your bag to restore your energy.",
          reward: { hp: 1, shards: 18 }
        },
        {
          label: "Apologize and walk away",
          h: "对不起，我今天不买了。",
          correct: false,
          outcome: "You bow out politely without buying fruit — no harm done, though you leave empty-handed.",
          reward: { hp: 0, shards: 8 }
        }
      ]
    },
    {
      id: "hsk1-beijing-cafe",
      level: 1,
      title: "Beijing Tea House",
      npc: "Mr. Lin · Tea House Host",
      setting: "A warm courtyard tea house on a chilly Beijing afternoon.",
      lines: [
        {
          speaker: "Host",
          h: "你好，请坐！你想喝什么？",
          p: "Nǐ hǎo, qǐng zuò! Nǐ xiǎng hē shénme?",
          m: "Hello, please have a seat! What would you like to drink?"
        },
        {
          speaker: "You",
          h: "今天天气很冷，我想喝热茶。",
          p: "Jīntiān tiānqì hěn lěng, wǒ xiǎng hē rè chá.",
          m: "The weather is very cold today; I want to drink hot tea."
        },
        {
          speaker: "Host",
          h: "好，一杯热茶。你吃米饭吗？",
          p: "Hǎo, yì bēi rè chá. Nǐ chī mǐfàn ma?",
          m: "Alright, one cup of hot tea. Would you like cooked rice?"
        },
        {
          speaker: "You",
          h: "我不吃米饭，我吃一点儿中国菜。",
          p: "Wǒ bù chī mǐfàn, wǒ chī yìdiǎnr Zhōngguó cài.",
          m: "I'm not having rice; I'll eat a little Chinese food."
        },
        {
          speaker: "Host",
          h: "没关系，我们的热茶和菜都很好。请坐这儿！",
          p: "Méi guānxi, wǒmen de rè chá hé cài dōu hěn hǎo. Qǐng zuò zhèr!",
          m: "No problem, our hot tea and dishes are both great. Please sit right here!"
        }
      ],
      question: "What did you ask Mr. Lin to serve you?",
      choices: [
        {
          label: "Hot tea and Chinese dishes, no rice",
          h: "我喝热茶，吃中国菜，不吃米饭。",
          correct: true,
          outcome: "Steaming jasmine tea and savory dishes arrive fast — you warm right up and recover strength!",
          reward: { hp: 1, shards: 18 }
        },
        {
          label: "Cold water and a bowl of rice",
          h: "我喝冷水，吃米饭。",
          correct: false,
          outcome: "Icy water on a freezing day! You shiver through lunch and lose a bit of stamina.",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "Thank the host and leave without ordering",
          h: "谢谢，我现在不想吃东西。",
          correct: false,
          outcome: "You play it safe and head back into the cold lane without tasting the tea.",
          reward: { hp: 0, shards: 8 }
        }
      ]
    },
    {
      id: "hsk1-train-station",
      level: 1,
      title: "Finding the Train Station",
      npc: "Teacher Li · Local Passerby",
      setting: "A busy Beijing crossroads as taxis zip past the shops.",
      lines: [
        {
          speaker: "You",
          h: "你好，请问火车站在哪儿？",
          p: "Nǐ hǎo, qǐngwèn huǒchēzhàn zài nǎr?",
          m: "Hello, excuse me, where is the train station?"
        },
        {
          speaker: "Local",
          h: "火车站不在前面，在学校后面。",
          p: "Huǒchēzhàn bú zài qiánmiàn, zài xuéxiào hòumiàn.",
          m: "The train station isn't ahead; it's behind the school."
        },
        {
          speaker: "You",
          h: "现在几点了？我三点坐火车。",
          p: "Xiànzài jǐ diǎn le? Wǒ sān diǎn zuò huǒchē.",
          m: "What time is it now? I'm catching a train at three o'clock."
        },
        {
          speaker: "Local",
          h: "现在两点四十分，你坐出租车去吧！",
          p: "Xiànzài liǎng diǎn sìshí fēn, nǐ zuò chūzūchē qù ba!",
          m: "It's 2:40 now — take a taxi there!"
        },
        {
          speaker: "You",
          h: "谢谢！哪儿有出租车？",
          p: "Xièxie! Nǎr yǒu chūzūchē?",
          m: "Thanks! Where can I find a taxi?"
        },
        {
          speaker: "Local",
          h: "大商店前面有很多出租车。",
          p: "Dà shāngdiàn qiánmiàn yǒu hěn duō chūzūchē.",
          m: "There are plenty of taxis right in front of the big store."
        }
      ],
      question: "Where should you go right now to make your 3:00 train?",
      choices: [
        {
          label: "Walk straight ahead to look for the station",
          h: "我去前面找火车站。",
          correct: false,
          outcome: "The station wasn't ahead — it's behind the school! You sprint back out of breath.",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "Skip today's train and go home",
          h: "今天太晚了，我回家吧。",
          correct: false,
          outcome: "You postpone your trip and head home safely, missing the express journey bonus.",
          reward: { hp: 0, shards: 8 }
        },
        {
          label: "Hail a taxi in front of the big store",
          h: "我去商店前面坐出租车！",
          correct: true,
          outcome: "You flag a cab right outside the big store and board your 3:00 train with minutes to spare!",
          reward: { hp: 0, shards: 24 }
        }
      ]
    },
    {
      id: "hsk1-rainy-call",
      level: 1,
      title: "Rainy Day Phone Call",
      npc: "Xiaoming · Classmate",
      setting: "Rain taps against your window as your classmate calls.",
      lines: [
        {
          speaker: "Xiaoming",
          h: "喂？你在哪儿呢？",
          p: "Wèi? Nǐ zài nǎr ne?",
          m: "Hello? Where are you?"
        },
        {
          speaker: "You",
          h: "我在家。今天下雨，天气太冷了。",
          p: "Wǒ zài jiā. Jīntiān xiàyǔ, tiānqì tài lěng le.",
          m: "I'm at home. It's raining today and the weather is too cold."
        },
        {
          speaker: "Xiaoming",
          h: "我昨天在医院看医生了，今天不能去学校。",
          p: "Wǒ zuótiān zài yīyuàn kàn yīshēng le, jīntiān bù néng qù xuéxiào.",
          m: "I went to the hospital to see a doctor yesterday, so I can't go to school today."
        },
        {
          speaker: "You",
          h: "你现在好一点儿了吗？多喝点儿热水！",
          p: "Nǐ xiànzài hǎo yìdiǎnr le ma? Duō hē diǎnr rè shuǐ!",
          m: "Are you feeling a little better now? Drink plenty of hot water!"
        },
        {
          speaker: "Xiaoming",
          h: "好多了，谢谢！我们明天上午九点在学校见。",
          p: "Hǎo duō le, xièxie! Wǒmen míngtiān shàngwǔ jiǔ diǎn zài xuéxiào jiàn.",
          m: "Much better, thanks! Let's meet at school tomorrow morning at nine."
        }
      ],
      question: "Why is Xiaoming staying home today, and when will you meet him?",
      choices: [
        {
          label: "He's shopping; meet at the store at noon today",
          h: "今天中午在商店见！",
          correct: false,
          outcome: "You stand outside the store in pouring rain — Xiaoming was home recovering!",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "He saw a doctor; meet at school at 9 AM tomorrow",
          h: "好，明天上午九点在学校见！",
          correct: true,
          outcome: "You note tomorrow's 9 AM meetup and cheer Xiaoming up — spirits rise!",
          reward: { hp: 1, shards: 19 }
        },
        {
          label: "Say goodbye quickly and hang up",
          h: "对不起，我现在有事，再见。",
          correct: false,
          outcome: "You end the call fast and stay dry indoors, missing the full study-partner bonus.",
          reward: { hp: 0, shards: 8 }
        }
      ]
    },

    // ==================== HSK 2 (4 Dialogues) ====================
    {
      id: "hsk2-airport-taxi",
      level: 2,
      title: "Airport Transfer Dilemma",
      npc: "Mr. Zhang · Hotel Concierge",
      setting: "Weighing transit options to the airport from your hotel lobby.",
      lines: [
        {
          speaker: "You",
          h: "请问，宾馆离机场远吗？",
          p: "Qǐngwèn, bīnguǎn lí jīchǎng yuǎn ma?",
          m: "Excuse me, is the hotel far from the airport?"
        },
        {
          speaker: "Concierge",
          h: "有点儿远。坐公共汽车很便宜，只要二十元，但是要一个多小时。",
          p: "Yǒudiǎnr yuǎn. Zuò gōnggòng qìchē hěn piányi, zhǐ yào èrshí yuán, dànshì yào yí gè duō xiǎoshí.",
          m: "A bit far. Taking the bus is very cheap — only 20 yuan — but it takes over an hour."
        },
        {
          speaker: "You",
          h: "坐出租车比坐公共汽车快吗？",
          p: "Zuò chūzūchē bǐ zuò gōnggòng qìchē kuài ma?",
          m: "Is taking a taxi faster than taking the bus?"
        },
        {
          speaker: "Concierge",
          h: "快多了！出租车四十分钟就到，但是比公共汽车贵，要一百元。",
          p: "Kuài duō le! Chūzūchē sìshí fēnzhōng jiù dào, dànshì bǐ gōnggòng qìchē guì, yào yìbǎi yuán.",
          m: "Much faster! A taxi gets there in 40 minutes, though it's pricier than the bus at 100 yuan."
        },
        {
          speaker: "You",
          h: "现在两点五十，我的飞机四点，时间不多了！",
          p: "Xiànzài liǎng diǎn wǔshí, wǒ de fēijī sì diǎn, shíjiān bù duō le!",
          m: "It's 2:50 now and my flight is at four — I don't have much time!"
        },
        {
          speaker: "Concierge",
          h: "那别坐公共汽车了，快坐出租车去机场吧！",
          p: "Nà bié zuò gōnggòng qìchē le, kuài zuò chūzūchē qù jīchǎng ba!",
          m: "Then don't take the bus — hurry and take a taxi to the airport!"
        }
      ],
      question: "Given the time until your 4:00 flight, which ride gets you there safely?",
      choices: [
        {
          label: "Take the 40-minute taxi for 100 yuan",
          h: "好，我坐出租车去机场！",
          correct: true,
          outcome: "Your taxi flies down the expressway and you walk straight onto your flight on time!",
          reward: { hp: 0, shards: 26 }
        },
        {
          label: "Save money on the 1-hour+ public bus",
          h: "公共汽车便宜，我坐公共汽车吧。",
          correct: false,
          outcome: "The bus hits heavy traffic and you sprint across the terminal barely catching last call!",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "Delay your flight until tomorrow",
          h: "今天太忙了，我明天再去机场。",
          correct: false,
          outcome: "You stay calm and reschedule for tomorrow — no stress, though you forfeit the express bonus.",
          reward: { hp: 0, shards: 9 }
        }
      ]
    },
    {
      id: "hsk2-hotel-checkin",
      level: 2,
      title: "Hotel Check-In Upgrade",
      npc: "Miss Li · Front Desk Attendant",
      setting: "Evening check-in at a bright courtyard hotel after a long trip.",
      lines: [
        {
          speaker: "Attendant",
          h: "欢迎您！请问您贵姓？",
          p: "Huānyíng nín! Qǐngwèn nín guìxìng?",
          m: "Welcome! May I ask your surname?"
        },
        {
          speaker: "You",
          h: "你好，我姓王，我要住两个晚上。",
          p: "Nǐ hǎo, wǒ xìng Wáng, wǒ yào zhù liǎng gè wǎnshang.",
          m: "Hello, my surname is Wang; I'd like to stay two nights."
        },
        {
          speaker: "Attendant",
          h: "好的，王先生。您的房间是三零八号。",
          p: "Hǎo de, Wáng xiānsheng. Nín de fángjiān shì sān líng bā hào.",
          m: "Very well, Mr. Wang. Your room is number 308."
        },
        {
          speaker: "You",
          h: "因为我今天非常累，所以想早点儿睡觉。三零八号人多吗？",
          p: "Yīnwèi wǒ jīntiān fēicháng lèi, suǒyǐ xiǎng zǎodiǎnr shuìjiào. Sān líng bā hào rén duō ma?",
          m: "Because I'm really tired today, I want to sleep early. Are there lots of people near 308?"
        },
        {
          speaker: "Attendant",
          h: "三零八号在饭店旁边，人有点儿多，所以我给您五二六号吧！",
          p: "Sān líng bā hào zài fàndiàn pángbiān, rén yǒudiǎnr duō, suǒyǐ wǒ gěi nín wǔ èr liù hào ba!",
          m: "Room 308 is next to the restaurant so it gets busy; therefore I'll give you Room 526 instead!"
        },
        {
          speaker: "Attendant",
          h: "五二六号很大，晚上人很少，您好好休息吧！",
          p: "Wǔ èr liù hào hěn dà, wǎnshang rén hěn shǎo, nín hǎohāo xiūxi ba!",
          m: "Room 526 is spacious and quiet at night — have a wonderful rest!"
        }
      ],
      question: "Which room did the attendant give you in the end, and why?",
      choices: [
        {
          label: "Room 308, right beside the restaurant",
          h: "谢谢，我去三零八号房间。",
          correct: false,
          outcome: "Dinner clatter outside Room 308 keeps you up past midnight — you wake up groggy!",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "Cancel the room and keep traveling tonight",
          h: "谢谢，我今天不住宾馆了。",
          correct: false,
          outcome: "You keep moving without checking in — safe enough, though you miss a restful recovery.",
          reward: { hp: 0, shards: 9 }
        },
        {
          label: "Room 526, spacious and peaceful away from the crowd",
          h: "太好了，谢谢服务员，我去五二六号！",
          correct: true,
          outcome: "Room 526 is serene and spotless. You sleep deeply and wake up completely refreshed!",
          reward: { hp: 1, shards: 22 }
        }
      ]
    },
    {
      id: "hsk2-birthday-plan",
      level: 2,
      title: "Birthday Gift Plan",
      npc: "Xiaoyun · Close Friend",
      setting: "Catching up after work on a lantern-lit Beijing street.",
      lines: [
        {
          speaker: "Xiaoyun",
          h: "明天是星期六，也是我姐姐的生日。",
          p: "Míngtiān shì xīngqīliù, yě shì wǒ jiějie de shēngrì.",
          m: "Tomorrow is Saturday, and it's also my older sister's birthday."
        },
        {
          speaker: "You",
          h: "真的吗？你们明天晚上怎么过？",
          p: "Zhēn de ma? Nǐmen míngtiān wǎnshang zěnme guò?",
          m: "Really? How are you celebrating tomorrow evening?"
        },
        {
          speaker: "Xiaoyun",
          h: "我们七点在家里一起吃饭，吃完饭还可以唱歌。你来吗？",
          p: "Wǒmen qī diǎn zài jiālǐ yìqǐ chīfàn, chī wán fàn hái kěyǐ chànggē. Nǐ lái ma?",
          m: "We're eating dinner together at home at seven, and after eating we can sing too. Will you come?"
        },
        {
          speaker: "You",
          h: "虽然我明天上午要上班，但是晚上有时间，我可以去！",
          p: "Suīrán wǒ míngtiān shàngwǔ yào shàngbān, dànshì wǎnshang yǒu shíjiān, wǒ kěyǐ qù!",
          m: "Although I have to work tomorrow morning, I'm free in the evening, so I can go!"
        },
        {
          speaker: "You",
          h: "你姐姐喜欢什么？我想买一点儿礼物送给她。",
          p: "Nǐ jiějie xǐhuan shénme? Wǒ xiǎng mǎi yìdiǎnr lǐwù sòng gěi tā.",
          m: "What does your sister like? I want to buy a little gift to give her."
        },
        {
          speaker: "Xiaoyun",
          h: "她非常喜欢音乐，也喜欢喝好茶，不喝咖啡！",
          p: "Tā fēicháng xǐhuan yīnyuè, yě xǐhuan hē hǎo chá, bù hē kāfēi!",
          m: "She really loves music and drinking good tea — she doesn't drink coffee!"
        }
      ],
      question: "What gift will Xiaoyun's sister genuinely enjoy at tomorrow's party?",
      choices: [
        {
          label: "A tin of strong dark coffee",
          h: "我买一点儿好咖啡送给她吧。",
          correct: false,
          outcome: "Oops — Xiaoyun specifically warned you her sister doesn't drink coffee! Awkward moment.",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "Fine Chinese tea to share with dinner and songs",
          h: "我买一点儿好茶送给姐姐，祝她生日快乐！",
          correct: true,
          outcome: "Her sister loves the tea! Dinner and karaoke lift everyone's spirits — HP restored!",
          reward: { hp: 1, shards: 24 }
        },
        {
          label: "Decline the invite and stay home resting",
          h: "对不起，我明天太累了，不去了。",
          correct: false,
          outcome: "You take a quiet night in — no trouble, though you miss the birthday feast.",
          reward: { hp: 0, shards: 9 }
        }
      ]
    },
    {
      id: "hsk2-lost-phone",
      level: 2,
      title: "Lost Phone at Work",
      npc: "Wang Ming · Office Teammate",
      setting: "Packing up at the office as everyone heads home.",
      lines: [
        {
          speaker: "You",
          h: "王明，你看见我的手机了吗？我正在找它呢！",
          p: "Wáng Míng, nǐ kànjiàn wǒ de shǒujī le ma? Wǒ zhèngzài zhǎo tā ne!",
          m: "Wang Ming, have you seen my phone? I'm looking for it right now!"
        },
        {
          speaker: "Wang Ming",
          h: "别担心！你已经去门旁边找过了吗？",
          p: "Bié dānxīn! Nǐ yǐjīng qù mén pángbiān zhǎo guo le ma?",
          m: "Don't worry! Have you already checked next to the door?"
        },
        {
          speaker: "You",
          h: "我已经找过了，不在那儿，也不在椅子上。",
          p: "Wǒ yǐjīng zhǎo guo le, bú zài nàr, yě bú zài yǐzi shàng.",
          m: "I already checked — it's not there, and it's not on the chair either."
        },
        {
          speaker: "Wang Ming",
          h: "让我给你的手机打个电话吧！你听！",
          p: "Ràng wǒ gěi nǐ de shǒujī dǎ gè diànhuà ba! Nǐ tīng!",
          m: "Let me give your phone a call! Listen!"
        },
        {
          speaker: "You",
          h: "我听见了！就在你桌子右边的报纸下面！",
          p: "Wǒ tīngjiàn le! Jiù zài nǐ zhuōzi yòubian de bàozhǐ xiàmiàn!",
          m: "I hear it! It's right under the newspaper on the right side of your desk!"
        },
        {
          speaker: "Wang Ming",
          h: "太好了，找到了！明天上班别再忘了。",
          p: "Tài hǎo le, zhǎodào le! Míngtiān shàngbān bié zài wàng le.",
          m: "Awesome, you found it! Don't forget it again at work tomorrow."
        }
      ],
      question: "Where did Wang Ming's phone call reveal your missing phone?",
      choices: [
        {
          label: "Keep searching near the office door and chairs",
          h: "我再去门旁边找一下。",
          correct: false,
          outcome: "You already checked by the door! Frantic searching drains your energy for nothing.",
          reward: { hp: -1, shards: 5 }
        },
        {
          label: "Give up tonight and look again tomorrow morning",
          h: "我明天早上再来找吧。",
          correct: false,
          outcome: "You walk home phone-free — calm enough, though you miss the full team-solve reward.",
          reward: { hp: 0, shards: 9 }
        },
        {
          label: "Pull it from under the newspaper on the right of his desk",
          h: "谢谢你给我打电话！手机就在报纸下面！",
          correct: true,
          outcome: "You lift the newspaper and grab your buzzing phone — crisis cleanly averted!",
          reward: { hp: 0, shards: 28 }
        }
      ]
    },

    // ==================== HSK 3 (4 Dialogues) ====================
    {
      id: "hsk3-moving-day",
      level: 3,
      title: "Moving Apartments",
      npc: "Auntie Li · Eighth-Floor Neighbor",
      setting: "Unloading suitcases in the hallway of your new apartment building.",
      lines: [
        {
          speaker: "Neighbor",
          h: "你好，你是新搬来的邻居吧？欢迎欢迎！",
          p: "Nǐ hǎo, nǐ shì xīn bān lái de línjū ba? Huānyíng huānyíng!",
          m: "Hello, you must be the new neighbor who just moved in! Welcome, welcome!"
        },
        {
          speaker: "You",
          h: "阿姨您好！我刚把行李箱搬进来，这儿有电梯真方便。",
          p: "Āyí nín hǎo! Wǒ gāng bǎ xínglixiāng bān jìnlái, zhèr yǒu diàntī zhēn fāngbiàn.",
          m: "Hello Auntie! I just moved my suitcases inside — having an elevator here is so convenient."
        },
        {
          speaker: "Neighbor",
          h: "是啊，以前住老楼没有电梯，搬东西可累了。",
          p: "Shì a, yǐqián zhù lǎo lóu méiyǒu diàntī, bān dōngxi kě lèi le.",
          m: "Truly — living in an old building without an elevator before made moving stuff exhausting."
        },
        {
          speaker: "You",
          h: "请问，附近买东西和坐地铁方便吗？",
          p: "Qǐngwèn, fùjìn mǎi dōngxi hé zuò dìtiě fāngbiàn ma?",
          m: "Excuse me, is shopping and taking the subway convenient nearby?"
        },
        {
          speaker: "Neighbor",
          h: "特别方便！往东走五分钟就是地铁，超市也在街道旁边，而且晚上非常安静。",
          p: "Tèbié fāngbiàn! Wǎng dōng zǒu wǔ fēnzhōng jiù shì dìtiě, chāoshì yě zài jiēdào pángbiān, érqiě wǎnshang fēicháng ānjìng.",
          m: "Super convenient! Walk five minutes east to the subway, the supermarket is along the street too, and nights are very quiet."
        },
        {
          speaker: "You",
          h: "刚才我的伞被司机放在门旁边了，我马上去拿！",
          p: "Gāngcái wǒ de sǎn bèi sījī fàng zài mén pángbiān le, wǒ mǎshàng qù ná!",
          m: "Just now my umbrella was set by the driver next to the door — I'll go grab it right away!"
        }
      ],
      question: "Where is the subway station, and where did the driver leave your umbrella?",
      choices: [
        {
          label: "Subway is 5 minutes east; umbrella is next to the door",
          h: "我先去门旁边拿伞，再去东边的地铁看看！",
          correct: true,
          outcome: "You scoop up your umbrella at the entrance and find the subway five minutes east — smooth move!",
          reward: { hp: 1, shards: 28 }
        },
        {
          label: "Subway is west; umbrella is still inside the elevator",
          h: "我去电梯里找伞，再往西走去地铁。",
          correct: false,
          outcome: "You ride the elevator up and down and hike the wrong way west — tired legs and no umbrella!",
          reward: { hp: -1, shards: 6 }
        },
        {
          label: "Stay indoors and rest before checking outside",
          h: "今天搬家太累了，我先在房间里休息一会儿。",
          correct: false,
          outcome: "You take a quiet breather in your new place — safe, though you miss scouting the neighborhood.",
          reward: { hp: 0, shards: 10 }
        }
      ]
    },
    {
      id: "hsk3-weekend-hike",
      level: 3,
      title: "Weekend Mountain Hike",
      npc: "Xiaohong · Hiking Partner",
      setting: "Planning a Saturday autumn hike to the western hills.",
      lines: [
        {
          speaker: "Xiaohong",
          h: "这个周末天气不错，我们去爬山怎么样？",
          p: "Zhège zhōumò tiānqì búcuò, wǒmen qù páshān zěnmeyàng?",
          m: "The weather looks pretty good this weekend — how about we go hiking?"
        },
        {
          speaker: "You",
          h: "太好了！秋天爬山不但风很舒服，而且山上的树特别漂亮。",
          p: "Tài hǎo le! Qiūtiān páshān búdàn fēng hěn shūfu, érqiě shān shàng de shù tèbié piàoliang.",
          m: "Awesome! Hiking in autumn not only has a comfortable breeze, the trees on the mountain are gorgeous too."
        },
        {
          speaker: "Xiaohong",
          h: "但是我刚才看新闻了，明天下午可能会刮风或者下雨。",
          p: "Dànshì wǒ gāngcái kàn xīnwén le, míngtiān xiàwǔ kěnéng huì guāfēng huòzhě xiàyǔ.",
          m: "However, I just watched the news — tomorrow afternoon it might get windy or rain."
        },
        {
          speaker: "You",
          h: "如果明天早上下雨，我们就不去爬山了，去图书馆看书吧。",
          p: "Rúguǒ míngtiān zǎoshang xiàyǔ, wǒmen jiù bú qù páshān le, qù túshūguǎn kànshū ba.",
          m: "If it rains tomorrow morning, we won't go hiking — let's go read at the library instead."
        },
        {
          speaker: "Xiaohong",
          h: "同意！那如果早上是晴天，你一定要记得带伞，再多带一件衬衫。",
          p: "Tóngyì! Nà rúguǒ zǎoshang shì qíngtiān, nǐ yídìng yào jìde dài sǎn, zài duō dài yí jiàn chènshān.",
          m: "Agreed! And if it's sunny in the morning, be sure to bring an umbrella plus an extra shirt."
        },
        {
          speaker: "You",
          h: "放心吧，我已经把伞、水和面包都放进包里了！",
          p: "Fàngxīn ba, wǒ yǐjīng bǎ sǎn, shuǐ hé miànbāo dōu fàng jìn bāo lǐ le!",
          m: "Don't worry — I've already packed an umbrella, water, and bread into my bag!"
        }
      ],
      question: "What is your agreed plan for rain vs. morning sunshine?",
      choices: [
        {
          label: "Hike even in pouring rain without an umbrella",
          h: "下雨也没关系，不带伞我们也去爬山！",
          correct: false,
          outcome: "Cold wind and rain sweep the ridge — you trudge down drenched and shivering!",
          reward: { hp: -1, shards: 6 }
        },
        {
          label: "Library if it rains; hike with umbrella and extra shirt if sunny",
          h: "如果下雨就去图书馆，晴天爬山就带好伞和衣服！",
          correct: true,
          outcome: "Clear skies greet your climb, and when afternoon showers arrive your packed gear saves the day!",
          reward: { hp: 0, shards: 32 }
        },
        {
          label: "Cancel the whole weekend plan and stay home",
          h: "天气不太好，我周末还是在家休息吧。",
          correct: false,
          outcome: "You stay dry at home all weekend — safe, though you miss the autumn summit view.",
          reward: { hp: 0, shards: 10 }
        }
      ]
    },
    {
      id: "hsk3-study-abroad",
      level: 3,
      title: "Study Abroad Advice",
      npc: "Senior Zhang · Exchange Student",
      setting: "Sharing fruit juice outside the Beijing university library.",
      lines: [
        {
          speaker: "You",
          h: "张同学，你在中国留学一年了，刚开始的时候习惯吗？",
          p: "Zhāng tóngxué, nǐ zài Zhōngguó liúxué yì nián le, gāng kāishǐ de shíhou xíguàn ma?",
          m: "Zhang, you've studied abroad in China for a year — were you used to it at the start?"
        },
        {
          speaker: "Senior",
          h: "其实前两个月不太习惯，不但听不懂别人说话，而且菜单也看不清楚。",
          p: "Qíshí qián liǎng gè yuè bú tài xíguàn, búdàn tīng bu dǒng biérén shuōhuà, érqiě càidān yě kàn bu qīngchu.",
          m: "Actually, the first two months were tough — not only couldn't I understand others, I couldn't read menus clearly either."
        },
        {
          speaker: "You",
          h: "那你是用什么办法提高汉语水平的？",
          p: "Nà nǐ shì yòng shénme bànfǎ tígāo Hànyǔ shuǐpíng de?",
          m: "So what method did you use to improve your Chinese level?"
        },
        {
          speaker: "Senior",
          h: "我每天认真复习句子，还经常跟中国朋友练习说话，遇到不懂的词语就看词典。",
          p: "Wǒ měi tiān rènzhēn fùxí jùzi, hái jīngcháng gēn Zhōngguó péngyou liànxí shuōhuà, yùdào bù dǒng de cíyǔ jiù kàn cídiǎn.",
          m: "Every day I earnestly reviewed sentences, practiced speaking with Chinese friends, and checked a dictionary for unfamiliar words."
        },
        {
          speaker: "You",
          h: "听起来这个办法真有用！你现在一定非常了解中国文化了吧？",
          p: "Tīng qǐlái zhège bànfǎ zhēn yǒuyòng! Nǐ xiànzài yídìng fēicháng liǎojiě Zhōngguó wénhuà le ba?",
          m: "That method sounds truly useful! You must understand Chinese culture very well by now!"
        },
        {
          speaker: "Senior",
          h: "慢慢越来越好了！只要你每天努力练习，我相信你的汉语水平也会越来越高！",
          p: "Mànmàn yuèláiyuè hǎo le! Zhǐyào nǐ měi tiān nǔlì liànxí, wǒ xiāngxìn nǐ de Hànyǔ shuǐpíng yě huì yuèláiyuè gāo!",
          m: "It gradually got better and better! As long as you practice hard daily, I'm sure your Chinese level will keep climbing too!"
        }
      ],
      question: "Which daily routine helped Senior Zhang steadily improve his Chinese?",
      choices: [
        {
          label: "Avoid talking to anyone and only watch TV silently",
          h: "我以后只在家看电视，不跟别人说话了。",
          correct: false,
          outcome: "Hiding from real conversations stalls your progress — you freeze up at the next encounter!",
          reward: { hp: -1, shards: 6 }
        },
        {
          label: "Wait until right before an exam to start reviewing",
          h: "平时太忙了，考试以前再复习吧。",
          correct: false,
          outcome: "Last-minute cramming keeps you afloat without harm, though your fluency barely grows.",
          reward: { hp: 0, shards: 10 }
        },
        {
          label: "Review sentences, practice with friends, and look up new words",
          h: "谢谢你的经验！我也每天认真复习、多练习！",
          correct: true,
          outcome: "You adopt Senior Zhang's daily loop — your reading speed and confidence surge!",
          reward: { hp: 1, shards: 30 }
        }
      ]
    },
    {
      id: "hsk3-doctor-cold",
      level: 3,
      title: "Clinic Visit for a Cold",
      npc: "Dr. Yang · Community Clinic",
      setting: "A quiet neighborhood clinic after a chilly week of commuting.",
      lines: [
        {
          speaker: "Doctor",
          h: "你哪儿不舒服？跟我说说吧。",
          p: "Nǐ nǎr bù shūfu? Gēn wǒ shuōshuo ba.",
          m: "Where are you feeling unwell? Tell me about it."
        },
        {
          speaker: "You",
          h: "医生，我昨天开始感冒了，今天头很疼，还有一点儿发烧。",
          p: "Yīshēng, wǒ zuótiān kāishǐ gǎnmào le, jīntiān tóu hěn téng, hái yǒu yìdiǎnr fāshāo.",
          m: "Doctor, I caught a cold yesterday; today my head aches badly and I have a mild fever."
        },
        {
          speaker: "Doctor",
          h: "我给你检查一下。只是小感冒，别担心，放心吧。",
          p: "Wǒ gěi nǐ jiǎnchá yíxià. Zhǐshì xiǎo gǎnmào, bié dānxīn, fàngxīn ba.",
          m: "Let me check you over. It's just a mild cold — don't worry, put your mind at ease."
        },
        {
          speaker: "You",
          h: "需要吃药吗？我明天还要去公司参加会议呢。",
          p: "Xūyào chīyào ma? Wǒ míngtiān hái yào qù gōngsī cānjiā huìyì ne.",
          m: "Do I need medicine? I still have a meeting to attend at the office tomorrow."
        },
        {
          speaker: "Doctor",
          h: "这种药每天吃三次，饭以后吃。明天最好请假，你应该多休息、多喝热水。",
          p: "Zhè zhǒng yào měi tiān chī sān cì, fàn yǐhòu chī. Míngtiān zuìhǎo qǐngjià, nǐ yīnggāi duō xiūxi, duō hē rè shuǐ.",
          m: "Take this medicine three times a day after meals. Tomorrow it's best to request leave — you should rest more and drink lots of hot water."
        },
        {
          speaker: "Doctor",
          h: "最近天气冷，一定要照顾好自己，病好了再经常锻炼身体！",
          p: "Zuìjìn tiānqì lěng, yídìng yào zhàogù hǎo zìjǐ, bìng hǎo le zài jīngcháng duànliàn shēntǐ!",
          m: "It's been cold lately — be sure to take good care of yourself, and once you're well, exercise regularly!"
        }
      ],
      question: "What did the doctor tell you to do about your medicine and tomorrow's meeting?",
      choices: [
        {
          label: "Take medicine 3x/day after meals and request leave to rest",
          h: "谢谢医生！我吃完饭吃药，明天请假好好休息！",
          correct: true,
          outcome: "Following the doctor's advice breaks your fever overnight — you bounce back with full vitality!",
          reward: { hp: 2, shards: 26 }
        },
        {
          label: "Skip the medicine and push through tomorrow's meeting",
          h: "没关系，我不吃药，明天还去上班参加会议。",
          correct: false,
          outcome: "Ignoring the fever worsens your cold — you stumble home exhausted and lose HP!",
          reward: { hp: -1, shards: 6 }
        },
        {
          label: "Work tomorrow morning and rest only in the afternoon",
          h: "那我明天上午去公司，下午再回家休息吧。",
          correct: false,
          outcome: "Half-rest drags your cold out — you hold steady without losing HP, but miss the full recovery boost.",
          reward: { hp: 0, shards: 10 }
        }
      ]
    }
  ];

  window.NIHAO_STORIES = STORIES;
})();
