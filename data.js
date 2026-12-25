window.AFTER_SALES_DATA = {
  modelsByCategory: {
    "智能手机": [
      "星澜 Phone 15 Pro",
      "星澜 Phone 15",
      "星澜 Phone Air 2",
      "星澜 Fold X"
    ],
    "笔记本电脑": [
      "星澜 Book Pro 16",
      "星澜 Book Air 14",
      "星澜 Studio Creator 15"
    ],
    "智能家居": [
      "星澜净风空气净化器 S3",
      "星澜智扫机器人 R9",
      "星澜智能门锁 V5"
    ],
    "音频设备": [
      "星澜 Pods Pro 3",
      "星澜头戴降噪耳机 H2",
      "星澜桌面音箱 M1"
    ],
    "穿戴设备": [
      "星澜 Watch Ultra 2",
      "星澜 Watch Fit 3",
      "星澜智能手环 B7"
    ]
  },

  ticketSteps: ["已受理", "检测中", "维修/处理中", "质检回寄", "已完成"],

  seedTickets: [
    {
      id: "WO-20261220-8842",
      serviceType: "维修申请",
      category: "智能手机",
      model: "星澜 Phone 15 Pro",
      sn: "XL2025PRO8891",
      purchaseDate: "2026-03-18",
      description: "充电接口间歇性接触不良，原装线缆需调整角度才能识别快充。",
      method: "双向免邮寄修",
      contactName: "林女士",
      contactPhone: "13800138001",
      address: "",
      status: "progress",
      stepIndex: 2,
      engineer: "陈志远（高级认证工程师）",
      feeEstimate: "保修期内免费（¥0）",
      createdAt: "2026-12-20 10:15",
      eta: "预计 2026-12-26 完成质检并寄出",
      rating: 0,
      ratingComment: "",
      logs: [
        { time: "2026-12-20 10:15", msg: "工单已创建并自动指派华东中心仓受理。" },
        { time: "2026-12-20 14:40", msg: "顺丰上门取件完成，运单号 SF14829033120。" },
        { time: "2026-12-22 09:20", msg: "设备已抵达检测中心，工程师确认尾插小板氧化接触不良，符合免费保修。" },
        { time: "2026-12-24 15:05", msg: "正在更换原厂 Type-C 尾插组件并进行防水气密性复检。" }
      ]
    },
    {
      id: "WO-20261222-3109",
      serviceType: "维修申请",
      category: "笔记本电脑",
      model: "星澜 Book Pro 16",
      sn: "XL2026NB7712",
      purchaseDate: "2026-08-05",
      description: "高负载运行视频剪辑时风扇偶发异响，伴随轻微共振。",
      method: "上门取件/检修",
      contactName: "周先生",
      contactPhone: "13900139002",
      address: "上海市浦东新区张江高科技园区科苑路 88 号",
      status: "progress",
      stepIndex: 1,
      engineer: "赵明轩（PC 硬件工程师）",
      feeEstimate: "待检测确认（保内预计 ¥0）",
      createdAt: "2026-12-22 16:08",
      eta: "预计 2026-12-27 输出检测报告",
      rating: 0,
      ratingComment: "",
      logs: [
        { time: "2026-12-22 16:08", msg: "已受理上门检修申请，专员将在 2 小时内致电确认时段。" },
        { time: "2026-12-23 11:30", msg: "设备已签收并进入静音声学检测工位，等待拆机检查散热模组。" }
      ]
    },
    {
      id: "WO-20261224-5521",
      serviceType: "换货申请",
      category: "音频设备",
      model: "星澜 Pods Pro 3",
      sn: "XL2026POD1103",
      purchaseDate: "2026-12-12",
      description: "左耳降噪模式偶发轻微电流底噪，签收未满 15 天申请换新。",
      method: "到店现场快修",
      contactName: "苏先生",
      contactPhone: "13700137003",
      address: "",
      status: "done",
      stepIndex: 4,
      engineer: "王嘉宁（门店技术主管）",
      feeEstimate: "15 天质量换新（¥0）",
      createdAt: "2026-12-24 11:02",
      eta: "已于 2026-12-24 完成交付",
      rating: 5,
      ratingComment: "门店核验非常快，当场就换了全新的耳机，体验很好。",
      logs: [
        { time: "2026-12-24 11:02", msg: "用户前往杭州西湖直营服务中心办理检测。" },
        { time: "2026-12-24 11:28", msg: "复现左耳降噪底噪问题，符合 15 天性能故障换货条件。" },
        { time: "2026-12-24 11:45", msg: "已现场更换全新未拆封主机并重新激活官方保修，工单结案。" }
      ]
    }
  ],

  warrantyRecords: {
    "XL2025PRO8891": {
      sn: "XL2025PRO8891",
      category: "智能手机",
      model: "星澜 Phone 15 Pro（256GB · 远峰钛）",
      channel: "星澜官方商城",
      activatedAt: "2026-03-18",
      expireAt: "2027-03-18",
      totalDays: 365,
      remainingDays: 83,
      state: "in_warranty",
      badgeText: "官方保修期内",
      badgeClass: "done",
      carePlan: "未购置碎屏保 / 延保服务",
      rights: [
        "整机非人为性能故障免费维修",
        "双向顺丰免邮寄修服务",
        "官方直营门店免费软件升级与清洁",
        "维修更换部件自交付起另享 90 天延保"
      ]
    },
    "XL2026POD1103": {
      sn: "XL2026POD1103",
      category: "音频设备",
      model: "星澜 Pods Pro 3（云雾白）",
      channel: "授权旗舰店",
      activatedAt: "2026-12-12",
      expireAt: "2028-12-12",
      totalDays: 730,
      remainingDays: 718,
      state: "extended",
      badgeText: "Care+ 延保生效中",
      badgeClass: "pending",
      carePlan: "星澜 Care+ 两年安心服务计划",
      rights: [
        "24 个月整机官方延长保修",
        "每年 2 次意外损坏优惠换修权益",
        "电池健康度低于 80% 免费更换",
        "优先通道寄修与备用设备申请资格"
      ]
    },
    "XL2024HOME4420": {
      sn: "XL2024HOME4420",
      category: "智能家居",
      model: "星澜智扫机器人 R9",
      channel: "星澜官方商城",
      activatedAt: "2024-09-10",
      expireAt: "2025-09-10",
      totalDays: 365,
      remainingDays: 0,
      state: "expired",
      badgeText: "已过保修期",
      badgeClass: "expired",
      carePlan: "标准 1 年保修已到期",
      rights: [
        "仍可享受官方原厂配件付费维修",
        "保外维修透明一口价（检测拒绝无费用）",
        "更换后的原厂配件享受 90 天质保",
        "可随时在线预约工程师上门保养清洁"
      ]
    }
  },

  pricingCategories: ["全部", "智能手机", "笔记本电脑", "智能家居", "音频设备", "穿戴设备"],

  pricingItems: [
    { category: "智能手机", part: "OLED 原厂屏幕总成", model: "Phone 15 / 15 Pro", inWarranty: "非人为免费", outWarranty: "¥1,299", duration: "约 2 小时" },
    { category: "智能手机", part: "原厂高密度电池", model: "Phone 15 全系", inWarranty: "免费更换（<80%）", outWarranty: "¥249", duration: "约 1 小时" },
    { category: "智能手机", part: "主板组件维修/更换", model: "Phone 15 Pro", inWarranty: "非人为免费", outWarranty: "¥1,899", duration: "1–3 个工作日" },
    { category: "智能手机", part: "后盖玻璃总成", model: "Phone 15 / 15 Pro", inWarranty: "外观损不在保内", outWarranty: "¥459", duration: "约 1.5 小时" },
    { category: "笔记本电脑", part: "3.2K 雾面屏幕总成", model: "Book Pro 16", inWarranty: "非人为免费", outWarranty: "¥2,399", duration: "1–2 个工作日" },
    { category: "笔记本电脑", part: "大容量电池包", model: "Book Air 14 / Pro 16", inWarranty: "非人为免费", outWarranty: "¥499", duration: "约 2 小时" },
    { category: "笔记本电脑", part: "散热风扇与导热硅脂保养", model: "笔记本全系", inWarranty: "免费清灰/检修", outWarranty: "¥159", duration: "约 1 小时" },
    { category: "智能家居", part: "激光雷达模组", model: "智扫机器人 R9", inWarranty: "非人为免费", outWarranty: "¥389", duration: "2–3 个工作日" },
    { category: "智能家居", part: "原装复合 HEPA 滤芯", model: "空气净化器 S3", inWarranty: "耗材需自购", outWarranty: "¥199", duration: "现货直发" },
    { category: "音频设备", part: "单侧耳机更换（左/右）", model: "Pods Pro 3", inWarranty: "非人为免费", outWarranty: "¥399", duration: "现场即取" },
    { category: "音频设备", part: "无线充电盒总成", model: "Pods Pro 3", inWarranty: "非人为免费", outWarranty: "¥459", duration: "现场即取" },
    { category: "穿戴设备", part: "蓝宝石镜面与屏幕模组", model: "Watch Ultra 2", inWarranty: "非人为免费", outWarranty: "¥699", duration: "1–2 个工作日" }
  ],

  faqCategories: ["全部", "维修服务", "退换货", "保修政策", "账户与费用"],

  faqs: [
    {
      category: "维修服务",
      q: "提交在线报修后，多久会有工作人员联系或受理？",
      a: "工作日及周末 08:30–20:30 之间提交的工单，系统会在 2 小时内完成初审并短信通知受理结果。选择“双向免邮寄修”后，您可直接在工单详情页查看顺丰取件时间及运单号。"
    },
    {
      category: "维修服务",
      q: "寄修前需要准备哪些事项？设备里的数据会被清空吗？",
      a: "为保护隐私及便于完整功能测试，维修过程中可能需要恢复出厂设置。请务必提前备份照片、联系人及重要文件，退出账号绑定并解除锁屏密码，同时取下 SIM 卡、存储卡和保护壳。"
    },
    {
      category: "维修服务",
      q: "屏幕维修或更换配件后，还会影响原本的防水性能吗？",
      a: "不会。官方授权服务中心使用原厂气密性胶条与专业压合设备进行复原，并会在维修完成后执行气密性复检，确保设备符合出厂级防护标准。"
    },
    {
      category: "退换货",
      q: "7 天无理由退货需要满足什么条件？",
      a: "自实际签收之日起 7 个自然日内，产品外观无划痕损坏、功能完好、原包装箱及附件（数据线、说明书、赠品等）齐全，且未影响二次销售即可申请退货。质量问题退货无需承担运费。"
    },
    {
      category: "退换货",
      q: "收货 15 天内出现性能故障，可以直接换货吗？",
      a: "可以。经星澜官方工程师检测确认为非人为原因产生的性能故障（如无法开机、屏幕异常亮点、按键失灵等），您可选择免费更换全新同型号同规格产品或申请全额退款。"
    },
    {
      category: "保修政策",
      q: "设备的官方保修期是从什么时候开始计算的？",
      a: "联网激活类产品（手机、笔记本、穿戴等）以首次联网激活日期起算；非联网类产品以有效购机发票日期起算。若无法提供购机凭证，则按出厂日期顺延 30 天作为保修起始日。"
    },
    {
      category: "保修政策",
      q: "维修更换下来的新配件，保修期有多久？",
      a: "保修期内更换的部件随整机剩余保修期保修；若整机剩余保修期不足 90 天或已过保，付费更换后的原厂配件均单独享有自取机/签收之日起 90 天的质保服务。"
    },
    {
      category: "保修政策",
      q: "哪些情况不属于免费保修范围？",
      a: "包括但不限于：跌落碎裂、进液受潮、私自拆机维修或改装、使用非官方认证电源适配器导致损坏、超出保修期限，以及因自然损耗产生的正常外观磨损。"
    },
    {
      category: "账户与费用",
      q: "保外检测发现维修费用偏高，可以选择不修吗？要收费吗？",
      a: "可以。我们在正式更换任何付费配件前都会发送报价单征得您的确认；若您放弃维修，不会收取任何检测费或人工费，设备将按原状安全退回。"
    },
    {
      category: "账户与费用",
      q: "双向免邮寄修适用于所有地区吗？",
      a: "中国大陆地区保修期内的非人为质量故障均享受顺丰双向免邮。保外维修在部分活动期间免单程运费，具体以提交工单时页面的费用说明为准。"
    }
  ],

  cities: ["全部", "北京", "上海", "深圳", "杭州", "成都", "广州"],

  serviceCenters: [
    {
      id: "sc-bj-01",
      city: "北京",
      name: "星澜直营服务中心 · 中关村店",
      address: "海淀区中关村大街 27 号 1 层 108 室",
      hours: "每日 09:30 – 20:00",
      phone: "010-6255-9620",
      tags: ["官方直营", "现场快修", "全品类受理"],
      waitText: "当前等待约 15 分钟"
    },
    {
      id: "sc-sh-01",
      city: "上海",
      name: "星澜直营服务中心 · 静安嘉里店",
      address: "静安区南京西路 1515 号 B1 层 12 号",
      hours: "每日 10:00 – 20:30",
      phone: "021-6289-9620",
      tags: ["官方直营", "现场快修", "配件自提"],
      waitText: "当前等待约 20 分钟"
    },
    {
      id: "sc-sz-01",
      city: "深圳",
      name: "星澜授权服务中心 · 科技园店",
      address: "南山区深南大道 9688 号科技园大厦 2 层",
      hours: "周一至周日 09:00 – 19:30",
      phone: "0755-8661-9620",
      tags: ["授权中心", "笔记本快修", "企业团检"],
      waitText: "当前无需排队"
    },
    {
      id: "sc-hz-01",
      city: "杭州",
      name: "星澜直营服务中心 · 西湖湖滨店",
      address: "上城区延安路 258 号湖滨银泰 C 区 3 层",
      hours: "每日 10:00 – 20:00",
      phone: "0571-8702-9620",
      tags: ["官方直营", "现场快修", "清洁保养"],
      waitText: "当前等待约 10 分钟"
    },
    {
      id: "sc-cd-01",
      city: "成都",
      name: "星澜授权服务中心 · 春熙路店",
      address: "锦江区红星路三段 99 号银石广场 4 层 402",
      hours: "每日 09:30 – 19:30",
      phone: "028-8667-9620",
      tags: ["授权中心", "全品类受理", "配件自提"],
      waitText: "当前无需排队"
    },
    {
      id: "sc-gz-01",
      city: "广州",
      name: "星澜直营服务中心 · 天河太古店",
      address: "天河区天河路 383 号 2 层南翼服务厅",
      hours: "每日 10:00 – 20:30",
      phone: "020-3880-9620",
      tags: ["官方直营", "现场快修", "VIP 绿色通道"],
      waitText: "当前等待约 25 分钟"
    }
  ]
};
