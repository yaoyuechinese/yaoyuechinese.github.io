/**
 * ============================================================================
 * YAOYUE CHINESE (耀越中文) — KHO BÀI ĐỌC VĂN HÓA TRUNG HOA (TẠP CHÍ SỐ)
 * ============================================================================
 * - Lưu cục bộ để tuân thủ CSP ('self'), không tải dữ liệu từ bên thứ ba.
 * - Giáo viên có thể dễ dàng chỉnh sửa chữ Hán, Pinyin, bản dịch hoặc thay ảnh
 *   trực tiếp trong file này.
 * - Lưu ý ảnh: Các mục có isAiImage: true sẽ tự động hiển thị ghi chú
 *   "Ảnh minh họa do AI tạo — chỉ mang tính chất minh họa nghệ thuật".
 *   Khi thay bằng ảnh chụp thật, chỉ cần đổi isAiImage: false.
 */
(function () {
  window.YAOYUE_CULTURE_CATEGORIES = [
    { id: "all", icon: "🏮", vi: "Tất cả", zh: "全部" },
    { id: "cuisine", icon: "🥟", vi: "Ẩm Thực Trung Hoa", zh: "中华饮食" },
    { id: "inventions", icon: "🧭", vi: "Tứ Đại Phát Minh", zh: "四大发明" },
    { id: "literature", icon: "📚", vi: "Tứ Đại Danh Tác & Văn Học", zh: "四大名著与文学" },
    { id: "arts", icon: "🎭", vi: "Nghệ Thuật Truyền Thống", zh: "传统艺术" },
    { id: "lifestyle", icon: "🍵", vi: "Trà Đạo & Kiến Trúc Cổ", zh: "茶道与古建筑" }
  ];

  window.YAOYUE_CULTURE_ARTICLES = [
    // ==================== 1. TỨ ĐẠI PHÁT MINH (四大发明) ====================
    {
      id: "inv_paper",
      cat: "inventions",
      level: "HSK 4",
      readTimeMin: 2,
      image: "./assets/culture/inv_paper.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Phát Minh • 01",
      badgeZh: "四大发明 • 01",
      titleZh: "造纸术：让人类文明轻装远行",
      titlePinyin: "Zàozhǐshù: Ràng rénlèi wénmíng qīngzhuāng yuǎnxíng",
      titleVi: "Nghề Làm Giấy: Đưa văn minh nhân loại đi khắp thế gian",
      leadVi: "Từ thẻ tre nặng nề đến trang giấy mỏng nhẹ của Thái Luân thời Đông Hán — bước ngoặt giúp tri thức đến được với mọi người.",
      leadZh: "从沉重的竹简到东汉蔡伦改进的轻便纸张，这一发明让知识得以广泛传播。",
      paragraphs: [
        {
          zh: "在纸张发明之前，中国古人主要把文字刻在龟甲、青铜器上，或写在竹简和丝绸上。竹简非常笨重，一车书也装不了多少内容；丝绸虽然轻便，但价格昂贵，普通百姓根本用不起。",
          pinyin: "Zài zhǐzhāng fāmíng zhīqián, Zhōngguó gǔrén zhǔyào bǎ wénzì kè zài guījiǎ, qīngtóngqì shàng, huò xiě zài zhújiǎn hé sīchóu shàng. Zhújiǎn fēicháng bènzhòng, yì chē shū yě zhuāng bù liǎo duōshao nèiróng; sīchóu suīrán qīngbiàn, dàn jiàgé ángguì, pǔtōng bǎixìng gēnběn yòng bu qǐ.",
          vi: "Trước khi giấy ra đời, người Trung Quốc cổ đại chủ yếu khắc chữ trên mai rùa, đồ đồng hoặc viết lên thẻ tre và lụa. Thẻ tre vô cùng nặng nề, chở cả một xe cũng không được bao nhiêu nội dung; lụa tuy nhẹ nhưng lại quá đắt đỏ, người dân bình thường không thể dùng nổi."
        },
        {
          zh: "早在西汉时期，中国就已经出现了用麻纤维制成的早期纸张。到了公元105年的东汉，宦官蔡伦总结前人经验，利用树皮、麻头、破布和旧渔网等常见原料改进造纸工艺，造出了轻薄平滑、成本低廉的“蔡侯纸”。",
          pinyin: "Zǎo zài Xīhàn shíqī, Zhōngguó jiù yǐjīng chūxiàn le yòng má xiānwéi zhìchéng de zǎoqī zhǐzhāng. Dào le gōngyuán 105 nián de Dōnghàn, huànguān Cài Lún zǒngjié qiánrén jīngyàn, lìyòng shùpí, mátóu, pòbù hé jiù yúwǎng děng chángjiàn yuánliào gǎijìn zàozhǐ gōngyì, zào chū le qīngbáo pínghuá, chéngběn dīlián de 'Càihóuzhǐ'.",
          vi: "Ngay từ thời Tây Hán, ở Trung Quốc đã xuất hiện loại giấy sơ khai làm từ sợi gai. Đến năm 105 SCN thời Đông Hán, Thái Luân đã tổng kết kinh nghiệm đi trước, tận dụng vỏ cây, sợi gai, vải vụn và lưới đánh cá cũ để cải tiến quy trình, tạo ra loại “Thái Hầu chỉ” mỏng mịn, dễ viết và giá thành rẻ."
        },
        {
          zh: "此后，造纸术陆续传播到东亚、中亚、阿拉伯地区以及欧洲，大大降低了书籍制作成本。它不仅推动了中国古代文化与教育的繁荣，也为世界文明的交流与记录奠定了坚实基础。",
          pinyin: "Cǐhòu, zàozhǐshù lùxù chuánbō dào Dōngyà, Zhōngyà, Ālābó dìqū yǐjí Ōuzhōu, dàdà jiàngdī le shūjí zhìzuò chéngběn. Tā bùjǐn tuīdòng le Zhōngguó gǔdài wénhuà yǔ jiàoyù de fánróng, yě wèi shìjiè wénmíng de jiāoliú yǔ jìlù diàndìng le jiānshí jīchǔ.",
          vi: "Sau đó, kỹ thuật làm giấy lần lượt truyền sang Đông Á, Trung Á, thế giới Ả Rập và châu Âu, giúp giảm mạnh chi phí làm sách. Phát minh này không chỉ thúc đẩy văn hóa – giáo dục Trung Quốc cổ đại phát triển rực rỡ, mà còn đặt nền móng vững chắc cho việc lưu giữ và giao lưu văn minh nhân loại."
        }
      ],
      vocab: [
        ["造纸术", "zàozhǐshù", "kỹ thuật làm giấy"],
        ["竹简", "zhújiǎn", "thẻ tre (để viết chữ thời xưa)"],
        ["原料", "yuánliào", "nguyên liệu"],
        ["成本低廉", "chéngběn dīlián", "chi phí thấp, giá rẻ"],
        ["奠定基础", "diàndìng jīchǔ", "đặt nền móng"]
      ],
      culturalNoteVi: "Thành ngữ “学富五车” (học phú ngũ xa — kiến thức chất đầy 5 xe) bắt nguồn chính từ thời còn viết trên thẻ tre nặng nề trước khi có giấy; thường gặp trong bài đọc HSK 5–6.",
      culturalNoteZh: "成语“学富五车”正源于纸张普及前的竹简时代，是 HSK 5–6 级阅读中常见的文化高频表达。"
    },

    {
      id: "inv_printing",
      cat: "inventions",
      level: "HSK 4–5",
      readTimeMin: 2,
      image: "./assets/culture/inv_printing.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Phát Minh • 02",
      badgeZh: "四大发明 • 02",
      titleZh: "印刷术：从雕版到活字的智慧飞跃",
      titlePinyin: "Yìnshuāshù: Cóng diāobǎn dào huózì de zhìhuì fēiyuè",
      titleVi: "Kỹ Thuật In Ấn: Bước nhảy vọt từ bản khắc gỗ đến chữ rời",
      leadVi: "Kỹ thuật in khắc gỗ thời Đường và phát minh chữ rời đất nung của Tất Thăng thời Bắc Tống đã giải phóng tri thức khỏi chép tay.",
      leadZh: "唐代雕版印刷与北宋毕昇的泥活字技术，让书籍复制效率实现了历史性飞跃。",
      paragraphs: [
        {
          zh: "有了纸张以后，人们一度仍然需要靠手工抄写书籍，既耗时又容易出错。大约在唐代，雕版印刷术逐渐成熟：工匠先把整页文字反刻在木板上，刷上墨汁再铺纸印制，一下子可以印出成百上千份相同的书页。",
          pinyin: "Yǒu le zhǐzhāng yǐhòu, rénmen yídù réngrán xūyào kào shǒugōng chāoxiě shūjí, jì hàoshí yòu róngyì chūcuò. Dàyuē zài Tángdài, diāobǎn yìnshuāshù zhújiàn chéngshú: gōngjiàng xiān bǎ zhěng yè wénzì fǎnkè zài mùbǎn shàng, shuā shàng mòzhī zài pū zhǐ yìnzhì, yíxiàzi kěyǐ yìn chū chéngbǎi shàngqiān fèn xiāngtóng de shūyè.",
          vi: "Sau khi có giấy, suốt một thời gian dài con người vẫn phải chép sách bằng tay, vừa tốn công vừa dễ sai sót. Khoảng thời Đường, kỹ thuật in khắc gỗ dần hoàn thiện: nghệ nhân khắc ngược cả trang chữ lên ván gỗ, quét mực rồi áp giấy in, một lần có thể in ra hàng trăm hàng nghìn bản giống hệt nhau."
        },
        {
          zh: "不过，雕版印刷也有局限——每印一部新书都要重新雕刻大批木板，一旦刻错一字还很难修改。北宋庆历年间，平民工匠毕昇发明了泥活字印刷术：他用黏土刻出单个反字，烧硬后按文章顺序排成一版，印完还能拆开重复使用。",
          pinyin: "Búguò, diāobǎn yìnshuā yě yǒu júxiàn — měi yìn yí bù xīnshū dōu yào chóngxīn diāokè dàpī mùbǎn, yídàn kècuò yí zì hái hěn nán xiūgǎi. Běisòng Qìnglì niánjiān, píngmín gōngjiàng Bì Shēng fāmíng le níhuózì yìnshuāshù: tā yòng niántǔ kè chū dāngè fǎnzì, shāoyìng hòu àn wénzhāng shùnxù páichéng yì bǎn, yìnwán hái néng chāikāi chóngfù shǐyòng.",
          vi: "Tuy vậy, in khắc gỗ vẫn có hạn chế: mỗi khi in sách mới phải khắc lại rất nhiều ván gỗ, lỡ khắc nhầm một chữ cũng khó sửa. Vào thời Bắc Tống, người thợ bình dân Tất Thăng đã phát minh ra kỹ thuật in chữ rời bằng đất nung: ông nặn từng con chữ ngược bằng đất sét, nung cứng rồi xếp thành bản in, in xong có thể tháo ra tái sử dụng."
        },
        {
          zh: "北宋科学家沈括在《梦溪笔谈》中详细记录了毕昇的发明。后来人们又陆续发展出木活字、铜活字。活字印刷术传向世界后，让知识走向千家万户，深刻改变了人类阅读与学习的面貌。",
          pinyin: "Běisòng kēxuéjiā Shěn Kuò zài 'Mèngxī Bǐtán' zhōng xiángxì jìlù le Bì Shēng de fāmíng. Hòulái rénmen yòu lùxù fāzhǎn chū mùhuózì, tónghuózì. Huózì yìnshuāshù chuán xiàng shìjiè hòu, ràng zhīshi zǒuxiàng qiānjiā wànhù, shēnkè gǎibiàn le rénlèi yuèdú yǔ xuéxí de miànmào.",
          vi: "Nhà khoa học Bắc Tống Thẩm Quát đã ghi chép tỉ mỉ phát minh của Tất Thăng trong tác phẩm “Mộng Khê Bút Đàm”. Về sau người ta tiếp tục phát triển chữ rời bằng gỗ và bằng đồng. Khi lan truyền ra thế giới, kỹ thuật in chữ rời đã đưa tri thức đến muôn nhà, thay đổi sâu sắc diện mạo việc đọc và học của nhân loại."
        }
      ],
      vocab: [
        ["雕版印刷", "diāobǎn yìnshuā", "in khắc gỗ nguyên bản"],
        ["活字印刷术", "huózì yìnshuāshù", "kỹ thuật in chữ rời"],
        ["局限", "júxiàn", "hạn chế, giới hạn"],
        ["重复使用", "chóngfù shǐyòng", "tái sử dụng"],
        ["千家万户", "qiānjiā wànhù", "muôn nhà, khắp mọi gia đình"]
      ],
      culturalNoteVi: "Cụm từ “雕版” (bản khắc nguyên khối) và “活字” (chữ rời linh hoạt) là cặp khái niệm đối lập kinh điển hay xuất hiện trong bài đọc khoa học – lịch sử HSK 5–6.",
      culturalNoteZh: "“雕版”与“活字”体现了中国古代工匠化整为零、模块化复用的创新思维。"
    },

    {
      id: "inv_compass",
      cat: "inventions",
      level: "HSK 4–5",
      readTimeMin: 2,
      image: "./assets/culture/inv_compass.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Phát Minh • 03",
      badgeZh: "四大发明 • 03",
      titleZh: "指南针：在大海与迷雾中辨明方向",
      titlePinyin: "Zhǐnánzhēn: Zài dàhǎi yǔ míwù zhōng biànmíng fāngxiàng",
      titleVi: "La Bàn: Soi đường giữa biển khơi và sương mù",
      leadVi: "Từ chiếc muỗng nam châm “Tư Nam” thời Chiến Quốc đến kim chỉ nam giúp những chuyến hải trình vươn ra đại dương bao la.",
      leadZh: "从战国时期的“司南”到宋代航海罗盘，指南针开启了人类探索远洋的新时代。",
      paragraphs: [
        {
          zh: "早在两千多年前的战国时期，中国古人就发现天然磁石具有指示南北的特性。他们把磁石磨成勺子形状，放在光滑的铜盘上，静止时勺柄总是指向南方，这就是世界上最早的指南仪器——“司南”。",
          pinyin: "Zǎo zài liǎngqiān duō nián qián de Zhànguó shíqī, Zhōngguó gǔrén jiù fāxiàn tiānrán císhí jùyǒu zhǐshì nánběi de tèxìng. Tāmen bǎ císhí mó chéng sháozi xíngzhuàng, fàng zài guānghuá de tóngpán shàng, jìngzhǐ shí sháobǐng zǒngshì zhǐxiàng nánfāng, zhè jiùshì shìjiè shàng zuìzǎo de zhǐnán yíqì — 'Sīnán'.",
          vi: "Ngay từ hơn hai nghìn năm trước vào thời Chiến Quốc, người Trung Quốc cổ đại đã phát hiện đá nam châm tự nhiên có đặc tính chỉ hướng Nam – Bắc. Họ mài đá nam châm thành hình chiếc muỗng đặt lên đĩa đồng nhẵn bóng; khi đứng yên, cán muỗng luôn quay về hướng Nam — đó chính là dụng cụ chỉ hướng sớm nhất thế giới mang tên “Tư Nam”."
        },
        {
          zh: "到了北宋时期，人们学会了用天然磁石摩擦铁针，制造出轻巧灵敏的人工磁针，并将它与刻度盘结合制成罗盘。无论白天黑夜，哪怕遇到阴雨浓雾，船员也能依靠罗盘准确辨别航向。",
          pinyin: "Dào le Běisòng shíqī, rénmen xuéhuì le yòng tiānrán císhí mócā tiězhēn, zhìzào chū qīngqiǎo língmǐn de réngōng cízhēn, bìng jiāng tā yǔ kèdùpán jiéhé zhìchéng luópán. Wúlùn báitiān hēiyè, nǎpà yùdào yīnyǔ nóngwù, chuányuán yě néng yīkào luópán zhǔnquè biànbié hángxiàng.",
          vi: "Đến thời Bắc Tống, người ta đã biết dùng đá nam châm cọ xát kim sắt để tạo ra kim từ nhân tạo nhỏ nhẹ, nhạy bén, rồi kết hợp với đĩa chia độ thành la bàn. Bất kể ngày đêm hay mưa gió sương mù dày đặc, thủy thủ vẫn có thể dựa vào la bàn để xác định chính xác hướng đi."
        },
        {
          zh: "指南针很快被广泛应用于海上丝绸之路的远洋航行，明代郑和七下西洋也得益于精密的航海罗盘。随后，这项技术经由阿拉伯商人传入欧洲，为人类跨越大洋、认识地球全貌立下了汗马功劳。",
          pinyin: "Zhǐnánzhēn hěn kuài bèi guǎngfàn yìngyòng yú Hǎishàng Sīchóu Zhī Lù de yuǎnyáng hángxíng, Míngdài Zhèng Hé qī xià Xīyáng yě déyì yú jīngmì de hánghǎi luópán. Suíhòu, zhè xiàng jìshù jīngyóu Ālābó shāngrén chuánrù Ōuzhōu, wèi rénlèi kuàyuè dàyáng, rènshi dìqiú quánmào lìxià le hànmǎ gōngláo.",
          vi: "La bàn nhanh chóng được ứng dụng rộng rãi trên Con đường Tơ lụa trên biển; bảy chuyến hải trình viễn dương của Trịnh Hòa thời Minh cũng hưởng lợi lớn từ la bàn hàng hải tinh xảo. Sau đó, kỹ thuật này theo các thương nhân Ả Rập truyền sang châu Âu, góp công lớn giúp nhân loại vượt đại dương và hiểu rõ diện mạo Trái Đất."
        }
      ],
      vocab: [
        ["天然磁石", "tiānrán císhí", "đá nam châm tự nhiên"],
        ["司南", "Sīnán", "Tư Nam (dụng cụ chỉ nam cổ đại)"],
        ["罗盘", "luópán", "la bàn"],
        ["辨别航向", "biànbié hángxiàng", "xác định hướng đi trên biển"],
        ["得益于", "déyì yú", "nhờ có, hưởng lợi từ"]
      ],
      culturalNoteVi: "Trong tiếng Trung hiện đại, “指南” (chỉ nam) còn mở rộng nghĩa thành “cẩm nang, sổ tay hướng dẫn”, ví dụ: 旅游指南 (cẩm nang du lịch), 学习指南 (hướng dẫn học tập).",
      culturalNoteZh: "现代汉语中，“指南”常引申为“指导手册”，如“学习指南”“旅行指南”。"
    },

    {
      id: "inv_gunpowder",
      cat: "inventions",
      level: "HSK 4–5",
      readTimeMin: 2,
      image: "./assets/culture/inv_gunpowder.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Phát Minh • 04",
      badgeZh: "四大发明 • 04",
      titleZh: "火药：从古代炼丹炉到节日璀璨烟花",
      titlePinyin: "Huǒyào: Cóng gǔdài liàndānlú dào jiérì cuǐcàn yānhuā",
      titleVi: "Thuốc Súng: Từ lò luyện đan cổ đại đến pháo hoa rực rỡ ngày lễ",
      leadVi: "Bắt nguồn tình cờ từ các nhà luyện đan thời Đường, thuốc súng không chỉ tạo nên pháo hoa lễ hội mà còn mở ra ngành hóa học thực nghiệm.",
      leadZh: "源于唐代炼丹家对硝石、硫磺与木炭的反复试验，火药点亮了节庆夜空，也推动了古代科技变革。",
      paragraphs: [
        {
          zh: "火药的诞生带有几分偶然色彩。中国古代炼丹家在长期烧炼药材、探索矿物性质的过程中，无意间发现将硝石、硫磺和木炭按一定比例混合并加热，会产生剧烈的燃烧与发光反应。唐代文献中已出现关于这一配方的明确记载。",
          pinyin: "Huǒyào de dànshēng dàiyǒu jǐfēn ǒurán sècǎi. Zhōngguó gǔdài liàndānjiā zài chángqī shāoliàn yàocái, tànsuǒ kuàngwù xìngzhì de guòchéng zhōng, wúyìjiān fāxiàn jiāng xiāoshí, liúhuáng hé mùtàn àn yídìng bǐlì hùnhé bìng jiārè, huì chǎnshēng jùliè de ránshāo yǔ fāguāng fǎnyìng. Tángdài wénxiàn zhōng yǐ chūxiàn guānyú zhè yì pèifāng de míngquè jìzǎi.",
          vi: "Sự ra đời của thuốc súng mang màu sắc khá tình cờ. Trong quá trình lâu dài đun nấu dược liệu và tìm hiểu tính chất khoáng vật, các nhà luyện đan cổ đại Trung Quốc vô tình phát hiện khi trộn diêm tiêu, lưu huỳnh và than gỗ theo tỷ lệ nhất định rồi gia nhiệt sẽ tạo ra phản ứng cháy sáng dữ dội. Thư tịch thời Đường đã có ghi chép rõ ràng về công thức này."
        },
        {
          zh: "由于这种混合物最初与医药、炼丹密切相关，人们便形象地称它为“火药”。到了宋代，火药技术日趋成熟，除了用于工程开山和军事防御之外，更走进了百姓的节庆生活——璀璨夺目的烟花和驱邪纳福的爆竹由此风靡一时。",
          pinyin: "Yóuyú zhè zhǒng hùnhéwù zuìchū yǔ yīyào, liàndān mìqiè xiāngguān, rénmen biàn xíngxiàng de chēng tā wéi 'huǒyào'. Dào le Sòngdài, huǒyào jìshù rìqū chéngshú, chúle yòngyú gōngchéng kāishān hé jūnshì fángyù zhīwài, gèng zǒujìn le bǎixìng de jiéqìng shēnghuó — cuǐcàn duómù de yānhuā hé qūxié nàfú de bàozhú yóucǐ fēngmǐ yìshí.",
          vi: "Vì hỗn hợp này ban đầu gắn liền với y dược và luyện đan nên người xưa gọi hình tượng là “hỏa dược” (thuốc lửa). Sang thời Tống, kỹ thuật thuốc súng ngày càng hoàn thiện; ngoài việc phá đá mở đường và phòng thủ, nó còn bước vào đời sống lễ hội của nhân dân — pháo hoa rực rỡ và pháo nổ cầu may từ đó trở nên vô cùng phổ biến."
        },
        {
          zh: "元代以后，火药配方经由丝绸之路传往西亚和欧洲，对采矿工程、化工技术乃至世界历史进程都产生了深远影响。今天每逢春节或庆典，夜空中绽放的礼花，依然延续着这份跨越千年的东方巧思。",
          pinyin: "Yuándài yǐhòu, huǒyào pèifāng jīngyóu Sīchóu Zhī Lù chuánwǎng Xīyà hé Ōuzhōu, duì cǎikuàng gōngchéng, huàgōng jìshù nǎizhì shìjiè lìshǐ jìnchéng dōu chǎnshēng le shēnyuǎn yǐngxiǎng. Jīntiān měiféng Chūnjié huò qìngdiǎn, yèkōng zhōng zhànfàng de lǐhuā, yīrán yánxù zhe zhè fèn kuàyuè qiānnián de Dōngfāng qiǎosī.",
          vi: "Từ thời Nguyên trở đi, công thức thuốc súng theo Con đường Tơ lụa truyền sang Tây Á và châu Âu, tạo ảnh hưởng sâu rộng tới khai khoáng, hóa học và tiến trình lịch sử thế giới. Ngày nay, mỗi dịp Tết Nguyên Đán hay lễ hội lớn, những chùm pháo hoa bung nở trên bầu trời đêm vẫn tiếp nối sáng kiến nghìn năm ấy."
        }
      ],
      vocab: [
        ["火药", "huǒyào", "thuốc súng"],
        ["无意间", "wúyìjiān", "tình cờ, vô tình"],
        ["配方", "pèifāng", "công thức phối trộn"],
        ["璀璨", "cuǐcàn", "rực rỡ, lấp lánh"],
        ["爆竹", "bàozhú", "pháo nổ (truyền thống ngày Tết)"]
      ],
      culturalNoteVi: "Câu thơ nổi tiếng của Vương An Thạch thời Tống “爆竹声中一岁除” (Trong tiếng pháo nổ một năm cũ qua đi) phản ánh rõ không khí đón năm mới rộn ràng kể từ khi thuốc súng ra đời.",
      culturalNoteZh: "宋代王安石名句“爆竹声中一岁除”，生动描绘了火药爆竹融入春节民俗的热闹景象。"
    },

    // ==================== 2. TỨ ĐẠI DANH TÁC & VĂN HỌC (四大名著与文学) ====================
    {
      id: "lit_sanguo",
      cat: "literature",
      level: "HSK 4–5",
      readTimeMin: 3,
      image: "./assets/culture/lit_sanguo.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Danh Tác • 01",
      badgeZh: "四大名著 • 01",
      titleZh: "《三国演义》：风云际会中的智谋与忠义",
      titlePinyin: "'Sānguó Yǎnyì': Fēngyún jìhuì zhōng de zhìmóu yǔ zhōngyì",
      titleVi: "“Tam Quốc Diễn Nghĩa”: Trí mưu và chữ Nghĩa giữa thời phong vân",
      leadVi: "Kiệt tác tiểu thuyết lịch sử của La Quán Trung khắc họa cục diện Ngụy – Thục – Ngô cùng vô số điển cố đã đi vào lời ăn tiếng nói hằng ngày.",
      leadZh: "罗贯中创作的中国第一部长篇章回体历史演义小说，塑造了诸葛亮、关羽等家喻户晓的经典人物。",
      paragraphs: [
        {
          zh: "《三国演义》由元末明初文学家罗贯中创作，是中国古代第一部长篇章回体历史小说。全书以东汉末年至西晋初年近百年的历史为背景，讲述了魏、蜀、吴三个政权之间错综复杂的政治博弈与沙场征战。",
          pinyin: "'Sānguó Yǎnyì' yóu Yuánmò Míngchū wénxuéjiā Luó Guànzhōng chuàngzuò, shì Zhōngguó gǔdài dì-yī bù chángpiān zhānghuítǐ lìshǐ xiǎoshuō. Quánshū yǐ Dōnghàn mònián zhì Xījìn chūnián jìn bǎinián de lìshǐ wéi bèijǐng, jiǎngshù le Wèi, Shǔ, Wú sān gè zhèngquán zhījiān cuòzōng fùzá de zhèngzhì bóyì yǔ shāchǎng zhēngzhàn.",
          vi: "“Tam Quốc Diễn Nghĩa” do nhà văn cuối Nguyên đầu Minh La Quán Trung sáng tác, là bộ tiểu thuyết lịch sử chương hồi dài đầu tiên của Trung Quốc cổ đại. Tác phẩm lấy bối cảnh gần một thế kỷ từ cuối Đông Hán đến đầu Tây Tấn, kể lại những cuộc đấu trí chính trị và chiến trận phức tạp giữa ba thế lực Ngụy, Thục, Ngô."
        },
        {
          zh: "这部作品最令人着迷的地方，在于塑造了数百位性格鲜明的人物：足智多谋的诸葛亮、重情重义的关羽、求贤若渴的刘备、雄才大略的曹操……无论是“桃园三结义”“三顾茅庐”，还是以弱胜强的“赤壁之战”，都堪称中国叙事文学的典范。",
          pinyin: "Zhè bù zuòpǐn zuì lìngrén zháomí de dìfang, zàiyú sùzào le shùbǎi wèi xìnggé xiānmíng de rénwù: zúzhì duōmóu de Zhūgě Liàng, zhòngqíng zhòngyì de Guān Yǔ, qiúxián ruòkě de Liú Bèi, xióngcái dàlüè de Cáo Cāo... Wúlùn shì 'Táoyuán sān jiéyì', 'Sān gù máolú', háishi yǐ ruò shèng qiáng de 'Chìbì zhī zhàn', dōu kānchēng Zhōngguó xùshì wénxué de diǎnfàn.",
          vi: "Điểm cuốn hút nhất của tác phẩm nằm ở việc khắc họa hàng trăm nhân vật cá tính sắc nét: Gia Cát Lượng túc trí đa mưu, Quan Vũ trọng tình trọng nghĩa, Lưu Bị cầu hiền như khát, Tào Tháo hùng tài đại lược... Từ “Kết nghĩa vườn đào”, “Ba lần thăm lều cỏ” cho tới “Trận Xích Bích” lấy yếu thắng mạnh đều là mẫu mực của văn học tự sự Trung Hoa."
        },
        {
          zh: "几百年来，《三国演义》不仅深受中国和越南等东亚读者喜爱，还衍生出大量至今常用的成语与俗语，比如“草船借箭”“万事俱备，只欠东风”“三个臭皮匠，顶个诸葛亮”。读懂这些典故，能让中文表达更加地道生动。",
          pinyin: "Jǐbǎinián lái, 'Sānguó Yǎnyì' bùjǐn shēnshòu Zhōngguó hé Yuènán děng Dōngyà dúzhě xǐ'ài, hái yǎnshēng chū dàliàng zhìjīn chángyòng de chéngyǔ yǔ súyǔ, bǐrú 'Cǎochuán jièjiàn', 'Wànshì jùbèi, zhǐ qiàn dōngfēng', 'Sān gè chòupíjiàng, dǐng gè Zhūgě Liàng'. Dúdǒng zhèxiē diǎngù, néng ràng Zhōngwén biǎodá gèngjiā dìdao shēngdòng.",
          vi: "Suốt hàng trăm năm, “Tam Quốc Diễn Nghĩa” không chỉ được độc giả Trung Quốc, Việt Nam và Đông Á yêu mến, mà còn tạo ra vô số thành ngữ, tục ngữ dùng tới tận ngày nay như “Thuyền cỏ mượn tên”, “Vạn sự sẵn sàng, chỉ thiếu gió đông”, “Ba anh thợ da bằng một Gia Cát Lượng”. Hiểu những điển cố này giúp bạn diễn đạt tiếng Trung tự nhiên và sinh động hơn nhiều."
        }
      ],
      vocab: [
        ["章回体", "zhānghuítǐ", "thể chương hồi (tiểu thuyết cổ điển)"],
        ["足智多谋", "zúzhì duōmóu", "túc trí đa mưu, nhiều mưu kế"],
        ["三顾茅庐", "sān gù máolú", "ba lần thăm lều cỏ (chân thành mời người tài)"],
        ["典故", "diǎngù", "điển cố, điển tích"],
        ["衍生", "yǎnshēng", "phát sinh, sản sinh ra"]
      ],
      culturalNoteVi: "Cần phân biệt “lịch sử chính sử” (《三国志》của Trần Thọ) với “tiểu thuyết diễn nghĩa” (《三国演义》của La Quán Trung) — người Trung Quốc thường nhận xét sách là “七分实事，三分虚构” (7 phần lịch sử, 3 phần hư cấu nghệ thuật).",
      culturalNoteZh: "阅读时可区分史书《三国志》与小说《三国演义》，学界常言其“七实三虚”。"
    },

    {
      id: "lit_shuihu",
      cat: "literature",
      level: "HSK 4–5",
      readTimeMin: 2,
      image: "./assets/culture/lit_shuihu.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Danh Tác • 02",
      badgeZh: "四大名著 • 02",
      titleZh: "《水浒传》：梁山泊里的侠肝义胆与白话魅力",
      titlePinyin: "'Shuǐhǔzhuàn': Liángshānpō lǐ de xiágān yìdǎn yǔ báihuà mèilì",
      titleVi: "“Thủy Hử”: Tinh thần trượng nghĩa Lương Sơn Bạc & sức sống bạch thoại",
      leadVi: "Bức tranh sinh động về 108 vị hảo hán Lương Sơn Bạc — mốc son của văn học bạch thoại dân gian Trung Quốc.",
      leadZh: "施耐庵以鲜活流畅的白话文，写活了北宋末年一百单八位好汉的悲欢离合与侠义精神。",
      paragraphs: [
        {
          zh: "《水浒传》一般认为由元末明初作家施耐庵在民间说书故事的基础上整理创作而成，描写了北宋末年一百零八位性格迥异的人物在山东梁山泊聚义的传奇故事。书中最核心的精神底色，是一个“义”字。",
          pinyin: "'Shuǐhǔzhuàn' yìbān rènwéi yóu Yuánmò Míngchū zuòjiā Shī Nài'ān zài mínjiān shuōshū gùshi de jīchǔ shàng zhěnglǐ chuàngzuò érchéng, miáoxiě le Běisòng mònián yìbǎi líng bā wèi xìnggé jiǒngyì de rénwù zài Shāndōng Liángshānpō jùyì de chuánqí gùshi. Shū zhōng zuì héxīn de jīngshén dǐsè, shì yí gè 'yì' zì.",
          vi: "“Thủy Hử” thường được cho là do tác giả cuối Nguyên đầu Minh Thi Nại Am biên soạn dựa trên các tích truyện kể dân gian, miêu tả câu chuyện kỳ tích 108 nhân vật tính cách khác biệt tụ nghĩa tại Lương Sơn Bạc (Sơn Đông) cuối thời Bắc Tống. Mạch tinh thần cốt lõi xuyên suốt tác phẩm là chữ “Nghĩa”."
        },
        {
          zh: "与偏重书面语的历史小说不同，《水浒传》大量运用生动传神的北方民间白话，将市井烟火气描绘得淋漓尽致。“武松打虎”“鲁智深倒拔垂杨柳”“林冲风雪山神庙”等经典桥段节奏紧凑、画面感极强，读起来仿佛身临其境。",
          pinyin: "Yǔ piānzhòng shūmiànyǔ de lìshǐ xiǎoshuō bùtóng, 'Shuǐhǔzhuàn' dàliàng yùnyòng shēngdòng chuánshén de běifāng mínjiān báihuà, jiāng shìjǐng yānhuǒqì miáohuì de línlí jìnzhì. 'Wǔ Sōng dǎ hǔ', 'Lǔ Zhìshēn dàobá chuíyángliǔ', 'Lín Chōng fēngxuě shānshénmiào' děng jīngdiǎn qiáoduàn jiézòu jǐncòu, huàmiàngǎn jíqiáng, dú qǐlái fǎngfú shēnlín qíjìng.",
          vi: "Khác với tiểu thuyết lịch sử thiên về văn viết trang trọng, “Thủy Hử” vận dụng phong phú ngôn ngữ bạch thoại dân gian phương Bắc cực kỳ sống động, tái hiện trọn vẹn hơi thở đời thường. Những trích đoạn kinh điển như “Võ Tòng đánh hổ”, “Lỗ Trí Thâm nhổ bật cây liễu”, “Lâm Xung đêm tuyết miếu Sơn Thần” có tiết tấu dồn dập và giàu hình ảnh như đang hiện ra trước mắt."
        },
        {
          zh: "作品通过讲述这些普通军官、渔民、商贩与手艺人的命运起伏，反映了古代社会底层百姓对公平、尊严与互助的朴素向往。它开创了中国古代英雄传奇小说的先河，在白话文学史上占有举足轻重的地位。",
          pinyin: "Zuòpǐn tōngguò jiǎngshù zhèxiē pǔtōng jūnguān, yúmín, shāngfàn yǔ shǒuyìrén de mìngyùn qǐfú, fǎnyìng le gǔdài shèhuì dǐcéng bǎixìng duì gōngpíng, zūnyán yǔ hùzhù de pǔsù xiàngwǎng. Tā kāichuàng le Zhōngguó gǔdài yīngxióng chuánqí xiǎoshuō de xiānhé, zài báihuà wénxuéshǐ shàng zhànyǒu jǔzú qīngzhòng de dìwèi.",
          vi: "Qua số phận thăng trầm của những võ quan bình thường, ngư dân, tiểu thương và thợ thủ công, tác phẩm phản ánh khát vọng mộc mạc về công bằng, phẩm giá và tương trợ của người dân xưa. Sách mở đầu dòng tiểu thuyết anh hùng truyền kỳ và giữ vị trí trọng yếu trong lịch sử văn học bạch thoại Trung Quốc."
        }
      ],
      vocab: [
        ["白话", "báihuà", "văn bạch thoại (gần với khẩu ngữ)"],
        ["性格迥异", "xìnggé jiǒngyì", "tính cách khác biệt hoàn toàn"],
        ["市井", "shìjǐng", "chợ búa, đời sống bình dân đô thị"],
        ["身临其境", "shēnlín qíjìng", "như trực tiếp có mặt trong khung cảnh đó"],
        ["举足轻重", "jǔzú qīngzhòng", "có vai trò cực kỳ quan trọng"]
      ],
      culturalNoteVi: "Nhiều khẩu ngữ giàu sức gợi trong tiếng Trung hiện đại như “好汉” (hảo hán), “不打不相识” (không đánh không quen biết) đều gắn liền với văn hóa Thủy Hử.",
      culturalNoteZh: "“不打不相识”“路见不平，拔刀相助”等熟语在汉语日常交流中依然极具生命力。"
    },

    {
      id: "lit_xiyou",
      cat: "literature",
      level: "HSK 4",
      readTimeMin: 2,
      image: "./assets/culture/lit_xiyou.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Danh Tác • 03",
      badgeZh: "四大名著 • 03",
      titleZh: "《西游记》：奇幻想象与不屈的成长之路",
      titlePinyin: "'Xīyóujì': Qíhuàn xiǎngxiàng yǔ bùqū de chéngzhǎng zhī lù",
      titleVi: "“Tây Du Ký”: Trí tưởng tượng kỳ ảo và hành trình trưởng thành bền bỉ",
      leadVi: "Từ chuyến hành hương có thật của cao tăng Huyền Trang, Ngô Thừa Ân dệt nên thế giới thần thoại sống động với bốn thầy trò Đường Tăng.",
      leadZh: "明代吴承恩以玄奘取经为蓝本，用天马行空的想象力写就了跨越年龄与国界的奇幻经典。",
      paragraphs: [
        {
          zh: "《西游记》是明代作家吴承恩创作的神魔小说，以唐代高僧玄奘历经艰险前往古印度求取佛经的真实事迹为原型。经过艺术加工，书中塑造了唐僧、孙悟空、猪八戒和沙僧师徒四人西行取经、历经九九八十一难的精彩故事。",
          pinyin: "'Xīyóujì' shì Míngdài zuòjiā Wú Chéng'ēn chuàngzuò de shénmó xiǎoshuō, yǐ Tángdài gāosēng Xuánzàng lìjīng jiānxiǎn qiánwǎng gǔ Yìndù qiúqǔ Fójīng de zhēnshí shìjì wéi yuánxíng. Jīngguò yìshù jiāgōng, shū zhōng sùzào le Tángsēng, Sūn Wùkōng, Zhū Bājiè hé Shāsēng shītú sìrén xīxíng qǔjīng, lìjīng jiǔjiǔ bāshíyī nàn de jīngcǎi gùshi.",
          vi: "“Tây Du Ký” là bộ tiểu thuyết thần ma của tác giả thời Minh Ngô Thừa Ân, lấy nguyên mẫu từ hành trình có thật đầy gian truân của cao tăng Huyền Trang thời Đường sang cổ Ấn Độ thỉnh kinh. Qua sáng tạo nghệ thuật, tác phẩm dựng nên câu chuyện bốn thầy trò Đường Tăng, Tôn Ngộ Không, Trư Bát Giới và Sa Tăng vượt qua 81 kiếp nạn."
        },
        {
          zh: "在这支取经团队中，每个人既有闪光点也有小缺点：孙悟空神通广大、敢于反抗，但起初性情急躁；猪八戒虽然贪吃爱偷懒，却幽默率真；沙僧忠诚踏实；唐僧慈悲坚定。正是彼此磨合与协作，他们才最终克服重重考验。",
          pinyin: "Zài zhè zhī qǔjīng tuánduì zhōng, měi gè rén jì yǒu shǎnguāngdiǎn yě yǒu xiǎo quēdiǎn: Sūn Wùkōng shéntōng guǎngdà, gǎnyú fǎnkàng, dàn qǐchū xìngqíng jízào; Zhū Bājiè suīrán tānchī ài tōulǎn, què yōumò shuàizhēn; Shāsēng zhōngchéng tāshi; Tángsēng cíbēi jiāndìng. Zhèngshì bǐcǐ móhé yǔ xiézuò, tāmen cái zuìzhōng kèfú chóngchóng kǎoyàn.",
          vi: "Trong đội ngũ thỉnh kinh ấy, mỗi người vừa có điểm sáng vừa có khuyết điểm nhỏ: Tôn Ngộ Không thần thông quảng đại, dám đứng lên đấu tranh nhưng thuở đầu nóng nảy; Trư Bát Giới tuy ham ăn lười biếng nhưng hài hước chân thật; Sa Tăng trung thành cần mẫn; Đường Tăng từ bi kiên định. Chính sự gắn kết và phối hợp giúp họ vượt qua muôn vàn thử thách."
        },
        {
          zh: "如今，《西游记》早已超越小说本身，成为影视、动画、戏曲乃至现代游戏取之不尽的灵感源泉。对许多读者来说，取经之路不仅是一场奇幻冒险，更象征着面对困难时坚持初心、不断自我修行的成长历程。",
          pinyin: "Rújīn, 'Xīyóujì' zǎoyǐ chāoyuè xiǎoshuō běnshēn, chéngwéi yǐngshì, dònghuà, xìqǔ nǎizhì xiàndài yóuxì qǔzhī bú jìn de línggǎn yuánquán. Duì xǔduō dúzhě láishuō, qǔjīng zhī lù bùjǐn shì yì chǎng qíhuàn màoxiǎn, gèng xiàngzhēng zhe miànduì kùnnan shí jiānchí chūxīn, búduàn zìwǒ xiūxíng de chéngzhǎng lìchéng.",
          vi: "Ngày nay, “Tây Du Ký” đã vượt xa khuôn khổ một cuốn tiểu thuyết, trở thành nguồn cảm hứng bất tận cho điện ảnh, hoạt hình, sân khấu và cả trò chơi hiện đại. Với nhiều độc giả, con đường thỉnh kinh không chỉ là chuyến phiêu lưu kỳ ảo mà còn tượng trưng cho hành trình giữ vững mục tiêu ban đầu và rèn luyện bản thân trước khó khăn."
        }
      ],
      vocab: [
        ["原型", "yuánxíng", "nguyên mẫu"],
        ["神通广大", "shéntōng guǎngdà", "thần thông quảng đại, tài năng phi thường"],
        ["磨合", "móhé", "hòa hợp dần, phối hợp ăn ý qua thời gian"],
        ["灵感源泉", "línggǎn yuánquán", "nguồn cảm hứng"],
        ["初心", "chūxīn", "tâm nguyện / mục tiêu ban đầu"]
      ],
      culturalNoteVi: "Trong tiếng Trung hiện đại, người ta hay dùng “取经” (thỉnh kinh) với nghĩa bóng là “đi học hỏi kinh nghiệm quý báu từ nơi khác”, ví dụ: 向优秀团队取经.",
      culturalNoteZh: "“取经”在现代汉语中常用来比喻虚心向他人学习先进经验。"
    },

    {
      id: "lit_honglou",
      cat: "literature",
      level: "HSK 5–6",
      readTimeMin: 3,
      image: "./assets/culture/lit_honglou.jpg",
      isAiImage: true,
      badgeVi: "Tứ Đại Danh Tác • 04",
      badgeZh: "四大名著 • 04",
      titleZh: "《红楼梦》：古典小说的巅峰与文化百科",
      titlePinyin: "'Hónglóumèng': Gǔdiǎn xiǎoshuō de diānfēng yǔ wénhuà bǎikē",
      titleVi: "“Hồng Lâu Mộng”: Đỉnh cao tiểu thuyết cổ điển & bách khoa văn hóa",
      leadVi: "Không chỉ là khúc bi ca tình yêu của Giả Bảo Ngọc – Lâm Đại Ngọc, tác phẩm của Tào Tuyết Cần còn là kho tư liệu sống về kiến trúc, trà đạo, ẩm thực và thi từ.",
      leadZh: "清代曹雪芹倾注心血写成的《红楼梦》，以细腻笔触展现贵族家族兴衰，被誉为中国古典小说最高峰。",
      paragraphs: [
        {
          zh: "《红楼梦》创作于清代乾隆年间，前八十回由曹雪芹倾注毕生心血写成，后四十回一般认为经由高鹗等人续补整理。全书以贾、史、王、薛四大家族的由盛转衰为脉络，重点刻画了贾宝玉、林黛玉、薛宝钗等青年男女的情感纠葛与命运悲剧。",
          pinyin: "'Hónglóumèng' chuàngzuò yú Qīngdài Qiánlóng niánjiān, qián bāshí huí yóu Cáo Xuěqín qīngzhù bìshēng xīnxuè xiěchéng, hòu sìshí huí yìbān rènwéi jīngyóu Gāo È děng rén xùbǔ zhěnglǐ. Quánshū yǐ Jiǎ, Shǐ, Wáng, Xuē sì dà jiāzú de yóushèng zhuǎnshuāi wéi màiluò, zhòngdiǎn kèhuà le Jiǎ Bǎoyù, Lín Dàiyù, Xuē Bǎochāi děng qīngnián nánnǚ de qínggǎn jiūgé yǔ mìngyùn bēijù.",
          vi: "“Hồng Lâu Mộng” ra đời vào thời Càn Long nhà Thanh; 80 hồi đầu do Tào Tuyết Cần dồn trọn tâm huyết cả đời viết nên, 40 hồi sau thường được cho là do Cao Ngạc chỉnh lý bổ sung. Lấy mạch thịnh rồi suy của tứ đại gia tộc Giả – Sử – Vương – Tiết, tác phẩm tập trung khắc họa mối tình và bi kịch số phận của Giả Bảo Ngọc, Lâm Đại Ngọc, Tiết Bảo Thoa."
        },
        {
          zh: "《红楼梦》之所以被誉为“中国封建社会的百科全书”，不仅因为人物心理描写细腻入微，更因为书中融汇了极其丰富的传统文化细节：从大观园的园林建筑、精美讲究的茶饮菜肴，到中医养生、戏曲礼仪与即兴诗词，无一不考究生动。",
          pinyin: "'Hónglóumèng' zhī suǒyǐ bèi yùwéi 'Zhōngguó fēngjiàn shèhuì de bǎikē quánshū', bùjǐn yīnwèi rénwù xīnlǐ miáoxiě xìnì rùwēi, gèng yīnwèi shū zhōng rónghuì le jíqí fēngfù de chuántǒng wénhuà xìjié: cóng Dàguānyuán de yuánlín jiànzhù, jīngměi jiǎngjiu de cháyǐn càiyáo, dào Zhōngyī yǎngshēng, xìqǔ lǐyí yǔ jíxìng shīcí, wú yī bù kǎojiū shēngdòng.",
          vi: "“Hồng Lâu Mộng” được tôn vinh là “bách khoa toàn thư về xã hội phong kiến Trung Quốc” không chỉ nhờ nghệ thuật miêu tả tâm lý tinh tế đến từng rung động nhỏ, mà còn vì quy tụ kho tàng văn hóa truyền thống đồ sộ: từ kiến trúc lâm viên Đại Quan Viên, ẩm thực – trà đạo cầu kỳ cho đến Đông y dưỡng sinh, lễ nghi, hí khúc và thi từ ứng tác."
        },
        {
          zh: "正因内涵深厚，围绕这部作品甚至形成了一门专门的学问——“红学”。无论处于人生的哪个阶段重读《红楼梦》，读者往往都能在繁华与落寞的对照之中，体会到对生命、人情与美的深沉思考。",
          pinyin: "Zhèng yīn nèihán shēnhòu, wéirào zhè bù zuòpǐn shènzhì xíngchéng le yì mén zhuānmén de xuéwen — 'Hóngxué'. Wúlùn chǔyú rénshēng de nǎge jiēduàn chóngdú 'Hónglóumèng', dúzhě wǎngwǎng dōu néng zài fánhuá yǔ luòmò de duìzhào zhīzhōng, tǐhuì dào duì shēngmìng, rénqíng yǔ měi de shēnchén sīkǎo.",
          vi: "Chính nhờ chiều sâu ấy, xoay quanh tác phẩm này thậm chí hình thành hẳn một chuyên ngành nghiên cứu riêng gọi là “Hồng học”. Dù đọc lại “Hồng Lâu Mộng” ở bất kỳ giai đoạn nào của cuộc đời, người đọc vẫn luôn cảm nhận được những suy tư sâu lắng về nhân sinh, tình người và cái đẹp giữa phồn hoa và tàn phai."
        }
      ],
      vocab: [
        ["由盛转衰", "yóushèng zhuǎnshuāi", "từ thịnh chuyển sang suy"],
        ["百科全书", "bǎikē quánshū", "bách khoa toàn thư"],
        ["细腻入微", "xìnì rùwēi", "tinh tế tỉ mỉ đến từng chi tiết nhỏ"],
        ["考究", "kǎojiu", "cầu kỳ, trau chuốt, tinh xảo"],
        ["红学", "Hóngxué", "Hồng học (ngành nghiên cứu Hồng Lâu Mộng)"]
      ],
      culturalNoteVi: "Cụm từ “刘姥姥进大观园” (Lưu Lão Lão vào Đại Quan Viên) được người Trung Quốc dùng rất phổ biến để ví người lần đầu bước vào một nơi mới mẻ, rộng lớn và cái gì cũng thấy lạ lẫm.",
      culturalNoteZh: "歇后语“刘姥姥进大观园——眼花缭乱”在汉语口语与阅读中出现频率很高。"
    },

    {
      id: "lit_tangsong",
      cat: "literature",
      level: "HSK 5",
      readTimeMin: 2,
      image: "./assets/culture/lit_tangsong.jpg",
      isAiImage: true,
      badgeVi: "Văn Học Cổ Điển • 05",
      badgeZh: "古典文学 • 05",
      titleZh: "唐诗宋词：刻在汉语基因里的韵律之美",
      titlePinyin: "Tángshī Sòngcí: Kè zài Hànyǔ jīyīn lǐ de yùnlǜ zhī měi",
      titleVi: "Thơ Đường & Từ Tống: Vẻ đẹp âm vận khắc sâu trong tiếng Hán",
      leadVi: "Một bên là khí phách khoáng đạt thời Thịnh Đường, một bên là cung bậc tinh tế của nhạc từ thời Tống — hai đỉnh cao song hành của thi ca Trung Hoa.",
      leadZh: "“唐诗主情，宋词主韵”，从李白、杜甫到苏轼、李清照，古典诗词至今仍是汉语表达的审美底色。",
      paragraphs: [
        {
          zh: "如果说四大名著代表了中国古代叙事文学的高峰，那么唐诗与宋词则是抒情文学的双璧。唐代经济繁荣、文化开放，诗歌创作空前兴盛，单是清代编纂的《全唐诗》就收录了近五万首作品。",
          pinyin: "Rúguǒ shuō Sì Dà Míngzhù dàibiǎo le Zhōngguó gǔdài xùshì wénxué de gāofēng, nàme Tángshī yǔ Sòngcí zé shì shūqíng wénxué de shuāngbì. Tángdài jīngjì fánróng, wénhuà kāifàng, shīgē chuàngzuò kōngqián xīngshèng, dān shì Qīngdài biānzuǎn de 'Quán Tángshī' jiù shōulù le jìn wǔwàn shǒu zuòpǐn.",
          vi: "Nếu Tứ đại danh tác đại diện cho đỉnh cao văn học tự sự cổ đại, thì thơ Đường và từ Tống chính là hai viên ngọc song hành của văn học trữ tình. Thời Đường kinh tế hưng thịnh, văn hóa cởi mở, sáng tác thơ phát triển rực rỡ chưa từng có; riêng bộ “Toàn Đường Thi” biên soạn thời Thanh đã thu thập gần 5 vạn bài."
        },
        {
          zh: "唐诗中名家辈出：浪漫洒脱的“诗仙”李白常以明月、江河寄托豪情；沉郁顿挫的“诗圣”杜甫则深情关注民生疾苦；白居易的诗通俗流畅，连老人和孩童也能听懂。无论是绝句还是律诗，短短二十至五十六字便能勾勒出辽阔意境。",
          pinyin: "Tángshī zhōng míngjiā bèichū: làngmàn sǎtuō de 'Shīxiān' Lǐ Bái cháng yǐ míngyuè, jiānghé jìtuō háoqíng; chényù dùncuò de 'Shīshèng' Dù Fǔ zé shēnqíng guānzhù mínshēng jíkǔ; Bái Jūyì de shī tōngsú liúchàng, lián lǎorén hé háitóng yě néng tīngdǒng. Wúlùn shì juéjù háishi lǜshī, duǎnduǎn èrshí zhì wǔshíliù zì biàn néng gōulè chū liáokuò yìjìng.",
          vi: "Thơ Đường xuất hiện lớp lớp danh gia: “Thi Tiên” Lý Bạch phóng khoáng lãng mạn thường gửi gắm hào khí qua vầng trăng, dòng sông; “Thi Thánh” Đỗ Phủ trầm hùng sâu lắng luôn đau đáu nỗi khổ nhân dân; thơ Bạch Cư Dị bình dị mượt mà đến người già trẻ nhỏ đều hiểu. Dù tuyệt cú hay luật thi, chỉ 20 đến 56 chữ đã mở ra ý cảnh mênh mông."
        },
        {
          zh: "到了宋代，配合音乐演唱的“词”成为时代新宠。宋词句式长短错落，富于音乐感，主要分为两大风格：以苏轼、辛弃疾为代表的豪放派气势恢宏；以李清照、柳永为代表的婉约派细腻柔美。如今，诸如“但愿人长久，千里共婵娟”等名句，依然在佳节与日常祝福中被反复吟诵。",
          pinyin: "Dào le Sòngdài, pèihé yīnyuè yǎnchàng de 'cí' chéngwéi shídài xīnchǒng. Sòngcí jùshì chángduǎn cuòluò, fùyú yīnyuègǎn, zhǔyào fēnwéi liǎng dà fēnggé: yǐ Sū Shì, Xīn Qìjí wéi dàibiǎo de háofàngpài qìshì huīhóng; yǐ Lǐ Qīngzhào, Liǔ Yǒng wéi dàibiǎo de wǎnyuēpài xìnì róuměi. Rújīn, zhūrú 'Dànyuàn rén chángjiǔ, qiānlǐ gòng chánjuān' děng míngjù, yīrán zài jiājié yǔ rìcháng zhùfú zhōng bèi fǎnfù yínsòng.",
          vi: "Sang thời Tống, thể “Từ” kết hợp cùng âm nhạc để hát trở thành ngôi sao mới của thời đại. Từ Tống có câu dài ngắn xen kẽ, giàu nhạc tính, chia thành hai phong cách lớn: phái Hào phóng (Tô Thức, Tân Khí Tật) khí thế hùng tráng và phái Uyển ước (Lý Thanh Chiếu, Liễu Vĩnh) tinh tế dịu êm. Đến nay, những câu như “Đãn nguyện nhân trường cửu, thiên lý cộng thiền quyên” vẫn luôn được ngâm vang mỗi dịp lễ đoàn viên."
        }
      ],
      vocab: [
        ["抒情", "shūqíng", "trữ tình, bộc lộ cảm xúc"],
        ["意境", "yìjìng", "ý cảnh (không gian nghệ thuật & cảm xúc hòa quyện)"],
        ["豪放派", "háofàngpài", "phái Hào phóng (từ Tống)"],
        ["婉约派", "wǎnyuēpài", "phái Uyển ước (từ Tống)"],
        ["吟诵", "yínsòng", "ngâm nga, đọc diễn cảm thơ văn"]
      ],
      culturalNoteVi: "Khi học HSK 5–6 hoặc giao tiếp văn nhã, biết 3–5 câu thơ Đường – từ Tống quen thuộc (như 《静夜思》 của Lý Bạch hay 《水调歌头》 của Tô Thức) giúp hiểu ngay nhiều câu chúc Tết, Trung Thu của người bản xứ.",
      culturalNoteZh: "记住几首经典唐诗宋词名句，能显著提升中秋、春节等文化语境下的阅读理解力。"
    },

    // ==================== 3. NGHỆ THUẬT TRUYỀN THỐNG (传统艺术) ====================
    {
      id: "art_peking_opera",
      cat: "arts",
      level: "HSK 4–5",
      readTimeMin: 3,
      image: "./assets/culture/art_peking_opera.jpg",
      isAiImage: true,
      badgeVi: "Nghệ Thuật Truyền Thống • 01",
      badgeZh: "传统艺术 • 01",
      titleZh: "京剧：一方舞台上的东方“国粹”",
      titlePinyin: "Jīngjù: Yìfāng wǔtái shàng de Dōngfāng 'guócuì'",
      titleVi: "Kinh Kịch: “Quốc túy” phương Đông trên một góc sân khấu",
      leadVi: "Chỉ với một chiếc bàn, hai chiếc ghế cùng bốn kỹ năng Xướng – Niệm – Tác – Đả và nghệ thuật vẽ mặt, Kinh kịch biến hóa nên cả thiên quân vạn mã.",
      leadZh: "融汇“唱念做打”与五彩脸谱的京剧，被列为人类非物质文化遗产，是中国戏曲艺术的集大成者。",
      paragraphs: [
        {
          zh: "京剧形成于清代乾隆末年至道光年间。最初，来自安徽的“四大徽班”进京演出，广泛吸收了昆曲、汉剧、秦腔等地方戏曲的精华，在北京逐渐融合定型。因其艺术水准极高、流传最广，京剧被誉为中国的“国粹”，并于2010年列入联合国教科文组织人类非物质文化遗产代表作名录。",
          pinyin: "Jīngjù xíngchéng yú Qīngdài Qiánlóng mònián zhì Dàoguāng niánjiān. Zuìchū, láizì Ānhuī de 'Sì Dà Huībān' jìnjīng yǎnchū, guǎngfàn xīshōu le Kūnqǔ, Hànjù, Qínqiāng děng dìfāng xìqǔ de jīnghuá, zài Běijīng zhújiàn rónghé dìngxíng. Yīn qí yìshù shuǐzhǔn jí gāo, liúchuán zuì guǎng, Jīngjù bèi yùwéi Zhōngguó de 'guócuì', bìng yú 2010 nián lièrù Liánhéguó Jiàokēwén Zǔzhī Rénlèi Fēiwùzhì Wénhuà Yíchǎn Dàibiǎozuò Mínglù.",
          vi: "Kinh kịch hình thành từ cuối thời Càn Long đến thời Đạo Quang nhà Thanh. Ban đầu, “Tứ đại Huy ban” từ An Huy vào Bắc Kinh biểu diễn, tiếp thu rộng rãi tinh hoa của Côn khúc, Hán kịch, Tần xoang rồi hòa quyện định hình tại kinh đô. Nhờ trình độ nghệ thuật đỉnh cao, Kinh kịch được tôn là “Quốc túy” Trung Hoa và năm 2010 được UNESCO ghi danh Di sản văn hóa phi vật thể đại diện của nhân loại."
        },
        {
          zh: "京剧的表演体系十分严谨。角色按性别、年龄和性格分为“生、旦、净、丑”四大行当；演员则要精通“唱（歌唱）、念（念白）、做（表演）、打（武打）”四项基本功。更妙的是，舞台上往往极少布景，演员手握马鞭就代表策马奔腾，手摇船桨便仿佛行舟江上，留给观众无限想象空间。",
          pinyin: "Jīngjù de biǎoyǎn tǐxì shífēn yánjǐn. Juésè àn xìngbié, niánlíng hé xìnggé fēnwéi 'shēng, dàn, jìng, chǒu' sì dà hángdang; yǎnyuán zé yào jīngtōng 'chàng (gēchàng), niàn (niànbái), zuò (biǎoyǎn), dǎ (wǔdǎ)' sì xiàng jīběngōng. Gèng miào de shì, wǔtái shàng wǎngwǎng jíshǎo bùjǐng, yǎnyuán shǒuwò mǎbiān jiù dàibiǎo cèmǎ bēnténg, shǒuyáo chuánjiǎng biàn fǎngfú xíngzhōu jiāngshàng, liú gěi guānzhòng wúxiàn xiǎngxiàng kōngjiān.",
          vi: "Hệ thống biểu diễn Kinh kịch vô cùng chặt chẽ. Nhân vật chia theo giới tính, tuổi tác, tính cách thành bốn nhóm “Sinh – Đán – Tịnh – Sửu”; diễn viên phải tinh thông bốn công pháp “Xướng (hát), Niệm (thoại), Tác (động tác biểu cảm), Đả (võ thuật)”. Điều kỳ diệu là sân khấu hầu như tối giản bối cảnh: cầm roi ngựa là đang phi ngựa, khua mái chèo là đang đi thuyền trên sông, mở ra không gian tưởng tượng vô hạn."
        },
        {
          zh: "提到京剧，人们首先想到的往往是色彩斑斓的“脸谱”。脸谱并非随意化妆，而是用颜色暗示人物品格：红脸象征忠勇侠义（如关羽），黑脸代表刚正不阿（如包拯），白脸多表现奸诈多疑（如曹操）。看懂脸谱，也就握住了欣赏京剧的第一把钥匙。",
          pinyin: "Tídào Jīngjù, rénmen shǒuxiān xiǎngdào de wǎngwǎng shì sècǎi bānlán de 'liǎnpǔ'. Liǎnpǔ bìngfēi suíyì huàzhuāng, ér shì yòng yánsè ànshì rénwù pǐngé: hóngliǎn xiàngzhēng zhōngyǒng xiáyì (rú Guān Yǔ), hēiliǎn dàibiǎo gāngzhèng bù ē (rú Bāo Zhěng), báiliǎn duō biǎoxiàn jiānzhà duōyí (rú Cáo Cāo). Kàndǒng liǎnpǔ, yě jiù wòzhù le xīnshǎng Jīngjù de dì-yī bǎ yàoshi.",
          vi: "Nhắc đến Kinh kịch, ấn tượng đầu tiên thường là nghệ thuật vẽ mặt “Liển phổ” rực rỡ sắc màu. Vẽ mặt không hề ngẫu hứng mà dùng màu sắc gợi tả phẩm chất nhân vật: mặt đỏ tượng trưng trung dũng (như Quan Vũ), mặt đen đại diện cương trực liêm chính (như Bao Chửng), mặt trắng thường chỉ kẻ đa nghi mưu mô (như Tào Tháo). Hiểu được mặt nạ màu sắc là nắm chiếc chìa khóa đầu tiên để thưởng thức Kinh kịch."
        }
      ],
      vocab: [
        ["国粹", "guócuì", "quốc túy (tinh hoa văn hóa dân tộc)"],
        ["行当", "hángdang", "nhóm vai diễn trong hí khúc (Sinh–Đán–Tịnh–Sửu)"],
        ["唱念做打", "chàng niàn zuò dǎ", "Xướng – Niệm – Tác – Đả (4 kỹ năng Kinh kịch)"],
        ["脸谱", "liǎnpǔ", "mặt vẽ hóa trang Kinh kịch"],
        ["非物质文化遗产", "fēiwùzhì wénhuà yíchǎn", "di sản văn hóa phi vật thể"]
      ],
      culturalNoteVi: "Thành ngữ khẩu ngữ “唱红脸、唱白脸” (kẻ đóng vai tốt/mềm mỏng, người đóng vai nghiêm khắc) bắt nguồn trực tiếp từ sân khấu Kinh kịch — rất hay gặp trong hội thoại và đề thi HSK 5–6!",
      culturalNoteZh: "日常俗语“一个唱红脸，一个唱白脸”即源自京剧脸谱文化，常用来形容两人配合管教或谈判。"
    },

    {
      id: "art_calligraphy",
      cat: "arts",
      level: "HSK 4",
      readTimeMin: 2,
      image: "./assets/culture/art_calligraphy.jpg",
      isAiImage: true,
      badgeVi: "Nghệ Thuật Truyền Thống • 02",
      badgeZh: "传统艺术 • 02",
      titleZh: "中国书法：笔墨纸砚间的线条艺术",
      titlePinyin: "Zhōngguó shūfǎ: Bǐmò zhǐyàn jiān de xiàntiáo yìshù",
      titleVi: "Thư Pháp Trung Hoa: Nghệ thuật đường nét giữa Bút – Mặc – Giấy – Nghiên",
      leadVi: "Từ công cụ ghi chép hằng ngày, chữ Hán dưới ngọn bút lông mềm mại đã thăng hoa thành nghệ thuật tạo hình và tu dưỡng tâm tính độc đáo.",
      leadZh: "依靠“文房四宝”与五种书体演变，中国书法不仅是写字技巧，更是一门修身养性的东方美学。",
      paragraphs: [
        {
          zh: "在世界众多文字体系中，汉字以独特的方块结构与丰富笔画，孕育出了举世闻名的书法艺术。学习中国书法，离不开被称为“文房四宝”的四件传统工具：毛笔、墨、宣纸和砚台。毛笔笔尖柔软富有弹性，轻轻提按之间就能写出粗细浓淡各异的线条。",
          pinyin: "Zài shìjiè zhòngduō wénzì tǐxì zhōng, Hànzì yǐ dútè de fāngkuài jiégòu yǔ fēngfù bǐhuà, yùnyù chū le jǔshì wénmíng de shūfǎ yìshù. Xuéxí Zhōngguó shūfǎ, lí bu kāi bèi chēngwéi 'Wénfáng Sìbǎo' de sì jiàn chuántǒng gōngjù: máobǐ, mò, Xuānzhǐ hé yàntái. Máobǐ bǐjiān róuruǎn fùyǒu tánxìng, qīngqīng tí'àn zhījiān jiù néng xiě chū cūxì nóngdàn gèyì de xiàntiáo.",
          vi: "Trong các hệ thống chữ viết trên thế giới, chữ Hán với cấu trúc ô vuông độc đáo và nét bút phong phú đã nuôi dưỡng nên nghệ thuật thư pháp lừng danh. Học thư pháp không thể thiếu “Văn phòng tứ bảo”: bút lông, mực, giấy Tuyên và nghiên mực. Đầu bút lông mềm mại giàu độ đàn hồi, chỉ qua động tác nhấc – ấn nhẹ đã tạo nên nét thanh đậm, đậm nhạt biến hóa khôn lường."
        },
        {
          zh: "经过数千年演变，汉字书法形成了篆书、隶书、楷书、行书和草书五大主要书体。篆书古朴典雅，隶书庄重舒展，楷书端正规范、最适合初学者练习；行书如行云流水、兼顾美观与实用，东晋“书圣”王羲之的《兰亭集序》便是“天下第一行书”；草书则奔放自由、极富动感。",
          pinyin: "Jīngguò shùqiānnián yǎnbiàn, Hànzì shūfǎ xíngchéng le zhuànshū, lìshū, kǎishū, xíngshū hé cǎoshū wǔ dà zhǔyào shūtǐ. Zhuànshū gǔpǔ diǎnyǎ, lìshū zhuāngzhòng shūzhǎn, kǎishū duānzhèng guīfàn, zuì shìhé chūxuézhě liànxí; xíngshū rú xíngyún liúshuǐ, jiāngù měiguān yǔ shíyòng, Dōngjìn 'Shūshèng' Wáng Xīzhī de 'Lántíng Jíxù' biàn shì 'Tiānxià dì-yī xíngshū'; cǎoshū zé bēnfàng zìyóu, jífù dònggǎn.",
          vi: "Trải qua hàng nghìn năm phát triển, thư pháp chữ Hán hình thành năm thể chữ lớn: Triện, Lệ, Khải, Hành và Thảo. Chữ Triện cổ kính trang nhã, chữ Lệ trang trọng phóng khoáng, chữ Khải ngay ngắn chuẩn mực rất hợp người mới học; chữ Hành uyển chuyển như mây bay nước chảy, vừa đẹp vừa thực dụng — tiêu biểu là “Lan Đình Tập Tự” của “Thư Thánh” Vương Hi Chi thời Đông Tấn; còn chữ Thảo phóng khoáng tự do và giàu nhịp điệu."
        },
        {
          zh: "中国古人常说“字如其人”，认为写字不仅考验手腕功夫，更反映书写者的心境与修养。即使在键盘和手机高度普及的今天，许多人依然喜欢在闲暇时铺开宣纸、临摹古帖，在一笔一画中寻得片刻宁静。",
          pinyin: "Zhōngguó gǔrén cháng shuō 'zì rú qí rén', rènwéi xiězì bùjǐn kǎoyàn shǒuwàn gōngfu, gèng fǎnyìng shūxiězhě de xīnjìng yǔ xiūyǎng. Jíshǐ zài jiànpán hé shǒujī gāodù pǔjí de jīntiān, xǔduō rén yīrán xǐhuan zài xiánxiá shí pūkāi Xuānzhǐ, línmó gǔtiè, zài yìbǐ yíhuà zhōng xúndé piànkè níngjìng.",
          vi: "Người xưa thường nói “Chữ như người”, cho rằng viết chữ không chỉ thử thách công phu cổ tay mà còn phản chiếu tâm cảnh và tu dưỡng của người cầm bút. Ngay cả hôm nay khi bàn phím và điện thoại đã quá phổ biến, nhiều người vẫn thích lúc nhàn rỗi trải giấy Tuyên, lâm mô chữ cổ để tìm thấy phút giây tĩnh tại trong từng nét bút."
        }
      ],
      vocab: [
        ["文房四宝", "Wénfáng Sìbǎo", "Văn phòng tứ bảo (Bút – Mặc – Giấy – Nghiên)"],
        ["书体", "shūtǐ", "thể chữ thư pháp (Triện, Lệ, Khải, Hành, Thảo)"],
        ["行云流水", "xíngyún liúshuǐ", "mây bay nước chảy (tự nhiên, trôi chảy)"],
        ["字如其人", "zì rú qí rén", "nét chữ nết người"],
        ["临摹", "línmó", "lâm mô (tập viết phỏng theo mẫu chữ cổ)"]
      ],
      culturalNoteVi: "Mẹo nhớ 5 thể chữ cho học viên HSK: 篆 (Triện — khắc dấu triện) → 隶 (Lệ — thời Hán) → 楷 (Khải — chữ chuẩn sách giáo khoa) → 行 (Hành — chữ viết tay mượt) → 草 (Thảo — chữ phóng khoáng tốc ký).",
      culturalNoteZh: "记住“篆、隶、楷、行、草”五种书体的特点，有助于快速读懂博物馆展牌与文化类阅读题。"
    },

    {
      id: "art_ink_painting",
      cat: "arts",
      level: "HSK 5",
      readTimeMin: 2,
      image: "./assets/culture/art_ink_painting.jpg",
      isAiImage: true,
      badgeVi: "Nghệ Thuật Truyền Thống • 03",
      badgeZh: "传统艺术 • 03",
      titleZh: "水墨画：墨分五色与“留白”的东方哲思",
      titlePinyin: "Shuǐmòhuà: Mò fēn wǔsè yǔ 'liúbái' de Dōngfāng zhésī",
      titleVi: "Tranh Thủy Mặc: “Mực chia năm sắc” và triết lý khoảng trắng Lưu Bạch",
      leadVi: "Không cần bảng màu rực rỡ, chỉ bằng nước và mực đen trên giấy Tuyên, họa sĩ Trung Hoa đã vẽ nên mây núi trùng điệp và chiều sâu tâm hồn.",
      leadZh: "不靠繁复色彩，仅以水墨浓淡与画面“留白”，水墨画营造出诗意深远的东方意境。",
      paragraphs: [
        {
          zh: "水墨画又称国画中的写意水墨，是中国传统绘画最具代表性的形式之一。它看似只用清水和黑墨作画，却能通过控制含水量与用笔轻重，调配出“焦、浓、重、淡、清”五种层次，古人称之为“墨分五色”。",
          pinyin: "Shuǐmòhuà yòu chēng guóhuà zhōng de xiěyì shuǐmò, shì Zhōngguó chuántǒng huìhuà zuì jù dàibiǎoxìng de xíngshì zhī yī. Tā kànsì zhǐ yòng qīngshuǐ hé hēimò zuòhuà, què néng tōngguò kòngzhì hánshuǐliàng yǔ yòngbǐ qīngzhòng, tiáopèi chū 'jiāo, nóng, zhòng, dàn, qīng' wǔ zhǒng céngcì, gǔrén chēng zhī wéi 'mò fēn wǔsè'.",
          vi: "Tranh thủy mặc là một trong những hình thức tiêu biểu nhất của hội họa truyền thống Trung Quốc. Nhìn tưởng chỉ dùng nước lã và mực đen, nhưng nhờ điều chỉnh lượng nước và lực bút, họa sĩ có thể tạo nên năm tầng sắc độ “tiêu, nùng, trọng, đạm, thanh”, được người xưa gọi là “Mặc phân ngũ sắc” (mực chia năm màu)."
        },
        {
          zh: "与西洋油画注重光影写实不同，中国水墨画更追求“似与不似之间”的神韵，尤其讲究“留白”的艺术。画纸上大片未着笔墨的空白，并非空洞无物，而是常常化作缥缈的云雾、辽阔的江水或清朗的天空，让观画者在安静凝望中自行补全画外之音。",
          pinyin: "Yǔ Xīyáng yóuhuà zhùzhòng guāngyǐng xiěshí bùtóng, Zhōngguó shuǐmòhuà gèng zhuīqiú 'sì yǔ bú sì zhījiān' de shényùn, yóuqí jiǎngjiu 'liúbái' de yìshù. Huàzhǐ shàng dàpiàn wèi zhuó bǐmò de kòngbái, bìngfēi kōngdòng wúwù, ér shì chángcháng huàzuò piāomiǎo de yúnwù, liáokuò de jiāngshuǐ huò qīnglǎng de tiānkōng, ràng guānhuàzhě zài ānjìng níngwàng zhōng zìxíng bǔquán huàwài zhī yīn.",
          vi: "Khác với tranh sơn dầu phương Tây chú trọng ánh sáng và tả thực, tranh thủy mặc Trung Hoa hướng tới thần thái “giữa giống và không giống”, đặc biệt coi trọng nghệ thuật “lưu bạch” (chừa khoảng trắng). Những mảng giấy để trống không hề trống rỗng, mà hóa thành mây sương bảng lảng, mặt sông mênh mông hay bầu trời trong trẻo, để người xem tự cảm nhận dư âm ngoài nét vẽ."
        },
        {
          zh: "此外，中国传统水墨画常将“诗、书、画、印”融为一体：画作旁题上一首清雅小诗，再盖上一枚朱红印章，黑白与朱红相互映衬，既平衡了构图，也让观赏一幅画变成了一场综合的文学与美学享受。",
          pinyin: "Cǐwài, Zhōngguó chuántǒng shuǐmòhuà cháng jiāng 'shī, shū, huà, yìn' róng wéi yìtǐ: huàzuò páng tí shàng yì shǒu qīngyǎ xiǎoshī, zài gài shàng yì méi zhūhóng yìnzhāng, hēibái yǔ zhūhóng xiānghù yìngchèn, jì pínghéng le gòutú, yě ràng guānshǎng yì fú huà biànchéng le yì chǎng zōnghé de wénxué yǔ měixué xiǎngshòu.",
          vi: "Bên cạnh đó, tranh thủy mặc truyền thống thường hòa quyện “Thi – Thư – Họa – Ấn” làm một: bên cạnh bức vẽ đề thêm bài thơ ngắn thanh tao rồi đóng con dấu triện đỏ son. Sắc đỏ nổi bật trên nền đen trắng vừa cân bằng bố cục, vừa biến việc ngắm tranh thành trải nghiệm thưởng thức tổng hợp cả văn chương lẫn mỹ học."
        }
      ],
      vocab: [
        ["水墨画", "shuǐmòhuà", "tranh thủy mặc"],
        ["墨分五色", "mò fēn wǔsè", "mực chia năm sắc độ đậm nhạt"],
        ["留白", "liúbái", "lưu bạch (nghệ thuật chừa khoảng trắng)"],
        ["神韵", "shényùn", "thần thái, thần vận"],
        ["映衬", "yìngchèn", "tôn nhau lên, làm nổi bật lẫn nhau"]
      ],
      culturalNoteVi: "Từ “留白” (lưu bạch) ngày nay còn dùng rất rộng trong thiết kế, viết văn và triết lý sống — mang nghĩa “chừa khoảng thở, khoảng lắng để mọi thứ hài hòa hơn”.",
      culturalNoteZh: "现代设计、写作和生活美学中也常借用“留白”一词，表达克制与余韵之美。"
    },

    {
      id: "art_guqin",
      cat: "arts",
      level: "HSK 4–5",
      readTimeMin: 2,
      image: "./assets/culture/art_guqin.jpg",
      isAiImage: true,
      badgeVi: "Nghệ Thuật Truyền Thống • 04",
      badgeZh: "传统艺术 • 04",
      titleZh: "古琴：三千年清音与“知音”佳话",
      titlePinyin: "Gǔqín: Sānqiānnián qīngyīn yǔ 'zhīyīn' jiāhuà",
      titleVi: "Cổ Cầm: Tiếng đàn ba nghìn năm và giai thoại “Tri âm”",
      leadVi: "Đứng đầu trong “Cầm – Kỳ – Thi – Họa”, cây đàn bảy dây trầm lắng này không chỉ là nhạc khí mà còn là biểu tượng tình bạn tri kỷ.",
      leadZh: "位列“琴棋书画”之首的古琴，以深沉悠远的音色和“高山流水遇知音”的典故闻名世界。",
      paragraphs: [
        {
          zh: "古琴又称七弦琴，是中国历史最悠久的弹拨乐器之一，距今已有三千多年历史。在古代文人的修养体系中，“琴、棋、书、画”被称为四雅，而古琴稳居首位。2003年，中国古琴艺术被联合国教科文组织列为人类非物质文化遗产。",
          pinyin: "Gǔqín yòu chēng qīxiánqín, shì Zhōngguó lìshǐ zuì yōujiǔ de tánbō yuèqì zhī yī, jùjīn yǐ yǒu sānqiān duō nián lìshǐ. Zài gǔdài wénrén de xiūyǎng tǐxì zhōng, 'qín, qí, shū, huà' bèi chēngwéi sìyǎ, ér gǔqín wěnjū shǒuwèi. 2003 nián, Zhōngguó gǔqín yìshù bèi Liánhéguó Jiàokēwén Zǔzhī lièrù Rénlèi Fēiwùzhì Wénhuà Yíchǎn.",
          vi: "Cổ cầm còn gọi là thất huyền cầm (đàn bảy dây), là một trong những nhạc cụ dây gảy lâu đời nhất Trung Quốc với hơn 3.000 năm lịch sử. Trong bốn thú tao nhã “Cầm – Kỳ – Thi – Họa” của văn nhân xưa, Cổ cầm luôn đứng vị trí đầu tiên. Năm 2003, nghệ thuật Cổ cầm Trung Quốc được UNESCO công nhận là Di sản văn hóa phi vật thể của nhân loại."
        },
        {
          zh: "许多初学者容易把古琴与古筝混淆：古筝通常有二十一根弦、设有琴码，音色清脆明亮；而古琴只有七根弦、没有琴码，音域宽广深沉，音色中正平和，更适合在静室、竹林或月夜下抚弹自赏，注重“以琴养心”。",
          pinyin: "Xǔduō chūxuézhě róngyì bǎ gǔqín yǔ gǔzhēng hùnxiáo: gǔzhēng tōngcháng yǒu èrshíyī gēn xián, shèyǒu qínmǎ, yīnsè qīngcuì míngliàng; ér gǔqín zhǐyǒu qī gēn xián, méiyǒu qínmǎ, yīnyù kuānguǎng shēnchén, yīnsè zhōngzhèng pínghé, gèng shìhé zài jìngshì, zhúlín huò yuèyè xià fǔtán zìshǎng, zhùzhòng 'yǐ qín yǎngxīn'.",
          vi: "Nhiều người mới học rất dễ nhầm Cổ cầm với Cổ tranh: Cổ tranh thường có 21 dây kèm con nhạn, âm thanh trong trẻo rộn ràng; còn Cổ cầm chỉ có 7 dây, không có con nhạn, âm vực sâu rộng và trầm tĩnh, thích hợp gảy nơi phòng yên tĩnh, rừng trúc hay đêm trăng để tự thưởng thức và “lấy đàn dưỡng tâm”."
        },
        {
          zh: "关于古琴，最动人的传说莫过于春秋时期的伯牙与钟子期。伯牙善弹古琴，每次弹奏描绘高山流水的乐曲，钟子期总能立刻听懂其中意境。子期去世后，伯牙感叹世上再无懂琴之人，从此不再弹琴。后人便用“知音”来形容心灵相通的挚友。",
          pinyin: "Guānyú gǔqín, zuì dòngrén de chuánshuō mòguòyú Chūnqiū shíqī de Bóyá yǔ Zhōng Zǐqī. Bóyá shàntán gǔqín, měicì tánzòu miáohuì gāoshān liúshuǐ de yuèqǔ, Zhōng Zǐqī zǒng néng lìkè tīngdǒng qízhōng yìjìng. Zǐqī qùshì hòu, Bóyá gǎntàn shìshàng zài wú dǒngqín zhī rén, cóngcǐ búzài tánqín. Hòurén biàn yòng 'zhīyīn' lái xíngróng xīnlíng xiāngtōng de zhìyǒu.",
          vi: "Nhắc đến Cổ cầm, giai thoại cảm động nhất chính là câu chuyện Bá Nha và Chung Tử Kỳ thời Xuân Thu. Bá Nha giỏi gảy đàn, mỗi lần tấu khúc miêu tả núi cao nước chảy, Tử Kỳ đều lập tức thấu hiểu ý cảnh bên trong. Sau khi Tử Kỳ qua đời, Bá Nha xót xa đời không còn người hiểu tiếng đàn nên không gảy nữa. Người sau dùng từ “tri âm” để chỉ người bạn tâm giao thấu hiểu nhau."
        }
      ],
      vocab: [
        ["琴棋书画", "qín qí shū huà", "Cầm – Kỳ – Thi – Họa (4 thú tao nhã)"],
        ["混淆", "hùnxiáo", "nhầm lẫn"],
        ["音色", "yīnsè", "âm sắc"],
        ["高山流水", "gāoshān liúshuǐ", "Cao sơn lưu thủy (khúc đàn cổ; ví tri âm)"],
        ["知音", "zhīyīn", "tri âm, người bạn thấu hiểu tâm hồn"]
      ],
      culturalNoteVi: "Trên giao diện YaoYue Chinese, biểu tượng 🎵 ở thanh trên cùng chính là nhạc nền Cổ cầm — và phân biệt 古琴 (7 dây, trầm lắng) với 古筝 (21 dây, trong vang) là kiến thức văn hóa rất hay gặp khi du học Trung Quốc.",
      culturalNoteZh: "分清“古琴（七弦无码）”与“古筝（二十一弦有码）”，是跨文化交流中非常实用的常识。"
    },

    {
      id: "art_porcelain",
      cat: "arts",
      level: "HSK 4–5",
      readTimeMin: 2,
      image: "./assets/culture/art_porcelain.jpg",
      isAiImage: true,
      badgeVi: "Nghệ Thuật Truyền Thống • 05",
      badgeZh: "传统艺术 • 05",
      titleZh: "青花瓷：烈火淬炼出的白底青韵",
      titlePinyin: "Qīnghuācí: Lièhuǒ cuìliàn chū de báidǐ qīngyùn",
      titleVi: "Gốm Sứ Thanh Hoa: Sắc xanh cô-ban thanh tao tôi luyện từ lửa đỏ",
      leadVi: "Hưng thịnh tại “Từ Đô” Cảnh Đức Trấn, sắc xanh lam thuần khiết trên nền men trắng khiến cả thế giới gắn liền tên nước Trung Quốc với đồ sứ.",
      leadZh: "诞生于泥土与烈火的青花瓷，以典雅明快的白底蓝花，成为海上丝绸之路最耀眼的文化名片。",
      paragraphs: [
        {
          zh: "在英文中，“china”一词既指中国，也指瓷器，这正说明中国瓷器在世界文化史上的深远影响。而在琳琅满目的中国名瓷中，以白釉为底、青蓝为纹的“青花瓷”最具知名度，素有“人间瑰宝”之称。",
          pinyin: "Zài Yīngwén zhōng, 'china' yì cí jì zhǐ Zhōngguó, yě zhǐ cíqì, zhè zhèng shuōmíng Zhōngguó cíqì zài shìjiè wénhuàshǐ shàng de shēnyuǎn yǐngxiǎng. Ér zài línláng mǎnmù de Zhōngguó míngcí zhōng, yǐ báiyòu wéi dǐ, qīnglán wéi wén de 'Qīnghuācí' zuì jù zhīmíngdù, sùyǒu 'rénjiān guībǎo' zhī chēng.",
          vi: "Trong tiếng Anh, từ “china” vừa chỉ Trung Quốc vừa có nghĩa là đồ sứ — điều đó cho thấy ảnh hưởng sâu rộng của gốm sứ Trung Hoa trong lịch sử văn hóa thế giới. Giữa muôn vàn dòng sứ danh tiếng, “sứ Thanh Hoa” với nền men trắng hoa văn xanh lam là nổi tiếng nhất."
        },
        {
          zh: "青花瓷在元代走向成熟，于明清两代在江西景德镇达到鼎盛，景德镇也因此享有“瓷都”美誉。制作青花瓷时，匠人先用含钴矿料在素坯上精细描绘莲花、祥云、山水或人物，再罩上一层透明釉，经约1300摄氏度高温一次烧成，成品色泽明快清雅、历经百年也不褪色。",
          pinyin: "Qīnghuācí zài Yuándài zǒuxiàng chéngshú, yú Míng-Qīng liǎngdài zài Jiāngxī Jǐngdézhèn dádào dǐngshèng, Jǐngdézhèn yě yīncǐ xiǎngyǒu 'Cídū' měiyù. Zhìzuò qīnghuācí shí, jiàngrén xiān yòng hángǔ kuàngliào zài sùpī shàng jīngxì miáohuì liánhuā, xiángyún, shānshuǐ huò rénwù, zài zhào shàng yì céng tòumíngyòu, jīng yuē 1300 Shèshìdù gāowēn yícì shāochéng, chéngpǐn sèzé míngkuài qīngyǎ, lìjīng bǎinián yě bú tuìsè.",
          vi: "Sứ Thanh Hoa đạt độ chín vào thời Nguyên và hưng thịnh rực rỡ thời Minh – Thanh tại Cảnh Đức Trấn (Giang Tây), nơi được mệnh danh là “Từ Đô” (kinh đô đồ sứ). Khi chế tác, nghệ nhân dùng khoáng chất chứa cô-ban vẽ tỉ mỉ hoa sen, mây lành, sơn thủy lên phôi mộc rồi phủ lớp men trong, nung một lần ở nhiệt độ khoảng 1.300°C; thành phẩm mang sắc xanh sáng thanh tao, trải trăm năm vẫn không phai màu."
        },
        {
          zh: "有趣的是，青花瓷本身就是中外文化交流的结晶——早期优质青料部分经由丝绸之路传入中国，与中国精湛的制瓷工艺结合后，又通过远洋商船销往东南亚、中东与欧洲，深深影响了当地的艺术审美。今天，青花元素依然活跃在现代设计、服饰与音乐之中。",
          pinyin: "Yǒuqù de shì, qīnghuācí běnshēn jiùshì Zhōng-Wài wénhuà jiāoliú de jiéjīng — zǎoqī yōuzhì qīngliào bùfen jīngyóu Sīchóu Zhī Lù chuánrù Zhōngguó, yǔ Zhōngguó jīngzhàn de zhìcí gōngyì jiéhé hòu, yòu tōngguò yuǎnyáng shāngchuán xiāowǎng Dōngnányà, Zhōngdōng yǔ Ōuzhōu, shēnshēn yǐngxiǎng le dāngdì de yìshù shěnměi. Jīntiān, qīnghuā yuánsù yīrán huóyuè zài xiàndài shèjì, fúshì yǔ yīnyuè zhīzhōng.",
          vi: "Điều thú vị là bản thân sứ Thanh Hoa chính là kết tinh của giao lưu văn hóa Đông – Tây: một phần khoáng xanh thượng hạng ban đầu được đưa vào qua Con đường Tơ lụa, kết hợp với kỹ thuật làm sứ bậc thầy của Trung Quốc rồi lại theo thương thuyền đi khắp Đông Nam Á, Trung Đông và châu Âu. Ngày nay, họa tiết Thanh Hoa vẫn hiện diện sống động trong thiết kế, thời trang và âm nhạc hiện đại."
        }
      ],
      vocab: [
        ["青花瓷", "qīnghuācí", "gốm sứ Thanh Hoa (men trắng hoa lam)"],
        ["琳琅满目", "línláng mǎnmù", "muôn màu muôn vẻ, phong phú đẹp mắt"],
        ["景德镇", "Jǐngdézhèn", "Cảnh Đức Trấn (kinh đô đồ sứ ở Giang Tây)"],
        ["褪色", "tuìsè", "phai màu"],
        ["结晶", "jiéjīng", "kết tinh, thành quả chắt lọc"]
      ],
      culturalNoteVi: "Bài hát nổi tiếng “青花瓷” (Thanh Hoa Từ — lời Phương Văn Sơn, nhạc Châu Kiệt Luân) dùng rất nhiều hình ảnh nghề gốm Cảnh Đức Trấn; học xong bài này nghe lại bài hát sẽ thấy thấm hơn rất nhiều!",
      culturalNoteZh: "流行歌曲《青花瓷》巧妙化用了拉坯、釉色、传世青花等景德镇制瓷意象。"
    },

    // ==================== 4. TRÀ ĐẠO & KIẾN TRÚC CỔ (茶道与古建筑) ====================
    {
      id: "life_tea",
      cat: "lifestyle",
      level: "HSK 4",
      readTimeMin: 2,
      image: "./assets/culture/life_tea.jpg",
      isAiImage: true,
      badgeVi: "Phong Vị Đời Sống • 01",
      badgeZh: "生活美学 • 01",
      titleZh: "中国茶文化：一盏清茶里的待客之道",
      titlePinyin: "Zhōngguó cháwénhuà: Yì zhǎn qīngchá lǐ de dàikè zhī dào",
      titleVi: "Văn Hóa Trà Trung Hoa: Đạo hiếu khách trong một chén trà thanh",
      leadVi: "Từ “Trà Kinh” của Lục Vũ đến sáu dòng trà lớn và thói quen “dĩ trà đãi khách”, tách trà là cầu nối dịu dàng nhất trong đời sống người Trung Quốc.",
      leadZh: "从唐代陆羽《茶经》到六大茶类，一杯清茶串联起中国人的日常起居、社交礼仪与生活哲学。",
      paragraphs: [
        {
          zh: "中国是茶的故乡，种茶、制茶与饮茶的历史长达数千年。早在唐代，被后人尊为“茶圣”的陆羽撰写了世界上第一部茶叶专著——《茶经》，系统总结了茶叶产地、采摘、烘焙、烹煮与品饮的方法，标志着中国茶文化走向成熟。",
          pinyin: "Zhōngguó shì chá de gùxiāng, zhòngchá, zhìchá yǔ yǐnchá de lìshǐ chángdá shùqiānnián. Zǎo zài Tángdài, bèi hòurén zūnwéi 'Cháshèng' de Lù Yǔ zhuànxiě le shìjiè shàng dì-yī bù cháyè zhuānzhù — 'Chájīng', xìtǒng zǒngjié le cháyè chǎndì, cǎizhāi, hōngbèi, pēngzhǔ yǔ pǐnyǐn de fāngfǎ, biāozhì zhe Zhōngguó cháwénhuà zǒuxiàng chéngshú.",
          vi: "Trung Quốc là quê hương của cây trà với lịch sử trồng, chế biến và thưởng trà hàng nghìn năm. Ngay từ thời Đường, Lục Vũ — người được tôn là “Trà Thánh” — đã viết “Trà Kinh”, bộ chuyên luận đầu tiên trên thế giới về trà, tổng kết có hệ thống từ vùng trồng, thu hái, sao sấy đến cách pha và thưởng trà."
        },
        {
          zh: "根据发酵程度和制作工艺的不同，中国茶叶主要分为绿茶、白茶、黄茶、青茶（乌龙茶）、红茶和黑茶六大类。西湖龙井清新爽口，铁观音兰香悠长，云南普洱醇厚回甘，不同季节与地域的人们各有偏爱，展现出丰富多彩的味觉风物。",
          pinyin: "Gēnjù fājiào chéngdù hé zhìzuò gōngyì de bùtóng, Zhōngguó cháyè zhǔyào fēnwéi lǜchá, báichá, huángchá, qīngchá (wūlóngchá), hóngchá hé hēichá liù dà lèi. Xīhú Lóngjǐng qīngxīn shuǎngkǒu, Tiěguānyīn lánxiāng yōucháng, Yúnnán Pǔ'ěr chúnhòu huígān, bùtóng jìjié yǔ dìyù de rénmen gè yǒu piān'ài, zhǎnxiàn chū fēngfù duōcǎi de wèijué fēngwù.",
          vi: "Dựa vào mức độ lên men và quy trình chế biến, trà Trung Quốc chia thành sáu dòng chính: trà xanh (Lục trà), Bạch trà, Hoàng trà, Thanh trà (Ô Long), Hồng trà và Hắc trà. Long Tỉnh Tây Hồ thanh mát, Thiết Quan Âm thơm hương lan kéo dài, Phổ Nhĩ Vân Nam đậm vị hậu ngọt — mỗi vùng miền và mùa trong năm lại có gu thưởng trà riêng."
        },
        {
          zh: "在日常生活中，“以茶待客”是再自然不过的礼仪。客人进门先奉上一杯热茶，倒茶常讲究“茶满欺人，酒满敬人”，一般倒七分满既防烫手又显礼貌；而当长辈或主人斟茶时，晚辈轻叩桌面几下表示感谢，这一温馨的“叩指礼”至今仍在许多茶馆与餐桌上沿用。",
          pinyin: "Zài rìcháng shēnghuó zhōng, 'yǐ chá dàikè' shì zài zìrán búguò de lǐyí. Kèrén jìnmén xiān fèngshàng yì bēi rèchá, dàochá cháng jiǎngjiu 'chámǎn qīrén, jiǔmǎn jìngrén', yìbān dào qīfēn mǎn jì fáng tàngshǒu yòu xiǎn lǐmào; ér dāng zhǎngbèi huò zhǔrén zhēnchá shí, wǎnbèi qīngkòu zhuōmiàn jǐxià biǎoshì gǎnxiè, zhè yì wēnxīn de 'kòuzhǐlǐ' zhìjīn réng zài xǔduō cháguǎn yǔ cānzhuō shàng yányòng.",
          vi: "Trong đời sống hằng ngày, “lấy trà tiếp khách” là phép lịch sự vô cùng tự nhiên. Khi rót trà, người Trung Quốc thường chỉ rót khoảng bảy phần chén vừa tránh bỏng tay vừa tỏ ý tinh tế; còn khi chủ nhà hay người lớn rót trà cho mình, người nhận khẽ gõ vài nhịp đầu ngón tay xuống mặt bàn để cảm ơn — nghi thức “khấu chỉ lễ” ấm áp này vẫn rất phổ biến ở các quán trà và bữa cơm ngày nay."
        }
      ],
      vocab: [
        ["发酵", "fājiào", "lên men"],
        ["回甘", "huígān", "hậu ngọt (vị ngọt đọng lại sau khi uống trà)"],
        ["以茶待客", "yǐ chá dàikè", "lấy trà tiếp đãi khách"],
        ["斟茶", "zhēnchá", "rót trà"],
        ["叩指礼", "kòuzhǐlǐ", "lễ gõ ngón tay lên bàn để cảm ơn khi được rót trà"]
      ],
      culturalNoteVi: "Lưu ý thú vị cho người học tiếng Trung: trong tiếng Việt ta hay gọi trà đen (Black tea), nhưng trong tiếng Trung loại trà lên men hoàn toàn cho nước màu đỏ hổ phách lại gọi là **红茶 (hóngchá — Hồng trà)**, còn **黑茶 (hēichá)** là nhóm trà ủ hậu lên men như Phổ Nhĩ!",
      culturalNoteZh: "跨语言小提示：英语中的 Black Tea 对应汉语的“红茶”，而“黑茶”则专指普洱、安化黑茶等后发酵茶类。"
    },

    {
      id: "life_architecture",
      cat: "lifestyle",
      level: "HSK 5",
      readTimeMin: 3,
      image: "./assets/culture/life_architecture.jpg",
      isAiImage: true,
      badgeVi: "Kiến Trúc Cổ • 02",
      badgeZh: "古典建筑 • 02",
      titleZh: "中国古建筑：不用一钉的榫卯与对称美学",
      titlePinyin: "Zhōngguó gǔjiànzhù: Búyòng yìdīng de sǔnmǎo yǔ duìchèn měixué",
      titleVi: "Kiến Trúc Cổ Trung Hoa: Mộng gỗ không đinh và mỹ học đối xứng",
      leadVi: "Từ kết cấu mộng gỗ Đấu Củng giúp chống động đất đến mái ngói lưu ly uy nghi của Cố Cung và khoảng sân ấm cúng của Tứ Hợp Viện.",
      leadZh: "以木构架、榫卯与斗拱为核心的中国古建筑，在严谨对称中融入“天人合一”的居住智慧。",
      paragraphs: [
        {
          zh: "与古希腊、古罗马偏爱石材建筑不同，中国古代建筑以木结构为主体，最令人惊叹的秘诀便是“榫卯结构”。工匠在木料连接处凿出凹凸相合的榫头与卯眼，不用一颗铁钉就能把梁柱严密咬合在一起；再配合层层叠叠的“斗拱”托起宽大飞檐，使建筑兼具优美曲线与出色的抗震性能。",
          pinyin: "Yǔ gǔ Xīlà, gǔ Luómǎ piān'ài shícái jiànzhù bùtóng, Zhōngguó gǔdài jiànzhù yǐ mùjiégòu wéi zhǔtǐ, zuì lìngrén jīngtàn de mìjué biàn shì 'sǔnmǎo jiégòu'. Gōngjiàng zài mùliào liánjiēchù záo chū āotū xiānghé de sǔntóu yǔ mǎoyǎn, búyòng yì kē tiědīng jiù néng bǎ liángzhù yánmì yǎohé zài yìqǐ; zài pèihé céngcéng diédié de 'dǒugǒng' tuōqǐ kuāndà fēiyán, shǐ jiànzhù jiānjù yōuměi qūxiàn yǔ chūsè de kàngzhèn xìngnéng.",
          vi: "Khác với kiến trúc đá của Hy Lạp – La Mã cổ đại, kiến trúc cổ Trung Quốc lấy khung gỗ làm chủ thể, với bí quyết đáng kinh ngạc nhất là “kết cấu mộng gỗ” (tổn mão). Người thợ đục phần lồi và lỗ khuyết ăn khớp nhau ở đầu gỗ, không cần một chiếc đinh sắt nào vẫn ghép chặt xà cột; kết hợp cùng hệ thống “đấu củng” xếp tầng nâng đỡ mái cong rộng, công trình vừa duyên dáng vừa chống động đất rất hiệu quả."
        },
        {
          zh: "建于明代永乐年间（1420年落成）的北京故宫，是中国古代木构宫殿的杰出代表。整座宫殿沿中轴线左右严格对称，红墙黄瓦在阳光下庄严辉煌。大到宏伟的太和殿，小到屋檐角排列整齐的瑞兽装饰，处处体现着古代礼制秩序与精湛匠心。",
          pinyin: "Jiànyú Míngdài Yǒnglè niánjiān (1420 nián luòchéng) de Běijīng Gùgōng, shì Zhōngguó gǔdài mùgòu gōngdiàn de jiéchū dàibiǎo. Zhěng zuò gōngdiàn yán zhōngzhóuxiàn zuǒyòu yángé duìchèn, hóngqiáng huángwǎ zài yángguāng xià zhuāngyán huīhuáng. Dà dào hóngwěi de Tàihédiàn, xiǎo dào wūyánjiǎo páiliè zhěngqí de ruìshòu zhuāngshì, chùchù tǐxiàn zhe gǔdài lǐzhì zhìxù yǔ jīngzhàn jiàngxīn.",
          vi: "Cố Cung Bắc Kinh (hoàn thành năm 1420 thời Vĩnh Lạc nhà Minh) là kiệt tác tiêu biểu của cung điện khung gỗ cổ đại. Toàn bộ quần thể bố trí đối xứng nghiêm ngặt dọc trục trung tâm, tường đỏ ngói vàng rực rỡ trang nghiêm dưới ánh nắng. Từ điện Thái Hòa bề thế cho đến hàng linh thú nhỏ trên góc mái, mọi chi tiết đều thể hiện trật tự lễ nghi và tay nghề bậc thầy."
        },
        {
          zh: "如果说故宫展现了皇家气派，那么民间的北京四合院、江南水乡民居和福建土楼，则体现了“因地制宜、天人合一”的居家智慧。四合院将房舍围合出一方安静院落，院中种石榴、养金鱼，既挡风沙又增进家人朝夕相处的温情。",
          pinyin: "Rúguǒ shuō Gùgōng zhǎnxiàn le huángjiā qìpài, nàme mínjiān de Běijīng Sìhéyuàn, Jiāngnán shuǐxiāng mínjū hé Fújiàn Tǔlóu, zé tǐxiàn le 'yīndì zhìyí, tiānrén héyī' de jūjiā zhìhuì. Sìhéyuàn jiāng fángshè wéihé chū yìfāng ānjìng yuànluò, yuànzhōng zhòng shíliu, yǎng jīnyú, jì dǎng fēngshā yòu zēngjìn jiārén zhāoxī xiāngchǔ de wēnqíng.",
          vi: "Nếu Cố Cung phô diễn khí thế hoàng gia, thì nhà dân gian như Tứ Hợp Viện ở Bắc Kinh, nhà cổ vùng sông nước Giang Nam hay Thổ Lâu ở Phúc Kiến lại thể hiện trí tuệ “tùy địa thế mà xây, hòa hợp thiên nhiên”. Tứ Hợp Viện khép bốn dãy nhà quanh khoảng sân yên bình trồng lựu, nuôi cá vàng, vừa chắn gió bụi vừa gắn kết tình thân gia đình."
        }
      ],
      vocab: [
        ["榫卯结构", "sǔnmǎo jiégòu", "kết cấu mộng gỗ (lắp ghép không cần đinh)"],
        ["斗拱", "dǒugǒng", "đấu củng (hệ con sơn gỗ đỡ mái cổ truyền)"],
        ["中轴线", "zhōngzhóuxiàn", "trục đối xứng trung tâm"],
        ["因地制宜", "yīndì zhìyí", "linh hoạt phù hợp với điều kiện địa phương"],
        ["四合院", "Sìhéyuàn", "Tứ Hợp Viện (nhà sân trong truyền thống Bắc Kinh)"]
      ],
      culturalNoteVi: "Cố Cung Bắc Kinh (北京故宫 — Tử Cấm Thành) đã trải qua hàng trăm trận địa chấn trong hơn 600 năm mà vẫn đứng vững chính nhờ độ đàn hồi “lấy nhu thắng cương” của kết cấu mộng gỗ 榫卯 và đấu củng 斗拱.",
      culturalNoteZh: "北京故宫历经六百余年风雨与多次地震仍巍然屹立，木构榫卯“以柔克刚”的抗震智慧功不可没。"
    },

    // ==================== 5. ẨM THỰC TRUNG HOA (中华饮食文化) ====================
    {
      id: "food_eight_cuisines",
      cat: "cuisine",
      level: "HSK 4",
      readTimeMin: 2,
      image: "./assets/culture/food_eight_cuisines.jpg",
      isAiImage: true,
      badgeVi: "Ẩm Thực Trung Hoa • 01",
      badgeZh: "中华饮食 • 01",
      titleZh: "中国八大菜系：一方水土养一方味",
      titlePinyin: "Zhōngguó Bādà Càixì: Yìfāng shuǐtǔ yǎng yìfāng wèi",
      titleVi: "Bát Đại Thái Hệ Trung Hoa: Mỗi vùng đất, một bản sắc hương vị",
      leadVi: "Từ vị cay tê bùng nổ của Tứ Xuyên đến sự thanh ngọt tinh tế của Quảng Đông — bản đồ tám trường phái ẩm thực lớn phản ánh trọn vẹn địa lý và khí hậu Trung Quốc.",
      leadZh: "从麻辣鲜香的川菜到清淡原味的粤菜，中国八大菜系折射出各地不同的地理气候与生活风情。",
      paragraphs: [
        {
          zh: "中国幅员辽阔，各地气候、物产与生活习惯差异很大，经过数千年的演变，形成了享誉世界的“八大菜系”，即鲁菜、川菜、粤菜、苏菜、浙菜、闽菜、湘菜和徽菜。人们常说“南甜北咸，东辣西酸”，正是对不同地域口味偏好的生动概括。",
          pinyin: "Zhōngguó fúyuán liáokuò, gèdì qìhòu, wùchǎn yǔ shēnghuó xíguàn chāyì hěn dà, jīngguò shùqiānnián de yǎnbiàn, xíngchéng le xiǎngyù shìjiè de 'Bādà Càixì', jí Lǔcài, Chuāncài, Yuècài, Sūcài, Zhècài, Mǐncài, Xiāngcài hé Huīcài. Rénmen cháng shuō 'nán tián běi xián, dōng là xī suān', zhèng shì duì bùtóng dìyù kǒuwèi piānhào de shēngdòng gàikuò.",
          vi: "Trung Quốc lãnh thổ rộng lớn, khí hậu, sản vật và tập quán sinh hoạt mỗi vùng rất khác nhau; trải qua hàng nghìn năm đã hình thành “Bát Đại Thái Hệ” nổi tiếng thế giới gồm: Sơn Đông (Lỗ), Tứ Xuyên (Xuyên), Quảng Đông (Việt), Giang Tô (Tô), Chiết Giang (Chiết), Phúc Kiến (Mân), Hồ Nam (Tương) và An Huy (Huy). Câu nói “Nam ngọt Bắc mặn, Đông cay Tây chua” chính là cách khái quát sinh động gu vị giác từng miền."
        },
        {
          zh: "在八大菜系中，川菜以“麻辣鲜香”闻名全球，花椒与辣椒的搭配能帮湿润盆地的居民祛湿开胃，代表名菜有麻婆豆腐和宫保鸡丁；而粤菜则崇尚清淡鲜美，讲究保留食材本味，白切鸡、清蒸海鲜与老火靓汤都体现了极致的火候与鲜度。",
          pinyin: "Zài Bādà Càixì zhōng, Chuāncài yǐ 'málà xiānxiāng' wénmíng quánqiú, huājiāo yǔ làjiāo de dāpèi néng bāng shīrùn péndì de jūmín qūshī kāiwèi, dàibiǎo míngcài yǒu Mápó Dòufu hé Gōngbǎo Jīdīng; ér Yuècài zé chóngshàng qīngdàn xiānměi, jiǎngjiu bǎoliú shícái běnwèi, Báiqiējī, qīngzhēng hǎixiān yǔ lǎohuǒ liàngtāng dōu tǐxiàn le jízhì de huǒhòu yǔ xiāndù.",
          vi: "Trong tám trường phái, ẩm thực Tứ Xuyên nổi danh toàn cầu nhờ vị “cay tê đậm hương”, sự kết hợp giữa hoa tiêu và ớt giúp cư dân vùng lòng chảo ẩm ướt trừ hàn kích thích vị giác, tiêu biểu là Đậu phụ Mapo và Gà Cung Bảo; trong khi đó, ẩm thực Quảng Đông lại đề cao vị thanh ngọt tự nhiên, giữ trọn hương vị gốc của nguyên liệu qua các món gà luộc da giòn, hải sản hấp và canh hầm lửa nhỏ."
        },
        {
          zh: "此外，鲁菜历史悠久、善用葱蒜爆香，曾深深影响北方宫廷饮食；苏菜与浙菜刀工精细、清雅微甜，西湖醋鱼与松鼠桂鱼宛如餐桌上的艺术品；湘菜香辣浓烈，闽菜长于海味佛跳墙。品尝八大菜系，就像用舌尖环游整个中国。",
          pinyin: "Cǐwài, Lǔcài lìshǐ yōujiǔ, shànyòng cōngsuàn bàoxiāng, céng shēnshēn yǐngxiǎng běifāng gōngtíng yǐnshí; Sūcài yǔ Zhècài dāogōng jīngxì, qīngyǎ wēitián, Xīhú Cùyú yǔ Sōngshǔ Guìyú wǎnrú cānzhuō shàng de yìshùpǐn; Xiāngcài xiānglà nóngliè, Mǐncài chángyú hǎiwèi Fótiàoqiáng. Pǐncháng Bādà Càixì, jiù xiàng yòng shéjiān huányóu zhěnggè Zhōngguó.",
          vi: "Ngoài ra, ẩm thực Sơn Đông lâu đời, giỏi xào thơm hành tỏi, từng ảnh hưởng sâu sắc tới ẩm thực cung đình phương Bắc; ẩm thực Giang Tô và Chiết Giang tinh xảo ở kỹ thuật dùng dao, vị thanh hơi ngọt như Cá sốt giấm Tây Hồ hay Cá sóc Giang Tô đẹp tựa tác phẩm nghệ thuật; ẩm thực Hồ Nam cay nồng, Phúc Kiến nổi tiếng món Phật Nhảy Tường. Thưởng thức Bát Đại Thái Hệ tựa như du ngoạn khắp Trung Quốc bằng đầu lưỡi."
        }
      ],
      vocab: [
        ["八大菜系", "Bādà Càixì", "Bát Đại Thái Hệ (8 trường phái ẩm thực lớn)"],
        ["麻辣", "málà", "cay tê (vị đặc trưng của hoa tiêu và ớt Tứ Xuyên)"],
        ["清淡", "qīngdàn", "thanh đạm, ít dầu mỡ, nhẹ vị"],
        ["食材", "shícái", "nguyên liệu nấu ăn"],
        ["火候", "huǒhòu", "độ lửa và thời gian nấu (chín tới hoàn hảo)"]
      ],
      culturalNoteVi: "Mẹo nhớ nhanh cho học viên HSK: tên viết tắt các tỉnh trong 8 thái hệ (鲁 Sơn Đông, 川 Tứ Xuyên, 粤 Quảng Đông, 苏 Giang Tô, 浙 Chiết Giang, 闽 Phúc Kiến, 湘 Hồ Nam, 徽 An Huy) cũng chính là **ký tự viết tắt trên biển số xe** và tin tức địa phương Trung Quốc!",
      culturalNoteZh: "记住“鲁、川、粤、苏、浙、闽、湘、徽”八个简称，既能看懂中餐菜单，也能轻松认出中国各省简称。"
    },

    {
      id: "food_chopsticks",
      cat: "cuisine",
      level: "HSK 3",
      readTimeMin: 2,
      image: "./assets/culture/food_chopsticks.jpg",
      isAiImage: true,
      badgeVi: "Ẩm Thực Trung Hoa • 02",
      badgeZh: "中华饮食 • 02",
      titleZh: "筷子文化：小小两根竹木里的东方礼仪",
      titlePinyin: "Kuàizi Wénhuà: Xiǎoxiǎo liǎng gēn zhúmù lǐ de Dōngfāng lǐyí",
      titleVi: "Văn Hóa Đôi Đũa: Triết lý phương Đông trong hai thanh tre gỗ",
      leadVi: "Đầu trên vuông, đầu dưới tròn — đôi đũa đồng hành cùng bữa cơm Đông Á hơn ba nghìn năm và ẩn chứa nhiều quy tắc lễ nghi tinh tế trên bàn ăn.",
      leadZh: "一头方、一头圆的筷子陪伴中国人走过三千多年，也蕴含着丰富的餐桌礼仪与生活智慧。",
      paragraphs: [
        {
          zh: "筷子古称“箸”，是中国人发明并使用最广泛的餐具，已有三千多年的历史。无论是一粒小小的花生米，还是一块嫩滑的豆腐，灵巧的筷子都能轻松夹起。后来，筷子也传入越南、日本、韩国等东亚国家，成为共同的饮食文化符号。",
          pinyin: "Kuàizi gǔchēng 'zhù', shì Zhōngguórén fāmíng bìng shǐyòng zuì guǎngfàn de cānjù, yǐ yǒu sānqiān duō nián de lìshǐ. Wúlùn shì yí lì xiǎoxiǎo de huāshēngmǐ, hái shì yí kuài nènhuá de dòufu, língqiǎo de kuàizi dōu néng qīngsōng jiāqǐ. Hòulái, kuàizi yě chuánrù Yuènán, Rìběn, Hánguó děng Dōngyà guójiā, chéngwéi gòngtóng de yǐnshí wénhuà fúhào.",
          vi: "Đũa thời cổ gọi là “trợ” (箸), là dụng cụ ăn uống do người Trung Quốc sáng tạo và sử dụng rộng rãi nhất với lịch sử hơn ba nghìn năm. Dù là hạt lạc nhỏ xíu hay miếng đậu phụ mềm mượt, đôi đũa khéo léo đều gắp lên dễ dàng. Sau này, đũa lan tỏa sang Việt Nam, Nhật Bản, Hàn Quốc và trở thành biểu tượng văn hóa ẩm thực chung của Đông Á."
        },
        {
          zh: "仔细观察传统中式筷子，你会发现它往往“上圆下方”或“上方下圆”——握在手中的一端呈方形，夹菜的一端呈圆形，这正呼应了中国古代“天圆地方”的哲学观念。此外，筷子总是成双成对出现，寓意“和合美满”，因此在传统婚礼上也常作为吉祥礼物。",
          pinyin: "Zǐxì guānchá chuántǒng Zhōngshì kuàizi, nǐ huì fāxiàn tā wǎngwǎng 'shàngfāng xiàyuán' — wò zài shǒuzhōng de yìduān chéng fāngxíng, jiācài de yìduān chéng yuánxíng, zhè zhèng hūyìng le Zhōngguó gǔdài 'tiānyuán dìfāng' de zhéxué guānniàn. Cǐwài, kuàizi zǒngshì chéngshuāng chéngduì chūxiàn, yùyì 'héhé měimǎn', yīncǐ zài chuántǒng hūnlǐ shàng yě cháng zuòwéi jíxiáng lǐwù.",
          vi: "Quan sát kỹ đôi đũa truyền thống Trung Quốc, bạn sẽ thấy đầu cầm tay hình vuông còn đầu gắp thức ăn hình tròn, ứng với quan niệm triết học cổ đại “trời tròn đất vuông”. Ngoài ra, đũa luôn đi thành đôi thành cặp, tượng trưng cho sự hòa hợp viên mãn nên trong đám cưới truyền thống cũng thường được tặng làm quà cát tường."
        },
        {
          zh: "在中国餐桌上使用筷子，有几条礼仪一定要记住：第一，不要把筷子竖直插在米饭中间，因为这像祭祀时的香炉，非常不吉利；第二，不要用筷子敲打碗盘，也不要用筷子指着别人说话；第三，多人共餐时，用公筷夹菜既卫生又体贴。",
          pinyin: "Zài Zhōngguó cānzhuō shàng shǐyòng kuàizi, yǒu jǐ tiáo lǐyí yídìng yào jìzhù: dì-yī, búyào bǎ kuàizi shùzhí chā zài mǐfàn zhōngjiān, yīnwèi zhè xiàng jìsì shí de xiānglú, fēicháng bù jílì; dì-èr, búyào yòng kuàizi qiāodǎ wǎnpán, yě búyào yòng kuàizi zhǐzhe biérén shuōhuà; dì-sān, duōrén gòngcān shí, yòng gōngkuài jiācài jì wèishēng yòu tǐtiē.",
          vi: "Khi dùng đũa trên bàn ăn Trung Quốc, có vài phép lịch sự rất cần ghi nhớ: thứ nhất, tuyệt đối không cắm thẳng đứng đôi đũa vào giữa bát cơm vì giống bát hương cúng lễ, rất kiêng kỵ; thứ hai, không dùng đũa gõ vào bát đĩa hay chỉ vào người khác khi nói chuyện; thứ ba, khi ăn đông người nên dùng đũa chung (công khoái) gắp thức ăn để vừa vệ sinh vừa chu đáo."
        }
      ],
      vocab: [
        ["餐具", "cānjù", "dụng cụ ăn uống (bát, đũa, thìa...)"],
        ["天圆地方", "tiānyuán dìfāng", "trời tròn đất vuông"],
        ["成双成对", "chéngshuāng chéngduì", "thành đôi thành cặp"],
        ["吉利", "jílì", "cát tường, may mắn"],
        ["公筷", "gōngkuài", "đũa chung (dùng gắp thức ăn trên bàn tiệc)"]
      ],
      culturalNoteVi: "Tại sao người xưa đổi tên đũa từ “箸” (zhù — đồng âm với 住, nghĩa là dừng lại) sang “筷” (kuài — đồng âm với 快, nghĩa là nhanh chóng)? Vì các lái buôn đi thuyền vùng Giang Nam kiêng chữ “dừng lại”, nên gọi chệch thành “khoái tử” để cầu thuyền xuôi gió đi nhanh!",
      culturalNoteZh: "趣闻：古人原称筷子为“箸”，因船家忌讳“住（停滞）”，改称寓意顺风顺水的“快儿”，后来加上竹字头成了“筷”。"
    },

    {
      id: "food_dumplings",
      cat: "cuisine",
      level: "HSK 3",
      readTimeMin: 2,
      image: "./assets/culture/food_dumplings.jpg",
      isAiImage: true,
      badgeVi: "Ẩm Thực Trung Hoa • 03",
      badgeZh: "中华饮食 • 03",
      titleZh: "饺子与长寿面：把美好祝福包进饭碗里",
      titlePinyin: "Jiǎozi yǔ Chángshòumiàn: Bǎ měihǎo zhùfú bāojìn fànwǎn lǐ",
      titleVi: "Sủi Cảo & Mì Trường Thọ: Gói trọn lời chúc bình an vào từng bữa ăn",
      leadVi: "Đêm giao thừa cả nhà quây quần gói sủi cảo hình thỏi bạc nguyên bảo; ngày sinh nhật ăn bát mì sợi dài không cắt — ẩm thực Trung Hoa luôn biết cách “nói lời chúc”.",
      leadZh: "除夕夜全家围坐包饺子，过生日吃一碗不断的长寿面，中国饮食总把团圆与祝福融入日常味道。",
      paragraphs: [
        {
          zh: "在中国北方，有一句人人皆知的俗语：“好吃不过饺子。”每逢农历除夕，全家人围坐在餐桌旁，有人擀皮，有人调馅，有人包饺子，热热闹闹地守岁迎新。因为饺子的外形酷似古代的金银元宝，而且“饺子”谐音“交子”（新旧年份交替之际），所以吃饺子寓意着辞旧迎新、招财进宝。",
          pinyin: "Zài Zhōngguó běifāng, yǒu yí jù rénrén jiēzhī de súyǔ: 'Hǎochī búguò jiǎozi.' Měiféng nónglì chúxī, quánjiārén wéizuò zài cānzhuō páng, yǒurén gǎnpí, yǒurén tiáoxiàn, yǒurén bāo jiǎozi, rèrènàonào de shǒusuì yíngxīn. Yīnwèi jiǎozi de wàixíng kùsì gǔdài de jīnyín yuánbǎo, érqiě 'jiǎozi' xiéyīn 'jiāozǐ' (xīnjiù niánfèn jiāotì zhī jì), suǒyǐ chī jiǎozi yùyì zhe cíjiù yíngxīn, zhāocái jìnbǎo.",
          vi: "Ở miền Bắc Trung Quốc có câu tục ngữ ai cũng biết: “Không gì ngon bằng sủi cảo.” Mỗi dịp đêm giao thừa âm lịch, cả gia đình quây quần bên bàn ăn, người cán vỏ, người trộn nhân, người gói bánh rộn ràng đón năm mới. Vì dáng sủi cảo giống thỏi bạc nguyên bảo thời xưa, lại đồng âm với “giao tý” (thời khắc chuyển giao năm cũ – năm mới), nên ăn sủi cảo mang ý nghĩa tiễn cũ đón mới, cầu tài lộc sung túc."
        },
        {
          zh: "除了春节，中国人在过生日时常常要吃一碗热腾腾的“长寿面”。长寿面的面条做得又细又长，最讲究的是下锅后尽量保持一根不断，吃的时候也不要用牙齿轻易咬断，以此象征福寿绵长、健康平安。碗里通常还会卧上一两个荷包蛋，代表生活圆满顺遂。",
          pinyin: "Chúle Chūnjié, Zhōngguórén zài guò shēngrì shí chángcháng yào chī yì wǎn rèténgténg de 'chángshòumiàn'. Chángshòumiàn de miàntiáo zuòde yòu xì yòu cháng, zuì jiǎngjiu de shì xiàguō hòu jǐnliàng bǎochí yì gēn búduàn, chī de shíhou yě búyào yòng yáchǐ qīngyì yǎoduàn, yǐcǐ xiàngzhēng fúshòu miáncháng, jiànkāng píng'ān. Wǎn lǐ tōngcháng hái huì wò shàng yī-liǎng gè hébāodàn, dàibiǎo shēnghuó yuánmǎn shùnsuì.",
          vi: "Ngoài dịp Tết, người Trung Quốc vào ngày sinh nhật thường ăn một bát “mì trường thọ” nóng hổi. Sợi mì được làm vừa mảnh vừa dài, điều quan trọng nhất là khi nấu giữ sợi mì không đứt và lúc ăn cũng không tùy tiện cắn đứt, tượng trưng cho phúc thọ dài lâu, khỏe mạnh bình an. Trong bát thường có thêm một hoặc hai quả trứng chần tròn trịa, cầu mong cuộc sống viên mãn suôn sẻ."
        },
        {
          zh: "这种通过谐音和外形寄托心愿的传统，在中国美食中随处可见：年夜饭上吃鱼寓意“年年有余”，吃年糕希望“步步高升”，吃汤圆祝福“团团圆圆”。看似平常的一碗家常饭，承载的正是家人之间最朴素而温暖的牵挂。",
          pinyin: "Zhè zhǒng tōngguò xiéyīn hé wàixíng jìtuō xīnyuàn de chuántǒng, zài Zhōngguó měishí zhōng suíchù kějiàn: niányèfàn shàng chī yú yùyì 'niánnián yǒuyú', chī niángāo xīwàng 'bùbù gāoshēng', chī tāngyuán zhùfú 'tuántuán yuányuán'. Kànsì píngcháng de yì wǎn jiāchángfàn, chéngzài de zhèng shì jiārén zhījiān zuì pǔsù ér wēnnuǎn de qiānguà.",
          vi: "Truyền thống gửi gắm ước nguyện qua đồng âm và hình dáng này xuất hiện khắp nơi trong ẩm thực Trung Hoa: bữa cơm tất niên ăn cá (鱼 yú) cầu “niên niên hữu dư” (年年有余 — năm nào cũng dư dả), ăn bánh tổ (年糕 niángāo) chúc thăng tiến mỗi năm, ăn bánh trôi (汤圆 tāngyuán) chúc đoàn viên. Một bát cơm nhà tưởng chừng bình dị lại chứa đựng tình thương mộc mạc mà ấm áp nhất của gia đình."
        }
      ],
      vocab: [
        ["除夕", "chúxī", "đêm giao thừa (tất niên 30 Tết)"],
        ["谐音", "xiéyīn", "đồng âm, chơi chữ đồng âm"],
        ["长寿面", "chángshòumiàn", "mì trường thọ (ăn ngày sinh nhật)"],
        ["年年有余", "niánnián yǒuyú", "năm nào cũng dư dả (chơi chữ từ 鱼 — cá)"],
        ["承载", "chéngzài", "chứa đựng, chuyên chở (tình cảm, giá trị)"]
      ],
      culturalNoteVi: "Điểm cực hay trong đề đọc hiểu HSK 3–4: hay hỏi mối liên hệ giữa món ăn và lời chúc — nhớ nhanh bộ tứ kinh điển: **饺子** (đoàn viên, phát tài), **鱼** (dư dả), **年糕** (thăng tiến), **长寿面** (sống lâu)!",
      culturalNoteZh: "HSK 阅读高频文化点：饺子（团圆招财）、鱼（年年有余）、年糕（步步高升）、长寿面（健康长寿）。"
    },

    {
      id: "food_dimsum",
      cat: "cuisine",
      level: "HSK 3–4",
      readTimeMin: 2,
      image: "./assets/culture/food_dimsum.jpg",
      isAiImage: true,
      badgeVi: "Ẩm Thực Trung Hoa • 04",
      badgeZh: "中华饮食 • 04",
      titleZh: "广式早茶与点心：“一盅两件”的慢生活",
      titlePinyin: "Guǎngshì Zǎochá yǔ Diǎnxin: 'Yìzhōng liǎngjiàn' de mànshēnghuó",
      titleVi: "Trà Sáng Quảng Đông & Dimsum: Nhịp sống thư thái bên xửng tre nóng",
      leadVi: "Không vội vã như bữa sáng công sở, đi “ẩm trà” ở Quảng Châu hay Hồng Kông là lúc nhâm nhi ấm trà nóng, gắp miếng há cảo tôm trong veo và trò chuyện rôm rả.",
      leadZh: "一壶热茶、几笼精致点心，广式早茶不仅是一顿早餐，更是岭南人悠闲社交的生活方式。",
      paragraphs: [
        {
          zh: "在广东和香港，人们见面打招呼常说“得闲饮茶”，意思是有空一起去喝早茶。广式早茶并不是单纯喝茶，而是以热茶配各式精致小吃，当地人亲切地称之为“一盅两件”——一壶茶加上两笼点心，就能舒舒服服地度过一个上午。",
          pinyin: "Zài Guǎngdōng hé Xiānggǎng, rénmen jiànmiàn dǎ zhāohu cháng shuō 'déxián yǐnchá', yìsi shì yǒukòng yìqǐ qù hē zǎochá. Guǎngshì zǎochá bìng bù shì dānchún hēchá, ér shì yǐ rèchá pèi gèshì jīngzhì xiǎochī, dāngdìrén qīnqiè de chēng zhī wéi 'yìzhōng liǎngjiàn' — yì hú chá jiāshàng liǎng lóng diǎnxin, jiù néng shūshūfúfú de dùguò yí gè shàngwǔ.",
          vi: "Ở Quảng Đông và Hồng Kông, khi gặp nhau mọi người rất hay chào câu “Rảnh đi uống trà nhé” (đắc nhàn ẩm trà). Trà sáng Quảng Đông không chỉ đơn thuần là uống trà, mà là kết hợp ấm trà nóng với đủ loại điểm tâm tinh tế, được người địa phương gọi thân mật là “nhất cổ lưỡng kiện” — một ấm trà cùng hai xửng dimsum là đủ tận hưởng trọn buổi sáng thảnh thơi."
        },
        {
          zh: "茶楼里的广式点心（又称“饮茶点心”或“Dim Sum”）多达上百种，大多装在小巧的竹笼里现蒸现吃。外皮晶莹剔透、裹着鲜嫩虾仁的“虾饺”，金黄饱满的“干蒸烧卖”，松软微甜的“叉烧包”以及层次分明的“蛋挞”，合称广式早茶“四大天王”，每一口都小巧精致、回味无穷。",
          pinyin: "Chálóu lǐ de Guǎngshì diǎnxin (yòu chēng 'yǐnchá diǎnxin' huò 'Dim Sum') duōdá shàngbǎi zhǒng, dàduō zhuāng zài xiǎoqiǎo de zhúlóng lǐ xiànzhēng xiànchī. Wàipí jīngyíng tītòu, guǒzhe xiānnèn xiārén de 'xiājiǎo', jīnhuáng bǎomǎn de 'gānzhēng shāomài', sōngruǎn wēitián de 'chāshāobāo' yǐjí céngcì fēnmíng de 'dàntǎ', héchēng Guǎngshì zǎochá 'Sìdà Tiānwáng', měi yì kǒu dōu xiǎoqiǎo jīngzhì, huíwèi wúqióng.",
          vi: "Điểm tâm trong trà lâu Quảng Đông (quốc tế gọi là Dim Sum theo âm Quảng Đông của từ 点心) lên tới hàng trăm món, phần lớn được hấp nóng ngay trong những chiếc xửng tre nhỏ nhắn. Há cảo tôm vỏ trong suốt căng mọng, xíu mại vàng ươm, bánh bao xá xíu mềm thơm và bánh tart trứng nhiều lớp được mệnh danh là “Tứ đại thiên vương” của trà sáng Quảng Đông."
        },
        {
          zh: "喝早茶还有两个有趣的小细节：如果壶里没水了，不用大声喊服务员，只需把茶壶盖半掀开放在壶口边，服务员看到就会主动来续水；而在开动前，许多老广还会用第一泡热茶轻轻烫洗碗筷，既讲卫生，也成了一种充满烟火气的传统仪式。",
          pinyin: "Hē zǎochá hái yǒu liǎng gè yǒuqù de xiǎo xìjié: rúguǒ hú lǐ méi shuǐ le, búyòng dàshēng hǎn fúwùyuán, zhǐxū bǎ cháhúgài bàn xiānkāi fàngzài húkǒubiān, fúwùyuán kàndào jiù huì zhǔdòng lái xùshuǐ; ér zài kāidòng qián, xǔduō lǎo-Guǎng hái huì yòng dì-yī pào rèchá qīngqīng tàngxǐ wǎnkuài, jì jiǎng wèishēng, yě chéng le yì zhǒng chōngmǎn yānhuǒqì de chuántǒng yíshì.",
          vi: "Thưởng thức trà sáng còn có hai chi tiết rất thú vị: khi ấm trà hết nước, không cần gọi lớn phục vụ mà chỉ cần đặt hé nắp ấm lên miệng ấm, nhân viên thấy sẽ tự động tới châm thêm nước sôi; còn trước khi ăn, nhiều người Quảng Đông có thói quen dùng lượt trà nóng đầu tiên tráng nhẹ bát đũa — vừa sạch sẽ vừa trở thành nét sinh hoạt đời thường rất riêng."
        }
      ],
      vocab: [
        ["早茶", "zǎochá", "trà sáng (điểm tâm sáng kiểu Quảng Đông)"],
        ["点心", "diǎnxin", "điểm tâm, dimsum (món bánh ăn nhẹ)"],
        ["晶莹剔透", "jīngyíng tītòu", "trong suốt long lanh (tả vỏ há cảo)"],
        ["续水", "xùshuǐ", "châm thêm nước nóng vào ấm trà"],
        ["烟火气", "yānhuǒqì", "hơi thở đời sống ấm áp, gần gũi"]
      ],
      culturalNoteVi: "Từ tiếng Anh quen thuộc **Dim Sum** thực ra chính là phiên âm tiếng Quảng Đông của chữ Hán **点心 (diǎnxin)** — nghĩa gốc là “chạm nhẹ vào trái tim” (điểm tâm), tức những món bánh nhỏ ăn lót dạ đầy tinh tế!",
      culturalNoteZh: "英语里的“Dim Sum”源自粤语对“点心”的读音，原意为“点一点心”，形容小巧精致、令人愉悦的茶点。"
    },

    {
      id: "food_hotpot",
      cat: "cuisine",
      level: "HSK 4",
      readTimeMin: 2,
      image: "./assets/culture/food_hotpot.jpg",
      isAiImage: true,
      badgeVi: "Ẩm Thực Trung Hoa • 05",
      badgeZh: "中华饮食 • 05",
      titleZh: "中国火锅：热气腾腾的团圆与社交哲学",
      titlePinyin: "Zhōngguó Huǒguō: Rèqì téngténg de tuányuán yǔ shèjiāo zhéxué",
      titleVi: "Văn Hóa Lẩu Trung Hoa: Một nồi lửa ấm, trăm câu chuyện thân tình",
      leadVi: "Từ nồi lẩu đỏ chín ô cay nồng ở Trùng Khánh đến nồi lẩu đồng Bắc Kinh và nồi Uyên Ương hai ngăn hài hòa — lẩu là món ăn kéo mọi người xích lại gần nhau nhất.",
      leadZh: "无论是麻辣滚烫的川渝红锅，还是清鲜的铜锅涮肉与鸳鸯锅，火锅最迷人的是围炉共聚的温暖氛围。",
      paragraphs: [
        {
          zh: "在中国，几乎没有什么事情是一顿火锅解决不了的。火锅历史悠久，早在汉代就出现了分格炊具，到了清代甚至多次登上皇家“千叟宴”。如今，从严寒冬日到盛夏夜晚，三五好友围着翻滚的汤锅边涮边聊，早已成为中国人最喜爱的聚餐方式之一。",
          pinyin: "Zài Zhōngguó, jīhū méiyǒu shénme shìqing shì yí dùn huǒguō jiějué bù liǎo de. Huǒguō lìshǐ yōujiǔ, zǎo zài Hàndài jiù chūxiàn le fēngé chuījù, dào le Qīngdài shènzhì duōcì dēngshàng huángjiā 'Qiānsǒuyàn'. Rújīn, cóng yánhán dōngrì dào shèngxià yèwǎn, sānwǔ hǎoyǒu wéizhe fāngǔn de tāngguō biān shuàn biān liáo, zǎoyǐ chéngwéi Zhōngguórén zuì xǐ'ài de jùcān fāngshì zhī yī.",
          vi: "Ở Trung Quốc có câu nói vui: hầu như chẳng có nỗi buồn nào mà một bữa lẩu không giải quyết được. Lẩu có lịch sử rất lâu đời, ngay từ thời Hán đã có nồi chia ngăn, đến thời Thanh còn xuất hiện trong yến tiệc hoàng gia “Thiên Tẩu Yến”. Ngày nay, từ đông giá rét tới đêm hè, nhóm bạn thân ngồi quanh nồi nước dùng sôi sùng sục vừa nhúng vừa chuyện trò đã trở thành kiểu tụ họp được yêu thích nhất."
        },
        {
          zh: "中国火锅流派众多，各具风味：四川和重庆火锅以牛油红汤和九宫格著称，辣椒与花椒的香气热辣奔放；老北京铜锅涮肉讲究清水加葱姜，突出鲜嫩羊肉的原汁原味，配上一碗醇厚芝麻酱；广东潮汕牛肉火锅和云南菌菇火锅则以清汤取胜，鲜甜滋补。",
          pinyin: "Zhōngguó huǒguō liúpài zhòngduō, gèjù fēngwèi: Sìchuān hé Chóngqìng huǒguō yǐ niúyóu hóngtāng hé jiǔgōnggé zhùchēng, làjiāo yǔ huājiāo de xiāngqì rèlā bēnfàng; lǎo-Běijīng tóngguō shuànròu jiǎngjiu qīngshuǐ jiā cōngjiāng, tūchū xiānnèn yángròu de yuánzhī yuánwèi, pèi shàng yì wǎn chúnhòu zhīmajàng; Guǎngdōng Cháoshàn niúròu huǒguō hé Yúnnán jūngū huǒguō zé yǐ qīngtāng qǔshèng, xiāntián zībǔ.",
          vi: "Lẩu Trung Quốc có rất nhiều trường phái đặc sắc: lẩu Tứ Xuyên – Trùng Khánh nổi danh với nước cốt dầu bò đỏ rực và nồi chia chín ô cay nồng phóng khoáng; lẩu đồng nhúng thịt cừu Bắc Kinh dùng nước trong thả hành gừng để tôn vị ngọt tự nhiên của thịt, chấm cùng sốt mè béo ngậy; còn lẩu bò Triều Sán (Quảng Đông) và lẩu nấm Vân Nam lại chinh phục thực khách nhờ nước dùng thanh ngọt bổ dưỡng."
        },
        {
          zh: "为了让嗜辣与不吃辣的朋友都能尽兴，人们巧妙设计出中间呈S形分隔的“鸳鸯锅”——一半红汤滚烫热烈，一半清汤温和醇香，恰如中国文化中“和而不同”的包容精神。无论口味如何迥异，大家都能在同一口锅里找到属于自己的那份满足。",
          pinyin: "Wèile ràng shìlà yǔ bù chīlà de péngyou dōu néng jìnxìng, rénmen qiǎomiào shèjì chū zhōngjiān chéng S-xíng fēngé de 'yuānyāngguō' — yíbàn hóngtāng gǔntàng rèliè, yíbàn qīngtāng wēnhé chúnxiāng, qiàrú Zhōngguó wénhuà zhōng 'hé ér bùtóng' de bāoróng jīngshén. Wúlùn kǒuwèi rúhé jiǒngyì, dàjiā dōu néng zài tóng yì kǒu guō lǐ zhǎodào shǔyú zìjǐ de nà fèn mǎnzú.",
          vi: "Để người ăn cay lẫn người không ăn cay đều vui vẻ, người Trung Quốc đã khéo léo sáng tạo nồi “lẩu Uyên Ương” có vách ngăn hình chữ S ở giữa — một nửa nước đỏ sôi sùng sục nồng nhiệt, một nửa nước trong dịu thanh đậm đà, hệt như tinh thần bao dung “hòa nhi bất đồng” (hòa hợp nhưng vẫn giữ nét riêng) trong văn hóa Trung Hoa."
        }
      ],
      vocab: [
        ["火锅", "huǒguō", "lẩu"],
        ["涮肉", "shuànròu", "nhúng thịt (vào nồi lẩu cho vừa chín tới)"],
        ["鸳鸯锅", "yuānyāngguō", "nồi lẩu Uyên Ương (2 ngăn cay và không cay)"],
        ["原汁原味", "yuánzhī yuánwèi", "nguyên hương nguyên vị"],
        ["和而不同", "hé ér bùtóng", "hòa hợp nhưng vẫn giữ bản sắc riêng"]
      ],
      culturalNoteVi: "Đi ăn lẩu ở Trung Quốc, nhớ động từ siêu thực dụng **涮 (shuàn — nhúng lẩu)** và cụm từ **微辣 (wēilà — cay nhẹ)** nếu chưa quen độ cay tê của Trùng Khánh – Tứ Xuyên nhé!",
      culturalNoteZh: "去川渝吃火锅时，如果不太能吃辣，点单时别忘了说“鸳鸯锅”或“微辣”哦！"
    },

    {
      id: "food_peking_duck",
      cat: "cuisine",
      level: "HSK 4",
      readTimeMin: 2,
      image: "./assets/culture/food_peking_duck.jpg",
      isAiImage: true,
      badgeVi: "Ẩm Thực Trung Hoa • 06",
      badgeZh: "中华饮食 • 06",
      titleZh: "北京烤鸭：果木清香里的百年京味名片",
      titlePinyin: "Běijīng Kǎoyā: Guǒmù qīngxiāng lǐ de bǎinián Jīngwèi míngpiàn",
      titleVi: "Vịt Quay Bắc Kinh: Biểu tượng ẩm thực cố đô thơm hương gỗ quả",
      leadVi: "Lớp da màu hổ phách giòn tan, thịt mềm mọng cuộn trong bánh tráng mỏng cùng hành hoa và tương ngọt — món ăn từ ngự thiện phòng xưa đến bàn tiệc quốc tế.",
      leadZh: "色泽枣红、外酥里嫩的北京烤鸭，以讲究的烤制工艺与卷饼吃法，成为驰名中外的“天下美味”。",
      paragraphs: [
        {
          zh: "人们常说：“不到长城非好汉，不吃烤鸭真遗憾。”北京烤鸭历史可追溯至南北朝与明清宫廷，是老北京最具代表性的名菜。传统烤鸭多选用肉质肥美的北京填鸭，经过充气、烫皮、挂糖色和晾干等多道精细工序后才送入烤炉。",
          pinyin: "Rénmen cháng shuō: 'Bú dào Chángchéng fēi hǎohàn, bù chī kǎoyā zhēn yíhàn.' Běijīng Kǎoyā lìshǐ kě zhuīsù zhì Nánběicháo yǔ Míng-Qīng gōngtíng, shì lǎo-Běijīng zuì jù dàibiǎoxìng de míngcài. Chuántǒng kǎoyā duō xuǎnyòng ròuzhì féiměi de Běijīng tiányā, jīngguò chōngqì, tàngpí, guà tángsè hé liànggān děng duōdào jīngxì gōngxù hòu cái sòngrù kǎolú.",
          vi: "Người ta thường ví von: “Chưa đến Trường Thành chưa phải hảo hán, chưa ăn vịt quay thật đáng tiếc.” Vịt quay Bắc Kinh có nguồn gốc từ thời Nam Bắc triều và phát triển rực rỡ trong cung đình Minh – Thanh. Vịt quay truyền thống chọn giống vịt Bắc Kinh thịt béo mềm, trải qua nhiều công đoạn cầu kỳ như bơm hơi tách da, dội nước sôi, phết mạch nha tạo màu rồi hong gió khô trước khi đưa vào lò."
        },
        {
          zh: "老北京烤鸭主要有“挂炉”与“焖炉”两种烤法，其中挂炉烤鸭常选用枣木、梨木等果木明火烤制，烤出的鸭子通体枣红油亮，还带着淡淡的果木清香。出炉后，经验丰富的片鸭师傅会在餐桌旁现场片鸭，每一片几乎都做到皮肉相连、薄厚均匀，宛如一场精彩的技艺表演。",
          pinyin: "Lǎo-Běijīng kǎoyā zhǔyào yǒu 'guàlú' yǔ 'mènlú' liǎng zhǒng kǎofǎ, qízhōng guàlú kǎoyā cháng xuǎnyòng zǎomù, límù děng guǒmù mínghuǒ kǎozhì, kǎochū de yāzi tōngtǐ zǎohóng yóuliàng, hái dàizhe dàndàn de guǒmù qīngxiāng. Chūlú hòu, jīngyàn fēngfù de piànyā shīfu huì zài cānzhuō páng xiànchǎng piànyā, měi yí piàn jīhū dōu zuòdào píròu xiānglián, báohòu jūnyún, wǎnrú yì chǎng jīngcǎi de jìyì biǎoyǎn.",
          vi: "Vịt quay Bắc Kinh cổ truyền có hai lối nướng chính là “quải lô” (lò treo lửa hở) và “muộn lô” (lò ủ kín), trong đó lò treo thường đốt bằng gỗ cây ăn quả như gỗ táo, gỗ lê nên da vịt chín có màu đỏ táo óng ả cùng hương thơm gỗ dịu nhẹ. Vừa ra lò, đầu bếp lành nghề sẽ đẩy xe tới tận bàn lọc thái từng lát mỏng đều đặn có cả da giòn lẫn thịt mềm, đẹp mắt như một màn trình diễn nghệ thuật."
        },
        {
          zh: "吃北京烤鸭也非常讲究仪式感：先取一张薄如蝉翼的荷叶饼铺在掌心，用葱丝蘸上醇香的甜面酱抹匀，再放上几片酥脆的鸭肉和清爽的黄瓜条，轻轻卷起送入口中——鸭皮的酥香、酱料的甘甜与蔬菜的清脆交织在一起，肥而不腻。剩下的鸭架还可以熬成奶白鲜美的鸭架汤，真正做到物尽其用。",
          pinyin: "Chī Běijīng Kǎoyā yě fēicháng jiǎngjiu yíshìgǎn: xiān qǔ yì zhāng báo rú chányì de héyèbǐng pū zài zhǎngxīn, yòng cōngsī zhàn shàng chúnxiāng de tiánmiànjiàng mǒyún, zài fàng shàng jǐ piàn sūcuì de yāròu hé qīngshuǎng de huángguātiáo, qīngqīng juǎnqǐ sòngrù kǒuzhōng — yāpí de sūxiāng, jiàngliào de gāntián yǔ shūcài de qīngcuì jiāozhī zài yìqǐ, féi ér bú nì. Shèngxià de yājià hái kěyǐ áo chéng nǎibái xiānměi de yājiàtāng, zhēnzhèng zuòdào wùjìnqíyòng.",
          vi: "Thưởng thức vịt quay Bắc Kinh cũng rất giàu tính nghi thức: trải một lá bánh tráng mỏng tang lên lòng bàn tay, dùng cọng hành chẻ chấm tương ngọt phết đều, đặt vài lát vịt giòn thơm cùng thanh dưa chuột mát lành rồi cuốn gọn lại. Vị giòn béo của da, ngọt đậm của tương và tươi mát của rau hòa quyện hoàn hảo mà không hề ngấy. Phần khung xương còn lại thường được ninh thành nồi canh xương vịt trắng sữa ngọt thanh, tận dụng trọn vẹn không lãng phí."
        }
      ],
      vocab: [
        ["工序", "gōngxù", "công đoạn, quy trình chế biến"],
        ["果木", "guǒmù", "gỗ cây ăn quả (gỗ táo, gỗ lê dùng quay vịt)"],
        ["薄如蝉翼", "báo rú chányì", "mỏng như cánh ve"],
        ["肥而不腻", "féi ér bú nì", "béo ngậy nhưng không hề ngấy"],
        ["物尽其用", "wùjìnqíyòng", "tận dụng tối đa, không lãng phí"]
      ],
      culturalNoteVi: "Từ **肥而不腻 (féi ér bú nì — béo mà không ngấy)** và **外酥里嫩 (wài sū lǐ nèn — ngoài giòn trong mềm)** là hai thành ngữ 4 chữ cực đỉnh để miêu tả đồ ăn ngon trong bài thi Nói (HSKK) và Viết HSK 4–5!",
      culturalNoteZh: "写作与口语加分表达：形容烤鸭或美食时，“外酥里嫩、肥而不腻、色香味俱全”非常地道实用。"
    }
  ];
})();
