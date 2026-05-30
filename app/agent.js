/**
 * 好友破冰 Agent — 本地规则引擎（无需 API）
 */

const RELATION = {
  best: '最好的朋友',
  close: '比较熟的朋友',
  normal: '普通朋友/同学',
  colleague: '前同事',
  other: '其他熟人',
};

const GAP = {
  months3: '几个月',
  months6: '半年左右',
  year1: '一年以上',
  years3: '三年以上',
};

const MOTIVE = {
  miss: '单纯想念、叙旧',
  saw: '看到对方动态想聊',
  meet: '同城想约见面',
  ask: '有事请教/帮忙',
  holiday: '节日/生日问候',
  repair: '闹掰/吵架后想修复关系',
};

const CHANNEL = {
  wechat: { name: '微信', maxHint: 40, casual: true },
  sms: { name: '短信', maxHint: 30, casual: false },
  email: { name: '邮件', maxHint: 80, casual: false },
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fill(template, ctx) {
  return template
    .replace(/\{name\}/g, ctx.name || '你')
    .replace(/\{memory\}/g, ctx.memory || '以前一起玩的那些日子')
    .replace(/\{city\}/g, ctx.city || '你那边')
    .replace(/\{hook\}/g, ctx.hook || '你朋友圈')
    .replace(/\{topic\}/g, ctx.topic || '那件事');
}

function buildRepair(ctx) {
  const name = ctx.name || '';
  const call = name ? name : '';
  const templates = {
    main: [
      `能再跟你说上话，我挺高兴的。这半年我也想过很多事，不想一直这样僵着。${call ? call + '，' : ''}你最近怎么样？`,
      `${call ? call + '，' : ''}上次的事我一直记着，也反思过。能再聊两句，对我来说很重要。你最近还好吗？`,
      `看到你消息愣了一下，然后挺开心的。${call ? call + '，' : ''}你最近怎么样？`,
    ],
    alt: [
      `好久没见你消息了，突然有点想你。你最近还好吗？`,
      `${call ? call + '，' : ''}不想在微信里吵第二次。你方便的时候，我们慢慢把话说开？先问你一句：最近怎么样？`,
    ],
    follow: {
      warm: '那就好。有空的话想当面/语音聊一会儿，不急着说以前的事。',
      cold: '嗯，你忙的话不用多聊。我就是想跟你说声，我还在。',
      silent: '上条不着急回，我就是想让你知道，我愿意好好说话。',
    },
  };
  return templates;
}

function buildNormal(ctx) {
  const { motive, memory, city, hook, name } = ctx;
  const call = name ? name + '，' : '';

  const byMotive = {
    miss: {
      main: [
        `${call}突然想到${memory}，一晃好久了。你最近还在${city}吗？有空的话想请你喝杯咖啡，叙叙旧。`,
        `${call}好久不见！刚想起你，最近怎么样？`,
      ],
      alt: [`${call}好久没联系了，就是想知道你最近过得好不好。`],
    },
    saw: {
      main: [`${call}看到${hook}啦，想起你了。你们最近都好吧？`],
      alt: [`${call}好久没联系，看到你动态才想起来问候一下。你最近怎么样？`],
    },
    meet: {
      main: [
        `${call}你最近还在${city}吗？我在这边，要是你方便，想约你吃个饭聊聊天。`,
      ],
      alt: [`${call}路过想起你，最近有空见面吗？不着急，你方便再说。`],
    },
    ask: {
      main: [
        `${call}好久没联系了，希望没打扰你。最近在考虑${ctx.topic || '一件事'}，想起你在这方面很有经验，想请教一下，不知你最近是否方便？不方便完全理解。`,
      ],
      alt: [],
    },
    holiday: {
      main: [
        `${call}节日快乐！希望你一切都好，有空咱们聊聊近况。`,
      ],
      alt: [
        `${call}节日问候！记得你以前提过${memory}，今年还好吗？`,
      ],
    },
    repair: [],
  };

  const pack = byMotive[motive] || byMotive.miss;
  return {
    main: pack.main,
    alt: pack.alt.length ? pack.alt : [`${call}好久没联系了，你最近怎么样？`],
    follow: {
      warm: '太好了，你方便的话咱们约个时间，我请你。',
      cold: '好呀，你忙的话改天也行，我先不占你时间。',
      silent: '上次消息可能你没看到，不着急回，就是想跟你说声问候。',
    },
  };
}

export function generate(form) {
  const ctx = {
    name: (form.name || '').trim(),
    memory: (form.memory || '').trim() || '以前那些事',
    city: (form.city || '').trim() || '你那边',
    hook: (form.hook || '').trim() || '你朋友圈',
    topic: (form.topic || '').trim() || '一件事',
  };

  const motive = form.motive || 'miss';
  const hadConflict = form.hadConflict === 'yes';
  const templates =
    hadConflict || motive === 'repair'
      ? buildRepair(ctx)
      : buildNormal({ ...ctx, motive });

  const ch = CHANNEL[form.channel] || CHANNEL.wechat;

  return {
    channel: ch.name,
    relation: RELATION[form.relation] || form.relation,
    gap: GAP[form.gap] || form.gap,
    motive: MOTIVE[motive] || motive,
    main: pick(templates.main),
    alt: templates.alt.map((t) => (typeof t === 'string' ? t : pick(t))),
    follow: templates.follow,
    tips: hadConflict || motive === 'repair' ? CONFLICT_TIPS : NORMAL_TIPS,
  };
}

const CONFLICT_TIPS = [
  '第一轮：问候 + 一句态度即可，最多一个问题',
  '旧事等对方情绪稳定后再语音/见面谈，别在微信里吵第二次',
  '避免：你终于理我了、长文复盘、逼对方立刻表态和好',
  '对方冷淡时给 3～7 天空间，最多一条轻跟进',
];

const NORMAL_TIPS = [
  '首条 40～120 字为宜，不要连发多条',
  '有一条对方好接话的点（回忆、近况、具体问题）',
  '已读未回：5～7 天后最多一条轻跟进，不要质问',
];
