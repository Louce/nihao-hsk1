(function () {
  "use strict";

  const STORAGE_KEY = "nihao_hsk1_mastered";
  const SRS_KEY = "nihao_hsk1_srs";
  const AUTO_AUDIO_KEY = "nihao_hsk1_auto_audio";
  const WRITE_POPUP_KEY = "nihao_hsk1_write_popup";
  const BLIND_FRONT_KEY = "nihao_hsk1_blind_front";
  const DAILY_NEW_KEY = "nihao_hsk_daily_new_v1";
  const DAILY_NEW_CAP = 15;
  const DAY_MS = 86400000;
  const MIN_MS = 60000;

  const UNITS = [
    "Pronouns & Qs",
    "Numbers",
    "People",
    "Time & Space",
    "Places & Things",
    "Verbs",
    "Adjectives",
    "Grammar Tags"
  ];

  const HSK1_WORDS = [
    // Pronouns & Qs (15)
    { h: "我", p: "wǒ", m: "I, me", u: "Pronouns & Qs" },
    { h: "你", p: "nǐ", m: "you", u: "Pronouns & Qs" },
    { h: "他", p: "tā", m: "he, him", u: "Pronouns & Qs" },
    { h: "她", p: "tā", m: "she, her", u: "Pronouns & Qs" },
    { h: "我们", p: "wǒmen", m: "we, us", u: "Pronouns & Qs" },
    { h: "这", p: "zhè", m: "this", u: "Pronouns & Qs" },
    { h: "这儿", p: "zhèr", m: "here", u: "Pronouns & Qs" },
    { h: "那", p: "nà", m: "that", u: "Pronouns & Qs" },
    { h: "那儿", p: "nàr", m: "there", u: "Pronouns & Qs" },
    { h: "哪", p: "nǎ", m: "which", u: "Pronouns & Qs" },
    { h: "哪儿", p: "nǎr", m: "where", u: "Pronouns & Qs" },
    { h: "谁", p: "shéi", m: "who", u: "Pronouns & Qs" },
    { h: "什么", p: "shénme", m: "what", u: "Pronouns & Qs" },
    { h: "多少", p: "duōshao", m: "how many, how much", u: "Pronouns & Qs" },
    { h: "几", p: "jǐ", m: "how many (small number)", u: "Pronouns & Qs" },
    { h: "怎么", p: "zěnme", m: "how", u: "Pronouns & Qs" },
    { h: "怎么样", p: "zěnmeyàng", m: "how about, how is it", u: "Pronouns & Qs" },

    // Numbers (11)
    { h: "零", p: "líng", m: "zero", u: "Numbers" },
    { h: "一", p: "yī", m: "one", u: "Numbers" },
    { h: "二", p: "èr", m: "two", u: "Numbers" },
    { h: "三", p: "sān", m: "three", u: "Numbers" },
    { h: "四", p: "sì", m: "four", u: "Numbers" },
    { h: "五", p: "wǔ", m: "five", u: "Numbers" },
    { h: "六", p: "liù", m: "six", u: "Numbers" },
    { h: "七", p: "qī", m: "seven", u: "Numbers" },
    { h: "八", p: "bā", m: "eight", u: "Numbers" },
    { h: "九", p: "jiǔ", m: "nine", u: "Numbers" },
    { h: "十", p: "shí", m: "ten", u: "Numbers" },

    // People (13)
    { h: "人", p: "rén", m: "person, people", u: "People" },
    { h: "爸爸", p: "bàba", m: "dad, father", u: "People" },
    { h: "妈妈", p: "māma", m: "mom, mother", u: "People" },
    { h: "儿子", p: "érzi", m: "son", u: "People" },
    { h: "女儿", p: "nǚ'ér", m: "daughter", u: "People" },
    { h: "朋友", p: "péngyou", m: "friend", u: "People" },
    { h: "老师", p: "lǎoshī", m: "teacher", u: "People" },
    { h: "学生", p: "xuésheng", m: "student", u: "People" },
    { h: "同学", p: "tóngxué", m: "classmate", u: "People" },
    { h: "医生", p: "yīshēng", m: "doctor", u: "People" },
    { h: "先生", p: "xiānsheng", m: "Mr., sir", u: "People" },
    { h: "小姐", p: "xiǎojiě", m: "Miss, young lady", u: "People" },
    { h: "名字", p: "míngzi", m: "name", u: "People" },

    // Time & Space (19)
    { h: "今天", p: "jīntiān", m: "today", u: "Time & Space" },
    { h: "明天", p: "míngtiān", m: "tomorrow", u: "Time & Space" },
    { h: "昨天", p: "zuótiān", m: "yesterday", u: "Time & Space" },
    { h: "上午", p: "shàngwǔ", m: "morning", u: "Time & Space" },
    { h: "中午", p: "zhōngwǔ", m: "noon", u: "Time & Space" },
    { h: "下午", p: "xiàwǔ", m: "afternoon", u: "Time & Space" },
    { h: "年", p: "nián", m: "year", u: "Time & Space" },
    { h: "月", p: "yuè", m: "month", u: "Time & Space" },
    { h: "日", p: "rì", m: "day, date", u: "Time & Space" },
    { h: "星期", p: "xīngqī", m: "week", u: "Time & Space" },
    { h: "点", p: "diǎn", m: "o'clock", u: "Time & Space" },
    { h: "分钟", p: "fēnzhōng", m: "minute", u: "Time & Space" },
    { h: "现在", p: "xiànzài", m: "now", u: "Time & Space" },
    { h: "时候", p: "shíhou", m: "time, moment", u: "Time & Space" },
    { h: "上", p: "shàng", m: "up, on, above", u: "Time & Space" },
    { h: "下", p: "xià", m: "down, under, next", u: "Time & Space" },
    { h: "前面", p: "qiánmiàn", m: "front, ahead", u: "Time & Space" },
    { h: "后面", p: "hòumiàn", m: "back, behind", u: "Time & Space" },
    { h: "里", p: "lǐ", m: "inside, in", u: "Time & Space" },

    // Places & Things (32)
    { h: "中国", p: "Zhōngguó", m: "China", u: "Places & Things" },
    { h: "北京", p: "Běijīng", m: "Beijing", u: "Places & Things" },
    { h: "家", p: "jiā", m: "home, family", u: "Places & Things" },
    { h: "学校", p: "xuéxiào", m: "school", u: "Places & Things" },
    { h: "饭店", p: "fàndiàn", m: "restaurant, hotel", u: "Places & Things" },
    { h: "商店", p: "shāngdiàn", m: "store, shop", u: "Places & Things" },
    { h: "医院", p: "yīyuàn", m: "hospital", u: "Places & Things" },
    { h: "火车站", p: "huǒchēzhàn", m: "train station", u: "Places & Things" },
    { h: "桌子", p: "zhuōzi", m: "table, desk", u: "Places & Things" },
    { h: "椅子", p: "yǐzi", m: "chair", u: "Places & Things" },
    { h: "电脑", p: "diànnǎo", m: "computer", u: "Places & Things" },
    { h: "电视", p: "diànshì", m: "television", u: "Places & Things" },
    { h: "电话", p: "diànhuà", m: "telephone", u: "Places & Things" },
    { h: "电影", p: "diànyǐng", m: "movie", u: "Places & Things" },
    { h: "飞机", p: "fēijī", m: "airplane", u: "Places & Things" },
    { h: "出租车", p: "chūzūchē", m: "taxi", u: "Places & Things" },
    { h: "书", p: "shū", m: "book", u: "Places & Things" },
    { h: "汉语", p: "Hànyǔ", m: "Chinese language", u: "Places & Things" },
    { h: "字", p: "zì", m: "Chinese character", u: "Places & Things" },
    { h: "水", p: "shuǐ", m: "water", u: "Places & Things" },
    { h: "茶", p: "chá", m: "tea", u: "Places & Things" },
    { h: "米饭", p: "mǐfàn", m: "cooked rice", u: "Places & Things" },
    { h: "菜", p: "cài", m: "dish, vegetable", u: "Places & Things" },
    { h: "水果", p: "shuǐguǒ", m: "fruit", u: "Places & Things" },
    { h: "苹果", p: "píngguǒ", m: "apple", u: "Places & Things" },
    { h: "杯子", p: "bēizi", m: "cup, glass", u: "Places & Things" },
    { h: "钱", p: "qián", m: "money", u: "Places & Things" },
    { h: "衣服", p: "yīfu", m: "clothes", u: "Places & Things" },
    { h: "天气", p: "tiānqì", m: "weather", u: "Places & Things" },
    { h: "猫", p: "māo", m: "cat", u: "Places & Things" },
    { h: "狗", p: "gǒu", m: "dog", u: "Places & Things" },
    { h: "东西", p: "dōngxi", m: "thing, stuff", u: "Places & Things" },

    // Verbs (33)
    { h: "是", p: "shì", m: "to be", u: "Verbs" },
    { h: "有", p: "yǒu", m: "to have, there is", u: "Verbs" },
    { h: "没有", p: "méiyǒu", m: "do not have, there is not", u: "Verbs" },
    { h: "在", p: "zài", m: "at, in; -ing (action in progress)", u: "Verbs" },
    { h: "做", p: "zuò", m: "to do, to make", u: "Verbs" },
    { h: "吃", p: "chī", m: "to eat", u: "Verbs" },
    { h: "喝", p: "hē", m: "to drink", u: "Verbs" },
    { h: "睡觉", p: "shuìjiào", m: "to sleep", u: "Verbs" },
    { h: "打电话", p: "dǎ diànhuà", m: "to make a phone call", u: "Verbs" },
    { h: "看", p: "kàn", m: "to look, watch, read", u: "Verbs" },
    { h: "看见", p: "kànjiàn", m: "to see", u: "Verbs" },
    { h: "听", p: "tīng", m: "to listen", u: "Verbs" },
    { h: "说", p: "shuō", m: "to speak, say", u: "Verbs" },
    { h: "说话", p: "shuōhuà", m: "to speak, talk", u: "Verbs" },
    { h: "读", p: "dú", m: "to read aloud", u: "Verbs" },
    { h: "写", p: "xiě", m: "to write", u: "Verbs" },
    { h: "学习", p: "xuéxí", m: "to study, learn", u: "Verbs" },
    { h: "工作", p: "gōngzuò", m: "to work", u: "Verbs" },
    { h: "买", p: "mǎi", m: "to buy", u: "Verbs" },
    { h: "开", p: "kāi", m: "to open, to drive", u: "Verbs" },
    { h: "坐", p: "zuò", m: "to sit, take (transport)", u: "Verbs" },
    { h: "住", p: "zhù", m: "to live, reside", u: "Verbs" },
    { h: "去", p: "qù", m: "to go", u: "Verbs" },
    { h: "来", p: "lái", m: "to come", u: "Verbs" },
    { h: "回", p: "huí", m: "to return", u: "Verbs" },
    { h: "想", p: "xiǎng", m: "to want, think, miss", u: "Verbs" },
    { h: "喜欢", p: "xǐhuan", m: "to like", u: "Verbs" },
    { h: "爱", p: "ài", m: "to love", u: "Verbs" },
    { h: "认识", p: "rènshi", m: "to know (someone)", u: "Verbs" },
    { h: "会", p: "huì", m: "can, know how to", u: "Verbs" },
    { h: "能", p: "néng", m: "can, be able to", u: "Verbs" },
    { h: "下雨", p: "xiàyǔ", m: "to rain", u: "Verbs" },
    { h: "叫", p: "jiào", m: "to be called", u: "Verbs" },

    // Adjectives (9)
    { h: "好", p: "hǎo", m: "good, well", u: "Adjectives" },
    { h: "大", p: "dà", m: "big, large", u: "Adjectives" },
    { h: "小", p: "xiǎo", m: "small, little", u: "Adjectives" },
    { h: "多", p: "duō", m: "many, much", u: "Adjectives" },
    { h: "少", p: "shǎo", m: "few, little", u: "Adjectives" },
    { h: "热", p: "rè", m: "hot", u: "Adjectives" },
    { h: "冷", p: "lěng", m: "cold", u: "Adjectives" },
    { h: "高兴", p: "gāoxìng", m: "happy, glad", u: "Adjectives" },
    { h: "漂亮", p: "piàoliang", m: "pretty, beautiful", u: "Adjectives" },

    // Grammar Tags (23)
    { h: "不", p: "bù", m: "no, not", u: "Grammar Tags" },
    { h: "没", p: "méi", m: "not (have), didn't", u: "Grammar Tags" },
    { h: "很", p: "hěn", m: "very", u: "Grammar Tags" },
    { h: "太", p: "tài", m: "too, very, extremely", u: "Grammar Tags" },
    { h: "都", p: "dōu", m: "all, both", u: "Grammar Tags" },
    { h: "和", p: "hé", m: "and, with (joins nouns)", u: "Grammar Tags" },
    { h: "的", p: "de", m: "possessive / modifier particle", u: "Grammar Tags" },
    { h: "了", p: "le", m: "completed action / change particle", u: "Grammar Tags" },
    { h: "吗", p: "ma", m: "yes-no question particle", u: "Grammar Tags" },
    { h: "呢", p: "ne", m: "follow-up question particle", u: "Grammar Tags" },
    { h: "喂", p: "wèi", m: "hello (on the phone)", u: "Grammar Tags" },
    { h: "请", p: "qǐng", m: "please, invite", u: "Grammar Tags" },
    { h: "谢谢", p: "xièxie", m: "thank you", u: "Grammar Tags" },
    { h: "不客气", p: "bú kèqi", m: "you're welcome", u: "Grammar Tags" },
    { h: "对不起", p: "duìbuqǐ", m: "sorry", u: "Grammar Tags" },
    { h: "没关系", p: "méi guānxi", m: "it doesn't matter", u: "Grammar Tags" },
    { h: "再见", p: "zàijiàn", m: "goodbye", u: "Grammar Tags" },
    { h: "个", p: "gè", m: "general measure word", u: "Grammar Tags" },
    { h: "岁", p: "suì", m: "years old", u: "Grammar Tags" },
    { h: "块", p: "kuài", m: "yuan (currency unit)", u: "Grammar Tags" },
    { h: "本", p: "běn", m: "measure word for books", u: "Grammar Tags" },
    { h: "些", p: "xiē", m: "some, a few", u: "Grammar Tags" },
    { h: "一点儿", p: "yìdiǎnr", m: "a little bit", u: "Grammar Tags" }
  ];

  // Authentic HSK 1 contextual chunks for core words (unit fallback covers the rest)
  const EXAMPLES = {
    // Pronouns & Qs
    "我": { h: "我是学生。", p: "Wǒ shì xuésheng.", m: "I am a student." },
    "你": { h: "你好吗？", p: "Nǐ hǎo ma?", m: "How are you?" },
    "他": { h: "他是我的朋友。", p: "Tā shì wǒ de péngyou.", m: "He is my friend." },
    "她": { h: "她是我的老师。", p: "Tā shì wǒ de lǎoshī.", m: "She is my teacher." },
    "我们": { h: "我们去学校。", p: "Wǒmen qù xuéxiào.", m: "We are going to school." },
    "这": { h: "这是我的书。", p: "Zhè shì wǒ de shū.", m: "This is my book." },
    "这儿": { h: "我住在这儿。", p: "Wǒ zhù zài zhèr.", m: "I live here." },
    "那": { h: "那是他的杯子。", p: "Nà shì tā de bēizi.", m: "That is his cup." },
    "那儿": { h: "他在那儿看书。", p: "Tā zài nàr kànshū.", m: "He is reading over there." },
    "哪": { h: "你去哪一个商店？", p: "Nǐ qù nǎ yí gè shāngdiàn?", m: "Which store are you going to?" },
    "哪儿": { h: "你在哪儿？", p: "Nǐ zài nǎr?", m: "Where are you?" },
    "谁": { h: "他是谁？", p: "Tā shì shéi?", m: "Who is he?" },
    "什么": { h: "这是什么？", p: "Zhè shì shénme?", m: "What is this?" },
    "多少": { h: "这个多少钱？", p: "Zhège duōshao qián?", m: "How much is this?" },
    "几": { h: "现在几点？", p: "Xiànzài jǐ diǎn?", m: "What time is it now?" },
    "怎么": { h: "这个字怎么读？", p: "Zhège zì zěnme dú?", m: "How is this character read?" },
    "怎么样": { h: "今天天气怎么样？", p: "Jīntiān tiānqì zěnmeyàng?", m: "How is the weather today?" },

    // Numbers
    "零": { h: "现在十点零五分。", p: "Xiànzài shí diǎn líng wǔ fēn.", m: "It is 10:05 now." },
    "一": { h: "我买一个苹果。", p: "Wǒ mǎi yí gè píngguǒ.", m: "I am buying one apple." },
    "二": { h: "现在十二点。", p: "Xiànzài shí'èr diǎn.", m: "It is twelve o'clock now." },
    "三": { h: "我有三本书。", p: "Wǒ yǒu sān běn shū.", m: "I have three books." },
    "四": { h: "现在下午四点。", p: "Xiànzài xiàwǔ sì diǎn.", m: "It is 4 PM now." },
    "五": { h: "我有五个苹果。", p: "Wǒ yǒu wǔ gè píngguǒ.", m: "I have five apples." },
    "六": { h: "今天星期六。", p: "Jīntiān xīngqīliù.", m: "Today is Saturday." },
    "七": { h: "我七点起床。", p: "Wǒ qī diǎn qǐchuáng.", m: "I wake up at seven o'clock." },
    "八": { h: "明天八点见。", p: "Míngtiān bā diǎn jiàn.", m: "See you tomorrow at eight." },
    "九": { h: "现在上午九点。", p: "Xiànzài shàngwǔ jiǔ diǎn.", m: "It is 9 AM now." },
    "十": { h: "这个杯子十块钱。", p: "Zhège bēizi shí kuài qián.", m: "This cup costs ten yuan." },

    // People
    "人": { h: "这里人很多。", p: "Zhèlǐ rén hěn duō.", m: "There are many people here." },
    "爸爸": { h: "爸爸在工作。", p: "Bàba zài gōngzuò.", m: "Dad is working." },
    "妈妈": { h: "我爱妈妈。", p: "Wǒ ài māma.", m: "I love Mom." },
    "儿子": { h: "他儿子五岁了。", p: "Tā érzi wǔ suì le.", m: "His son is five years old." },
    "女儿": { h: "她的女儿很漂亮。", p: "Tā de nǚ'ér hěn piàoliang.", m: "Her daughter is very pretty." },
    "朋友": { h: "他是我的好朋友。", p: "Tā shì wǒ de hǎo péngyou.", m: "He is my good friend." },
    "老师": { h: "李老师很好。", p: "Lǐ lǎoshī hěn hǎo.", m: "Teacher Li is very nice." },
    "学生": { h: "我们都是学生。", p: "Wǒmen dōu shì xuésheng.", m: "We are all students." },
    "同学": { h: "我们都是好同学。", p: "Wǒmen dōu shì hǎo tóngxué.", m: "We are all good classmates." },
    "医生": { h: "他在医院工作，是医生。", p: "Tā zài yīyuàn gōngzuò, shì yīshēng.", m: "He works at the hospital and is a doctor." },
    "先生": { h: "王先生，请坐。", p: "Wáng xiānsheng, qǐng zuò.", m: "Mr. Wang, please sit." },
    "小姐": { h: "张小姐在看书。", p: "Zhāng xiǎojiě zài kànshū.", m: "Miss Zhang is reading." },
    "名字": { h: "你叫什么名字？", p: "Nǐ jiào shénme míngzi?", m: "What is your name?" },

    // Time & Space
    "今天": { h: "今天天气很好。", p: "Jīntiān tiānqì hěn hǎo.", m: "The weather is great today." },
    "明天": { h: "明天我去北京。", p: "Míngtiān wǒ qù Běijīng.", m: "I am going to Beijing tomorrow." },
    "昨天": { h: "昨天下雨了。", p: "Zuótiān xiàyǔ le.", m: "It rained yesterday." },
    "上午": { h: "我上午去学校。", p: "Wǒ shàngwǔ qù xuéxiào.", m: "I go to school in the morning." },
    "中午": { h: "中午我们去吃饭。", p: "Zhōngwǔ wǒmen qù chīfàn.", m: "Let's go eat at noon." },
    "下午": { h: "下午三点见。", p: "Xiàwǔ sān diǎn jiàn.", m: "See you at 3 PM." },
    "年": { h: "我住在北京三年了。", p: "Wǒ zhù zài Běijīng sān nián le.", m: "I have lived in Beijing for three years." },
    "月": { h: "今天三月十日。", p: "Jīntiān sānyuè shírì.", m: "Today is March 10th." },
    "日": { h: "明天是五月一日。", p: "Míngtiān shì wǔyuè yīrì.", m: "Tomorrow is May 1st." },
    "星期": { h: "今天星期三。", p: "Jīntiān xīngqīsān.", m: "Today is Wednesday." },
    "点": { h: "现在上午九点。", p: "Xiànzài shàngwǔ jiǔ diǎn.", m: "It is 9 AM now." },
    "分钟": { h: "请等五分钟。", p: "Qǐng děng wǔ fēnzhōng.", m: "Please wait five minutes." },
    "现在": { h: "我现在在家。", p: "Wǒ xiànzài zài jiā.", m: "I am at home now." },
    "时候": { h: "你什么时候回家？", p: "Nǐ shénme shíhou huí jiā?", m: "When are you going home?" },
    "上": { h: "书在桌子上。", p: "Shū zài zhuōzi shàng.", m: "The book is on the table." },
    "下": { h: "小猫在椅子下面。", p: "Xiǎo māo zài yǐzi xiàmiàn.", m: "The little cat is under the chair." },
    "前面": { h: "商店在前面。", p: "Shāngdiàn zài qiánmiàn.", m: "The shop is ahead." },
    "后面": { h: "医院在学校后面。", p: "Yīyuàn zài xuéxiào hòumiàn.", m: "The hospital is behind the school." },
    "里": { h: "杯子里有水。", p: "Bēizi lǐ yǒu shuǐ.", m: "There is water in the cup." },

    // Places & Things
    "中国": { h: "我想去中国学习。", p: "Wǒ xiǎng qù Zhōngguó xuéxí.", m: "I want to go to China to study." },
    "北京": { h: "北京很大。", p: "Běijīng hěn dà.", m: "Beijing is very big." },
    "家": { h: "我回家吃饭。", p: "Wǒ huí jiā chīfàn.", m: "I am going home to eat." },
    "学校": { h: "我们去学校吧。", p: "Wǒmen qù xuéxiào ba.", m: "Let's go to school." },
    "饭店": { h: "这家饭店菜很好吃。", p: "Zhè jiā fàndiàn cài hěn hǎochī.", m: "This restaurant's food is delicious." },
    "商店": { h: "我去商店买水果。", p: "Wǒ qù shāngdiàn mǎi shuǐguǒ.", m: "I am going to the store to buy fruit." },
    "医院": { h: "爸爸去医院了。", p: "Bàba qù yīyuàn le.", m: "Dad went to the hospital." },
    "火车站": { h: "我去火车站接朋友。", p: "Wǒ qù huǒchēzhàn jiē péngyou.", m: "I am going to the train station to meet a friend." },
    "桌子": { h: "桌子上有一本书。", p: "Zhuōzi shàng yǒu yì běn shū.", m: "There is a book on the table." },
    "椅子": { h: "小猫在椅子下面。", p: "Xiǎo māo zài yǐzi xiàmiàn.", m: "The little cat is under the chair." },
    "电脑": { h: "这是我的电脑。", p: "Zhè shì wǒ de diànnǎo.", m: "This is my computer." },
    "电视": { h: "晚上我看电视。", p: "Wǎnshang wǒ kàn diànshì.", m: "I watch TV in the evening." },
    "电话": { h: "请给我打电话。", p: "Qǐng gěi wǒ dǎ diànhuà.", m: "Please call me." },
    "电影": { h: "我喜欢看电影。", p: "Wǒ xǐhuan kàn diànyǐng.", m: "I like watching movies." },
    "飞机": { h: "我坐飞机去北京。", p: "Wǒ zuò fēijī qù Běijīng.", m: "I take a plane to Beijing." },
    "出租车": { h: "我们坐出租车去。", p: "Wǒmen zuò chūzūchē qù.", m: "Let's go by taxi." },
    "书": { h: "我喜欢看书。", p: "Wǒ xǐhuan kànshū.", m: "I like reading books." },
    "汉语": { h: "我会说汉语。", p: "Wǒ huì shuō Hànyǔ.", m: "I can speak Chinese." },
    "字": { h: "这个汉字很漂亮。", p: "Zhège Hànzì hěn piàoliang.", m: "This Chinese character is pretty." },
    "水": { h: "我想喝水。", p: "Wǒ xiǎng hē shuǐ.", m: "I want to drink water." },
    "茶": { h: "请喝茶。", p: "Qǐng hē chá.", m: "Please have some tea." },
    "米饭": { h: "我吃米饭。", p: "Wǒ chī mǐfàn.", m: "I eat cooked rice." },
    "菜": { h: "今天的菜很好。", p: "Jīntiān de cài hěn hǎo.", m: "Today's dishes are very good." },
    "水果": { h: "我去商店买水果。", p: "Wǒ qù shāngdiàn mǎi shuǐguǒ.", m: "I am going to the store to buy fruit." },
    "苹果": { h: "这个苹果很好吃。", p: "Zhège píngguǒ hěn hǎochī.", m: "This apple is delicious." },
    "杯子": { h: "杯子里有水。", p: "Bēizi lǐ yǒu shuǐ.", m: "There is water in the cup." },
    "钱": { h: "这件衣服多少钱？", p: "Zhè jiàn yīfu duōshao qián?", m: "How much are these clothes?" },
    "衣服": { h: "这件衣服很漂亮。", p: "Zhè jiàn yīfu hěn piàoliang.", m: "These clothes are very pretty." },
    "天气": { h: "今天天气很热。", p: "Jīntiān tiānqì hěn rè.", m: "The weather is hot today." },
    "猫": { h: "我有一只小猫。", p: "Wǒ yǒu yì zhī xiǎo māo.", m: "I have a little cat." },
    "狗": { h: "我看见小狗了。", p: "Wǒ kànjiàn xiǎo gǒu le.", m: "I saw the little dog." },
    "东西": { h: "我想去商店买东西。", p: "Wǒ xiǎng qù shāngdiàn mǎi dōngxi.", m: "I want to go to the store to buy things." },

    // Verbs
    "是": { h: "这是我的电脑。", p: "Zhè shì wǒ de diànnǎo.", m: "This is my computer." },
    "有": { h: "我有一只小猫。", p: "Wǒ yǒu yì zhī xiǎo māo.", m: "I have a little cat." },
    "没有": { h: "我没有苹果。", p: "Wǒ méiyǒu píngguǒ.", m: "I don't have apples." },
    "在": { h: "妈妈在家做饭。", p: "Māma zài jiā zuòfàn.", m: "Mom is cooking at home." },
    "做": { h: "你在做什么？", p: "Nǐ zài zuò shénme?", m: "What are you doing?" },
    "吃": { h: "我想吃苹果。", p: "Wǒ xiǎng chī píngguǒ.", m: "I want to eat an apple." },
    "喝": { h: "我喜欢喝茶。", p: "Wǒ xǐhuan hē chá.", m: "I like drinking tea." },
    "睡觉": { h: "太晚了，我想睡觉。", p: "Tài wǎn le, wǒ xiǎng shuìjiào.", m: "It is late; I want to sleep." },
    "打电话": { h: "我在给朋友打电话。", p: "Wǒ zài gěi péngyou dǎ diànhuà.", m: "I am calling a friend." },
    "看": { h: "晚上我看电视。", p: "Wǎnshang wǒ kàn diànshì.", m: "I watch TV in the evening." },
    "看见": { h: "我看见小狗了。", p: "Wǒ kànjiàn xiǎo gǒu le.", m: "I saw the little dog." },
    "听": { h: "请听老师说话。", p: "Qǐng tīng lǎoshī shuōhuà.", m: "Please listen to the teacher speak." },
    "说": { h: "我会说一点儿汉语。", p: "Wǒ huì shuō yìdiǎnr Hànyǔ.", m: "I can speak a little Chinese." },
    "说话": { h: "朋友在和我说话。", p: "Péngyou zài hé wǒ shuōhuà.", m: "My friend is talking with me." },
    "读": { h: "请跟我读。", p: "Qǐng gēn wǒ dú.", m: "Please read aloud after me." },
    "写": { h: "我会写我的名字。", p: "Wǒ huì xiě wǒ de míngzi.", m: "I can write my name." },
    "学习": { h: "我每天学习汉语。", p: "Wǒ měitiān xuéxí Hànyǔ.", m: "I study Chinese every day." },
    "工作": { h: "她在学校工作。", p: "Tā zài xuéxiào gōngzuò.", m: "She works at the school." },
    "买": { h: "我想买一件衣服。", p: "Wǒ xiǎng mǎi yí jiàn yīfu.", m: "I want to buy clothes." },
    "开": { h: "爸爸会开车。", p: "Bàba huì kāichē.", m: "Dad knows how to drive." },
    "坐": { h: "我坐飞机去中国。", p: "Wǒ zuò fēijī qù Zhōngguó.", m: "I take a plane to China." },
    "住": { h: "我住在北京。", p: "Wǒ zhù zài Běijīng.", m: "I live in Beijing." },
    "去": { h: "我明天去商店。", p: "Wǒ míngtiān qù shāngdiàn.", m: "I am going to the store tomorrow." },
    "来": { h: "欢迎你来我家。", p: "Huānyíng nǐ lái wǒ jiā.", m: "Welcome to my home." },
    "回": { h: "下午五点我回家。", p: "Xiàwǔ wǔ diǎn wǒ huí jiā.", m: "I return home at 5 PM." },
    "想": { h: "我想喝一点儿水。", p: "Wǒ xiǎng hē yìdiǎnr shuǐ.", m: "I want to drink a little water." },
    "喜欢": { h: "我喜欢看电影。", p: "Wǒ xǐhuan kàn diànyǐng.", m: "I like watching movies." },
    "爱": { h: "我爱我的家人。", p: "Wǒ ài wǒ de jiārén.", m: "I love my family." },
    "认识": { h: "很高兴认识你。", p: "Hěn gāoxìng rènshi nǐ.", m: "Nice to meet you." },
    "会": { h: "我会说一点儿汉语。", p: "Wǒ huì shuō yìdiǎnr Hànyǔ.", m: "I can speak a little Chinese." },
    "能": { h: "你明天能来吗？", p: "Nǐ míngtiān néng lái ma?", m: "Can you come tomorrow?" },
    "下雨": { h: "外面下雨了。", p: "Wàimiàn xiàyǔ le.", m: "It is raining outside." },
    "叫": { h: "我叫王明。", p: "Wǒ jiào Wáng Míng.", m: "My name is Wang Ming." },

    // Adjectives
    "好": { h: "早上好！", p: "Zǎoshang hǎo!", m: "Good morning!" },
    "大": { h: "这个苹果很大。", p: "Zhège píngguǒ hěn dà.", m: "This apple is very big." },
    "小": { h: "这只小猫很可爱。", p: "Zhè zhī xiǎo māo hěn kě'ài.", m: "This little cat is cute." },
    "多": { h: "我有很多书。", p: "Wǒ yǒu hěn duō shū.", m: "I have many books." },
    "少": { h: "杯子里的水很少。", p: "Bēizi lǐ de shuǐ hěn shǎo.", m: "There is very little water in the cup." },
    "热": { h: "今天很热。", p: "Jīntiān hěn rè.", m: "Today is very hot." },
    "冷": { h: "冬天天气很冷。", p: "Dōngtiān tiānqì hěn lěng.", m: "Winter weather is very cold." },
    "高兴": { h: "我今天很高兴。", p: "Wǒ jīntiān hěn gāoxìng.", m: "I am very happy today." },
    "漂亮": { h: "这件衣服很漂亮。", p: "Zhè jiàn yīfu hěn piàoliang.", m: "These clothes are very pretty." },

    // Grammar Tags
    "不": { h: "我不是医生。", p: "Wǒ bú shì yīshēng.", m: "I am not a doctor." },
    "没": { h: "我昨天没看电视。", p: "Wǒ zuótiān méi kàn diànshì.", m: "I didn't watch TV yesterday." },
    "很": { h: "汉语很有意思。", p: "Hànyǔ hěn yǒuyìsi.", m: "Chinese is very interesting." },
    "太": { h: "太好了！", p: "Tài hǎo le!", m: "Great! / Wonderful!" },
    "都": { h: "他们都喜欢茶。", p: "Tāmen dōu xǐhuan chá.", m: "They all like tea." },
    "和": { h: "我和朋友去看电影。", p: "Wǒ hé péngyou qù kàn diànyǐng.", m: "My friend and I go to see a movie." },
    "的": { h: "这是老师的杯子。", p: "Zhè shì lǎoshī de bēizi.", m: "This is the teacher's cup." },
    "了": { h: "我买水果了。", p: "Wǒ mǎi shuǐguǒ le.", m: "I bought fruit." },
    "吗": { h: "你是老师吗？", p: "Nǐ shì lǎoshī ma?", m: "Are you a teacher?" },
    "呢": { h: "我很好，你呢？", p: "Wǒ hěn hǎo, nǐ ne?", m: "I am fine, and you?" },
    "喂": { h: "喂，请问李老师在吗？", p: "Wèi, qǐngwèn Lǐ lǎoshī zài ma?", m: "Hello, is Teacher Li there?" },
    "请": { h: "请坐，请喝茶。", p: "Qǐng zuò, qǐng hē chá.", m: "Please sit down and have some tea." },
    "谢谢": { h: "谢谢你的帮助。", p: "Xièxie nǐ de bāngzhù.", m: "Thank you for your help." },
    "不客气": { h: "不客气，再见！", p: "Bú kèqi, zàijiàn!", m: "You're welcome, goodbye!" },
    "对不起": { h: "对不起，我来晚了。", p: "Duìbuqǐ, wǒ lái wǎn le.", m: "Sorry, I am late." },
    "没关系": { h: "没关系，请进。", p: "Méi guānxi, qǐng jìn.", m: "It doesn't matter, please come in." },
    "再见": { h: "老师，再见！", p: "Lǎoshī, zàijiàn!", m: "Goodbye, Teacher!" },
    "个": { h: "我买了一个杯子。", p: "Wǒ mǎi le yí gè bēizi.", m: "I bought a cup." },
    "岁": { h: "他今年二十岁。", p: "Tā jīnnián èrshí suì.", m: "He is twenty years old this year." },
    "块": { h: "这个苹果五块钱。", p: "Zhège píngguǒ wǔ kuài qián.", m: "This apple costs five yuan." },
    "本": { h: "桌上有一本书。", p: "Zhuō shàng yǒu yì běn shū.", m: "There is a book on the desk." },
    "些": { h: "我买了一些水果。", p: "Wǒ mǎi le yìxiē shuǐguǒ.", m: "I bought some fruit." },
    "一点儿": { h: "我会说一点儿汉语。", p: "Wǒ huì shuō yìdiǎnr Hànyǔ.", m: "I can speak a little Chinese." }
  };

  function normalizeLevel(lv) {
    const n = Number(lv);
    return n === 3 ? 3 : (n === 2 ? 2 : 1);
  }

  function getExample(w) {
    if (ALL_EXAMPLES[w.h]) return ALL_EXAMPLES[w.h];
    if (window.HSK2_DATA && window.HSK2_DATA.examples && window.HSK2_DATA.examples[w.h]) {
      return window.HSK2_DATA.examples[w.h];
    }
    if (window.HSK3_DATA && window.HSK3_DATA.examples && window.HSK3_DATA.examples[w.h]) {
      return window.HSK3_DATA.examples[w.h];
    }
    if (w.u === "Numbers") {
      return {
        h: "现在" + w.h + "点。",
        p: "Xiànzài " + w.p + " diǎn.",
        m: "It is " + w.m + " o'clock now."
      };
    }
    if (w.u === "People") {
      return {
        h: "这是我的" + w.h + "。",
        p: "Zhè shì wǒ de " + w.p + ".",
        m: "This is my " + w.m + "."
      };
    }
    if (w.u === "Time & Space") {
      return {
        h: w.h + "天气很好。",
        p: w.p + " tiānqì hěn hǎo.",
        m: "The weather is nice (" + w.m + ")."
      };
    }
    if (w.u === "Places & Things") {
      return {
        h: "我喜欢" + w.h + "。",
        p: "Wǒ xǐhuan " + w.p + ".",
        m: "I like " + w.m + "."
      };
    }
    if (w.u === "Adjectives") {
      return {
        h: "这个很" + w.h + "。",
        p: "Zhège hěn " + w.p + ".",
        m: "This one is very " + w.m + "."
      };
    }
    return {
      h: "这是" + w.h + "。",
      p: "Zhè shì " + w.p + ".",
      m: "This is " + w.m + "."
    };
  }

  const EXAM_QUESTIONS = [
    // Part 1: Listening (6)
    {
      section: "Listening",
      wordHanzi: "老师",
      audio: "你好，请问李老师在吗？",
      pinyin: "Nǐ hǎo, qǐngwèn Lǐ lǎoshī zài ma?",
      prompt: "Who is the speaker asking for?",
      options: [
        "Teacher Li (李老师)",
        "Doctor Wang (王医生)",
        "Mom (妈妈)",
        "A classmate (同学)"
      ],
      answer: 0,
      note: "李老师 (Lǐ lǎoshī) means Teacher Li; 在吗 asks if someone is there."
    },
    {
      section: "Listening",
      wordHanzi: "水",
      audio: "今天天气很热，我想喝水。",
      pinyin: "Jīntiān tiānqì hěn rè, wǒ xiǎng hē shuǐ.",
      prompt: "What does the speaker want to do?",
      options: [
        "Eat cooked rice (吃米饭)",
        "Drink water (喝水)",
        "Drink tea (喝茶)",
        "Go to sleep (睡觉)"
      ],
      answer: 1,
      note: "天气很热 (weather is hot) → 想喝水 (want to drink water)."
    },
    {
      section: "Listening",
      wordHanzi: "下午",
      audio: "现在下午三点十分。",
      pinyin: "Xiànzài xiàwǔ sān diǎn shí fēn.",
      prompt: "What time is it right now?",
      options: [
        "3:10 AM",
        "2:10 PM",
        "3:10 PM",
        "10:03 PM"
      ],
      answer: 2,
      note: "下午 (xiàwǔ) is afternoon; 三点十分 is 3:10."
    },
    {
      section: "Listening",
      wordHanzi: "杯子",
      audio: "这个杯子二十五块，那个杯子三十块。",
      pinyin: "Zhège bēizi èrshíwǔ kuài, nàge bēizi sānshí kuài.",
      prompt: "How much is this cup?",
      options: [
        "15 yuan (十五块)",
        "20 yuan (二十块)",
        "25 yuan (二十五块)",
        "30 yuan (三十块)"
      ],
      answer: 2,
      note: "这个杯子 (this cup) is 二十五块 (25 yuan); 那个杯子 (that cup) is 三十块 (30 yuan)."
    },
    {
      section: "Listening",
      wordHanzi: "飞机",
      audio: "我坐飞机去北京。",
      pinyin: "Wǒ zuò fēijī qù Běijīng.",
      prompt: "How is the speaker traveling to Beijing?",
      options: [
        "By train (火车)",
        "By taxi (出租车)",
        "By airplane (飞机)",
        "By car"
      ],
      answer: 2,
      note: "坐飞机 (zuò fēijī) means to take an airplane."
    },
    {
      section: "Listening",
      wordHanzi: "桌子",
      audio: "小猫在桌子下面。",
      pinyin: "Xiǎo māo zài zhuōzi xiàmiàn.",
      prompt: "Where is the little cat?",
      options: [
        "On the chair (椅子上)",
        "Under the table (桌子下面)",
        "Behind the desk (桌子后面)",
        "Inside the school (学校里)"
      ],
      answer: 1,
      note: "小猫 (little cat) is 在桌子下面 (under the table)."
    },

    // Part 2: Reading (6)
    {
      section: "Reading",
      wordHanzi: "是",
      sentence: "他 _____ 我的好朋友。",
      pinyin: "Tā _____ wǒ de hǎo péngyou.",
      prompt: "Choose the correct word to complete the sentence:",
      options: [
        "是 (shì)",
        "有 (yǒu)",
        "在 (zài)",
        "去 (qù)"
      ],
      answer: 0,
      note: "他是我的好朋友 (He is my good friend) uses 是 (to be)."
    },
    {
      section: "Reading",
      wordHanzi: "什么",
      sentence: "你叫 _____ 名字？",
      pinyin: "Nǐ jiào _____ míngzi?",
      prompt: "Choose the right question word:",
      options: [
        "谁 (shéi)",
        "哪儿 (nǎr)",
        "什么 (shénme)",
        "多少 (duōshao)"
      ],
      answer: 2,
      note: "你叫什么名字？ means \"What is your name?\""
    },
    {
      section: "Reading",
      wordHanzi: "个",
      sentence: "我买了三 _____ 苹果。",
      pinyin: "Wǒ mǎi le sān _____ píngguǒ.",
      prompt: "Choose the correct measure word:",
      options: [
        "本 (běn)",
        "个 (gè)",
        "岁 (suì)",
        "点 (diǎn)"
      ],
      answer: 1,
      note: "个 (gè) is the general measure word used for fruit like 苹果."
    },
    {
      section: "Reading",
      wordHanzi: "看",
      sentence: "昨天晚上八点我 _____ 电视了。",
      pinyin: "Zuótiān wǎnshang bā diǎn wǒ _____ diànshì le.",
      prompt: "Choose the matching verb:",
      options: [
        "听 (tīng)",
        "看 (kàn)",
        "读 (dú)",
        "写 (xiě)"
      ],
      answer: 1,
      note: "看电视 (kàn diànshì) means to watch TV."
    },
    {
      section: "Reading",
      wordHanzi: "医生",
      sentence: "爸爸在医院工作，他是 _____ 。",
      pinyin: "Bàba zài yīyuàn gōngzuò, tā shì _____ .",
      prompt: "Which profession fits the sentence?",
      options: [
        "老师 (lǎoshī)",
        "学生 (xuésheng)",
        "医生 (yīshēng)",
        "先生 (xiānsheng)"
      ],
      answer: 2,
      note: "Working at a 医院 (hospital) matches 医生 (doctor)."
    },
    {
      section: "Reading",
      wordHanzi: "没关系",
      sentence: "A: 对不起！　B: _____ 。",
      pinyin: "A: Duìbuqǐ!   B: _____ .",
      prompt: "Choose the natural response:",
      options: [
        "不客气 (bú kèqi)",
        "没关系 (méi guānxi)",
        "再见 (zàijiàn)",
        "谢谢 (xièxie)"
      ],
      answer: 1,
      note: "没关系 (It doesn't matter / No problem) is the standard reply to 对不起 (Sorry)."
    }
  ];

  const HSK2_WORDS = (window.HSK2_DATA && Array.isArray(window.HSK2_DATA.words)) ? window.HSK2_DATA.words : [];
  const HSK3_WORDS = (window.HSK3_DATA && Array.isArray(window.HSK3_DATA.words)) ? window.HSK3_DATA.words : [];
  for (let i = 0; i < HSK1_WORDS.length; i++) HSK1_WORDS[i].lv = 1;
  for (let i = 0; i < HSK2_WORDS.length; i++) if (!HSK2_WORDS[i].lv) HSK2_WORDS[i].lv = 2;
  for (let i = 0; i < HSK3_WORDS.length; i++) if (!HSK3_WORDS[i].lv) HSK3_WORDS[i].lv = 3;
  const ALL_WORDS = HSK1_WORDS.concat(HSK2_WORDS, HSK3_WORDS);
  const HSK2_EXAMPLES = (window.HSK2_DATA && window.HSK2_DATA.examples) ? window.HSK2_DATA.examples : {};
  const HSK3_EXAMPLES = (window.HSK3_DATA && window.HSK3_DATA.examples) ? window.HSK3_DATA.examples : {};
  const HSK2_EXAM_QUESTIONS = (window.HSK2_DATA && Array.isArray(window.HSK2_DATA.examQuestions)) ? window.HSK2_DATA.examQuestions : [];
  const HSK3_EXAM_QUESTIONS = (window.HSK3_DATA && Array.isArray(window.HSK3_DATA.examQuestions)) ? window.HSK3_DATA.examQuestions : [];
  const ALL_EXAMPLES = Object.assign({}, EXAMPLES, HSK2_EXAMPLES, HSK3_EXAMPLES);

  const VALID_WORDS = new Set(ALL_WORDS.map(function (w) { return w.h; }));
  const WORD_MAP = Object.create(null);
  for (let i = 0; i < ALL_WORDS.length; i++) {
    WORD_MAP[ALL_WORDS[i].h] = ALL_WORDS[i];
  }

  const MULTI_CHAR_WORDS = ALL_WORDS
    .filter(function (w) { return w.h.length > 1; })
    .map(function (w) { return w.h; });
  const EXTRA_COMPOUNDS = [
    "下面", "上面", "里面", "外面", "汉字", "一个", "这个", "那个",
    "十点", "九点", "八点", "七点", "四点", "三点", "五点", "几点",
    "十二", "二十", "星期六", "星期三", "看书", "开车", "吃饭", "做饭",
    "一些", "早上", "晚上", "每天", "今年", "冬天", "家人", "好吃", "有意思"
  ];
  const ALL_COMPOUNDS = MULTI_CHAR_WORDS.concat(EXTRA_COMPOUNDS);

  const VOWELS = "aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ";
  const SYL_RE_SRC = "(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[" + VOWELS + "]+(?:ng(?![" + VOWELS + "])|n(?![" + VOWELS + "]))?(?:r(?![" + VOWELS + "]))?";

  const HABIT_LIST = [
    { id: "tones", label: "Identify 3 Tones or Pairs" },
    { id: "srs", label: "Review 3 SRS cards or combat words" },
    { id: "quiz", label: "Answer 5+ Quiz questions" },
    { id: "canvas", label: "Write 1 Hanzi character on Canvas" }
  ];

  const GRAMMAR_TIPS = {
    "在": "Location (在家, at home) OR ongoing action before a verb (在看书, is reading).",
    "了": "Completed action (Verb + 了) or new situation / change of state (sentence-final 了).",
    "的": "Links possessive or modifier to a noun: A 的 B (我的书, 漂亮的衣服).",
    "不": "Negates present, future, habits, and adjectives — use 没 for past actions and 有.",
    "没": "Negates past actions (没去, didn't go) and possession (没有) — never use with 是.",
    "太": "Often pairs with 了: 太 + Adj + 了 (太好了 = wonderful!; 太贵了 = too expensive!).",
    "和": "Joins nouns or pronouns only (我和你) — never use 和 to link two full clauses.",
    "比": "Comparison: A 比 B + Adj (今天比昨天冷) — never add 很 before the adjective.",
    "得": "Verb + 得 + description shows how well an action is done (说得很好).",
    "过": "Verb + 过 marks past life experience ('have ever done'): 我去过北京.",
    "着": "Verb + 着 shows a continuing state or posture (穿着黑衣服, 门开着).",
    "因为": "Pairs with 所以: 因为…, 所以… (Because…, therefore…). Keep both halves in Mandarin.",
    "所以": "Follows 因为 to give the result: 因为下雨，所以我没去 (Because it rained, I didn't go).",
    "虽然": "Pairs with 但是: 虽然…, 但是… (Although…, yet…). Keep both halves in Mandarin.",
    "但是": "Follows 虽然 for contrast ('but / however'), unlike English where 'although' drops 'but'.",
    "两": "Use 两 (not 二) before measure words: 两个人, 两本书. Use 二 for counting & numbers (十二).",
    "别": "Imperative 'don't!' for commands or advice: 别忘了! (Don't forget!).",
    "把": "Fronts a specific object to highlight its result: S + 把 + Obj + Verb + Result (把窗户关好).",
    "被": "Passive voice ('was done by'): Receiver + 被 + Doer + Verb + Result (蛋糕被弟弟吃完了).",
    "才": "Action happened later or took longer than expected (八点半才到) — contrast with 就 (early/fast).",
    "就": "Action happened earlier, faster, or right after another event (吃完就走) — contrast with 才 (late).",
    "如果": "Pairs with 就 for conditionals: 如果…, 就… (If…, then…).",
    "一边": "Simultaneous actions: 一边 A, 一边 B (一边听音乐，一边做饭 = listening while cooking).",
    "越来越": "越来越 + Adj/mental verb means 'more and more' (天气越来越暖和).",
    "越": "越 A 越 B ('the more A, the more B') or 越来越 + Adj ('more and more').",
    "不但": "Pairs with 而且: 不但…, 而且… (Not only…, but also…).",
    "而且": "Follows 不但 to add emphasis ('not only…, but also…'): 不但便宜，而且新鲜.",
    "还是": "Means 'or' in choice questions (喝茶还是咖啡？) — use 或者 in statements.",
    "或者": "Means 'or' in statements (喝茶或者咖啡都可以) — use 还是 in questions.",
    "除了": "除了 X (以外), 还/也… = 'besides X, also…'; with 都… = 'except for X, all…'."
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripToneMarks(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[āáǎà]/g, "a")
      .replace(/[ēéěè]/g, "e")
      .replace(/[īíǐì]/g, "i")
      .replace(/[ōóǒò]/g, "o")
      .replace(/[ūúǔù]/g, "u")
      .replace(/[ǖǘǚǜü]/g, "v");
  }

  function isStandaloneInExample(w, ex) {
    if (!ex || !ex.h || !ex.m || ex.h.indexOf(w.h) === -1) return false;
    let pos = ex.h.indexOf(w.h);
    while (pos !== -1) {
      const end = pos + w.h.length;
      for (let i = 0; i < ALL_COMPOUNDS.length; i++) {
        const comp = ALL_COMPOUNDS[i];
        if (comp.length <= w.h.length) continue;
        let cPos = ex.h.indexOf(comp);
        while (cPos !== -1) {
          const cEnd = cPos + comp.length;
          if (pos >= cPos && end <= cEnd) return false;
          cPos = ex.h.indexOf(comp, cPos + 1);
        }
      }
      pos = ex.h.indexOf(w.h, pos + 1);
    }
    if (w.h.length === 1 && ex.p) {
      const tokens = ex.p
        .split(/[，。？！,?!.;；\s]+/)
        .filter(Boolean)
        .map(stripToneMarks);
      const targetToken = stripToneMarks(w.p);
      if (tokens.indexOf(targetToken) === -1) return false;
    }
    return true;
  }

  function buildBlankPinyin(fullH, fullP, targetH) {
    const sylRe = new RegExp(SYL_RE_SRC, "gi");
    const syls = String(fullP || "").match(sylRe) || [];
    const chars = Array.from(String(fullH || ""));
    const charSyl = new Array(chars.length).fill(null);
    let si = 0;
    for (let ci = 0; ci < chars.length && si < syls.length; ci++) {
      if (!/[\u4e00-\u9fff]/.test(chars[ci])) continue;
      const s = syls[si++];
      charSyl[ci] = s;
      if (ci + 1 < chars.length && chars[ci + 1] === "儿" && /r$/i.test(s) && !/^[eēéěè]r$/i.test(s)) {
        ci++;
      }
    }
    const targetLen = Array.from(String(targetH || "")).length;
    const segPinyins = [];
    const fullStr = String(fullH || "");
    let cursor = 0;
    let pos = fullStr.indexOf(targetH);
    while (pos !== -1) {
      const segSyls = [];
      for (let i = cursor; i < pos; i++) {
        if (charSyl[i]) segSyls.push(charSyl[i]);
      }
      segPinyins.push(segSyls.join(" "));
      cursor = pos + targetLen;
      pos = fullStr.indexOf(targetH, cursor);
    }
    const tailSyls = [];
    for (let i = cursor; i < chars.length; i++) {
      if (charSyl[i]) tailSyls.push(charSyl[i]);
    }
    segPinyins.push(tailSyls.join(" "));
    return segPinyins.join(" _____ ");
  }

  function getNextIntervals(rec, nowTs) {
    const now = typeof nowTs === "number" ? nowTs : Date.now();
    const reps = rec ? rec.reps : 0;
    const prevInterval = rec ? rec.interval : 0;
    const ease = rec && typeof rec.ease === "number" ? Math.min(3.0, Math.max(1.3, rec.ease)) : 2.5;
    const isEarly = !!(rec && reps >= 1 && rec.due > now);
    if (isEarly) {
      const steadyDays = Math.max(1, prevInterval || 1);
      return { goodDays: steadyDays, easyDays: steadyDays, ease: ease, isEarly: true };
    }
    const goodDays = reps === 0 ? 1 : (reps === 1 ? 6 : Math.max(2, Math.round((prevInterval || 1) * ease)));
    const easyDays = reps === 0 ? 4 : Math.max(goodDays + 1, Math.round(goodDays * 1.3));
    return { goodDays: goodDays, easyDays: easyDays, ease: ease, isEarly: false };
  }

  const FALLBACK_ICONS = {
    speaker: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>',
    pen: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>',
    check: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    flame: '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>',
    refresh: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>',
    search: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
    trophy: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>',
    arrowLeft: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>',
    arrowRight: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
    sparkle: '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"></path></svg>',
    x: '<svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
  };

  const CHOICE_KEYS = ["A", "B", "C", "D"];

  window.initHskModule = function (root, api) {
    if (!root) return null;
    const safeApi = api || {};
    const speak = typeof safeApi.speak === "function" ? safeApi.speak : function () {};
    const stopAudio = typeof safeApi.stopAudio === "function" ? safeApi.stopAudio : function () {};
    const showToast = typeof safeApi.showToast === "function" ? safeApi.showToast : function () {};
    const burstConfetti = typeof safeApi.burstConfetti === "function" ? safeApi.burstConfetti : function () {};
    const openCanvas = typeof safeApi.openCanvas === "function" ? safeApi.openCanvas : function () {};
    const openTones = typeof safeApi.openTones === "function" ? safeApi.openTones : function () {};
    const onProgress = typeof safeApi.onProgress === "function" ? safeApi.onProgress : function () {};
    const haptic = typeof safeApi.haptic === "function" ? safeApi.haptic : function () {};
    const playSfx = typeof safeApi.playSfx === "function" ? safeApi.playSfx : function () {};
    const earnXp = typeof safeApi.earnXp === "function" ? safeApi.earnXp : function () {};
    const openSheet = typeof safeApi.openSheet === "function" ? safeApi.openSheet : null;
    const closeSheet = typeof safeApi.closeSheet === "function" ? safeApi.closeSheet : null;
    const apiIcons = safeApi.icons && typeof safeApi.icons === "object" ? safeApi.icons : {};
    const hanko = safeApi.hanko && typeof safeApi.hanko === "object" ? safeApi.hanko : null;

    const store = {
      get: function (key) {
        try {
          if (safeApi.storage) {
            if (typeof safeApi.storage.getItem === "function") return safeApi.storage.getItem(key);
            if (typeof safeApi.storage.get === "function") return safeApi.storage.get(key);
          }
          return localStorage.getItem(key);
        } catch (_) {
          return null;
        }
      },
      set: function (key, val) {
        try {
          if (safeApi.storage) {
            if (typeof safeApi.storage.setItem === "function") { safeApi.storage.setItem(key, val); return; }
            if (typeof safeApi.storage.set === "function") { safeApi.storage.set(key, val); return; }
          }
          localStorage.setItem(key, val);
        } catch (_) {
          // Ignore storage errors in restricted contexts
        }
      }
    };

    function loadMastered() {
      const set = new Set();
      try {
        const raw = store.get(STORAGE_KEY);
        if (raw) {
          const arr = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (Array.isArray(arr)) {
            for (let i = 0; i < arr.length; i++) {
              if (VALID_WORDS.has(arr[i])) set.add(arr[i]);
            }
          }
        }
      } catch (_) {}
      return set;
    }

    function saveMastered(set) {
      store.set(STORAGE_KEY, JSON.stringify(Array.from(set)));
    }

    function loadSrs() {
      const map = Object.create(null);
      try {
        const raw = store.get(SRS_KEY);
        if (raw) {
          const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (obj && typeof obj === "object") {
            const keys = Object.keys(obj);
            for (let i = 0; i < keys.length; i++) {
              const k = keys[i];
              const rec = obj[k];
              if (VALID_WORDS.has(k) && rec && typeof rec.due === "number") {
                map[k] = {
                  due: rec.due,
                  interval: typeof rec.interval === "number" ? rec.interval : 0,
                  reps: typeof rec.reps === "number" ? rec.reps : 0,
                  ease: typeof rec.ease === "number" ? Math.min(3.0, Math.max(1.3, rec.ease)) : 2.5
                };
              }
            }
          }
        }
      } catch (_) {}
      return map;
    }

    function saveSrs(map) {
      store.set(SRS_KEY, JSON.stringify(map));
    }

    function loadAutoAudio() {
      const raw = store.get(AUTO_AUDIO_KEY);
      return raw === "1" || raw === 1 || raw === true;
    }

    function saveAutoAudio(val) {
      store.set(AUTO_AUDIO_KEY, val ? "1" : "0");
    }

    function loadWritePopup() {
      const raw = store.get(WRITE_POPUP_KEY);
      return raw === "1" || raw === 1 || raw === true;
    }

    function saveWritePopup(val) {
      store.set(WRITE_POPUP_KEY, val ? "1" : "0");
    }

    function hasExplicitBlindFront() {
      const raw = store.get(BLIND_FRONT_KEY);
      return raw === "1" || raw === "0" || raw === 1 || raw === 0 || raw === true || raw === false;
    }

    function loadBlindFront(lv) {
      const raw = store.get(BLIND_FRONT_KEY);
      if (raw === "1" || raw === 1 || raw === true) return true;
      if (raw === "0" || raw === 0 || raw === false) return false;
      return normalizeLevel(lv) === 3;
    }

    function saveBlindFront(val) {
      store.set(BLIND_FRONT_KEY, val ? "1" : "0");
    }

    function loadDailyNew() {
      const today = todayKey();
      try {
        const raw = store.get(DAILY_NEW_KEY);
        if (raw) {
          const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (obj && obj.day === today) {
            return {
              day: today,
              seen: Math.max(0, Number(obj.seen) || 0),
              bonus: Math.max(0, Number(obj.bonus) || 0)
            };
          }
        }
      } catch (_) {}
      return { day: today, seen: 0, bonus: 0 };
    }

    function saveDailyNew() {
      store.set(DAILY_NEW_KEY, JSON.stringify({
        day: state.newSeenDay,
        seen: state.newSeenToday,
        bonus: state.newCapBonus
      }));
    }

    function ensureDailyNewToday() {
      const today = todayKey();
      if (state.newSeenDay !== today) {
        state.newSeenDay = today;
        state.newSeenToday = 0;
        state.newCapBonus = 0;
        saveDailyNew();
      }
    }

    function recordNewWordSeen() {
      ensureDailyNewToday();
      state.newSeenToday += 1;
      saveDailyNew();
    }

    const TONE_MISS_KEY = "nihao_tone_misses_v1";
    function updateToneMissLedger(keys, missed) {
      if (!Array.isArray(keys) || !keys.length) return;
      const map = Object.create(null);
      try {
        const raw = store.get(TONE_MISS_KEY);
        if (raw) {
          const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (parsed && typeof parsed === "object") {
            const ks = Object.keys(parsed);
            for (let i = 0; i < ks.length; i++) {
              const n = Number(parsed[ks[i]]);
              if (n > 0 && n <= 20) map[ks[i]] = n;
            }
          }
        }
      } catch (_) {}
      let changed = false;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (!k) continue;
        const cur = Number(map[k]) || 0;
        if (missed) {
          map[k] = Math.min(20, cur + 1);
          changed = true;
        } else if (cur > 0) {
          if (cur <= 1) delete map[k];
          else map[k] = cur - 1;
          changed = true;
        }
      }
      if (changed) {
        store.set(TONE_MISS_KEY, JSON.stringify(map));
      }
    }

    const BEGINNER_GLOSS_FALLBACK = {
      "的": { p: "de", m: "'s / of" },
      "了": { p: "le", m: "completed" },
      "吗": { p: "ma", m: "yes/no ?" },
      "呢": { p: "ne", m: "how about?" },
      "吧": { p: "ba", m: "suggestion" },
      "过": { p: "guò", m: "ever / past" },
      "着": { p: "zhe", m: "-ing state" },
      "得": { p: "de", m: "degree" },
      "地": { p: "de", m: "-ly" },
      "们": { p: "men", m: "plural" },
      "把": { p: "bǎ", m: "object marker" },
      "被": { p: "bèi", m: "passive (by)" },
      "比": { p: "bǐ", m: "compared to" },
      "很": { p: "hěn", m: "very" },
      "太": { p: "tài", m: "too / very" },
      "不": { p: "bù", m: "not" },
      "没": { p: "méi", m: "not / have not" },
      "都": { p: "dōu", m: "all / both" },
      "也": { p: "yě", m: "also" },
      "在": { p: "zài", m: "at / -ing" },
      "是": { p: "shì", m: "am / is / are" },
      "有": { p: "yǒu", m: "have / there is" },
      "和": { p: "hé", m: "and" },
      "跟": { p: "gēn", m: "with" },
      "就": { p: "jiù", m: "then / right away" },
      "才": { p: "cái", m: "only then" },
      "再": { p: "zài", m: "again (future)" },
      "又": { p: "yòu", m: "again (past)" },
      "个": { p: "gè", m: "measure word" },
      "本": { p: "běn", m: "for books" },
      "杯": { p: "bēi", m: "cup of" },
      "块": { p: "kuài", m: "yuan / piece" },
      "件": { p: "jiàn", m: "for clothes" },
      "条": { p: "tiáo", m: "for long items" },
      "张": { p: "zhāng", m: "sheet / Zhang" },
      "只": { p: "zhī", m: "for animals" },
      "饭": { p: "fàn", m: "meal / rice" },
      "面": { p: "miàn", m: "noodles / side" },
      "汉": { p: "hàn", m: "Chinese" },
      "见": { p: "jiàn", m: "see / meet" },
      "分": { p: "fēn", m: "minute / point" },
      "王": { p: "Wáng", m: "Wang (surname)" },
      "李": { p: "Lǐ", m: "Li (surname)" },
      "画": { p: "huà", m: "draw / painting" },
      "语": { p: "yǔ", m: "language" },
      "文": { p: "wén", m: "writing / text" },
      "生": { p: "shēng", m: "life / student" },
      "发": { p: "fā", m: "send / emit" },
      "收": { p: "shōu", m: "receive" },
      "用": { p: "yòng", m: "use" },
      "放": { p: "fàng", m: "put / place" },
      "拿": { p: "ná", m: "hold / take" },
      "带": { p: "dài", m: "bring / carry" },
      "忘": { p: "wàng", m: "forget" }
    };

    function formatToneGuideHtml(pinyin) {
      if (!pinyin) return "";
      const sylRe = new RegExp(SYL_RE_SRC, "gi");
      const syls = String(pinyin).match(sylRe) || [];
      if (!syls.length) return "";
      const names = ["Neutral", "T1 High", "T2 Rise", "T3 Dip", "T4 Fall"];
      const parts = [];
      for (let i = 0; i < Math.min(syls.length, 4); i++) {
        const s = syls[i];
        let t = 0;
        if (/[āēīōūǖ]/i.test(s)) t = 1;
        else if (/[áéíóúǘ]/i.test(s)) t = 2;
        else if (/[ǎěǐǒǔǚ]/i.test(s)) t = 3;
        else if (/[àèìòùǜ]/i.test(s)) t = 4;
        parts.push('<span class="t' + t + '">' + esc(s) + ' (' + names[t] + ')</span>');
      }
      return '<div class="fb-tone-guide"><span>Tones:</span> ' + parts.join(' <span>·</span> ') + '</div>';
    }

    function buildSentenceGlossHtml(sentence, highlightHanzi) {
      if (!sentence) return "";
      const raw = String(sentence).trim();
      if (!raw) return "";
      const chars = Array.from(raw);
      const chips = [];
      const intelBank = (typeof window !== "undefined" && window.NIHAO_HANZI_INTEL) ? window.NIHAO_HANZI_INTEL : null;
      let i = 0;
      while (i < chars.length) {
        const ch = chars[i];
        if (!/[\u4e00-\u9fff]/.test(ch)) {
          i++;
          continue;
        }
        let matched = null;
        let matchLen = 0;
        const isAnimalMeasureZhi = ch === "只" && i > 0 && /[一两几这那每]/.test(chars[i - 1]);
        for (let len = Math.min(4, chars.length - i); len >= 1; len--) {
          const slice = chars.slice(i, i + len).join("");
          if (len === 1 && isAnimalMeasureZhi) {
            matched = { h: "只", p: "zhī", m: "for animals" };
            matchLen = 1;
            break;
          }
          if (WORD_MAP[slice]) {
            matched = WORD_MAP[slice];
            matchLen = len;
            break;
          }
          if (len === 1 && BEGINNER_GLOSS_FALLBACK[slice]) {
            matched = { h: slice, p: BEGINNER_GLOSS_FALLBACK[slice].p, m: BEGINNER_GLOSS_FALLBACK[slice].m };
            matchLen = 1;
            break;
          }
        }
        if (matched) {
          const isTarget = !!(highlightHanzi && matched.h === highlightHanzi);
          const col = colorize(matched.h, matched.p || "");
          const shortMean = String(matched.m || "").split(/[;,/]/)[0].trim();
          chips.push(
            '<span class="gloss-chip' + (isTarget ? ' is-target' : '') + '">' +
              '<span class="gloss-zh">' + col.hanziHtml + '</span>' +
              (matched.p ? '<span class="gloss-py">' + col.pinyinHtml + '</span>' : '') +
              (shortMean ? '<span class="gloss-en">' + esc(shortMean) + '</span>' : '') +
            '</span>'
          );
          i += matchLen;
        } else {
          // Never silently drop unmatched CJK characters — emit a clean chip with optional radical meaning
          let fallbackMean = "";
          if (intelBank && intelBank[ch] && intelBank[ch].m) {
            const rawIntel = String(intelBank[ch].m);
            const colonIdx = rawIntel.lastIndexOf(":");
            if (colonIdx !== -1) {
              fallbackMean = rawIntel.slice(colonIdx + 1).replace(/[.。!！]+$/, "").trim();
            }
          }
          const isTarget = !!(highlightHanzi && ch === highlightHanzi);
          chips.push(
            '<span class="gloss-chip' + (isTarget ? ' is-target' : '') + '">' +
              '<span class="gloss-zh">' + esc(ch) + '</span>' +
              (fallbackMean ? '<span class="gloss-en">' + esc(fallbackMean) + '</span>' : '') +
            '</span>'
          );
          i += 1;
        }
      }
      if (chips.length < 2) return "";
      return '<div class="gloss-strip" aria-label="Word-by-word breakdown">' + chips.join("") + '</div>';
    }

    function hasHankoSeal(hanzi) {
      if (!hanko || typeof hanko.has !== "function" || !hanzi) return false;
      const key = String(hanzi).trim();
      if (!key) return false;
      if (hanko.has(key)) return true;
      const chars = Array.from(key).filter(function (ch) { return /[\u4e00-\u9fff]/.test(ch); });
      return chars.length > 0 && chars.every(function (ch) { return hanko.has(ch); });
    }

    function getSandhiTip(hanzi, pinyin) {
      const notes = [];
      const clauses = String(hanzi || "").split(/[，。？！,?!.;；]+/);
      const pyClauses = String(pinyin || "").split(/[，。？！,?!.;；]+/);
      const sylRe = new RegExp(SYL_RE_SRC, "gi");
      let found33 = "";
      let foundChain3 = false;
      for (let c = 0; c < clauses.length && !found33; c++) {
        const hzChars = Array.from(clauses[c]).filter(function (ch) { return /[\u4e00-\u9fff]/.test(ch); });
        const pyTokens = (pyClauses[c] || "").trim().split(/\s+/).filter(Boolean);
        let hi = 0;
        let runLen = 0;
        let clauseChain3 = false;
        let intraPair = "";
        for (let t = 0; t < pyTokens.length && hi < hzChars.length; t++) {
          const syls = pyTokens[t].match(sylRe) || [];
          const tokItems = [];
          for (let s = 0; s < syls.length && hi < hzChars.length; s++) {
            const isT3 = /[ǎěǐǒǔǚ]/i.test(syls[s]);
            tokItems.push({ h: hzChars[hi], t3: isT3 });
            runLen = isT3 ? runLen + 1 : 0;
            if (runLen >= 3) clauseChain3 = true;
            hi++;
            if (hi < hzChars.length && hzChars[hi] === "儿" && /r$/i.test(syls[s]) && !/^[eēéěè]r$/i.test(syls[s])) {
              hi++;
            }
          }
          // Only flag 3+3 sandhi inside the SAME space-delimited word token (never split across words/clauses!)
          if (!intraPair && tokItems.length >= 2) {
            for (let k = 0; k < tokItems.length - 1; k++) {
              if (tokItems[k].t3 && tokItems[k + 1].t3) {
                intraPair = tokItems[k].h + tokItems[k + 1].h;
                break;
              }
            }
          }
        }
        if (clauseChain3) foundChain3 = true;
        if (intraPair && !found33) found33 = intraPair;
      }
      if (!found33 && /你好/.test(hanzi) && /nǐ\s+hǎo/i.test(pinyin)) {
        found33 = "你好";
      }
      if (found33) {
        notes.push("<strong>Tone Flow:</strong> " + esc(found33) + " has two 3rd tones — spoken as rising 2nd + 3rd naturally.");
      } else if (foundChain3) {
        notes.push("<strong>Tone Flow:</strong> Multiple 3rd tones in a row — group naturally by word, raising the earlier 3rd tones to 2nd.");
      }
      if (/一/.test(hanzi) && /(^|[^a-zA-Z])(yí|yì)/i.test(pinyin)) {
        notes.push("<strong>Tone Flow:</strong> 一 (yī) shifts to <strong>yí</strong> before 4th tone, or <strong>yì</strong> before 1st/2nd/3rd.");
      }
      if (/不/.test(hanzi) && /\bbú/i.test(pinyin)) {
        notes.push("<strong>Tone Flow:</strong> 不 (bù) shifts to rising <strong>bú</strong> before a 4th tone.");
      }
      if (!notes.length) return "";
      return '<div class="sandhi-tip">' + ico("sparkle") + '<div>' + notes.join("<br>") + '</div></div>';
    }

    function getGrammarTip(word) {
      if (!word || !word.h) return "";
      const tip = GRAMMAR_TIPS[word.h];
      if (!tip) return "";
      return '<div class="grammar-tip">' + ico("sparkle") + '<div><strong>Grammar:</strong> ' + esc(tip) + '</div></div>';
    }

    function formatIntelParts(entry) {
      if (!entry || typeof entry !== "object") return "";
      const rawParts = entry.parts || entry.components || entry.breakdown || entry.radicals || entry.composition || entry.decomp || entry.p || "";
      if (Array.isArray(rawParts)) {
        return rawParts
          .map(function (item) {
            if (typeof item === "string") return item.trim();
            if (item && typeof item === "object") {
              const sym = item.char || item.r || item.rad || item.radical || item.h || "";
              const mean = item.meaning || item.m || item.gloss || item.name || "";
              return (sym + (mean ? " " + mean : "")).trim();
            }
            return "";
          })
          .filter(Boolean)
          .join(" + ");
      }
      if (typeof rawParts === "string" && rawParts.trim()) {
        return rawParts.trim();
      }
      const rad = entry.radical || entry.rad || entry.r || "";
      const radMean = entry.radicalMeaning || entry.radMeaning || entry.radMean || entry.rm || (entry.hook ? entry.m : "") || "";
      if (rad) {
        return (rad + (radMean ? " " + radMean : "")).trim();
      }
      return "";
    }

    function formatIntelHook(entry, ch) {
      if (!entry) return "";
      if (typeof entry === "string") return entry.trim();
      if (typeof entry !== "object") return "";
      const raw = entry.hook || entry.mnemonic || entry.story || entry.memory || entry.tip || entry.hint || entry.etymology || entry.m || "";
      if (typeof raw === "string" && raw.trim()) return raw.trim();
      if (typeof entry.h === "string" && entry.h !== ch && /[a-zA-Z]/.test(entry.h)) {
        return entry.h.trim();
      }
      return "";
    }

    function getIntelHtml(hanzi) {
      if (typeof window.getHanziIntel !== "function" || !hanzi) return "";
      const rawStr = String(hanzi);
      const cjkChars = Array.from(rawStr).filter(function (ch) { return /[\u4e00-\u9fff]/.test(ch); });
      const uniqueChars = [];
      for (let i = 0; i < cjkChars.length; i++) {
        if (uniqueChars.indexOf(cjkChars[i]) === -1) uniqueChars.push(cjkChars[i]);
      }
      if (!uniqueChars.length) return "";

      const limit = 3;
      const items = [];
      let direct = null;
      try {
        direct = window.getHanziIntel(rawStr);
      } catch (_) {
        direct = null;
      }

      if (Array.isArray(direct) && direct.length > 0) {
        const seen = new Set();
        for (let i = 0; i < direct.length && items.length < limit; i++) {
          const d = direct[i];
          if (!d) continue;
          const ch = (typeof d === "object" && (d.char || d.ch || (d.h && d.h.length === 1 && /[\u4e00-\u9fff]/.test(d.h) ? d.h : ""))) || uniqueChars[i] || "";
          if (ch && seen.has(ch)) continue;
          if (ch) seen.add(ch);
          items.push({ ch: ch, data: d });
        }
      } else if (direct && typeof direct === "object" && (Array.isArray(direct.items) || Array.isArray(direct.chars))) {
        const arr = Array.isArray(direct.items) ? direct.items : direct.chars;
        const seen = new Set();
        for (let i = 0; i < arr.length && items.length < limit; i++) {
          const d = arr[i];
          if (!d) continue;
          const ch = (typeof d === "object" && (d.char || d.ch || (d.h && d.h.length === 1 && /[\u4e00-\u9fff]/.test(d.h) ? d.h : ""))) || uniqueChars[i] || "";
          if (ch && seen.has(ch)) continue;
          if (ch) seen.add(ch);
          items.push({ ch: ch, data: d });
        }
      } else if (uniqueChars.length === 1) {
        if (direct) items.push({ ch: uniqueChars[0], data: direct });
      } else {
        const isWordEntry = !!(direct && typeof direct === "object" && (direct.word === rawStr || direct.char === rawStr));
        if (isWordEntry) {
          items.push({ ch: rawStr, data: direct });
        } else {
          for (let i = 0; i < uniqueChars.length && items.length < limit; i++) {
            const ch = uniqueChars[i];
            let entry = null;
            try {
              entry = window.getHanziIntel(ch);
            } catch (_) {
              entry = null;
            }
            if (Array.isArray(entry)) entry = entry[0] || null;
            if (entry) items.push({ ch: ch, data: entry });
          }
          if (!items.length && direct) {
            items.push({ ch: uniqueChars[0], data: direct });
          }
        }
      }

      const lines = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const parts = formatIntelParts(it.data);
        const hook = formatIntelHook(it.data, it.ch);
        if (!parts && !hook) continue;
        let line = it.ch ? ("<strong>" + esc(it.ch) + "</strong> ") : "";
        if (parts && hook) {
          line += esc(parts) + " · <em>" + esc(hook) + "</em>";
        } else if (parts) {
          line += esc(parts);
        } else {
          line += "<em>" + esc(hook) + "</em>";
        }
        lines.push(line);
      }
      if (!lines.length) return "";
      return '<div class="intel-hook"><div>' + lines.join("<br>") + '</div></div>';
    }

    function ico(name) {
      return apiIcons[name] || FALLBACK_ICONS[name] || "";
    }
    function prefersReducedMotion() {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
    const rawColorize = typeof safeApi.colorize === "function"
      ? safeApi.colorize
      : function (hanzi, pinyin) {
          return { hanziHtml: esc(hanzi), pinyinHtml: esc(pinyin) };
        };
    const colorizeCache = new Map();
    function colorize(hanzi, pinyin) {
      const ck = String(hanzi || "") + "\u0001" + String(pinyin || "");
      const hit = colorizeCache.get(ck);
      if (hit) return hit;
      const res = rawColorize(hanzi, pinyin);
      if (colorizeCache.size >= 1200) {
        const oldest = colorizeCache.keys().next().value;
        colorizeCache.delete(oldest);
      }
      colorizeCache.set(ck, res);
      return res;
    }

    function colorizeExamText(hz, py) {
      if (!/[A-Z]:/.test(hz)) return colorize(hz, py);
      const hzParts = hz.split(/([A-Z]:\s*)/);
      const pyParts = py.split(/([A-Z]:\s*)/);
      let hOut = "";
      let pOut = "";
      for (let i = 0; i < hzParts.length; i++) {
        const hp = hzParts[i];
        const pp = pyParts[i] || "";
        if (/^[A-Z]:\s*$/.test(hp)) {
          hOut += esc(hp);
          pOut += esc(pp);
        } else if (hp || pp) {
          const c = colorize(hp, pp);
          hOut += c.hanziHtml;
          pOut += c.pinyinHtml;
        }
      }
      return { hanziHtml: hOut, pinyinHtml: pOut };
    }

    function colorizeReadingBlank(hz, py) {
      const hzSegs = String(hz || "").split("_____");
      const pySegs = String(py || "").split("_____");
      let hOut = "";
      let pOut = "";
      for (let i = 0; i < hzSegs.length; i++) {
        if (i > 0) {
          hOut += '<span class="blank-slot">_____</span>';
          pOut += "_____";
        }
        const hs = hzSegs[i];
        const ps = pySegs[i] || "";
        if (hs || ps) {
          const c = colorizeExamText(hs, ps);
          hOut += c.hanziHtml;
          pOut += c.pinyinHtml;
        }
      }
      return { hanziHtml: hOut, pinyinHtml: pOut };
    }

    function formatPlainReadingSentence(hz) {
      const segs = String(hz || "").split("_____");
      let out = "";
      for (let i = 0; i < segs.length; i++) {
        if (i > 0) out += '<span class="blank-slot">_____</span>';
        out += esc(segs[i]);
      }
      return out;
    }

    function colorizeOption(opt, hidePinyin) {
      const text = String(opt || "");
      const hpMatch = text.match(/^([\u4e00-\u9fff][\u4e00-\u9fff\s…，。？！·]*)\s*\(([^)]+)\)$/);
      if (hpMatch) {
        if (hidePinyin) {
          return esc(text.replace(/\s*\([^)]*\)/g, ""));
        }
        const oc = colorize(hpMatch[1].trim(), hpMatch[2]);
        return oc.hanziHtml + " (" + oc.pinyinHtml + ")";
      }
      const ehMatch = text.match(/^(.*?)\(([\u4e00-\u9fff]+)\)(.*)$/);
      if (ehMatch) {
        if (hidePinyin) {
          return esc(text);
        }
        const found = WORD_MAP[ehMatch[2]];
        if (found) {
          const oc = colorize(found.h, found.p);
          return esc(ehMatch[1]) + "(" + oc.hanziHtml + ")" + esc(ehMatch[3]);
        }
      }
      return esc(text);
    }

    const mastered = loadMastered();
    const srs = loadSrs();
    // Ensure SRS reps >= 2 always count toward mastered (1st "good" rep stays in Learning)
    const srsKeys = Object.keys(srs);
    for (let i = 0; i < srsKeys.length; i++) {
      if (srs[srsKeys[i]].reps >= 2) mastered.add(srsKeys[i]);
    }

    const HABITS_KEY = "nihao_hsk1_habits_v1";
    function todayKey() {
      const d = new Date();
      return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    }
    function readHabitsRaw() {
      const today = todayKey();
      try {
        const raw = store.get(HABITS_KEY);
        if (raw) {
          const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
          if (obj && obj.day === today) {
            return {
              day: today,
              done: (obj.done && typeof obj.done === "object") ? Object.assign({}, obj.done) : {},
              counts: (obj.counts && typeof obj.counts === "object") ? Object.assign({}, obj.counts) : {}
            };
          }
        }
      } catch (_) {}
      return { day: today, done: {}, counts: {} };
    }
    function loadHabits() {
      return readHabitsRaw().done;
    }
    function loadHabitCounts() {
      const c = readHabitsRaw().counts;
      return {
        srs: Math.max(0, Number(c.srs) || 0),
        quiz: Math.max(0, Number(c.quiz) || 0)
      };
    }
    function saveHabits(done, counts) {
      const today = todayKey();
      const existing = readHabitsRaw();
      const mergedDone = Object.assign({}, existing.done, done || {});
      const mergedCounts = Object.assign({}, existing.counts, counts || (state ? state.habitCounts : {}));
      store.set(HABITS_KEY, JSON.stringify({ day: today, done: mergedDone, counts: mergedCounts }));
    }

    function shuffleArr(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    function getLevelWordsExact(lv) {
      const targetLv = normalizeLevel(lv !== undefined ? lv : (state ? state.level : 1));
      if (targetLv === 3) return HSK3_WORDS;
      if (targetLv === 2) return HSK2_WORDS;
      return HSK1_WORDS;
    }

    function getActiveWords(lv) {
      const targetLv = normalizeLevel(lv !== undefined ? lv : (state ? state.level : 1));
      if (targetLv === 3 && HSK3_WORDS.length) return HSK3_WORDS;
      if (targetLv === 2 && HSK2_WORDS.length) return HSK2_WORDS;
      return HSK1_WORDS;
    }

    function getCumulativeWordsUpTo(lv) {
      const targetLv = normalizeLevel(lv !== undefined ? lv : (state ? state.level : 1));
      const raw = targetLv === 3
        ? HSK1_WORDS.concat(HSK2_WORDS, HSK3_WORDS)
        : (targetLv === 2 ? HSK1_WORDS.concat(HSK2_WORDS) : HSK1_WORDS);
      const out = [];
      const seen = new Set();
      for (let i = 0; i < raw.length; i++) {
        if (!seen.has(raw[i].h)) {
          seen.add(raw[i].h);
          out.push(raw[i]);
        }
      }
      return out;
    }

    function getActiveExamQuestions(lv) {
      const targetLv = normalizeLevel(lv !== undefined ? lv : (state ? state.level : 1));
      if (targetLv === 3 && HSK3_EXAM_QUESTIONS.length) return HSK3_EXAM_QUESTIONS;
      if (targetLv === 2 && HSK2_EXAM_QUESTIONS.length) return HSK2_EXAM_QUESTIONS;
      return EXAM_QUESTIONS;
    }

    function countMasteredForLevel(lv) {
      const list = getLevelWordsExact(lv);
      let n = 0;
      for (let i = 0; i < list.length; i++) {
        if (mastered.has(list[i].h)) n++;
      }
      return n;
    }

    const SYNONYM_GROUPS = [
      ["非常", "真", "很", "太"],
      ["也", "还", "都"],
      ["往", "向"],
      ["男", "男人"],
      ["女", "女人"]
    ];
    function isSynonymConflict(h1, h2) {
      for (let i = 0; i < SYNONYM_GROUPS.length; i++) {
        const g = SYNONYM_GROUPS[i];
        if (g.indexOf(h1) !== -1 && g.indexOf(h2) !== -1) return true;
      }
      return false;
    }

    function pickDistractors(targetWord, count) {
      const wordPool = targetWord && targetWord.lv ? getActiveWords(targetWord.lv) : getActiveWords();
      const targetPy = targetWord.p.toLowerCase();
      const sameUnit = wordPool.filter(function (w) {
        return w.h !== targetWord.h && w.m !== targetWord.m && w.p.toLowerCase() !== targetPy && !isSynonymConflict(targetWord.h, w.h) && w.u === targetWord.u;
      });
      const others = wordPool.filter(function (w) {
        return w.h !== targetWord.h && w.m !== targetWord.m && w.p.toLowerCase() !== targetPy && !isSynonymConflict(targetWord.h, w.h) && w.u !== targetWord.u;
      });
      const pool = shuffleArr(sameUnit).concat(shuffleArr(others));
      const out = [];
      const seenM = new Set([targetWord.m]);
      const seenP = new Set([targetPy]);
      for (let i = 0; i < pool.length && out.length < count; i++) {
        const py = pool[i].p.toLowerCase();
        if (!seenM.has(pool[i].m) && !seenP.has(py)) {
          seenM.add(pool[i].m);
          seenP.add(py);
          out.push(pool[i]);
        }
      }
      return out;
    }

    function pickQuizWord() {
      const wordPool = getActiveWords();
      if (Math.random() < 0.4) {
        const now = Date.now();
        const weak = [];
        for (let i = 0; i < wordPool.length; i++) {
          const w = wordPool[i];
          const rec = srs[w.h];
          const isDue = !!(rec && rec.due <= now);
          const isLowEase = !!(rec && typeof rec.ease === "number" && rec.ease < 2.5);
          const isUnmastered = !mastered.has(w.h);
          if (isDue || isLowEase) {
            weak.push(w);
            weak.push(w);
          } else if (isUnmastered) {
            weak.push(w);
          }
        }
        if (weak.length > 0) {
          return weak[Math.floor(Math.random() * weak.length)];
        }
      }
      return wordPool[Math.floor(Math.random() * wordPool.length)];
    }

    function buildToneSingleQuestion() {
      const bank = window.NIHAO_TONE_BANK;
      if (!bank || !Array.isArray(bank.single) || !bank.single.length) return null;
      const item = bank.single[Math.floor(Math.random() * bank.single.length)];
      const toneLabels = {
        1: "1st · High Flat (ˉ)",
        2: "2nd · Rising (ˊ)",
        3: "3rd · Dipping (ˇ)",
        4: "4th · Falling (ˋ)",
        0: "Neutral · Light (·)"
      };
      const correctStr = toneLabels[item.tone];
      const otherTones = shuffleArr([1, 2, 3, 4, 0].filter(function (t) { return t !== item.tone; })).slice(0, 3);
      const choices = shuffleArr([correctStr].concat(otherTones.map(function (t) { return toneLabels[t]; })));
      return {
        key: "L_TONE_" + item.hanzi,
        wordHanzi: item.hanzi,
        wordPinyin: item.pinyin,
        wordMeaning: item.meaning,
        toneMissKey: "s:" + item.tone,
        section: "Listening",
        subTag: "Tone",
        audio: item.speakText || item.hanzi,
        pinyin: item.pinyin,
        prompt: "Listen to the syllable. Which tone did you hear?",
        options: choices,
        answer: choices.indexOf(correctStr),
        note: item.hanzi + " (" + item.pinyin + ") = " + item.meaning + " · " + correctStr
      };
    }

    function buildTonePairQuestion() {
      const bank = window.NIHAO_TONE_BANK;
      if (!bank || !Array.isArray(bank.pairs) || !bank.pairs.length) return null;
      const lv = state ? state.level : 1;
      const pairPool = typeof bank.getPairsForLevel === "function" ? bank.getPairsForLevel(lv) : bank.pairs;
      const item = pairPool[Math.floor(Math.random() * pairPool.length)];
      const pairOpts = typeof bank.buildPairOptions === "function" ? bank.buildPairOptions(item) : [];
      if (pairOpts.length < 4) return null;
      const targetLabel = typeof bank.formatPairLabel === "function"
        ? bank.formatPairLabel(item.t1, item.t2)
        : (item.t1 + " + " + item.t2);
      const choices = pairOpts.map(function (o) { return "Tones " + o.label; });
      const correctStr = "Tones " + targetLabel;
      return {
        key: "L_PAIR_" + item.hanzi,
        wordHanzi: item.hanzi,
        wordPinyin: item.pinyin,
        wordMeaning: item.meaning,
        toneMissKey: "p:" + item.t1 + "-" + item.t2,
        section: "Listening",
        subTag: "Tone Pair",
        audio: item.speakText || item.hanzi,
        pinyin: item.pinyin,
        prompt: "Listen to the 2-syllable word. Which tone pair is it?",
        options: choices,
        answer: choices.indexOf(correctStr),
        note: item.hanzi + " (" + item.pinyin + ") = " + item.meaning + " · " + targetLabel
      };
    }

    function buildSingleDynamicQuestion(section, forcedWord) {
      const w = forcedWord || pickQuizWord();
      const lv = normalizeLevel(w && w.lv ? w.lv : (state ? state.level : 1));
      const lvName = "HSK " + lv;
      const dist = pickDistractors(w, 3);
      const ex = ALL_EXAMPLES[w.h];
      const activeExMap = (lv === 3 && Object.keys(HSK3_EXAMPLES).length)
        ? HSK3_EXAMPLES
        : ((lv === 2 && Object.keys(HSK2_EXAMPLES).length) ? HSK2_EXAMPLES : EXAMPLES);

      if (section === "Listening") {
        const kind = Math.random();
        if (kind < 0.45 && ex && ex.m) {
          // Hear a full HSK sentence -> pick its English meaning
          const otherKeys = shuffleArr(Object.keys(activeExMap).filter(function (k) {
            return k !== w.h && activeExMap[k] && activeExMap[k].m && activeExMap[k].m !== ex.m;
          }));
          const uniqueMeanings = [ex.m];
          for (let i = 0; i < otherKeys.length && uniqueMeanings.length < 4; i++) {
            const mText = activeExMap[otherKeys[i]].m;
            if (uniqueMeanings.indexOf(mText) === -1) uniqueMeanings.push(mText);
          }
          const choices = shuffleArr(uniqueMeanings);
          return {
            key: "L_SENT_" + w.h,
            wordHanzi: w.h,
            section: "Listening",
            audio: ex.h,
            pinyin: ex.p,
            prompt: "Listen to the " + lvName + " sentence. What does it mean?",
            options: choices,
            answer: choices.indexOf(ex.m),
            note: ex.h + " (" + ex.p + ") = " + ex.m
          };
        } else if (kind < 0.74) {
          // Hear an HSK word -> pick its English meaning
          const choices = shuffleArr([w.m].concat(dist.map(function (d) { return d.m; })));
          return {
            key: "L_WM_" + w.h,
            wordHanzi: w.h,
            section: "Listening",
            audio: w.h,
            pinyin: w.p,
            prompt: "Listen to the word. Which meaning matches?",
            options: choices,
            answer: choices.indexOf(w.m),
            note: w.h + " (" + w.p + ") means \"" + w.m + "\"."
          };
        } else {
          // Hear an HSK word -> pick matching Hanzi + Pinyin
          const fmt = function (x) { return x.h + " (" + x.p + ")"; };
          const correctStr = fmt(w);
          const choices = shuffleArr([correctStr].concat(dist.map(fmt)));
          return {
            key: "L_WH_" + w.h,
            wordHanzi: w.h,
            section: "Listening",
            audio: w.h,
            pinyin: w.p,
            prompt: "Listen carefully. Which Chinese word did you hear?",
            options: choices,
            answer: choices.indexOf(correctStr),
            note: w.h + " (" + w.p + ") = " + w.m
          };
        }
      }

      // Reading
      const rKind = Math.random();
      if (rKind < 0.42 && isStandaloneInExample(w, ex)) {
        const blankedH = ex.h.split(w.h).join("_____");
        const blankedP = buildBlankPinyin(ex.h, ex.p, w.h);
        const fmt = function (x) { return x.h + " (" + x.p + ")"; };
        const correctStr = fmt(w);
        const choices = shuffleArr([correctStr].concat(dist.map(fmt)));
        return {
          key: "R_BLANK_" + w.h,
          wordHanzi: w.h,
          section: "Reading",
          sentence: blankedH,
          blankPinyin: blankedP,
          pinyin: "Meaning: " + ex.m,
          prompt: "Fill in the missing " + lvName + " word:",
          options: choices,
          answer: choices.indexOf(correctStr),
          note: ex.h + " (" + ex.p + ") = " + ex.m
        };
      }
      if (rKind < 0.74) {
        const choices = shuffleArr([w.m].concat(dist.map(function (d) { return d.m; })));
        return {
          key: "R_WM_" + w.h,
          wordHanzi: w.h,
          section: "Reading",
          sentence: w.h,
          pinyin: w.p,
          prompt: "What does this " + lvName + " word mean?",
          options: choices,
          answer: choices.indexOf(w.m),
          note: w.h + " (" + w.p + ") = " + w.m + (ex && ex.m ? " · Example: " + ex.h + " (" + ex.m + ")" : "")
        };
      }
      const fmtRev = function (x) { return x.h + " (" + x.p + ")"; };
      const correctRev = fmtRev(w);
      const revChoices = shuffleArr([correctRev].concat(dist.map(fmtRev)));
      return {
        key: "R_MW_" + w.h,
        wordHanzi: w.h,
        section: "Reading",
        sentence: "\"" + w.m + "\"",
        pinyin: "Meaning: " + w.u + " · " + lvName,
        prompt: "Which Chinese word matches this meaning?",
        options: revChoices,
        answer: revChoices.indexOf(correctRev),
        note: w.h + " (" + w.p + ") = " + w.m + (ex && ex.m ? " · Example: " + ex.h + " (" + ex.m + ")" : "")
      };
    }

    function isQuestionSeen(seenSet, q) {
      if (!q) return true;
      if (q.key && seenSet.has(q.key)) return true;
      if (q.audio && seenSet.has("AUDIO:" + q.audio)) return true;
      if (!q.key && !q.audio && q.sentence && seenSet.has("SENT:" + q.sentence)) return true;
      return false;
    }

    function markQuestionSeen(seenSet, q) {
      if (!q) return;
      if (q.key) seenSet.add(q.key);
      if (q.audio) seenSet.add("AUDIO:" + q.audio);
      if (q.sentence) seenSet.add("SENT:" + q.sentence);
    }

    function generateExamSet(mode) {
      if (mode === "endless") {
        return [buildSingleDynamicQuestion(Math.random() < 0.55 ? "Listening" : "Reading")];
      }
      const half = mode === "full40" ? 20 : 10;
      const curatedPool = getActiveExamQuestions();
      const curatedL = shuffleArr(curatedPool.filter(function (q) { return q.section === "Listening"; }));
      const curatedR = shuffleArr(curatedPool.filter(function (q) { return q.section === "Reading"; }));
      const listenQs = curatedL.slice(0, Math.min(mode === "full40" ? 4 : 2, half));
      const readQs = curatedR.slice(0, Math.min(4, half));
      const seenKeys = new Set();
      for (let i = 0; i < listenQs.length; i++) {
        markQuestionSeen(seenKeys, listenQs[i]);
      }
      for (let i = 0; i < readQs.length; i++) {
        markQuestionSeen(seenKeys, readQs[i]);
      }
      // Keep HSK exams focused on real Listening + Reading (light Tone Pair touch only)
      const wantSingle = 0;
      const wantPairs = mode === "full40" ? 4 : 2;
      let addedSingle = 0, addedPairs = 0, g = 0;
      while (addedSingle < wantSingle && listenQs.length < half && g++ < 80) {
        const tq = buildToneSingleQuestion();
        if (tq && !isQuestionSeen(seenKeys, tq)) { markQuestionSeen(seenKeys, tq); listenQs.push(tq); addedSingle++; }
      }
      g = 0;
      while (addedPairs < wantPairs && listenQs.length < half && g++ < 120) {
        const pq = buildTonePairQuestion();
        if (pq && !isQuestionSeen(seenKeys, pq)) { markQuestionSeen(seenKeys, pq); listenQs.push(pq); addedPairs++; }
      }
      let guard = 0;
      while (listenQs.length < half && guard++ < 300) {
        const q = buildSingleDynamicQuestion("Listening");
        if (!isQuestionSeen(seenKeys, q)) { markQuestionSeen(seenKeys, q); listenQs.push(q); }
      }
      guard = 0;
      while (readQs.length < half && guard++ < 300) {
        const q = buildSingleDynamicQuestion("Reading");
        if (!isQuestionSeen(seenKeys, q)) { markQuestionSeen(seenKeys, q); readQs.push(q); }
      }
      return shuffleArr(listenQs).concat(shuffleArr(readQs));
    }

    const initLv = typeof safeApi.getLevel === "function" ? normalizeLevel(safeApi.getLevel()) : 1;
    const initDailyNew = loadDailyNew();
    const state = {
      level: initLv, // 1 | 2 | 3
      tab: "words", // "words" | "cards" | "exam" | "roadmap"
      query: "",
      unit: "all",  // "all" | "unlearned" | unit name
      mastered: mastered,
      srs: srs,
      habitsDay: todayKey(),
      habits: loadHabits(),
      habitCounts: loadHabitCounts(),
      autoAudio: loadAutoAudio(),
      writePopup: loadWritePopup(),
      blindFront: loadBlindFront(initLv),
      newCapBonus: initDailyNew.bonus,
      newSeenDay: initDailyNew.day,
      newSeenToday: initDailyNew.seen,
      cardIndex: 0,
      currentCardHanzi: null,
      cardFlipped: false,
      exam: {
        mode: "mock20", // "mock20" | "full40" | "endless"
        isDrill: false,
        questions: [],
        index: 0,
        answers: [], // array of { choice, correct, section, queuedSrs }
        wrongWords: [],
        streak: 0,
        finished: false
      }
    };
    state.exam.questions = generateExamSet("mock20");

    function syncHabitsFromStore() {
      const today = todayKey();
      const latest = readHabitsRaw();
      if (state.habitsDay !== today) {
        state.habitsDay = today;
        state.habits = latest.done;
        state.habitCounts = {
          srs: Math.max(0, Number(latest.counts.srs) || 0),
          quiz: Math.max(0, Number(latest.counts.quiz) || 0)
        };
        return true;
      }
      const keys = Object.keys(latest.done);
      for (let i = 0; i < keys.length; i++) {
        if (latest.done[keys[i]]) state.habits[keys[i]] = true;
      }
      if (Number(latest.counts.srs) > state.habitCounts.srs) state.habitCounts.srs = Number(latest.counts.srs);
      if (Number(latest.counts.quiz) > state.habitCounts.quiz) state.habitCounts.quiz = Number(latest.counts.quiz);
      return false;
    }

    function ensureTodayHabits() {
      const today = todayKey();
      if (state.habitsDay !== today) {
        state.habitsDay = today;
        state.habits = loadHabits();
        state.habitCounts = loadHabitCounts();
        return true;
      }
      return false;
    }

    function trackDailyQuest(kind, silent) {
      if (kind !== "srs" && kind !== "quiz") return false;
      let unlocked = false;
      if (typeof safeApi.trackQuest === "function") {
        const res = safeApi.trackQuest(kind, 1, { silent: !!silent });
        syncHabitsFromStore();
        unlocked = !!(res && res.newlyDone);
        return unlocked;
      }
      syncHabitsFromStore();
      state.habitCounts[kind] = (state.habitCounts[kind] || 0) + 1;
      const threshold = kind === "srs" ? 3 : 5;
      if (state.habitCounts[kind] >= threshold && !state.habits[kind]) {
        state.habits[kind] = true;
        unlocked = true;
      }
      saveHabits(state.habits, state.habitCounts);
      if (unlocked && !silent) {
        const today = todayKey();
        const doneAll = HABIT_LIST.filter(function (item) { return !!state.habits[item.id]; }).length;
        if (doneAll === HABIT_LIST.length) {
          const allBonusNew = earnXp(25, "+25 XP · ALL QUESTS!", null, "quest_all_" + today);
          if (allBonusNew) {
            haptic("celebrate");
            playSfx("win");
            burstConfetti();
          }
        } else {
          earnXp(10, "+10 XP · Quest!", null, "quest_" + kind + "_" + today);
        }
      }
      return unlocked;
    }

    function notifyProgress() {
      const activeLv = typeof safeApi.getLevel === "function" ? normalizeLevel(safeApi.getLevel()) : state.level;
      const list = getActiveWords(activeLv);
      onProgress(countMasteredForLevel(activeLv), list.length);
    }

    function getFilteredWords() {
      const q = state.query.trim().toLowerCase();
      return getActiveWords().filter(function (w) {
        if (state.unit === "unlearned" && state.mastered.has(w.h)) return false;
        if (state.unit !== "all" && state.unit !== "unlearned" && w.u !== state.unit) return false;
        if (!q) return true;
        return (
          w.h.toLowerCase().indexOf(q) !== -1 ||
          w.p.toLowerCase().indexOf(q) !== -1 ||
          w.m.toLowerCase().indexOf(q) !== -1
        );
      });
    }

    function getCardQueue() {
      // Decoupled from Words search/unit filters so SRS review queue is always reliable.
      // Overdue reviews & active retries span all levels <= state.level; New unseen cards stay strictly in state.level.
      const cumulativeDeck = getCumulativeWordsUpTo(state.level);
      const activeDeck = getActiveWords();
      const activeSet = new Set(activeDeck.map(function (w) { return w.h; }));
      const now = Date.now();
      const today = todayKey();
      if (state.newSeenDay !== today) {
        state.newSeenDay = today;
        state.newSeenToday = 0;
        state.newCapBonus = 0;
        saveDailyNew();
      }
      const due = [];
      const learning = [];
      const unseen = [];
      const scheduled = [];

      for (let i = 0; i < cumulativeDeck.length; i++) {
        const w = cumulativeDeck[i];
        const rec = state.srs[w.h];
        if (!rec) {
          if (activeSet.has(w.h)) unseen.push(w);
        } else if (rec.due <= now) {
          due.push(w);
        } else if (rec.reps === 0) {
          learning.push(w);
        } else {
          scheduled.push(w);
        }
      }

      due.sort(function (a, b) { return state.srs[a.h].due - state.srs[b.h].due; });
      learning.sort(function (a, b) { return state.srs[a.h].due - state.srs[b.h].due; });
      scheduled.sort(function (a, b) { return state.srs[a.h].due - state.srs[b.h].due; });

      const remainingNew = Math.max(0, (DAILY_NEW_CAP + state.newCapBonus) - state.newSeenToday);
      const cappedUnseen = unseen.slice(0, remainingNew);
      const sessionList = due.concat(learning, cappedUnseen);

      return {
        list: sessionList,
        dueCount: due.length,
        learningCount: learning.length,
        newLeftCount: cappedUnseen.length,
        totalUnseen: unseen.length,
        scheduledCount: scheduled.length,
        activeCount: sessionList.length
      };
    }

    function toggleMastered(hanzi) {
      const adding = !state.mastered.has(hanzi);
      const now = Date.now();
      if (adding) {
        state.mastered.add(hanzi);
        if (!state.srs[hanzi] || state.srs[hanzi].reps < 1) {
          state.srs[hanzi] = { due: now + DAY_MS, interval: 1, reps: 1, ease: 2.5 };
        }
        haptic("ok");
        playSfx("ok");
        showToast("Mastered: " + hanzi);
      } else {
        state.mastered.delete(hanzi);
        if (state.srs[hanzi]) {
          delete state.srs[hanzi];
        }
        haptic("tap");
        playSfx("tick");
      }
      saveSrs(state.srs);
      saveMastered(state.mastered);
      notifyProgress();
      updateHeaderCounter();
      if (typeof safeApi.refreshBadges === "function") safeApi.refreshBadges();
    }

    function rateCard(w, rating) {
      const now = Date.now();
      const prev = state.srs[w.h];
      const wasMastered = state.mastered.has(w.h);
      if (!prev) {
        const today = todayKey();
        if (state.newSeenDay !== today) {
          state.newSeenDay = today;
          state.newSeenToday = 0;
          state.newCapBonus = 0;
        }
        state.newSeenToday += 1;
        saveDailyNew();
      }
      const next = getNextIntervals(prev, now);
      let rec;

      if (rating === "again") {
        const isLapse = !!(prev && prev.reps >= 1);
        const nextEase = isLapse ? Math.max(1.3, +(next.ease - 0.2).toFixed(2)) : next.ease;
        rec = { due: now + MIN_MS, interval: 0, reps: 0, ease: nextEase };
        state.mastered.delete(w.h);
        haptic("err");
        playSfx("hurt");
      } else if (next.isEarly) {
        const steadyInterval = Math.max(1, prev.interval || 1);
        const earlyEase = rating === "easy" ? Math.min(3.0, +(next.ease + 0.05).toFixed(2)) : next.ease;
        rec = {
          due: now + steadyInterval * DAY_MS,
          interval: steadyInterval,
          reps: prev.reps,
          ease: earlyEase
        };
        if (rec.reps >= 2 || rating === "easy") {
          state.mastered.add(w.h);
        }
        haptic("ok");
        playSfx(rating === "easy" ? "streak" : "ok");
      } else if (rating === "good") {
        rec = {
          due: now + next.goodDays * DAY_MS,
          interval: next.goodDays,
          reps: (prev ? prev.reps : 0) + 1,
          ease: next.ease
        };
        if (rec.reps >= 2) {
          state.mastered.add(w.h);
        }
        haptic("ok");
        playSfx("ok");
      } else {
        rec = {
          due: now + next.easyDays * DAY_MS,
          interval: next.easyDays,
          reps: (prev ? prev.reps : 0) + 1,
          ease: Math.min(3.0, +(next.ease + 0.15).toFixed(2))
        };
        state.mastered.add(w.h);
        haptic("ok");
        playSfx("streak");
      }

      state.srs[w.h] = rec;
      saveSrs(state.srs);
      saveMastered(state.mastered);
      const questUnlocked = trackDailyQuest("srs");
      notifyProgress();
      updateHeaderCounter();
      if (typeof safeApi.refreshBadges === "function") safeApi.refreshBadges();

      let label;
      if (rating === "again") {
        label = "Again in 1m";
      } else if (rating === "good") {
        if (rec.reps < 2 && !state.mastered.has(w.h)) {
          label = "Learning · " + rec.interval + "d";
        } else if (!wasMastered && state.mastered.has(w.h)) {
          label = "Mastered · " + rec.interval + "d";
        } else {
          label = "Good · " + rec.interval + "d";
        }
      } else {
        label = "Easy · " + rec.interval + "d";
      }
      showToast(w.h + " · " + label + (questUnlocked ? " · SRS Quest Done!" : ""));
    }

    function lapseWordFromQuiz(hanzi, allowAnyValid) {
      if (!hanzi) return false;
      if (allowAnyValid) {
        if (!VALID_WORDS.has(hanzi)) return false;
      } else {
        const cumulativeWords = getCumulativeWordsUpTo(state.level);
        const inRange = cumulativeWords.some(function (w) { return w.h === hanzi; });
        if (!inRange) return false;
      }
      const now = Date.now();
      const prev = state.srs[hanzi];
      const prevEase = prev && typeof prev.ease === "number" ? Math.min(3.0, Math.max(1.3, prev.ease)) : 2.5;
      const nextEase = (prev && prev.reps >= 1) ? Math.max(1.3, +(prevEase - 0.2).toFixed(2)) : prevEase;
      state.srs[hanzi] = { due: now, interval: 0, reps: 0, ease: nextEase };
      state.mastered.delete(hanzi);
      state.currentCardHanzi = null;
      state.cardIndex = 0;
      state.cardFlipped = false;
      saveSrs(state.srs);
      saveMastered(state.mastered);
      notifyProgress();
      updateHeaderCounter();
      if (typeof safeApi.refreshBadges === "function") safeApi.refreshBadges();
      return true;
    }

    // Build static outer shell once so search input retains focus cleanly
    root.innerHTML =
      '<div class="card">' +
        '<div class="row" style="margin-bottom:12px">' +
          '<div class="gap" style="align-items:baseline;gap:8px">' +
            '<h2 id="hsk-level-heading">HSK ' + state.level + '</h2>' +
            '<span class="small muted" id="hsk-progress-text"></span>' +
          '</div>' +
          '<div class="seg" role="tablist" aria-label="HSK Modes">' +
            '<button type="button" role="tab" aria-selected="true" data-tab="words" class="active">Words</button>' +
            '<button type="button" role="tab" aria-selected="false" data-tab="cards">3D Cards</button>' +
            '<button type="button" role="tab" aria-selected="false" data-tab="exam">Quiz</button>' +
          '</div>' +
        '</div>' +
        '<div id="hsk-panel-words"></div>' +
        '<div id="hsk-panel-cards" style="display:none"></div>' +
        '<div id="hsk-panel-exam" style="display:none"></div>' +
        '<div id="hsk-panel-roadmap" style="display:none"></div>' +
      '</div>';

    const levelHeadingEl = root.querySelector("#hsk-level-heading");
    const progressTextEl = root.querySelector("#hsk-progress-text");
    const segBtns = root.querySelectorAll(".seg button[data-tab]");
    const panelWords = root.querySelector("#hsk-panel-words");
    const panelCards = root.querySelector("#hsk-panel-cards");
    const panelExam = root.querySelector("#hsk-panel-exam");
    const panelRoadmap = root.querySelector("#hsk-panel-roadmap");

    let wordsDirty = false;
    let lastWordsGridSig = "";
    let lastCardsSig = "";
    let searchDebounceTimer = null;

    function computeWordsGridSig() {
      const hankoCount = hanko && typeof hanko.count === "function" ? hanko.count() : 0;
      return state.level + "|" + state.unit + "|" + state.query + "|" + state.mastered.size + "|" + hankoCount;
    }

    function computeCardsSig() {
      const hankoCount = hanko && typeof hanko.count === "function" ? hanko.count() : 0;
      const q = getCardQueue();
      return state.level + "|" + q.list.length + "|" + q.dueCount + "|" + state.cardIndex + "|" + (state.currentCardHanzi || "") + "|" + (state.cardFlipped ? 1 : 0) + "|" + (state.blindFront ? 1 : 0) + "|" + (state.autoAudio ? 1 : 0) + "|" + state.mastered.size + "|" + hankoCount;
    }

    function updateHeaderCounter() {
      const list = getActiveWords();
      if (levelHeadingEl) levelHeadingEl.textContent = "HSK " + state.level;
      progressTextEl.textContent = countMasteredForLevel(state.level) + " / " + list.length + " mastered";
    }

    function setActiveLevel(nextLv, silent, fromGlobal) {
      const target = normalizeLevel(nextLv);
      if (state.level === target && silent) return;
      clearWritePopupTimer();
      stopAudio();
      state.level = target;
      if (!hasExplicitBlindFront()) {
        state.blindFront = target === 3;
      }
      state.unit = "all";
      state.query = "";
      state.cardIndex = 0;
      state.currentCardHanzi = null;
      state.cardFlipped = false;
      state.exam.isDrill = false;
      state.exam.questions = generateExamSet(state.exam.mode);
      state.exam.index = 0;
      state.exam.answers = [];
      state.exam.wrongWords = [];
      state.exam.streak = 0;
      state.exam.finished = false;
      if (!fromGlobal && typeof safeApi.setLevel === "function") safeApi.setLevel(target, { fromHsk: true });
      updateHeaderCounter();
      notifyProgress();
      const viewVisible = root.classList.contains("active");
      if (state.tab === "words") {
        wordsDirty = false;
        renderWordsControls(false);
      } else {
        wordsDirty = true;
        if (state.tab === "cards") renderCards(viewVisible);
        else if (state.tab === "exam") {
          renderExam();
          const firstQ = state.exam.questions[0];
          if (viewVisible && firstQ && firstQ.section === "Listening") speak(firstQ.audio);
        } else if (state.tab === "roadmap") renderRoadmap();
      }
      if (!silent) {
        haptic("ok");
        const targetWords = getLevelWordsExact(target);
        showToast("HSK " + target + " (" + targetWords.length + " words)");
      }
    }

    function syncUnitChips() {
      const chips = panelWords.querySelectorAll("#hsk-unit-chips button[data-unit]");
      for (let i = 0; i < chips.length; i++) {
        const active = chips[i].getAttribute("data-unit") === state.unit;
        chips[i].classList.toggle("active", active);
        chips[i].setAttribute("aria-pressed", active ? "true" : "false");
      }
    }

    function renderWordsControls(animateGrid) {
      const activeList = getActiveWords();
      const levelUnits = UNITS.slice();
      for (let i = 0; i < activeList.length; i++) {
        const u = activeList[i].u;
        if (u && levelUnits.indexOf(u) === -1) levelUnits.push(u);
      }
      let chipsHtml =
        '<button type="button" class="chip-btn' + (state.unit === "all" ? " active" : "") + '" data-unit="all" aria-pressed="' + (state.unit === "all" ? "true" : "false") + '">All (' + activeList.length + ')</button>' +
        '<button type="button" class="chip-btn' + (state.unit === "unlearned" ? " active" : "") + '" data-unit="unlearned" aria-pressed="' + (state.unit === "unlearned" ? "true" : "false") + '">Unlearned</button>';
      for (let i = 0; i < levelUnits.length; i++) {
        const u = levelUnits[i];
        const isActive = state.unit === u;
        chipsHtml +=
          '<button type="button" class="chip-btn' + (isActive ? " active" : "") + '" data-unit="' + esc(u) + '" aria-pressed="' + (isActive ? "true" : "false") + '">' +
            esc(u) +
          '</button>';
      }

      function getRunTopicLabel() {
        if (state.unit === "all") return "Practice HSK " + state.level + " in Run";
        if (state.unit === "unlearned") return "Practice Unlearned in Run";
        return "Practice " + state.unit + " in Run";
      }

      panelWords.innerHTML =
        '<div class="search-wrap">' +
          ico("search") +
          '<input class="input" id="hsk-search" type="search" placeholder="Search HSK ' + state.level + ' hanzi, pinyin, or English..." autocomplete="off" aria-label="Search HSK ' + state.level + ' words" />' +
        '</div>' +
        '<div class="chip-row" id="hsk-unit-chips" role="group" aria-label="Filter by unit">' +
          chipsHtml +
        '</div>' +
        '<div class="hsk-run-bridge-bar">' +
          '<button type="button" class="btn btn-soft hsk-run-topic-btn" id="hsk-run-topic-btn" data-act="run-topic">' +
            ico("play") + '<span>' + esc(getRunTopicLabel()) + '</span>' +
          '</button>' +
        '</div>' +
        '<div id="hsk-word-grid"></div>' +
        '<p class="footnote">' +
          (state.level === 3
            ? ('HSK 3 · ' + HSK3_WORDS.length + ' words (' + ALL_WORDS.length + ' total across HSK 1–3).')
            : (state.level === 2
              ? ('HSK 2 · ' + HSK2_WORDS.length + ' words (' + (HSK1_WORDS.length + HSK2_WORDS.length) + ' total across HSK 1 &amp; 2).')
              : ('HSK 1 · ' + HSK1_WORDS.length + ' words covering official HSK 1.'))) +
        '</p>';

      const searchEl = panelWords.querySelector("#hsk-search");
      searchEl.value = state.query;

      searchEl.addEventListener("input", function (e) {
        state.query = e.target.value;
        state.cardIndex = 0;
        state.currentCardHanzi = null;
        state.cardFlipped = false;
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(function () {
          searchDebounceTimer = null;
          renderWordsGrid(false);
        }, 80);
      });

      renderWordsGrid(animateGrid !== false);
    }

    function renderWordsGrid(animate) {
      const container = panelWords.querySelector("#hsk-word-grid");
      if (!container) return;
      const list = getFilteredWords();

      if (list.length === 0) {
        container.innerHTML =
          '<div class="banner">No matching HSK ' + state.level + ' words. Try clearing your search or switching units.</div>';
        return;
      }

      let html = '<div class="grid-3">';
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        const done = state.mastered.has(w.h);
        const hasHanko = hasHankoSeal(w.h);
        const pop = !!animate && i < 20;
        const c = colorize(w.h, w.p);
        const chLen = Array.from(w.h).length;
        const lenCls = chLen >= 4 ? " len-4" : (chLen === 3 ? " len-3" : "");
        html +=
          '<div class="tile word-tile word-zen' + lenCls + (pop ? " card-pop" : "") + (done ? " done" : "") + '" data-hanzi="' + esc(w.h) + '" role="button" tabindex="0"' + (pop ? ' style="--stagger:' + Math.min(i, 12) + '"' : '') + '>' +
            '<div class="word-zen-top">' +
              '<div class="hanzi">' + c.hanziHtml + '</div>' +
              '<div style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0">' +
                (hasHanko ? '<span class="hanko-mini" title="Calligraphy Mastered">优</span>' : '') +
                '<button type="button" class="zen-dot' + (done ? " on" : "") + '" data-act="toggle" title="' + (done ? "Mastered" : "Mark mastered") + '" aria-label="Toggle mastered" aria-pressed="' + (done ? "true" : "false") + '">' + ico("check") + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="pinyin" style="margin-top:3px">' + c.pinyinHtml + '</div>' +
            '<div class="small muted word-zen-mean">' + esc(w.m) + '</div>' +
          '</div>';
      }
      html += '</div>';
      container.innerHTML = html;
      lastWordsGridSig = computeWordsGridSig();
    }

    function openWordDetailSheet(word, tile) {
      const done = state.mastered.has(word.h);
      const c = colorize(word.h, word.p);
      const ex = getExample(word);
      const exC = colorize(ex.h, ex.p);
      const rec = state.srs[word.h];
      let srsStatus = "New · Not scheduled yet";
      if (rec) {
        const diff = rec.due - Date.now();
        if (diff <= 0) {
          srsStatus = "SM-2 · Due for review now";
        } else if (rec.interval >= 1 || rec.reps >= 1) {
          const daysLeft = Math.max(1, Math.ceil(diff / DAY_MS));
          srsStatus = (done ? "SM-2 · Mastered · " : "SM-2 · Learning · ") + "Next review in " + daysLeft + "d";
        } else {
          const minsLeft = Math.max(1, Math.ceil(diff / MIN_MS));
          srsStatus = "SM-2 · Retry in " + minsLeft + " min";
        }
      }
      speak(word.h);
      if (!openSheet) return;
      openSheet(
        '<div class="row" style="align-items:flex-start;flex-wrap:nowrap;gap:12px">' +
          '<div style="flex:1;min-width:0">' +
            '<span class="tag">' + esc(word.u) + '</span>' +
            '<div class="hanzi-xl" style="font-size:48px;margin-top:6px">' + c.hanziHtml + '</div>' +
            '<div class="pinyin" style="font-size:19px">' + c.pinyinHtml + '</div>' +
            '<div style="font-weight:800;margin-top:2px;font-size:16px">' + esc(word.m) + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-sky btn-icon-lg" id="wdSpeak" style="flex-shrink:0" aria-label="Play word audio">' + ico("speaker") + '</button>' +
        '</div>' +
        formatToneGuideHtml(word.p) +
        '<div class="ctx-box" id="wdCtx" role="button" tabindex="0" style="margin-top:12px">' +
          '<div style="display:flex;align-items:center;gap:8px">' + ico("speaker") + '<span>' + exC.hanziHtml + '</span></div>' +
          '<div class="small muted" style="margin-top:3px">' + exC.pinyinHtml + ' · ' + esc(ex.m) + '</div>' +
        '</div>' +
        buildSentenceGlossHtml(ex.h, word.h) +
        getSandhiTip(ex.h, ex.p) +
        getGrammarTip(word) +
        getIntelHtml(word.h) +
        '<div class="small muted" style="margin-top:10px">' + esc(srsStatus) + '</div>' +
        '<div class="gap" style="margin-top:14px;flex-wrap:nowrap">' +
          '<button type="button" class="btn btn-soft" id="wdWrite" style="flex:1">' + ico("pen") + '<span>Write</span></button>' +
          '<button type="button" class="btn ' + (done ? "btn-primary" : "btn-soft") + '" id="wdToggle" style="flex:1">' + ico("check") + '<span>' + (done ? "Mastered" : "Mark Mastered") + '</span></button>' +
        '</div>',
        function (sheetEl) {
          const sp = sheetEl.querySelector("#wdSpeak");
          const cx = sheetEl.querySelector("#wdCtx");
          const wr = sheetEl.querySelector("#wdWrite");
          const tg = sheetEl.querySelector("#wdToggle");
          function pulseEl(el) {
            if (!el) return;
            el.classList.remove("audio-pulse");
            void el.offsetWidth;
            el.classList.add("audio-pulse");
          }
          if (sp) sp.onclick = function () { haptic("tap"); pulseEl(sp); speak(word.h); };
          if (cx) {
            const playCtx = function () { haptic("tap"); pulseEl(cx); speak(ex.h); };
            cx.onclick = playCtx;
            cx.onkeydown = function (ev) {
              if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                playCtx();
              }
            };
          }
          if (wr) wr.onclick = function () { haptic("tap"); openCanvas(word.h, word.p, word.m); };
          if (tg) tg.onclick = function () {
            const wasDone = state.mastered.has(word.h);
            toggleMastered(word.h);
            const nowDone = state.mastered.has(word.h);
            if (!wasDone && nowDone) earnXp(10, "+10 XP · 掌握!", tg, "master_" + word.h);
            tg.className = "btn " + (nowDone ? "btn-primary" : "btn-soft");
            tg.innerHTML = ico("check") + '<span>' + (nowDone ? "Mastered" : "Mark Mastered") + '</span>';
            if (state.unit === "unlearned") renderWordsGrid(false);
            else if (tile) {
              tile.classList.toggle("done", nowDone);
              const dot = tile.querySelector(".zen-dot");
              if (dot) {
                dot.classList.toggle("on", nowDone);
                dot.setAttribute("aria-pressed", nowDone ? "true" : "false");
                dot.title = nowDone ? "Mastered" : "Mark mastered";
              }
            }
          };
        },
        function () { stopAudio(); }
      );
    }

    panelWords.addEventListener("click", function (e) {
      const runTopicBtn = e.target.closest('button[data-act="run-topic"]');
      if (runTopicBtn) {
        haptic("tap");
        if (api && typeof api.openRunWithFocus === "function") {
          api.openRunWithFocus(state.unit);
        } else if (typeof safeApi.openTab === "function") {
          safeApi.openTab("run");
        }
        return;
      }

      const chip = e.target.closest("button[data-unit]");
      if (chip) {
        const nextUnit = chip.getAttribute("data-unit");
        haptic("tap");
        state.unit = nextUnit;
        state.cardIndex = 0;
        state.currentCardHanzi = null;
        state.cardFlipped = false;
        syncUnitChips();
        const rtBtn = panelWords.querySelector("#hsk-run-topic-btn span");
        if (rtBtn) {
          rtBtn.textContent = nextUnit === "all"
            ? ("Practice HSK " + state.level + " in Run")
            : (nextUnit === "unlearned" ? "Practice Unlearned in Run" : ("Practice " + nextUnit + " in Run"));
        }
        try {
          chip.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        } catch (_) {}
        renderWordsGrid(true);
        return;
      }

      const tile = e.target.closest(".tile[data-hanzi]");
      if (!tile) return;
      const hanzi = tile.getAttribute("data-hanzi");
      const word = WORD_MAP[hanzi];
      if (!word) return;

      const btn = e.target.closest("button[data-act]");
      if (btn && btn.getAttribute("data-act") === "toggle") {
        const wasDone = state.mastered.has(word.h);
        toggleMastered(word.h);
        if (!wasDone && state.mastered.has(word.h)) earnXp(10, "+10 XP", btn, "master_" + word.h);
        if (state.unit === "unlearned") {
          renderWordsGrid(false);
        } else {
          const isDone = state.mastered.has(word.h);
          tile.classList.toggle("done", isDone);
          btn.classList.toggle("on", isDone);
          btn.setAttribute("aria-pressed", isDone ? "true" : "false");
          btn.title = isDone ? "Mastered" : "Mark mastered";
        }
        return;
      }
      haptic("tick");
      openWordDetailSheet(word, tile);
    });

    panelWords.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target && (e.target.tagName === "BUTTON" || e.target.tagName === "INPUT")) return;
      const tile = e.target && e.target.closest ? e.target.closest(".word-zen[data-hanzi]") : null;
      if (!tile) return;
      e.preventDefault();
      const hanzi = tile.getAttribute("data-hanzi");
      const word = WORD_MAP[hanzi];
      if (!word) return;
      haptic("tick");
      openWordDetailSheet(word, tile);
    });

    let touchStartX = 0;
    let touchStartY = 0;
    let touchMaxDx = 0;
    let touchActive = false;
    let suppressCardClickUntil = 0;

    function findCardIndex(list) {
      if (state.currentCardHanzi) {
        const idx = list.findIndex(function (x) { return x.h === state.currentCardHanzi; });
        if (idx !== -1) return idx;
      }
      if (list.length === 0) return -1;
      return Math.max(0, Math.min(state.cardIndex, list.length - 1));
    }

    function advanceCard(delta, animateDir) {
      const queue = getCardQueue();
      const list = queue.list;
      if (list.length === 0) return;
      const curIdx = findCardIndex(list);
      const nextIdx = (curIdx + delta + list.length) % list.length;
      state.cardIndex = nextIdx;
      state.currentCardHanzi = list[nextIdx].h;
      state.cardFlipped = false;
      renderCards(true);
      if (animateDir && !prefersReducedMotion()) {
        const stage = panelCards.querySelector(".fc-stage");
        if (stage && typeof stage.animate === "function") {
          stage.animate(
            [
              { opacity: 0.4, transform: "translateX(" + (animateDir > 0 ? 34 : -34) + "px)" },
              { opacity: 1, transform: "translateX(0)" }
            ],
            { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          );
        }
      }
    }

    function renderSrsRowInner(w, flipped) {
      if (!flipped) {
        return '<button type="button" class="btn btn-primary fc-show-btn" data-card="flip" style="width:100%;max-width:460px;text-transform:uppercase;font-weight:800;letter-spacing:0.04em">Show Answer</button>';
      }
      const next = getNextIntervals(w ? state.srs[w.h] : null, Date.now());
      return (
        '<button type="button" class="btn btn-again" data-srs="again" style="text-transform:uppercase;font-weight:800;letter-spacing:0.03em">Again (1m)</button>' +
        '<button type="button" class="btn btn-good" data-srs="good" style="text-transform:uppercase;font-weight:800;letter-spacing:0.03em">Good (' + next.goodDays + 'd)</button>' +
        '<button type="button" class="btn btn-easy" data-srs="easy" style="text-transform:uppercase;font-weight:800;letter-spacing:0.03em">Easy (' + next.easyDays + 'd)</button>'
      );
    }

    function renderCards(playAuto) {
      const queue = getCardQueue();
      const list = queue.list;
      if (list.length === 0) {
        state.currentCardHanzi = null;
        panelCards.innerHTML =
          '<div class="tile" style="text-align:center;padding:28px 20px">' +
            '<div style="font-size:28px;font-weight:900;margin-bottom:6px">Done for Today!</div>' +
            '<p class="small muted" style="margin:0 0 16px">All due HSK ' + state.level + ' reviews and today\'s ' + (DAILY_NEW_CAP + state.newCapBonus) + ' new cards are complete.</p>' +
            (queue.totalUnseen > 0
              ? '<button type="button" class="btn btn-primary" data-card="more-new">Study 10 More New Words</button>'
              : '<button type="button" class="btn btn-soft" data-card="go-quiz">Practice Quiz Instead</button>') +
          '</div>';
        lastCardsSig = computeCardsSig();
        return;
      }

      if (state.currentCardHanzi) {
        const pinnedIdx = list.findIndex(function (x) { return x.h === state.currentCardHanzi; });
        if (pinnedIdx !== -1) {
          state.cardIndex = pinnedIdx;
        }
      }
      if (state.cardIndex >= list.length) state.cardIndex = 0;
      if (state.cardIndex < 0) state.cardIndex = list.length - 1;

      const w = list[state.cardIndex];
      state.currentCardHanzi = w.h;
      const c = colorize(w.h, w.p);
      const ex = getExample(w);
      const exColor = colorize(ex.h, ex.p);
      const frontTag = (w.lv && w.lv < state.level ? ("HSK " + w.lv + " · ") : "") + w.u;

      panelCards.innerHTML =
        '<div class="row">' +
          '<div class="gap">' +
            '<span class="small muted">' + (state.cardIndex + 1) + ' / ' + list.length + '</span>' +
            '<span class="tag' + (queue.dueCount > 0 ? " accent" : "") + '">Due: ' + queue.dueCount + '</span>' +
            (queue.newLeftCount > 0 ? '<span class="tag">New: ' + queue.newLeftCount + '</span>' : '') +
            (queue.learningCount > 0 ? '<span class="tag gold">Retry: ' + queue.learningCount + '</span>' : '') +
          '</div>' +
          '<div class="gap">' +
            '<button type="button" class="btn btn-pill" data-card="blind-front" aria-pressed="' + (state.blindFront ? "true" : "false") + '" style="' +
              (state.blindFront ? "" : 'background:var(--soft);color:var(--muted)') + '">Blind</button>' +
            '<button type="button" class="btn btn-pill" data-card="auto-audio" aria-pressed="' + (state.autoAudio ? "true" : "false") + '" style="display:inline-flex;align-items:center;gap:5px' +
              (state.autoAudio ? "" : ';background:var(--soft);color:var(--muted)') + '">' + ico("speaker") + '<span>Auto</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="fc-stage">' +
          '<div class="fc-inner' + (state.cardFlipped ? " flipped" : "") + '" id="hsk-fc-inner" tabindex="0" role="button" aria-label="Flip flashcard">' +
            '<div class="fc-face">' +
              '<span class="tag">' + esc(frontTag) + '</span>' +
              '<div class="hanzi-xl" style="margin:8px 0 4px">' + (state.blindFront ? esc(w.h) : c.hanziHtml) + '</div>' +
              '<div class="small muted">Tap to flip · Swipe for next</div>' +
            '</div>' +
            '<div class="fc-face fc-back" style="padding:18px 22px">' +
              '<div class="hanzi">' + c.hanziHtml + '</div>' +
              '<div class="pinyin" style="font-size:19px">' + c.pinyinHtml + '</div>' +
              '<div style="font-weight:700;margin-top:2px">' + esc(w.m) + '</div>' +
              '<div class="ctx-box" data-card="speak-ctx" role="button" tabindex="0" title="Listen to example sentence" aria-label="Listen to example sentence">' +
                '<div style="display:inline-flex;align-items:center;justify-content:center;gap:6px">' + ico("speaker") + '<span>' + exColor.hanziHtml + '</span></div>' +
                '<div class="small muted">' + exColor.pinyinHtml + ' · ' + esc(ex.m) + '</div>' +
              '</div>' +
              getSandhiTip(ex.h, ex.p) +
              getGrammarTip(w) +
              getIntelHtml(w.h) +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="srs-row" id="hsk-srs-row">' +
          renderSrsRowInner(w, state.cardFlipped) +
        '</div>' +
        '<div class="gap" style="justify-content:center;margin-top:14px">' +
          '<button type="button" class="btn btn-soft" data-card="prev" style="display:inline-flex;align-items:center;gap:6px">' + ico("arrowLeft") + '<span>Prev</span></button>' +
          '<button type="button" class="btn btn-icon btn-soft" data-card="speak" title="Listen" aria-label="Listen">' + ico("speaker") + '</button>' +
          '<button type="button" class="btn btn-icon btn-soft" data-card="write" title="Write character" aria-label="Write character">' + ico("pen") + '</button>' +
          '<button type="button" class="btn btn-soft" data-card="next" style="display:inline-flex;align-items:center;gap:6px"><span>Next</span>' + ico("arrowRight") + '</button>' +
        '</div>';
      lastCardsSig = computeCardsSig();

      if (playAuto && state.autoAudio && !state.cardFlipped) {
        speak(w.h);
      }
    }

    function flipCurrentCard() {
      const cardInner = panelCards.querySelector("#hsk-fc-inner");
      const srsRow = panelCards.querySelector("#hsk-srs-row");
      if (!cardInner) return;
      haptic("tap");
      state.cardFlipped = !state.cardFlipped;
      cardInner.classList.toggle("flipped", state.cardFlipped);
      lastCardsSig = computeCardsSig();
      if (srsRow) {
        const w = resolveCurrentCard(getCardQueue());
        srsRow.innerHTML = renderSrsRowInner(w, state.cardFlipped);
      }
    }

    function resolveCurrentCard(queue) {
      if (state.currentCardHanzi && WORD_MAP[state.currentCardHanzi]) {
        return WORD_MAP[state.currentCardHanzi];
      }
      if (!queue || queue.list.length === 0) return null;
      return queue.list[Math.min(state.cardIndex, queue.list.length - 1)];
    }

    panelCards.addEventListener("touchstart", function (e) {
      if (!e.touches || e.touches.length !== 1) {
        touchActive = false;
        return;
      }
      if (!e.target.closest(".fc-stage")) {
        touchActive = false;
        return;
      }
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchMaxDx = 0;
      touchActive = true;
    }, { passive: true });

    panelCards.addEventListener("touchmove", function (e) {
      if (!touchActive || !e.touches || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;
      touchMaxDx = Math.max(touchMaxDx, Math.abs(dx));
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        const stage = panelCards.querySelector(".fc-stage");
        if (stage) {
          stage.style.transition = "none";
          const clamped = Math.max(-110, Math.min(110, dx));
          stage.style.transform = "translateX(" + (clamped * 0.55) + "px) rotate(" + (clamped * 0.045) + "deg)";
        }
      }
    }, { passive: true });

    panelCards.addEventListener("touchend", function (e) {
      if (!touchActive) return;
      touchActive = false;
      const stage = panelCards.querySelector(".fc-stage");
      if (stage) {
        stage.style.transition = "transform 0.36s var(--spring)";
        stage.style.transform = "";
      }
      if (!e.changedTouches || e.changedTouches.length === 0) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 12 || touchMaxDx > 12) {
        suppressCardClickUntil = Date.now() + 350;
      }
      if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        haptic("tap");
        if (dx < 0) {
          advanceCard(1, 1);
        } else {
          advanceCard(-1, -1);
        }
      }
    }, { passive: true });

    panelCards.addEventListener("touchcancel", function () {
      touchActive = false;
      if (touchMaxDx > 12) suppressCardClickUntil = Date.now() + 350;
      const stage = panelCards.querySelector(".fc-stage");
      if (stage) {
        stage.style.transition = "transform 0.3s var(--spring)";
        stage.style.transform = "";
      }
    }, { passive: true });

    panelCards.addEventListener("click", function (e) {
      const ctxBox = e.target.closest('[data-card="speak-ctx"]');
      if (ctxBox) {
        if (Date.now() < suppressCardClickUntil) return;
        haptic("tap");
        const w = resolveCurrentCard(getCardQueue());
        if (w) speak(getExample(w).h);
        return;
      }

      const cardInner = e.target.closest("#hsk-fc-inner");
      if (cardInner) {
        if (Date.now() < suppressCardClickUntil) return;
        playSfx("flip");
        flipCurrentCard();
        return;
      }

      const srsBtn = e.target.closest("button[data-srs]");
      if (srsBtn) {
        const queue = getCardQueue();
        const w = resolveCurrentCard(queue);
        if (!w) return;
        const curIdx = findCardIndex(queue.list);
        const nextCandidate = queue.list.length > 1
          ? queue.list[(curIdx + 1) % queue.list.length].h
          : null;
        const rating = srsBtn.getAttribute("data-srs");
        const wasActive = curIdx >= 0 && curIdx < queue.activeCount;
        rateCard(w, rating);
        if (rating === "good" || rating === "easy") {
          earnXp(rating === "easy" ? 12 : 8, rating === "easy" ? "+12 XP" : "+8 XP", srsBtn, "srs_" + w.h + "_" + todayKey());
        }

        const nextQueue = getCardQueue();
        state.cardFlipped = false;
        if (nextQueue.list.length === 0) {
          state.cardIndex = 0;
          state.currentCardHanzi = null;
        } else {
          let targetIdx = 0;
          const candIdx = nextCandidate
            ? nextQueue.list.findIndex(function (x) { return x.h === nextCandidate; })
            : -1;
          if (wasActive && nextQueue.dueCount > 0 && nextQueue.list[0].h !== w.h) {
            targetIdx = 0;
          } else if (wasActive && nextQueue.activeCount > 0) {
            if (candIdx !== -1 && candIdx < nextQueue.activeCount && nextQueue.list[candIdx].h !== w.h) {
              targetIdx = candIdx;
            } else {
              targetIdx = 0;
            }
          } else if (candIdx !== -1 && nextQueue.list[candIdx].h !== w.h) {
            targetIdx = candIdx;
          } else {
            const fallbackIdx = Math.min(Math.max(0, curIdx), nextQueue.list.length - 1);
            targetIdx = (nextQueue.list[fallbackIdx].h === w.h && nextQueue.list.length > 1)
              ? (fallbackIdx + 1) % nextQueue.list.length
              : fallbackIdx;
          }
          state.cardIndex = targetIdx;
          state.currentCardHanzi = nextQueue.list[targetIdx].h;
        }
        renderCards(true);
        return;
      }

      const btn = e.target.closest("button[data-card]");
      if (!btn) return;
      const act = btn.getAttribute("data-card");

      if (act === "flip") {
        playSfx("flip");
        flipCurrentCard();
        return;
      }
      if (act === "blind-front") {
        haptic("tap");
        state.blindFront = !state.blindFront;
        saveBlindFront(state.blindFront);
        showToast(state.blindFront ? "Blind Hanzi ON (no tone colors on front)" : "Tone Colors ON");
        renderCards(false);
        return;
      }
      if (act === "more-new") {
        haptic("ok");
        const today = todayKey();
        if (state.newSeenDay !== today) {
          state.newSeenDay = today;
          state.newSeenToday = 0;
          state.newCapBonus = 0;
        }
        state.newCapBonus += 10;
        saveDailyNew();
        state.cardIndex = 0;
        state.currentCardHanzi = null;
        state.cardFlipped = false;
        renderCards(false);
        return;
      }
      if (act === "go-quiz") {
        haptic("tap");
        switchTab("exam");
        return;
      }
      if (act === "auto-audio") {
        haptic("tap");
        state.autoAudio = !state.autoAudio;
        saveAutoAudio(state.autoAudio);
        showToast(state.autoAudio ? "Auto-Audio ON" : "Auto-Audio OFF");
        renderCards(state.autoAudio);
        return;
      }

      const queue = getCardQueue();
      const list = queue.list;
      if (list.length === 0) return;

      const w = resolveCurrentCard(queue);
      if (act === "prev") {
        haptic("tap");
        advanceCard(-1, -1);
      } else if (act === "next") {
        haptic("tap");
        advanceCard(1, 1);
      } else if (act === "speak" && w) {
        haptic("tap");
        speak(w.h);
      } else if (act === "write" && w) {
        haptic("tap");
        openCanvas(w.h, w.p, w.m);
      } else if (act === "toggle" && w) {
        const wasDone = state.mastered.has(w.h);
        toggleMastered(w.h);
        if (!wasDone && state.mastered.has(w.h)) {
          earnXp(10, "+10 XP", btn, "master_" + w.h);
        }
        const updatedQueue = getCardQueue();
        const stillPresent = updatedQueue.list.some(function (x) { return x.h === w.h; });
        if (stillPresent) {
          state.currentCardHanzi = w.h;
        } else {
          state.currentCardHanzi = null;
          state.cardFlipped = false;
        }
        renderCards(false);
      }
    });

    panelCards.addEventListener("keydown", function (e) {
      if (e.target && e.target.id === "hsk-fc-inner") {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          haptic("tap");
          advanceCard(1, 1);
          return;
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          haptic("tap");
          advanceCard(-1, -1);
          return;
        }
      }
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target && e.target.getAttribute("data-card") === "speak-ctx") {
        e.preventDefault();
        e.stopPropagation();
        haptic("tap");
        const w = resolveCurrentCard(getCardQueue());
        if (w) speak(getExample(w).h);
        return;
      }
      if (e.target && e.target.id === "hsk-fc-inner") {
        e.preventDefault();
        flipCurrentCard();
      }
    });

    function computeExamScores() {
      let listenCorrect = 0, listenTotal = 0;
      let readCorrect = 0, readTotal = 0;
      for (let i = 0; i < state.exam.answers.length; i++) {
        const ans = state.exam.answers[i];
        if (!ans) continue;
        if (ans.section === "Listening") {
          listenTotal++;
          if (ans.correct) listenCorrect++;
        } else {
          readTotal++;
          if (ans.correct) readCorrect++;
        }
      }
      const listenScore = Math.round((listenCorrect / Math.max(1, listenTotal)) * 100);
      const readScore = Math.round((readCorrect / Math.max(1, readTotal)) * 100);
      return {
        listenCorrect: listenCorrect,
        listenTotal: listenTotal,
        readCorrect: readCorrect,
        readTotal: readTotal,
        listenScore: listenScore,
        readScore: readScore,
        total: listenScore + readScore
      };
    }

    let writePopupTimer = null;

    function clearWritePopupTimer() {
      if (writePopupTimer) {
        clearTimeout(writePopupTimer);
        writePopupTimer = null;
      }
    }

    function resolveQuizWordMeta(q) {
      if (!q || !q.wordHanzi) return null;
      const found = WORD_MAP[q.wordHanzi];
      if (found) {
        return { hanzi: found.h, pinyin: found.p, meaning: found.m };
      }
      return {
        hanzi: q.wordHanzi,
        pinyin: q.wordPinyin || q.pinyin || "",
        meaning: q.wordMeaning || ""
      };
    }

    function collectMissedExamItems() {
      const missed = [];
      const seen = new Set();
      for (let i = 0; i < state.exam.answers.length; i++) {
        const ans = state.exam.answers[i];
        const q = state.exam.questions[i];
        if (!ans || ans.correct || !q) continue;
        const id = q.wordHanzi || q.key || q.audio || q.sentence || ("idx_" + i);
        if (seen.has(id)) continue;
        seen.add(id);
        missed.push({
          hanzi: q.wordHanzi || "",
          section: q.section === "Listening" ? "Listening" : "Reading",
          origQuestion: q
        });
      }
      return missed;
    }

    function startMissedDrill() {
      const missed = state.exam.wrongWords && state.exam.wrongWords.length
        ? state.exam.wrongWords
        : collectMissedExamItems();
      if (!missed.length) {
        resetExam(state.exam.mode);
        return;
      }
      const drillQs = [];
      for (let i = 0; i < missed.length; i++) {
        const item = missed[i];
        const w = item.hanzi ? WORD_MAP[item.hanzi] : null;
        if (w) {
          drillQs.push(buildSingleDynamicQuestion(item.section, w));
        } else if (item.origQuestion) {
          const orig = item.origQuestion;
          const correctOpt = orig.options[orig.answer];
          const shuffledOpts = shuffleArr(orig.options);
          drillQs.push(Object.assign({}, orig, {
            options: shuffledOpts,
            answer: shuffledOpts.indexOf(correctOpt)
          }));
        }
      }
      if (!drillQs.length) {
        resetExam(state.exam.mode);
        return;
      }
      clearWritePopupTimer();
      stopAudio();
      state.exam.isDrill = true;
      state.exam.questions = drillQs;
      state.exam.index = 0;
      state.exam.answers = [];
      state.exam.wrongWords = [];
      state.exam.streak = 0;
      state.exam.finished = false;
      renderExam();
      const first = state.exam.questions[0];
      if (first && first.section === "Listening") speak(first.audio);
      showToast("Drilling " + drillQs.length + " missed word" + (drillQs.length === 1 ? "" : "s") + "!");
    }

    function advanceExamQuestion() {
      clearWritePopupTimer();
      if (state.exam.mode === "endless" && !state.exam.isDrill) {
        const nextSection = state.exam.index % 2 === 0 ? "Reading" : "Listening";
        const recentKeys = new Set();
        const recentSlice = state.exam.questions.slice(-14);
        for (let r = 0; r < recentSlice.length; r++) {
          markQuestionSeen(recentKeys, recentSlice[r]);
        }
        let candidate = buildSingleDynamicQuestion(nextSection);
        for (let tries = 0; tries < 24; tries++) {
          if (!isQuestionSeen(recentKeys, candidate)) break;
          candidate = buildSingleDynamicQuestion(nextSection);
        }
        state.exam.questions.push(candidate);
        state.exam.index++;
        renderExam();
        const nextQ = state.exam.questions[state.exam.index];
        if (nextQ && nextQ.section === "Listening") speak(nextQ.audio);
      } else if (state.exam.index + 1 < state.exam.questions.length) {
        state.exam.index++;
        renderExam();
        const nextQ = state.exam.questions[state.exam.index];
        if (nextQ && nextQ.section === "Listening") speak(nextQ.audio);
      } else {
        state.exam.finished = true;
        state.exam.wrongWords = collectMissedExamItems();
        renderExam();
        const res = computeExamScores();
        if (state.exam.isDrill) {
          const drillTotal = state.exam.questions.length;
          const drillCorrect = res.listenCorrect + res.readCorrect;
          if (state.exam.wrongWords.length === 0) {
            haptic("celebrate");
            earnXp(15, "+15 XP · DRILL CLEARED!");
            burstConfetti();
            showToast("Cleared all " + drillTotal + " missed words!");
          } else {
            showToast("Drill: " + drillCorrect + "/" + drillTotal + " — " + state.exam.wrongWords.length + " left to master!");
          }
        } else if (res.total >= 120) {
          haptic("celebrate");
          earnXp(30, "+30 XP · PASS!");
          burstConfetti();
          showToast("Passed HSK " + state.level + " Mock Exam! (" + res.total + "/200)");
        } else {
          showToast("Score: " + res.total + "/200 — keep practicing!");
        }
      }
    }

    function openQuizWritePopup(q, ok, queuedSrs) {
      if (!openSheet || typeof window.initCanvasModule !== "function") return;
      const meta = resolveQuizWordMeta(q);
      if (!meta || !meta.hanzi) return;

      const isLast = (state.exam.mode !== "endless" || state.exam.isDrill) && state.exam.index + 1 >= state.exam.questions.length;
      const nextLabel = isLast ? (state.exam.isDrill ? "FINISH DRILL" : "FINISH EXAM") : "NEXT QUESTION";
      let miniCtrl = null;

      openSheet(
        '<div class="quiz-write-head">' +
          '<div class="gap" style="gap:6px">' +
            '<span class="tag ' + (ok ? "" : "accent") + '" style="display:inline-flex;align-items:center;gap:5px">' +
              (ok ? ico("check") : ico("x")) +
              '<span>' + (ok ? "Correct!" : "Not quite") + '</span>' +
            '</span>' +
            (!ok && queuedSrs ? '<span class="tag gold">3D Card queued</span>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-soft btn-icon" id="qwCloseBtn" aria-label="Close writing pad" style="width:32px;height:32px;border-radius:999px">' + ico("x") + '</button>' +
        '</div>' +
        '<p class="quiz-write-sub">Trace ' + esc(meta.hanzi) + ' to lock it into memory</p>' +
        '<div id="quizWriteCanvasMount"></div>' +
        '<div class="quiz-write-footer">' +
          '<button type="button" class="btn btn-soft" id="qwNextBtn" style="flex:1;padding:12px 14px;font-weight:800;letter-spacing:0.04em;display:inline-flex;align-items:center;justify-content:center;gap:8px">' +
            '<span id="qwNextTxt">' + nextLabel + '</span>' + ico("arrowRight") +
          '</button>' +
        '</div>',
        function (el) {
          const mount = el.querySelector("#quizWriteCanvasMount");
          const nextBtn = el.querySelector("#qwNextBtn");
          const nextTxt = el.querySelector("#qwNextTxt");
          const closeBtn = el.querySelector("#qwCloseBtn");
          if (mount) {
            miniCtrl = window.initCanvasModule(mount, safeApi, {
              compact: true,
              level: state.level,
              initialWord: meta,
              onChecked: function (res) {
                if (res && res.allDone && nextBtn && nextTxt) {
                  nextBtn.className = "btn btn-primary";
                  nextTxt.textContent = isLast ? (state.exam.isDrill ? "WRITTEN! FINISH DRILL" : "WRITTEN! FINISH EXAM") : "WRITTEN! NEXT QUESTION";
                }
              }
            });
          }
          if (closeBtn) {
            closeBtn.onclick = function () {
              haptic("tick");
              if (closeSheet) closeSheet();
            };
          }
          if (nextBtn) {
            nextBtn.onclick = function () {
              haptic("tap");
              if (closeSheet) closeSheet();
              advanceExamQuestion();
            };
          }
        },
        function () {
          if (miniCtrl && typeof miniCtrl.destroy === "function") {
            miniCtrl.destroy();
          }
          miniCtrl = null;
        }
      );
    }

    function resetExam(mode) {
      clearWritePopupTimer();
      state.exam.isDrill = false;
      state.exam.mode = mode || state.exam.mode;
      state.exam.questions = generateExamSet(state.exam.mode);
      state.exam.index = 0;
      state.exam.answers = [];
      state.exam.wrongWords = [];
      state.exam.streak = 0;
      state.exam.finished = false;
      renderExam();
      const first = state.exam.questions[0];
      if (first && first.section === "Listening") speak(first.audio);
    }

    function renderExam() {
      const ex = state.exam;
      const totalQ = ex.questions.length;
      const isEndless = ex.mode === "endless" && !ex.isDrill;
      const modeBarHtml =
        '<div class="row" style="margin-bottom:10px;gap:6px;flex-wrap:nowrap">' +
          '<div class="chip-row" role="group" aria-label="Quiz mode" style="flex:1;min-width:0;gap:6px">' +
            '<button type="button" class="chip-btn' + (!ex.isDrill && ex.mode === "mock20" ? " active" : "") + '" data-exam-mode="mock20" aria-pressed="' + (!ex.isDrill && ex.mode === "mock20" ? "true" : "false") + '" style="padding:7px 11px">20 Qs</button>' +
            '<button type="button" class="chip-btn' + (!ex.isDrill && ex.mode === "full40" ? " active" : "") + '" data-exam-mode="full40" aria-pressed="' + (!ex.isDrill && ex.mode === "full40" ? "true" : "false") + '" style="padding:7px 11px">40 Qs</button>' +
            '<button type="button" class="chip-btn' + (!ex.isDrill && ex.mode === "endless" ? " active" : "") + '" data-exam-mode="endless" aria-pressed="' + (!ex.isDrill && ex.mode === "endless" ? "true" : "false") + '" style="padding:7px 11px">∞</button>' +
            '<button type="button" class="chip-btn quiz-write-toggle' + (state.writePopup ? " active" : "") + '" data-exam="toggle-write" aria-pressed="' + (state.writePopup ? "true" : "false") + '" title="Pop up writing canvas after every answer" style="padding:7px 11px">' + ico("pen") + '<span>Write ' + (state.writePopup ? "ON" : "OFF") + '</span></button>' +
          '</div>' +
          '<div class="gap" style="flex-shrink:0;flex-wrap:nowrap">' +
            (ex.streak > 0 ? '<span class="tag gold" style="display:inline-flex;align-items:center;gap:4px">' + ico("flame") + '<span>' + ex.streak + '</span></span>' : '') +
            '<button type="button" class="btn btn-icon btn-soft" data-exam="retake" title="New Questions" aria-label="New Questions">' + ico("refresh") + '</button>' +
          '</div>' +
        '</div>';

      if (ex.finished) {
        const res = computeExamScores();
        const missed = ex.wrongWords && ex.wrongWords.length ? ex.wrongWords : collectMissedExamItems();
        ex.wrongWords = missed;
        const missedCount = missed.length;
        const missedHanziList = missed.map(function (m) { return m.hanzi; }).filter(Boolean);
        const drillCorrect = res.listenCorrect + res.readCorrect;
        const passed = ex.isDrill ? (missedCount === 0) : (res.total >= 120);
        const badgeText = ex.isDrill
          ? (passed ? "All Missed Words Cleared!" : (missedCount + " Still Need Practice"))
          : (passed ? ("HSK " + state.level + " Passed (≥ 120)") : "Needs Review (< 120)");
        const scoreHeadline = ex.isDrill
          ? (drillCorrect + ' <span class="small muted" style="font-size:20px">/ ' + totalQ + '</span>')
          : (res.total + ' <span class="small muted" style="font-size:20px">/ 200</span>');
        const scoreSub = ex.isDrill
          ? ('Missed-Words Drill' +
              (res.listenTotal > 0 ? ' · Listening: <strong>' + res.listenCorrect + '/' + res.listenTotal + '</strong>' : '') +
              (res.readTotal > 0 ? ' · Reading: <strong>' + res.readCorrect + '/' + res.readTotal + '</strong>' : ''))
          : ('Listening: <strong>' + res.listenScore + '/100</strong> (' + res.listenCorrect + '/' + res.listenTotal + ') · ' +
              'Reading: <strong>' + res.readScore + '/100</strong> (' + res.readCorrect + '/' + res.readTotal + ')');
        const missedPreviewHtml = missedHanziList.length > 0
          ? '<p class="small muted" style="margin:-10px 0 16px">Missed: <strong>' + esc(missedHanziList.slice(0, 12).join(" · ")) + (missedHanziList.length > 12 ? " …" : "") + '</strong></p>'
          : '';
        const drillCtaHtml = missedCount > 0
          ? '<button type="button" class="btn btn-primary" data-exam="drill-missed" style="width:100%;margin-bottom:10px;text-transform:uppercase;font-weight:800;letter-spacing:0.05em;display:inline-flex;align-items:center;justify-content:center;gap:8px">' +
              ico("sparkle") + '<span>DRILL ' + missedCount + ' MISSED</span>' +
            '</button>'
          : '';
        panelExam.innerHTML =
          modeBarHtml +
          '<div class="duo-prog" role="progressbar" aria-valuenow="100" aria-valuemin="0" aria-valuemax="100"><div class="duo-prog-fill" style="width:100%"></div></div>' +
          '<div class="tile" style="text-align:center;padding:26px">' +
            (passed ? '<img src="assets/art/badge-master.webp" alt="HSK ' + state.level + ' Scholar Trophy" class="trophy-hero-img" />' : '') +
            '<span class="tag ' + (passed ? "" : "accent") + '" style="display:inline-flex;align-items:center;gap:6px">' +
              (passed ? ico("trophy") : ico("sparkle")) +
              '<span>' + esc(badgeText) + '</span>' +
            '</span>' +
            '<div class="hanzi-xl" style="margin:12px 0 4px">' + scoreHeadline + '</div>' +
            '<p class="small muted" style="margin:0 0 18px">' + scoreSub + '</p>' +
            missedPreviewHtml +
            drillCtaHtml +
            '<button type="button" class="btn ' + (missedCount > 0 ? "btn-soft" : "btn-primary") + '" data-exam="retake" style="width:100%;text-transform:uppercase;font-weight:800;letter-spacing:0.05em;display:inline-flex;align-items:center;justify-content:center;gap:8px">' +
              ico("refresh") + '<span>GENERATE FRESH EXAM</span>' +
            '</button>' +
          '</div>';
        return;
      }

      const q = ex.questions[ex.index];
      const answered = ex.answers[ex.index];
      const hideHsk3Pinyin = state.level === 3 && !answered;
      const pct = isEndless ? 100 : Math.max(4, Math.round(((ex.index + (answered ? 1 : 0)) / totalQ) * 100));
      const totalCorrect = ex.answers.filter(function (a) { return a && a.correct; }).length;
      const totalDone = ex.answers.filter(Boolean).length;

      let promptBlock = '';
      if (q.section === "Listening") {
        if (answered) {
          const ac = colorizeExamText(q.audio, q.pinyin);
          promptBlock =
            '<div class="quiz-replay-bar" data-exam="play" role="button" tabindex="0" aria-label="Replay audio">' +
              '<span class="quiz-replay-ico" aria-hidden="true">' + ico("speaker") + '</span>' +
              '<div style="flex:1;min-width:0">' +
                '<div class="hanzi" style="font-size:20px">' + ac.hanziHtml + '</div>' +
                '<div class="small muted">' + ac.pinyinHtml + '</div>' +
              '</div>' +
            '</div>';
        } else {
          promptBlock =
            '<div style="margin:12px 0 14px">' +
              '<button type="button" class="btn btn-sky btn-duo-hero" data-exam="play" style="display:inline-flex;align-items:center;justify-content:center;gap:10px;text-transform:uppercase;font-weight:800;letter-spacing:0.04em">' +
                ico("speaker") + '<span>TAP TO LISTEN</span>' +
              '</button>' +
              '<div class="small muted" style="margin-top:8px">Listen carefully, then choose the answer.</div>' +
            '</div>';
        }
      } else {
        const isMeaningHint = !!(q.pinyin && q.pinyin.indexOf("Meaning:") === 0);
        let rc;
        if (hideHsk3Pinyin) {
          rc = {
            hanziHtml: (q.sentence && q.sentence.indexOf("_____") !== -1)
              ? formatPlainReadingSentence(q.sentence)
              : esc(q.sentence || ""),
            pinyinHtml: isMeaningHint ? esc(q.pinyin) : ""
          };
        } else if (isMeaningHint && q.blankPinyin) {
          const blankCol = colorizeReadingBlank(q.sentence, q.blankPinyin);
          rc = {
            hanziHtml: blankCol.hanziHtml,
            pinyinHtml: (blankCol.pinyinHtml ? '<div>' + blankCol.pinyinHtml + '</div>' : '') + '<div>' + esc(q.pinyin) + '</div>'
          };
        } else if (isMeaningHint) {
          rc = { hanziHtml: esc(q.sentence), pinyinHtml: esc(q.pinyin) };
        } else if (q.sentence && q.sentence.indexOf("_____") !== -1) {
          rc = colorizeReadingBlank(q.sentence, q.pinyin);
        } else {
          rc = colorizeExamText(q.sentence, q.pinyin);
        }
        promptBlock =
          '<div style="margin:10px 0 12px">' +
            '<div class="hanzi" style="font-size:24px">' + rc.hanziHtml + '</div>' +
            (rc.pinyinHtml ? '<div class="small muted">' + rc.pinyinHtml + '</div>' : '') +
          '</div>';
      }

      let optsHtml = '<div class="opts">';
      for (let i = 0; i < q.options.length; i++) {
        let cls = "btn opt duo-opt";
        if (answered) {
          if (i === q.answer) cls += " correct";
          else if (i === answered.choice && !answered.correct) cls += " wrong";
        }
        optsHtml +=
          '<button type="button" class="' + cls + '" data-opt="' + i + '"' + (answered ? " disabled" : "") + '>' +
            '<span class="opt-key">' + (CHOICE_KEYS[i] || String(i + 1)) + '</span>' +
            '<span class="opt-text">' + colorizeOption(q.options[i], hideHsk3Pinyin) + '</span>' +
          '</button>';
      }
      optsHtml += '</div>';

      let feedbackHtml = '';
      if (answered) {
        const srsPill = (!answered.correct && answered.queuedSrs)
          ? '<div style="margin-top:6px"><span class="tag" style="background:var(--solid);color:var(--accent);border:1px solid color-mix(in srgb, var(--accent) 35%, transparent)">Queued for 3D Card review</span></div>'
          : '';
        const canWrite = !!(q.wordHanzi && openSheet && typeof window.initCanvasModule === "function");
        const resolvedMeta = resolveQuizWordMeta(q);
        const qWord = q.wordHanzi
          ? (WORD_MAP[q.wordHanzi] || (resolvedMeta ? { h: resolvedMeta.hanzi, p: resolvedMeta.pinyin, m: resolvedMeta.meaning } : null))
          : null;
        const qEx = qWord && WORD_MAP[qWord.h] ? getExample(qWord) : null;
        const qCol = qWord ? colorize(qWord.h, qWord.p) : null;
        const qExCol = qEx ? colorize(qEx.h, qEx.p) : null;
        const isSpokenSentence = !!(q.section === "Listening" && q.audio && qWord && q.audio !== qWord.h && /[\u4e00-\u9fff]{2,}/.test(q.audio));
        const glossSource = isSpokenSentence ? q.audio : (qEx ? qEx.h : (qWord && qWord.h.length >= 2 ? qWord.h : ""));
        const pickCompareHtml = !answered.correct
          ? '<div class="fb-pick-compare">' +
              '<span class="fb-pick-wrong">✗ You picked: ' + esc(String(q.options[answered.choice] || "")) + '</span>' +
              '<span class="fb-pick-right">✓ Answer: ' + esc(String(q.options[q.answer] || "")) + '</span>' +
            '</div>'
          : '';
        let detailStudyHtml = '';
        if (qWord) {
          detailStudyHtml =
            '<div class="fb-study-card">' +
              '<div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:6px">' +
                '<span class="hanzi" style="font-size:22px">' + qCol.hanziHtml + '</span>' +
                '<span class="pinyin" style="font-size:13.5px">' + qCol.pinyinHtml + '</span>' +
                (qWord.m ? '<span class="small muted">— ' + esc(qWord.m) + '</span>' : '') +
              '</div>' +
              formatToneGuideHtml(qWord.p) +
              (isSpokenSentence
                ? '<div class="small" style="line-height:1.4"><strong>Sentence:</strong> ' + (q.pinyin ? colorize(q.audio, q.pinyin).hanziHtml : esc(q.audio)) + (q.pinyin ? ' <span class="muted">(' + colorize(q.audio, q.pinyin).pinyinHtml + ')</span>' : '') + '</div>' +
                  buildSentenceGlossHtml(glossSource, qWord.h)
                : (qEx
                  ? '<div class="small" style="line-height:1.4"><strong>Example:</strong> ' + qExCol.hanziHtml + ' <span class="muted">(' + qExCol.pinyinHtml + ') — ' + esc(qEx.m) + '</span></div>' +
                    buildSentenceGlossHtml(qEx.h, qWord.h)
                  : buildSentenceGlossHtml(glossSource, qWord.h))) +
              getSandhiTip(qEx ? qEx.h : qWord.h, qEx ? qEx.p : qWord.p) +
              getGrammarTip(qWord) +
              getIntelHtml(qWord.h) +
            '</div>';
        }
        feedbackHtml =
          '<div class="banner fb-enter ' + (answered.correct ? "ok" : "err") + '" style="display:flex;flex-direction:column;gap:6px">' +
            '<div style="display:flex;align-items:flex-start;gap:10px">' +
              '<span style="flex-shrink:0;display:inline-flex;margin-top:2px">' + (answered.correct ? ico("check") : ico("x")) + '</span>' +
              '<div style="flex:1;min-width:0">' +
                '<div style="font-weight:800">' + (answered.correct ? "Correct!" : "Not quite — here is the breakdown:") + '</div>' +
                '<div class="small" style="margin-top:2px">' + esc(q.note) + '</div>' +
                pickCompareHtml +
                srsPill +
              '</div>' +
            '</div>' +
            detailStudyHtml +
          '</div>' +
          '<div class="gap" style="margin-top:12px;flex-wrap:nowrap">' +
            (canWrite
              ? '<button type="button" class="btn btn-soft" data-exam="write" style="padding:13px 14px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;gap:7px;flex-shrink:0">' + ico("pen") + '<span>Write ' + esc(q.wordHanzi) + '</span></button>'
              : '') +
            '<button type="button" class="btn btn-primary" data-exam="next" style="flex:1;padding:13px 16px;text-transform:uppercase;font-weight:800;letter-spacing:0.05em;display:inline-flex;align-items:center;justify-content:center;gap:8px">' +
              '<span>' + (isEndless || ex.index + 1 < totalQ ? "CONTINUE" : (ex.isDrill ? "FINISH DRILL" : "FINISH EXAM")) + '</span>' +
              ico("arrowRight") +
            '</button>' +
          '</div>';
      }

      const baseSectionLabel = q.subTag ? (q.section + " · " + q.subTag) : q.section;
      const sectionLabel = ex.isDrill ? ("Drill · " + baseSectionLabel) : baseSectionLabel;

      panelExam.innerHTML =
        modeBarHtml +
        '<div class="row">' +
          '<span class="tag ' + (ex.isDrill ? "accent" : (q.section === "Listening" ? "" : "gold")) + '">' + esc(sectionLabel) + '</span>' +
          '<span class="small muted">' + (isEndless ? ('Q#' + (ex.index + 1) + ' · Score ' + totalCorrect + '/' + totalDone) : ('Question ' + (ex.index + 1) + ' of ' + totalQ)) + '</span>' +
        '</div>' +
        '<div class="duo-prog" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="duo-prog-fill" style="width:' + pct + '%"></div></div>' +
        promptBlock +
        '<h3>' + esc(q.prompt) + '</h3>' +
        optsHtml +
        feedbackHtml;
    }

    panelExam.addEventListener("click", function (e) {
      const modeChip = e.target.closest("button[data-exam-mode]");
      if (modeChip) {
        haptic("tap");
        resetExam(modeChip.getAttribute("data-exam-mode"));
        return;
      }

      const optBtn = e.target.closest("button[data-opt]");
      if (optBtn) {
        const idx = state.exam.index;
        if (state.exam.answers[idx]) return;
        const choice = Number(optBtn.getAttribute("data-opt"));
        const q = state.exam.questions[idx];
        const ok = choice === q.answer;
        let queuedSrs = false;
        if (q.toneMissKey) {
          const missKeys = [q.toneMissKey];
          if (q.subTag === "Tone Pair" && q.wordHanzi) missKeys.push(q.wordHanzi);
          updateToneMissLedger(missKeys, !ok);
        }
        if (ok) {
          state.exam.streak++;
          if (state.exam.streak % 5 === 0) {
            haptic("celebrate");
            playSfx("streak");
            earnXp(20, "+20 XP · " + state.exam.streak + "x!", optBtn);
            burstConfetti();
            showToast(state.exam.streak + " correct in a row!");
          } else {
            haptic("ok");
            playSfx("ok");
            earnXp(6, "+6 XP", optBtn);
          }
        } else {
          haptic("err");
          playSfx("err");
          state.exam.streak = 0;
          if (q.wordHanzi) {
            queuedSrs = lapseWordFromQuiz(q.wordHanzi);
          }
        }
        state.exam.answers[idx] = { choice: choice, correct: ok, section: q.section, queuedSrs: queuedSrs };
        const quizQuestUnlocked = trackDailyQuest("quiz");
        if (quizQuestUnlocked) {
          showToast("Daily Quest Done: Quiz Practice (+10 XP)");
        }
        renderExam();
        if (state.writePopup && q.wordHanzi && openSheet && typeof window.initCanvasModule === "function") {
          clearWritePopupTimer();
          const snapQ = q;
          writePopupTimer = setTimeout(function () {
            writePopupTimer = null;
            const viewEl = root.closest && root.closest(".view");
            const viewVisible = !viewEl || viewEl.classList.contains("active");
            const backdrop = document.getElementById("sheetBackdrop");
            const sheetOpen = !!(backdrop && backdrop.classList.contains("open"));
            if (viewVisible && !sheetOpen && state.tab === "exam" && !state.exam.finished && state.exam.questions[state.exam.index] === snapQ) {
              openQuizWritePopup(snapQ, ok, queuedSrs);
            }
          }, 520);
        }
        return;
      }

      const actEl = e.target.closest("[data-exam]");
      if (!actEl) return;
      const act = actEl.getAttribute("data-exam");

      if (act === "play") {
        haptic("tap");
        const q = state.exam.questions[state.exam.index];
        if (q && q.audio) speak(q.audio);
      } else if (act === "toggle-write") {
        haptic("tap");
        state.writePopup = !state.writePopup;
        saveWritePopup(state.writePopup);
        if (!state.writePopup) clearWritePopupTimer();
        renderExam();
        showToast(state.writePopup ? "Auto Write Canvas Popup: ON" : "Auto Write Canvas Popup: OFF");
      } else if (act === "write") {
        haptic("tap");
        clearWritePopupTimer();
        const q = state.exam.questions[state.exam.index];
        const ans = state.exam.answers[state.exam.index];
        if (q && ans) openQuizWritePopup(q, ans.correct, ans.queuedSrs);
      } else if (act === "next") {
        haptic("tap");
        advanceExamQuestion();
      } else if (act === "drill-missed") {
        haptic("ok");
        startMissedDrill();
      } else if (act === "retake") {
        haptic("tap");
        resetExam(state.exam.mode);
      }
    });

    panelExam.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      const playBox = e.target && e.target.closest && e.target.closest('[data-exam="play"]');
      if (playBox) {
        e.preventDefault();
        haptic("tap");
        const q = state.exam.questions[state.exam.index];
        if (q && q.audio) speak(q.audio);
      }
    });

    function renderRoadmap() {
      syncHabitsFromStore();
      const lv1PairsCount = (window.NIHAO_TONE_BANK && typeof window.NIHAO_TONE_BANK.getPairsForLevel === "function")
        ? window.NIHAO_TONE_BANK.getPairsForLevel(1).length
        : 66;
      const doneLv1 = countMasteredForLevel(1);
      const doneLv2 = countMasteredForLevel(2);
      const doneLv3 = countMasteredForLevel(3);
      const act1Pct = Math.min(100, Math.round((doneLv1 / 60) * 100));
      const act2Pct = Math.min(100, Math.round((doneLv1 / Math.max(1, HSK1_WORDS.length)) * 100));
      const act3Pct = Math.min(100, Math.round((doneLv2 / Math.max(1, HSK2_WORDS.length)) * 100));
      const act4Pct = HSK3_WORDS.length ? Math.min(100, Math.round((doneLv3 / HSK3_WORDS.length) * 100)) : 0;
      const doneHabits = HABIT_LIST.filter(function (hb) { return !!state.habits[hb.id]; }).length;
      const habitPct = Math.round((doneHabits / HABIT_LIST.length) * 100);

      const questGoals = { tones: 3, srs: 3, quiz: 5, canvas: 1 };
      let habitHtml = '<div style="display:grid;gap:8px;margin-top:12px">';
      for (let i = 0; i < HABIT_LIST.length; i++) {
        const hb = HABIT_LIST[i];
        const checked = !!state.habits[hb.id];
        const goal = questGoals[hb.id];
        const progTag = goal && !checked
          ? '<span class="small muted quest-prog" style="flex-shrink:0">' + Math.min(state.habitCounts[hb.id] || 0, goal) + '/' + goal + '</span>'
          : '';
        habitHtml +=
          '<button type="button" class="btn quest-btn' + (checked ? " done" : "") + '" data-habit="' + hb.id + '" aria-pressed="' + (checked ? "true" : "false") + '" style="display:flex;align-items:center;gap:12px;width:100%;text-align:left">' +
            '<span class="quest-ico' + (checked ? " done" : "") + '" aria-hidden="true">' +
              ico("check") +
            '</span>' +
            '<span style="flex:1">' + esc(hb.label) + '</span>' +
            progTag +
          '</button>';
      }
      habitHtml += '</div>';

      panelRoadmap.innerHTML =
        '<div class="path-hero">' +
          '<img class="path-hero-bg" src="assets/art/path-hero.webp" alt="Chinese Ink-Wash Mountain Path" style="animation:panSlow 22s ease-in-out infinite alternate" />' +
          '<svg class="path-hero-bg" viewBox="0 0 640 220" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" style="pointer-events:none">' +
            '<defs><radialGradient id="phGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fde68a" stop-opacity="0.42"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient></defs>' +
            '<circle class="ph-star" cx="386" cy="80" r="22" fill="url(#phGlow)"/>' +
          '</svg>' +
          '<div class="path-hero-content">' +
            '<span class="tag gold">4-ACT MASTERY PATH</span>' +
            '<h3>From Zero to HSK 3 Fluency</h3>' +
            '<p>HSK 1: ' + doneLv1 + '/' + HSK1_WORDS.length + ' · HSK 2: ' + doneLv2 + '/' + HSK2_WORDS.length + ' · HSK 3: ' + doneLv3 + '/' + HSK3_WORDS.length + ' mastered</p>' +
          '</div>' +
        '</div>' +
        '<div class="tile" style="margin-bottom:14px">' +
          '<div class="row">' +
            '<div>' +
              '<h3>Today\'s 15-Minute Quests</h3>' +
              '<div class="small muted">Consistency beats cramming — check off each step daily.</div>' +
            '</div>' +
            '<span id="hsk-habit-badge" class="tag' + (doneHabits === HABIT_LIST.length ? "" : " gold") + '" style="display:inline-flex;align-items:center;gap:5px">' +
              (doneHabits === HABIT_LIST.length ? ico("trophy") : ico("sparkle")) +
              '<span>' + doneHabits + ' / ' + HABIT_LIST.length + ' Today</span>' +
            '</span>' +
          '</div>' +
          '<div id="hsk-habit-prog" class="duo-prog" role="progressbar" aria-valuenow="' + habitPct + '" aria-valuemin="0" aria-valuemax="100" style="margin-top:12px"><div id="hsk-habit-fill" class="duo-prog-fill" style="width:' + habitPct + '%"></div></div>' +
          habitHtml +
        '</div>' +
        '<div style="display:grid;gap:12px">' +
          '<div class="tile' + (act1Pct >= 100 ? " done" : "") + '">' +
            '<div style="display:flex;align-items:flex-start;gap:14px">' +
              '<div class="path-node' + (act1Pct >= 100 ? " done" : " active") + '" aria-hidden="true" style="flex-shrink:0">1</div>' +
              '<div style="flex:1;min-width:0">' +
                '<div class="row" style="align-items:flex-start">' +
                  '<div style="flex:1;min-width:160px">' +
                    '<span class="tag">Act 1 · Weeks 1–3</span>' +
                    '<h3 style="margin-top:6px">Sound &amp; First 60 HSK 1 Words</h3>' +
                    '<div class="small muted">Lock in 4 Tones, all ' + lv1PairsCount + ' HSK 1 Tone Pairs, and say 5 daily phrases out loud.</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-primary" data-jump="tones" style="display:inline-flex;align-items:center;gap:6px"><span>Open Tones</span>' + ico("arrowRight") + '</button>' +
                '</div>' +
                '<div class="duo-prog" role="progressbar" aria-valuenow="' + act1Pct + '" aria-valuemin="0" aria-valuemax="100" style="margin:12px 0 6px"><div class="duo-prog-fill" style="width:' + act1Pct + '%"></div></div>' +
                '<div class="small muted">' + Math.min(doneLv1, 60) + ' / 60 starter words (' + act1Pct + '%)</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tile' + (act2Pct >= 100 ? " done" : "") + '">' +
            '<div style="display:flex;align-items:flex-start;gap:14px">' +
              '<div class="path-node' + (act2Pct >= 100 ? " done" : (act1Pct >= 100 ? " active" : "")) + '" aria-hidden="true" style="flex-shrink:0">2</div>' +
              '<div style="flex:1;min-width:0">' +
                '<div class="row" style="align-items:flex-start">' +
                  '<div style="flex:1;min-width:160px">' +
                    '<span class="tag">Act 2 · HSK 1</span>' +
                    '<h3 style="margin-top:6px">HSK 1 Exam Prep</h3>' +
                    '<div class="small muted">Finish all ' + HSK1_WORDS.length + ' HSK 1 words, trace on Canvas, and score 160+/200 on the 40-Q Exam.</div>' +
                  '</div>' +
                  '<div class="gap">' +
                    '<button type="button" class="btn btn-soft" data-jump="cards1">3D Cards</button>' +
                    '<button type="button" class="btn btn-primary" data-jump="exam1" style="display:inline-flex;align-items:center;gap:6px"><span>HSK 1 Exam</span>' + ico("arrowRight") + '</button>' +
                  '</div>' +
                '</div>' +
                '<div class="duo-prog" role="progressbar" aria-valuenow="' + act2Pct + '" aria-valuemin="0" aria-valuemax="100" style="margin:12px 0 6px"><div class="duo-prog-fill" style="width:' + act2Pct + '%"></div></div>' +
                '<div class="small muted">' + doneLv1 + ' / ' + HSK1_WORDS.length + ' HSK 1 words (' + act2Pct + '%)</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tile' + (act3Pct >= 100 ? " done" : "") + '">' +
            '<div style="display:flex;align-items:flex-start;gap:14px">' +
              '<div class="path-node' + (act3Pct >= 100 ? " done" : (state.level === 2 || act2Pct >= 100 ? " active" : "")) + '" aria-hidden="true" style="flex-shrink:0">3</div>' +
              '<div style="flex:1;min-width:0">' +
                '<div class="row" style="align-items:flex-start">' +
                  '<div style="flex:1;min-width:160px">' +
                    '<span class="tag gold">Act 3 · HSK 2</span>' +
                    '<h3 style="margin-top:6px">HSK 2 Conversation &amp; Grammar (' + HSK2_WORDS.length + ' Words)</h3>' +
                    '<div class="small muted">Master comparisons (比), past experience (过), 因为…所以…, 虽然…但是…, and real daily speech.</div>' +
                  '</div>' +
                  '<div class="gap">' +
                    '<button type="button" class="btn btn-soft" data-jump="words2">HSK 2 Words</button>' +
                    '<button type="button" class="btn btn-primary" data-jump="exam2" style="display:inline-flex;align-items:center;gap:6px"><span>HSK 2 Exam</span>' + ico("arrowRight") + '</button>' +
                  '</div>' +
                '</div>' +
                '<div class="duo-prog" role="progressbar" aria-valuenow="' + act3Pct + '" aria-valuemin="0" aria-valuemax="100" style="margin:12px 0 6px"><div class="duo-prog-fill" style="width:' + act3Pct + '%"></div></div>' +
                '<div class="small muted">' + doneLv2 + ' / ' + HSK2_WORDS.length + ' HSK 2 words (' + act3Pct + '%)</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tile' + (act4Pct >= 100 ? " done" : "") + '">' +
            '<div style="display:flex;align-items:flex-start;gap:14px">' +
              '<div class="path-node' + (act4Pct >= 100 ? " done" : (state.level === 3 || act3Pct >= 100 ? " active" : "")) + '" aria-hidden="true" style="flex-shrink:0">4</div>' +
              '<div style="flex:1;min-width:0">' +
                '<div class="row" style="align-items:flex-start">' +
                  '<div style="flex:1;min-width:160px">' +
                    '<span class="tag gold">Act 4 · HSK 3</span>' +
                    '<h3 style="margin-top:6px">HSK 3 Intermediate Mandarin (' + HSK3_WORDS.length + ' Words)</h3>' +
                    '<div class="small muted">Build natural fluency with 把/被 structures, 如果…就…, 不但…而且…, and everyday conversations.</div>' +
                  '</div>' +
                  '<div class="gap">' +
                    '<button type="button" class="btn btn-soft" data-jump="words3">HSK 3 Words</button>' +
                    '<button type="button" class="btn btn-primary" data-jump="exam3" style="display:inline-flex;align-items:center;gap:6px"><span>HSK 3 Exam</span>' + ico("arrowRight") + '</button>' +
                  '</div>' +
                '</div>' +
                '<div class="duo-prog" role="progressbar" aria-valuenow="' + act4Pct + '" aria-valuemin="0" aria-valuemax="100" style="margin:12px 0 6px"><div class="duo-prog-fill" style="width:' + act4Pct + '%"></div></div>' +
                '<div class="small muted">' + doneLv3 + ' / ' + HSK3_WORDS.length + ' HSK 3 words (' + act4Pct + '%)</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    panelRoadmap.addEventListener("click", function (e) {
      const hb = e.target.closest("button[data-habit]");
      if (hb) {
        ensureTodayHabits();
        const id = hb.getAttribute("data-habit");
        const nextVal = !state.habits[id];
        state.habits[id] = nextVal;
        saveHabits(state.habits, state.habitCounts);

        const doneAll = HABIT_LIST.filter(function (item) { return !!state.habits[item.id]; }).length;
        const today = todayKey();
        if (doneAll === HABIT_LIST.length && nextVal) {
          const allBonusNew = earnXp(25, "+25 XP · ALL QUESTS!", hb, "quest_all_" + today);
          if (allBonusNew) {
            haptic("celebrate");
            burstConfetti();
            showToast("All 4 daily quests done today!");
          } else {
            haptic("ok");
          }
        } else {
          if (nextVal) earnXp(10, "+10 XP", hb, "quest_" + id + "_" + today);
          haptic(nextVal ? "ok" : "tap");
        }

        // Update quest buttons, progress bar, and badge in place (no Pagoda hero flicker)
        const allBtns = panelRoadmap.querySelectorAll("button[data-habit]");
        for (let i = 0; i < allBtns.length; i++) {
          const btnEl = allBtns[i];
          const bid = btnEl.getAttribute("data-habit");
          const isChecked = !!state.habits[bid];
          btnEl.classList.toggle("done", isChecked);
          btnEl.setAttribute("aria-pressed", isChecked ? "true" : "false");
          const qIco = btnEl.querySelector(".quest-ico");
          if (qIco) qIco.classList.toggle("done", isChecked);
          const qProg = btnEl.querySelector(".quest-prog");
          if (qProg) qProg.style.display = isChecked ? "none" : "";
        }
        const habitPct = Math.round((doneAll / HABIT_LIST.length) * 100);
        const progEl = panelRoadmap.querySelector("#hsk-habit-prog");
        const fillEl = panelRoadmap.querySelector("#hsk-habit-fill");
        const badgeEl = panelRoadmap.querySelector("#hsk-habit-badge");
        if (progEl) progEl.setAttribute("aria-valuenow", String(habitPct));
        if (fillEl) fillEl.style.width = habitPct + "%";
        if (badgeEl) {
          badgeEl.className = "tag" + (doneAll === HABIT_LIST.length ? "" : " gold");
          badgeEl.innerHTML = (doneAll === HABIT_LIST.length ? ico("trophy") : ico("sparkle")) + '<span>' + doneAll + ' / ' + HABIT_LIST.length + ' Today</span>';
        }
        return;
      }
      const jmp = e.target.closest("button[data-jump]");
      if (!jmp) return;
      haptic("tap");
      const dest = jmp.getAttribute("data-jump");
      if (dest === "tones") openTones();
      else if (dest === "cards" || dest === "cards1") {
        if (state.level !== 1) setActiveLevel(1, true);
        switchTab("cards");
      } else if (dest === "words2" || dest === "words3") {
        const targetLv = dest === "words3" ? 3 : 2;
        if (state.level !== targetLv) setActiveLevel(targetLv, false);
        switchTab("words");
      } else if (dest === "exam" || dest === "exam1" || dest === "exam2" || dest === "exam3") {
        const targetLv = dest === "exam3" ? 3 : (dest === "exam2" ? 2 : 1);
        if (state.level !== targetLv) setActiveLevel(targetLv, false);
        state.exam.isDrill = false;
        state.exam.mode = "full40";
        state.exam.questions = generateExamSet("full40");
        state.exam.index = 0;
        state.exam.answers = [];
        state.exam.wrongWords = [];
        state.exam.streak = 0;
        state.exam.finished = false;
        switchTab("exam");
      } else if (dest === "endless") {
        state.exam.isDrill = false;
        state.exam.mode = "endless";
        state.exam.questions = generateExamSet("endless");
        state.exam.index = 0;
        state.exam.answers = [];
        state.exam.wrongWords = [];
        state.exam.streak = 0;
        state.exam.finished = false;
        switchTab("exam");
      }
    });

    function switchTab(tab) {
      if (tab !== "words" && tab !== "cards" && tab !== "exam") {
        tab = "words";
      }
      clearWritePopupTimer();
      stopAudio();
      state.tab = tab;
      for (let i = 0; i < segBtns.length; i++) {
        const active = segBtns[i].getAttribute("data-tab") === tab;
        segBtns[i].classList.toggle("active", active);
        segBtns[i].setAttribute("aria-selected", active ? "true" : "false");
      }
      panelWords.style.display = tab === "words" ? "block" : "none";
      panelCards.style.display = tab === "cards" ? "block" : "none";
      panelExam.style.display = tab === "exam" ? "block" : "none";
      if (panelRoadmap) panelRoadmap.style.display = "none";

      if (tab === "words") {
        if (wordsDirty) {
          wordsDirty = false;
          renderWordsControls(false);
        } else {
          syncUnitChips();
          renderWordsGrid(false);
        }
      } else if (tab === "cards") {
        renderCards(true);
      } else if (tab === "exam") {
        renderExam();
        const q = state.exam.questions[state.exam.index];
        if (!state.exam.finished && !state.exam.answers[state.exam.index] && q && q.section === "Listening") {
          speak(q.audio);
        }
      }
    }

    function openDueCards() {
      state.unit = "all";
      state.query = "";
      state.cardIndex = 0;
      state.currentCardHanzi = null;
      state.cardFlipped = false;
      const searchEl = panelWords.querySelector("#hsk-search");
      if (searchEl) searchEl.value = "";
      syncUnitChips();
      switchTab("cards");
    }

    for (let i = 0; i < segBtns.length; i++) {
      segBtns[i].addEventListener("click", function () {
        haptic("tap");
        switchTab(this.getAttribute("data-tab"));
      });
    }

    updateHeaderCounter();
    notifyProgress();
    renderWordsControls();

    function getDueCountForLevel(lv) {
      const target = normalizeLevel(lv !== undefined ? lv : state.level);
      const list = getCumulativeWordsUpTo(target);
      const now = Date.now();
      let due = 0;
      for (let i = 0; i < list.length; i++) {
        const rec = state.srs[list[i].h];
        if (rec && rec.due <= now) due++;
      }
      return due;
    }

    function getProgressForLevel(lv) {
      const target = normalizeLevel(lv !== undefined ? lv : state.level);
      const list = getLevelWordsExact(target);
      return { done: countMasteredForLevel(target), total: list.length };
    }

    function toBridgeWord(w) {
      if (!w) return null;
      const lv = normalizeLevel(w.lv || w.level || 1);
      return { h: w.h, p: w.p, m: w.m, u: w.u, level: lv, lv: lv };
    }

    const ALL_BRIDGE_WORDS_MAP = {};
    for (let i = 0; i < ALL_WORDS.length; i++) {
      ALL_BRIDGE_WORDS_MAP[ALL_WORDS[i].h] = toBridgeWord(ALL_WORDS[i]);
    }

    function getExampleBridge(wordOrHanzi) {
      if (!wordOrHanzi) return { h: "", p: "", m: "" };
      let w = wordOrHanzi;
      if (typeof wordOrHanzi === "string") {
        const key = wordOrHanzi.trim();
        if (!key) return { h: "", p: "", m: "" };
        if (ALL_EXAMPLES[key]) {
          const hit = ALL_EXAMPLES[key];
          return { h: hit.h || "", p: hit.p || "", m: hit.m || "" };
        }
        w = WORD_MAP[key] || { h: key, p: "", m: "", u: "" };
      }
      const ex = getExample(w);
      return ex ? { h: ex.h || "", p: ex.p || "", m: ex.m || "" } : { h: "", p: "", m: "" };
    }

    function getRunFrontierPool(lv) {
      const target = normalizeLevel(lv !== undefined ? lv : (typeof safeApi.getLevel === "function" ? safeApi.getLevel() : state.level));
      const cumulativeDeck = getCumulativeWordsUpTo(target);
      const exactDeck = getLevelWordsExact(target);
      const exactSet = new Set(exactDeck.map(function (w) { return w.h; }));
      const now = Date.now();
      ensureDailyNewToday();

      const due = [];
      const learning = [];
      const fresh = [];
      const masteredList = [];

      for (let i = 0; i < cumulativeDeck.length; i++) {
        const w = cumulativeDeck[i];
        const rec = state.srs[w.h];
        const isExact = exactSet.has(w.h);
        const isMast = state.mastered.has(w.h);
        if (!rec) {
          if (isExact) {
            if (isMast) masteredList.push(toBridgeWord(w));
            else fresh.push(toBridgeWord(w));
          }
        } else if (rec.due <= now) {
          due.push(toBridgeWord(w));
        } else if (rec.reps < 2 && !isMast) {
          learning.push(toBridgeWord(w));
        } else if (isExact) {
          masteredList.push(toBridgeWord(w));
        }
      }

      due.sort(function (a, b) {
        const ra = state.srs[a.h];
        const rb = state.srs[b.h];
        return (ra ? ra.due : 0) - (rb ? rb.due : 0);
      });
      learning.sort(function (a, b) {
        const ra = state.srs[a.h];
        const rb = state.srs[b.h];
        return (ra ? ra.due : 0) - (rb ? rb.due : 0);
      });

      const dailyNewRemaining = Math.max(0, (DAILY_NEW_CAP + state.newCapBonus) - state.newSeenToday);

      return {
        due: due,
        learning: learning,
        fresh: fresh,
        mastered: masteredList,
        dailyNewRemaining: dailyNewRemaining
      };
    }

    function recordCombatResult(hanzi, outcome) {
      const key = typeof hanzi === "string" ? hanzi.trim() : (hanzi && hanzi.h ? String(hanzi.h).trim() : "");
      if (!key || !VALID_WORDS.has(key)) return false;

      if (outcome === "scout") {
        if (!state.srs[key]) {
          state.srs[key] = { reps: 0, interval: 0, ease: 2.5, due: Date.now() };
          recordNewWordSeen();
          saveSrs(state.srs);
          if (typeof safeApi.refreshBadges === "function") safeApi.refreshBadges();
        }
        return true;
      }

      if (outcome === "miss") {
        return lapseWordFromQuiz(key, true);
      }

      if (outcome === "hard") {
        const now = Date.now();
        const prev = state.srs[key];
        const prevEase = prev && typeof prev.ease === "number"
          ? Math.min(3.0, Math.max(1.3, prev.ease))
          : 2.5;
        if (!prev) {
          recordNewWordSeen();
        }
        // Scaffolded / hinted / guided practice: seed/update learning step without ever graduating mastery,
        // and avoid shortening an already-scheduled multi-day mastered interval.
        const rec = (prev && prev.interval > 1 && prev.due > now + DAY_MS)
          ? { reps: prev.reps, interval: prev.interval, ease: prevEase, due: prev.due }
          : { reps: Math.max(1, prev ? (prev.reps || 0) : 0), interval: 1, ease: prevEase, due: now + DAY_MS };
        state.srs[key] = rec;
        if (state.currentCardHanzi === key) {
          state.currentCardHanzi = null;
          state.cardFlipped = false;
        }
        saveSrs(state.srs);
        trackDailyQuest("srs", true);
        notifyProgress();
        updateHeaderCounter();
        if (typeof safeApi.refreshBadges === "function") safeApi.refreshBadges();
        wordsDirty = true;
        return true;
      }

      if (outcome === "good" || outcome === "easy") {
        const now = Date.now();
        const prev = state.srs[key];
        const isEarly = !!(prev && prev.due > now + 4 * 3600000);
        let rec;

        if (isEarly) {
          // Freeze ease, due, interval, and reps when practiced early — never inflate intervals or graduate early!
          rec = {
            due: prev.due,
            interval: prev.interval,
            reps: prev.reps,
            ease: prev.ease
          };
        } else {
          if (!prev) {
            recordNewWordSeen();
          }
          const next = getNextIntervals(prev, Math.max(now, prev ? prev.due : now));
          if (outcome === "good") {
            rec = {
              due: now + next.goodDays * DAY_MS,
              interval: next.goodDays,
              reps: (prev ? prev.reps : 0) + 1,
              ease: next.ease
            };
            if (rec.reps >= 2) {
              state.mastered.add(key);
            }
          } else {
            rec = {
              due: now + next.easyDays * DAY_MS,
              interval: next.easyDays,
              reps: (prev ? prev.reps : 0) + 1,
              ease: Math.min(3.0, +(next.ease + 0.15).toFixed(2))
            };
            if (rec.reps >= 2 || (!!prev && prev.reps >= 1)) {
              state.mastered.add(key);
            }
          }
        }

        state.srs[key] = rec;
        if (state.currentCardHanzi === key) {
          state.currentCardHanzi = null;
          state.cardFlipped = false;
        }
        saveSrs(state.srs);
        saveMastered(state.mastered);
        trackDailyQuest("srs", true);
        notifyProgress();
        updateHeaderCounter();
        if (typeof safeApi.refreshBadges === "function") safeApi.refreshBadges();
        wordsDirty = true;
        return true;
      }

      return false;
    }

    function openWordSheet(hanzi) {
      const key = typeof hanzi === "string" ? hanzi.trim() : (hanzi && hanzi.h ? String(hanzi.h).trim() : "");
      if (!key) return false;
      const w = WORD_MAP[key];
      if (!w) return false;
      openWordDetailSheet(w, null);
      return true;
    }

    function startWordsDrill(hanziList) {
      if (!Array.isArray(hanziList) || hanziList.length === 0) return false;
      const words = [];
      const seen = new Set();
      for (let i = 0; i < hanziList.length; i++) {
        const raw = hanziList[i];
        const hz = typeof raw === "string" ? raw.trim() : (raw && raw.h ? String(raw.h).trim() : "");
        if (!hz || seen.has(hz)) continue;
        const w = WORD_MAP[hz];
        if (w) {
          seen.add(hz);
          words.push(w);
        }
      }
      if (!words.length) return false;

      const drillQs = [];
      for (let i = 0; i < words.length; i++) {
        const section = i % 2 === 0 ? "Listening" : "Reading";
        const q = buildSingleDynamicQuestion(section, words[i]);
        if (q) drillQs.push(q);
      }
      if (!drillQs.length) return false;

      // Switch main tab first so any deferred level sync flushes before we seed the drill exam
      if (typeof safeApi.openTab === "function") safeApi.openTab("hsk");

      clearWritePopupTimer();
      stopAudio();
      state.exam.isDrill = true;
      state.exam.questions = drillQs;
      state.exam.index = 0;
      state.exam.answers = [];
      state.exam.wrongWords = [];
      state.exam.streak = 0;
      state.exam.finished = false;
      switchTab("exam");
      showToast("Drilling " + drillQs.length + " word" + (drillQs.length === 1 ? "" : "s") + "!");
      return true;
    }

    window.NIHAO_HSK_BRIDGE = {
      getLevelWords: function (lv) {
        return getLevelWordsExact(lv).map(toBridgeWord);
      },
      getUnitsForLevel: function (lv) {
        const words = getLevelWordsExact(lv);
        const counts = Object.create(null);
        const order = [];
        for (let i = 0; i < words.length; i++) {
          const u = words[i] && words[i].u;
          if (!u) continue;
          if (!counts[u]) {
            counts[u] = 0;
            order.push(u);
          }
          counts[u] += 1;
        }
        return order.map(function (name) { return { name: name, count: counts[name] }; });
      },
      getCumulativeWords: function (lv) {
        return getCumulativeWordsUpTo(lv).map(toBridgeWord);
      },
      getAllWordsMap: function () {
        return ALL_BRIDGE_WORDS_MAP;
      },
      getExample: getExampleBridge,
      isStandaloneInExample: function (w, ex) {
        const wordObj = typeof w === "string" ? (WORD_MAP[w.trim()] || { h: w.trim(), p: "" }) : w;
        if (!wordObj || !wordObj.h) return false;
        const exObj = ex || getExampleBridge(wordObj);
        return isStandaloneInExample(wordObj, exObj);
      },
      hasHankoSeal: hasHankoSeal,
      getGrammarTip: function (hanzi) {
        const key = typeof hanzi === "string" ? hanzi.trim() : (hanzi && hanzi.h ? String(hanzi.h).trim() : "");
        return (key && GRAMMAR_TIPS[key]) ? GRAMMAR_TIPS[key] : "";
      },
      getSandhiTip: function (hanzi, pinyin) {
        const hz = typeof hanzi === "string" ? hanzi : (hanzi && hanzi.h ? hanzi.h : "");
        const py = pinyin !== undefined && pinyin !== null
          ? String(pinyin)
          : (hz && WORD_MAP[hz] ? WORD_MAP[hz].p : "");
        return getSandhiTip(hz, py);
      },
      colorize: function (hanzi, pinyin) {
        const hz = typeof hanzi === "string" ? hanzi : (hanzi && hanzi.h ? hanzi.h : "");
        const py = pinyin !== undefined && pinyin !== null
          ? String(pinyin)
          : (hz && WORD_MAP[hz] ? WORD_MAP[hz].p : "");
        const res = colorize(hz, py);
        const hHtml = res && typeof res.hanziHtml === "string" ? res.hanziHtml : esc(hz);
        const pHtml = res && typeof res.pinyinHtml === "string" ? res.pinyinHtml : esc(py);
        return {
          hanziHtml: hHtml,
          pinyinHtml: pHtml,
          tones: res && Array.isArray(res.tones) ? res.tones : [],
          toString: function () { return hHtml; },
          valueOf: function () { return hHtml; }
        };
      },
      getSrsRecord: function (hanzi) {
        const key = typeof hanzi === "string" ? hanzi.trim() : (hanzi && hanzi.h ? String(hanzi.h).trim() : "");
        const rec = key ? state.srs[key] : null;
        return rec ? Object.assign({}, rec) : null;
      },
      isMastered: function (hanzi) {
        const key = typeof hanzi === "string" ? hanzi.trim() : (hanzi && hanzi.h ? String(hanzi.h).trim() : "");
        return !!(key && state.mastered.has(key));
      },
      getProgressForLevel: getProgressForLevel,
      getRunFrontierPool: getRunFrontierPool,
      recordCombatResult: recordCombatResult,
      openWordSheet: openWordSheet,
      startWordsDrill: startWordsDrill
    };

    return {
      setLevel: function (lv, silent) { setActiveLevel(lv, silent !== false, true); },
      openDueCards: openDueCards,
      getDueCountForLevel: getDueCountForLevel,
      getProgressForLevel: getProgressForLevel,
      startWordsDrill: startWordsDrill,
      openWordSheet: openWordSheet,
      cancelPendingPopup: clearWritePopupTimer,
      refresh: function () {
        if (state.tab === "words") {
          if (wordsDirty) {
            wordsDirty = false;
            lastWordsGridSig = "";
            renderWordsControls(false);
          } else {
            const nextSig = computeWordsGridSig();
            if (nextSig !== lastWordsGridSig) {
              renderWordsGrid(false);
            }
          }
        } else if (state.tab === "cards") {
          const nextCardSig = computeCardsSig();
          if (nextCardSig !== lastCardsSig) {
            lastCardsSig = nextCardSig;
            renderCards(false);
          }
        }
      }
    };
  };
})();
