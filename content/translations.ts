export type Language = 'mr' | 'en';

export type ProductCategory = 'sweet' | 'khawa' | 'paneer' | 'ghee';

export interface ProductImageItem {
  src: string;
  alt: string;
}

export interface ProductTranslation {
  id: string;
  category: ProductCategory;
  name: string;
  pricePerKg: number;
  rateLabel: string;
  rateAmountLabel: string;
  ctaLabel: string;
  images: ProductImageItem[];
}

export interface HeroSlide {
  src: string;
  alt: string;
  caption: string;
}

export interface FeatureTranslation {
  id: 'milk' | 'khawa' | 'purity' | 'delivery';
  title: string;
  description: string;
}

export interface ReelItemTranslation {
  id: string;
  videoSrc: string;
  posterSrc: string;
  ariaLabel: string;
  caption?: string;
}

export interface TranslationSchema {
  lang: Language;
  brand: {
    name: string;
    ownerName: string;
    ownerLabel: string;
    locationShort: string;
    logoAlt: string;
    whatsappNumber: string;
    phoneDisplay: string;
    phoneHref: string;
  };
  seo: {
    title: string;
    description: string;
    ogLocale: string;
    areaServed: string[];
    addressLocality: string;
    addressRegion: string;
    streetAddress: string;
    postalCode: string;
    openingHours: string;
  };
  nav: {
    products: string;
    whyUs: string;
    bulkOrders: string;
    reviews: string;
    contact: string;
    orderWhatsapp: string;
    openMenu: string;
    closeMenu: string;
    primaryNavLabel: string;
  };
  hero: {
    headline: string;
    subheading: string;
    primaryCta: string;
    secondaryCta: string;
    whatsappPrefill: string;
    villageBgAlt: string;
    prevSlideLabel: string;
    nextSlideLabel: string;
    slideDotLabel: (index: number) => string;
    slides: HeroSlide[];
    trustPoints: [string, string, string];
  };
  products: {
    heading: string;
    subtitle: string;
    pureBadge: string;
    rateUnitLabel: string;
    prevPhotoLabel: string;
    nextPhotoLabel: string;
    items: ProductTranslation[];
  };
  orderModal: {
    title: string;
    closeLabel: string;
    productLabel: string;
    rateLabel: string;
    weightLabel: string;
    weights: { grams: number; label: string }[];
    moreOptionsLabel: string;
    sweetnessLabel: string;
    sweetnessOptions: { value: string; label: string }[];
    packingLabel: string;
    packingOptions: { value: string; label: string }[];
    estimatedTotalLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    pincodeLabel: string;
    pincodePlaceholder: string;
    cityLabel: string;
    districtLabel: string;
    stateLabel: string;
    postalLookupLoading: string;
    postalLookupSuccess: string;
    postalLookupNotFound: string;
    postalLookupError: string;
    submitButton: string;
    validation: {
      nameRequired: string;
      mobileInvalid: string;
      addressRequired: string;
      pincodeInvalid: string;
      pincodeLookupPending: string;
      cityRequired: string;
      districtRequired: string;
      stateRequired: string;
      productsRequired: string;
    };
    readyTitle: string;
    readyHint: string;
    openWhatsappButton: string;
    whatsappOrderTemplate: (data: {
      products: { productName: string; weightGrams: number; estimatedTotal: number }[];
      estimatedTotal: number;
      sweetness?: string;
      packing: string;
      customerName: string;
      mobile: string;
      address: string;
    }) => string;
  };
  whyUs: {
    heading: string;
    subtitle: string;
    story: string;
    villageHorizonAlt: string;
    stats: [
      { value: string; label: string },
      { value: string; label: string },
      { value: string; label: string },
    ];
    features: FeatureTranslation[];
    craftReelsHeading: string;
    craftReels: ReelItemTranslation[];
  };
  bulkOrders: {
    heading: string;
    subtitle: string;
    benefits: [string, string, string];
    callPrompt: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      mobileLabel: string;
      mobilePlaceholder: string;
      productLabel: string;
      quantityLabel: string;
      unitLabel: string;
      units: { value: 'kg' | 'g' | 'piece' | 'litre'; label: string }[];
      deliveryLabel: string;
      deliveryPlaceholder: string;
      addressLabel: string;
      addressPlaceholder: string;
      pincodeLabel: string;
      pincodePlaceholder: string;
      cityLabel: string;
      districtLabel: string;
      stateLabel: string;
      postalLookupLoading: string;
      postalLookupSuccess: string;
      postalLookupNotFound: string;
      postalLookupError: string;
      getLocationButton: string;
      retryLocationButton: string;
      locatingMessage: string;
      locationCapturedMessage: string;
      notesLabel: string;
      notesPlaceholder: string;
      submitButton: string;
      validation: {
        nameRequired: string;
        mobileInvalid: string;
        productsRequired: string;
        addressRequired: string;
        pincodeInvalid: string;
        pincodeLookupPending: string;
        cityRequired: string;
        districtRequired: string;
        stateRequired: string;
        deliveryRequired: string;
        locationRequired: string;
        locationPermissionDenied: string;
        locationPositionUnavailable: string;
        locationTimeout: string;
        locationUnsupported: string;
        productQuantityInvalid: string;
      };
      confirmationTitle: string;
      confirmationHint: string;
      openWhatsappButton: string;
      whatsappTemplate: (data: {
        name: string;
        mobile: string;
        products: { product: string; quantity: string; unit: string }[];
        address: string;
        delivery: string;
        latitude: number;
        longitude: number;
        notes: string;
      }) => string;
    };
  };
  reviews: {
    heading: string;
    subtitle: string;
    customerReviews: {
      heading: string;
      writeHeading: string;
      closeLabel: string;
      nameLabel: string;
      cityLabel: string;
      productLabel: string;
      productHint: string;
      ratingLabel: string;
      ratingOptionLabel: (rating: number) => string;
      commentLabel: string;
      commentPlaceholder: string;
      submitButton: string;
      submittingLabel: string;
      successMessage: string;
      emptyMessage: string;
      loadingMessage: string;
      loadErrorMessage: string;
      submitErrorMessage: string;
      validation: {
        nameRequired: string;
        cityRequired: string;
        productRequired: string;
        ratingRequired: string;
        commentRequired: string;
      };
    };
    labels: {
      playLabel: string;
      pauseLabel: string;
      muteLabel: string;
      unmuteLabel: string;
      expandLabel: string;
      closeLabel: string;
      prevLabel: string;
      nextLabel: string;
      reelAriaPrefix: string;
    };
    items: ReelItemTranslation[];
  };
  contact: {
    heading: string;
    subtitle: string;
    ownerLabel: string;
    addressLabel: string;
    addressValue: string;
    mapTitle: string;
    navigateLabel: string;
    hoursLabel: string;
    hoursValue: string;
    phoneLabel: string;
    whatsappLabel: string;
    whatsappValue: string;
    whatsappButton: string;
    callButton: string;
    whatsappPrefill: string;
  };
  footer: {
    tagline: string;
    copyright: string;
    cities: string;
    whatsappLabel: string;
    designedBy: string;
  };
  mobileBar: {
    orderWhatsapp: string;
    call: string;
  };
}

export const translations: Record<Language, TranslationSchema> = {
  mr: {
    lang: 'mr',
    brand: {
      name: 'गावठी पेढा',
      ownerName: 'साईनाथ चोथे',
      ownerLabel: 'संचालक',
      locationShort: 'नेवरगाव, ता. गंगापूर · महाराष्ट्रभर डिलिव्हरी',
      logoAlt: 'गावठी पेढेवाला — नेवरगावकर',
      whatsappNumber: '919371459225',
      phoneDisplay: '+91 93714 59225',
      phoneHref: 'tel:+919371459225',
    },
    seo: {
      title: 'Gavthi Pedha (गावठी पेढा) | नेवरगाव, गंगापूर',
      description:
        'नेवरगाव, ता. गंगापूर येथील अस्सल गावठी पेढा (Gavthi Pedha), मलई पनीर, खवा व गावरान तूप ऑर्डर करा. छत्रपती संभाजीनगर आणि महाराष्ट्रभर डिलिव्हरी. WhatsApp करा.',
      ogLocale: 'mr_IN',
      areaServed: ['नेवरगाव', 'गंगापूर', 'छत्रपती संभाजीनगर', 'महाराष्ट्र', 'पुणे', 'मुंबई', 'नाशिक'],
      addressLocality: 'नेवरगाव',
      addressRegion: 'महाराष्ट्र',
      streetAddress: 'JVWQ+7XV, नेवरगाव',
      postalCode: '431110',
      openingHours: 'Mo-Su 07:00-21:30',
    },
    nav: {
      products: 'उत्पादने',
      whyUs: 'आमचे वैशिष्ट्य',
      bulkOrders: 'मोठ्या ऑर्डर्स',
      reviews: 'अभिप्राय',
      contact: 'संपर्क',
      orderWhatsapp: 'आता ऑर्डर करा',
      openMenu: 'मेन्यू उघडा',
      closeMenu: 'मेन्यू बंद करा',
      primaryNavLabel: 'मुख्य नेव्हिगेशन',
    },
    hero: {
      headline: 'अस्सल चव — गोदावरी उद्योग समूह',
      subheading: 'नेवरगाव, ता. गंगापूर, जि. छत्रपती संभाजीनगर येथे तयार केलेला अस्सल गावठी पेढा व शुद्ध दुग्धपदार्थ — महाराष्ट्रभर डिलिव्हरी.',
      primaryCta: 'आता ऑर्डर करा',
      secondaryCta: 'उत्पादने पहा',
      whatsappPrefill:
        'नमस्कार, मला गावठी पेढा मधून आजच्या ताज्या बॅचची ऑर्डर द्यायची आहे.',
      villageBgAlt: 'महाराष्ट्रातील हिरवेगार गाव, देशी गाय आणि पारंपरिक घरांचे चित्र',
      prevSlideLabel: 'मागील फोटो पहा',
      nextSlideLabel: 'पुढील फोटो पहा',
      slideDotLabel: (index) => `फोटो ${index} पहा`,
      slides: [
        {
          src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
          alt: 'गावठी पेढेवाला बॉक्ससह अस्सल साचाचा गावठी पेढा, ताजे पनीर, दाणेदार खवा आणि गावरान तूप बरणी',
          caption: 'पेढा, पनीर, खवा व गावरान तूप',
        },
        {
          src: '/src/assets/images/real_hero_pedha_box_1796210043490.jpg',
          alt: 'गोदावरी उद्योग समूह संचलित गावठी पेढेवाला बॉक्स व ट्रेमधील ताजे साचाचे गावठी पेढे',
          caption: 'ताजा गावठी पेढा बॉक्स',
        },
        {
          src: '/src/assets/images/brand_hero_ghee_dairy_boxes_1796209703556.jpg',
          alt: 'गावठी पेढेवाला ब्रँड पॅकिंगमधील शुद्ध गावरान तूप, ताजे पनीर आणि दाणेदार खवा',
          caption: 'शुद्ध गावरान तूप, पनीर व खवा',
        },
      ],
      trustPoints: [
        '१००% शुद्ध देशी दूध',
        'शून्य भेसळ',
        'संपूर्ण महाराष्ट्रात पोहोच',
      ],
    },
    products: {
      heading: 'ताजी उत्पादने व दर',
      subtitle: 'दररोज सकाळी ताज्या बॅचमध्ये तयार केलेले शुद्ध पदार्थ.',
      pureBadge: 'ताजे व शुद्ध',
      rateUnitLabel: 'प्रति किलो',
      prevPhotoLabel: 'मागील फोटो',
      nextPhotoLabel: 'पुढील फोटो',
      items: [
        {
          id: 'gavthi-pedha',
          category: 'sweet',
          name: 'गावठी पेढा',
          pricePerKg: 800,
          rateLabel: '₹४०० / ५०० ग्रॅम',
          rateAmountLabel: '₹८००',
          ctaLabel: 'ऑर्डर करा',
          images: [
            {
              src: '/src/assets/images/real_pedha_plate_sunlit_1796210042801.jpg',
              alt: 'मातीच्या ताटात मांडलेले अस्सल साचाचे पारंपरिक गावठी पेढे',
            },
            {
              src: '/src/assets/images/real_hero_pedha_box_1796210043490.jpg',
              alt: 'गावठी पेढेवाला नेवरगावकर बॉक्स आणि ट्रेमधील ताजे साचाचे पेढे',
            },
            {
              src: '/src/assets/images/real_pedha_batch_tray_1796210044212.jpg',
              alt: 'ताज्या खव्यापासून साच्याने बनवलेले गावठी पेढे व पॅकिंग बॉक्स',
            },
            {
              src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
              alt: 'गावठी पेढेवाला नेवरगावकर बॉक्ससह ताजे गावठी पेढे व दुग्धजन्य पदार्थ',
            },
          ],
        },
        {
          id: 'fresh-paneer',
          category: 'paneer',
          name: 'मलई पनीर',
          pricePerKg: 500,
          rateLabel: '₹२५० / ५०० ग्रॅम',
          rateAmountLabel: '₹५००',
          ctaLabel: 'ऑर्डर करा',
          images: [
            {
              src: '/src/assets/images/studio_paneer_sunlit_1796209280703.jpg',
              alt: 'केळीच्या पानावर ठेवलेले ताजे पांढरेशुभ्र मऊ गावठी पनीर व पितळी वाटीत दूध',
            },
            {
              src: '/images/product-paneer.webp',
              alt: 'केळीच्या पानावर ठेवलेले ताजे मऊ गावठी पनीर',
            },
            {
              src: '/src/assets/images/paneer_fresh_curds_1796207837737.jpg',
              alt: 'लाकडी फळीवर कापलेले ताजे मऊ पनीर व देशी दूध',
            },
            {
              src: '/src/assets/images/paneer_milk_pails_1796207838755.jpg',
              alt: 'पितळी भांड्यासह केळीच्या पानावरील शुद्ध पनीर',
            },
          ],
        },
        {
          id: 'danedar-khawa',
          category: 'khawa',
          name: 'दाणेदार खवा',
          pricePerKg: 600,
          rateLabel: '₹३०० / ५०० ग्रॅम',
          rateAmountLabel: '₹६००',
          ctaLabel: 'ऑर्डर करा',
          images: [
            {
              src: '/src/assets/images/studio_khawa_kulhad_1796209263454.jpg',
              alt: 'मातीच्या भांड्यात ताजा मऊ दाणेदार खवा आणि वेलची दाणे',
            },
            {
              src: '/images/product-khawa.webp',
              alt: 'मातीच्या भांड्यातील शुद्ध दाणेदार खवा',
            },
            {
              src: '/src/assets/images/khawa_kadhai_simmer_1796207839365.jpg',
              alt: 'लोखंडी कढईत मंद आचेवर आटवलेला ताजा दाणेदार खवा',
            },
            {
              src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
              alt: 'ताज्या दुग्धजन्य पदार्थांसह शुद्ध दाणेदार खवा',
            },
          ],
        },
        {
          id: 'pure-cow-ghee',
          category: 'ghee',
          name: 'शुद्ध गावरान तूप',
          pricePerKg: 2000,
          rateLabel: '₹१,००० / ५०० ग्रॅम',
          rateAmountLabel: '₹२,०००',
          ctaLabel: 'ऑर्डर करा',
          images: [
            {
              src: '/src/assets/images/studio_ghee_apothecary_1796209263260.jpg',
              alt: 'काचेच्या बरणीतील शुद्ध सोनेरी दाणेदार गावरान तूप आणि पितळी चमचा',
            },
            {
              src: '/src/assets/images/brand_hero_ghee_dairy_boxes_1796209703556.jpg',
              alt: 'गावरान तूप ब्रँडेड काचेची बरणी व गावठी पेढेवाला शुद्ध पॅकिंग',
            },
            {
              src: '/src/assets/images/ghee_pouring_spoon_1796207838671.jpg',
              alt: 'पितळी वाटीत ओतलेले सुगंधी दाणेदार गावरान तूप',
            },
            {
              src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
              alt: 'शुद्ध गावरान तूप बरणी आणि गावठी पेढेवाला नेवरगावकर उत्पादने',
            },
          ],
        },
      ],
    },
    orderModal: {
      title: 'ऑर्डर तपशील भरा',
      closeLabel: 'ऑर्डर फॉर्म बंद करा',
      productLabel: 'पदार्थ निवडा',
      rateLabel: '५०० ग्रॅमचा दर',
      weightLabel: 'पॅकचे वजन',
      weights: [
        { grams: 250, label: '२५० ग्रॅम' },
        { grams: 500, label: '५०० ग्रॅम' },
        { grams: 1000, label: '१००० ग्रॅम' },
        { grams: 1500, label: '१.५ किलो' },
        { grams: 2000, label: '२ किलो' },
      ],
      moreOptionsLabel: 'अतिरिक्त पर्याय (ऐच्छिक)',
      sweetnessLabel: 'साखरेचे प्रमाण',
      sweetnessOptions: [
        { value: 'नियमित पारंपरिक गोड', label: 'नियमित गोड' },
        { value: 'कमी साखर (Low Sugar)', label: 'कमी साखर (Low Sugar)' },
      ],
      packingLabel: 'पॅकिंग प्रकार',
      packingOptions: [
        { value: 'नियमित ताजे पॅकिंग', label: 'नियमित पॅकिंग' },
        { value: 'खास भेट बॉक्स पॅकिंग', label: 'भेट बॉक्स पॅकिंग' },
      ],
      estimatedTotalLabel: 'अंदाजे रक्कम',
      nameLabel: 'तुमचे पूर्ण नाव',
      namePlaceholder: 'उदा. अमोल पाटील',
      mobileLabel: 'मोबाईल नंबर',
      mobilePlaceholder: '१० अंकी मोबाईल नंबर',
      addressLabel: 'पत्ता (घर / इमारत / रस्ता)',
      addressPlaceholder: 'घर क्रमांक, इमारत, रस्ता किंवा परिसर',
      pincodeLabel: 'पिनकोड',
      pincodePlaceholder: '६ अंकी पिनकोड',
      cityLabel: 'शहर / गाव',
      districtLabel: 'जिल्हा',
      stateLabel: 'राज्य',
      postalLookupLoading: 'पिनकोड तपासत आहोत…',
      postalLookupSuccess: 'पिनकोडनुसार माहिती भरली. तपासून आवश्यक असल्यास बदला.',
      postalLookupNotFound: 'या पिनकोडसाठी माहिती मिळाली नाही. शहर, जिल्हा आणि राज्य स्वतः भरा.',
      postalLookupError: 'पिनकोड माहिती मिळवता आली नाही. कृपया शहर, जिल्हा आणि राज्य स्वतः भरा.',
      submitButton: 'WhatsApp वर ऑर्डर पाठवा',
      validation: {
        nameRequired: 'कृपया किमान २ अक्षरांचे नाव लिहा.',
        mobileInvalid: 'कृपया अचूक १० अंकी भारतीय मोबाईल नंबर लिहा.',
        addressRequired: 'कृपया तुमचा घर, इमारत किंवा रस्त्याचा पत्ता लिहा.',
        pincodeInvalid: 'कृपया अचूक ६ अंकी पिनकोड लिहा.',
        pincodeLookupPending: 'पिनकोड तपासणी पूर्ण होईपर्यंत थांबा.',
        cityRequired: 'कृपया शहर किंवा गाव लिहा.',
        districtRequired: 'कृपया जिल्हा लिहा.',
        stateRequired: 'कृपया राज्य लिहा.',
        productsRequired: 'कृपया किमान एक पदार्थ निवडा.',
      },
      readyTitle: 'ऑर्डर संदेश तयार आहे',
      readyHint: 'WhatsApp न उघडल्यास खालील बटनावर टॅप करा.',
      openWhatsappButton: 'WhatsApp मध्ये उघडा',
      whatsappOrderTemplate: ({
        products,
        estimatedTotal,
        sweetness,
        packing,
        customerName,
        mobile,
        address,
      }) =>
        `नमस्कार,\nमला खालीलप्रमाणे ऑर्डर द्यायची आहे:\n\n*ऑर्डर तपशील*\n${products.map(({ productName, weightGrams, estimatedTotal: itemTotal }, index) => `${index + 1}. ${productName} - ${weightGrams.toLocaleString('mr-IN')} ग्रॅम (₹${itemTotal.toLocaleString('mr-IN')})`).join('\n')}${sweetness ? `\n• चव: ${sweetness}` : ''}\n• पॅकिंग: ${packing}\n\n*एकूण देय रक्कम*\n₹${estimatedTotal.toLocaleString('mr-IN')}\n\n*ग्राहक तपशील*\n• नाव: ${customerName}\n• मोबाईल: ${mobile}\n• Address: ${address}`,
    },
    whyUs: {
      heading: 'गावठी पेढा का निवडावा',
      subtitle: 'नेवरगाव येथून संपूर्ण महाराष्ट्रात शुद्ध दुग्धजन्य उत्पादनांची सेवा.',
      story:
        'नेवरगाव येथील साईनाथ चोथे आणि स्थानिक गोपालक दररोज सकाळी ताजे देशी गाईचे दूध संकलित करून पारंपरिक पद्धतीने पेढा, खवा, पनीर आणि तूप तयार करतात. कोणतीही भेसळ न करता सुरक्षित पॅकिंगसह गावची खरी चव संपूर्ण महाराष्ट्रात पोहोचवली जाते.',
      villageHorizonAlt: 'गावाकडचे घर, झाडे, विहीर आणि चरणाऱ्या देशी गाईंचे २डी चित्र',
      stats: [
        { value: '१००%', label: 'शुद्ध गाईचे दूध' },
        { value: '२५+', label: 'स्थानिक गोपालक' },
        { value: 'संपूर्ण', label: 'महाराष्ट्रात पोहोच' },
      ],
      features: [
        {
          id: 'milk',
          title: 'ताजे देशी दूध',
          description: 'पावडर किंवा पाण्याशिवाय थेट फार्मवरून आणलेले ताजे दूध.',
        },
        {
          id: 'khawa',
          title: 'लोखंडी कढईत निर्मिती',
          description: 'मंद आचेवर सावकाश आटवून तयार केलेली अस्सल गावची चव.',
        },
        {
          id: 'purity',
          title: 'शून्य भेसळ',
          description: 'कृत्रिम रंग व रसायनांशिवाय फक्त शुद्ध केशर आणि वेलची.',
        },
        {
          id: 'delivery',
          title: 'संपूर्ण महाराष्ट्रात पोहोच',
          description: 'सुरक्षित पॅकिंगसह महाराष्ट्रातील सर्व प्रमुख शहरांत ताजी डिलिव्हरी.',
        },
      ],
      craftReelsHeading: 'गावठी पेढा व दुग्धपदार्थ',
      craftReels: [
        {
          id: 'pedha-authentic-taste',
          videoSrc: '/videos/gavthi-pedha-authentic-taste.mp4',
          posterSrc: '/videos/gavathi-pedha-authetic.png',
          ariaLabel: 'गावठी पेढ्याची अस्सल चव',
          caption: 'अस्सल गावठी पेढा',
        },
        {
          id: 'pedha-brand-reel',
          videoSrc: '/videos/gavthi-pedha-brand-reel.mp4',
          posterSrc: '/videos/gavathi-pedha-brand.png',
          ariaLabel: 'गावठी पेढेवाला ब्रँड व्हिडिओ',
          caption: 'गावठी पेढेवाला',
        },
        {
          id: 'pedha-order-promo',
          videoSrc: '/videos/pedha-order-promo.mp4',
          posterSrc: '/videos/pedha-order-promo.png',
          ariaLabel: 'गावठी पेढ्याची ऑर्डर देण्याचे आवाहन',
          caption: 'ऑर्डर करा',
        },
        {
          id: 'pedha-business-journey',
          videoSrc: '/videos/pedha-business-journey.mp4',
          posterSrc: '/videos/gavathi-pedha-jopurney.png',
          ariaLabel: 'गावठी पेढ्याच्या प्रवासाला मिळालेल्या ग्राहकांच्या प्रेमाबद्दल',
          caption: 'गावठी पेढा कसा बनतो?',
        },
      ],
    },
    bulkOrders: {
      heading: 'समारंभ व मोठ्या ऑर्डर्स',
      subtitle: 'लग्नकार्य व सणांसाठी संपूर्ण महाराष्ट्रात ताज्या ऑर्डर्स.',
      benefits: [
        'लग्न, बारसे व कार्यक्रमांसाठी आकर्षक कस्टम नेवरगावकर बॉक्स',
        'दिवाळी, गुढीपाडवा आणि सणांसाठी खास गिफ्ट पॅकिंग',
        'आवडीनुसार कमी साखरेचा (लो-शुगर) पेढा बनवण्याची सोय',
      ],
      callPrompt: 'तात्काळ चौकशीसाठी साईनाथ चोथे यांना WhatsApp किंवा कॉल करा:',
      form: {
        nameLabel: 'पूर्ण नाव',
        namePlaceholder: 'उदा. अमोल पाटील',
        mobileLabel: 'मोबाईल नंबर',
        mobilePlaceholder: '१० अंकी मोबाईल नंबर',
        productLabel: 'पदार्थ निवडा',
        quantityLabel: 'प्रमाण',
        unitLabel: 'एकक',
        units: [
          { value: 'kg', label: 'किलो (kg)' },
          { value: 'g', label: 'ग्रॅम (g)' },
          { value: 'piece', label: 'नग' },
          { value: 'litre', label: 'लिटर' },
        ],
        deliveryLabel: 'पोहोचवण्याचे शहर व तारीख',
        deliveryPlaceholder: 'उदा. पुणे / नाशिक / मुंबई — १५ डिसेंबर',
        addressLabel: 'पत्ता (घर / इमारत / रस्ता)',
        addressPlaceholder: 'घर क्रमांक, इमारत, रस्ता किंवा परिसर',
        pincodeLabel: 'पिनकोड',
        pincodePlaceholder: '६ अंकी पिनकोड',
        cityLabel: 'शहर / गाव',
        districtLabel: 'जिल्हा',
        stateLabel: 'राज्य',
        postalLookupLoading: 'पिनकोड तपासत आहोत…',
        postalLookupSuccess: 'पिनकोडनुसार माहिती भरली. तपासून आवश्यक असल्यास बदला.',
        postalLookupNotFound: 'या पिनकोडसाठी माहिती मिळाली नाही. शहर, जिल्हा आणि राज्य स्वतः भरा.',
        postalLookupError: 'पिनकोड माहिती मिळवता आली नाही. कृपया शहर, जिल्हा आणि राज्य स्वतः भरा.',
        getLocationButton: '📍 सध्याचे लोकेशन पाठवा',
        retryLocationButton: 'पुन्हा प्रयत्न करा',
        locatingMessage: 'लोकेशन मिळवत आहोत…',
        locationCapturedMessage: 'सध्याचे लोकेशन ऑर्डरसह पाठवले जाईल ✓',
        notesLabel: 'विशेष सूचना (ऐच्छिक)',
        notesPlaceholder: 'उदा. कमी साखर हवी आहे किंवा गिफ्ट पॅकिंग करावे',
        submitButton: 'WhatsApp वर पाठवा',
        validation: {
          nameRequired: 'कृपया किमान २ अक्षरांचे पूर्ण नाव लिहा.',
          mobileInvalid: 'कृपया अचूक १० अंकी भारतीय मोबाईल नंबर लिहा.',
          productsRequired: 'कृपया किमान एक पदार्थ निवडा.',
          addressRequired: 'कृपया तुमचा घर, इमारत किंवा रस्त्याचा पत्ता लिहा.',
          pincodeInvalid: 'कृपया अचूक ६ अंकी पिनकोड लिहा.',
          pincodeLookupPending: 'पिनकोड तपासणी पूर्ण होईपर्यंत थांबा.',
          cityRequired: 'कृपया शहर किंवा गाव लिहा.',
          districtRequired: 'कृपया जिल्हा लिहा.',
          stateRequired: 'कृपया राज्य लिहा.',
          deliveryRequired: 'कृपया डिलिव्हरीचे शहर आणि तारीख लिहा.',
          locationRequired: 'ऑर्डर पाठवण्यापूर्वी सध्याचे लोकेशन मिळवा.',
          locationPermissionDenied: 'लोकेशन परवानगी नाकारली. ब्राउझर सेटिंगमध्ये परवानगी द्या आणि पुन्हा प्रयत्न करा.',
          locationPositionUnavailable: 'सध्याचे लोकेशन उपलब्ध नाही. लोकेशन सेवा सुरू करून पुन्हा प्रयत्न करा.',
          locationTimeout: 'लोकेशन मिळवण्यास वेळ लागला. कृपया पुन्हा प्रयत्न करा.',
          locationUnsupported: 'या ब्राउझरमध्ये लोकेशन सुविधा उपलब्ध नाही.',
          productQuantityInvalid: 'कृपया किमान १ आणि ०.५ च्या पटीत योग्य प्रमाण लिहा.',
        },
        confirmationTitle: 'तुमची ऑर्डर माहिती तयार आहे',
        confirmationHint:
          'WhatsApp न उघडल्यास खालील बटनावर क्लिक करून संदेश पाठवा.',
        openWhatsappButton: 'WhatsApp मध्ये उघडा',
        whatsappTemplate: ({ name, mobile, products, address, delivery, latitude, longitude, notes }) =>
          `📋 *New Order*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${mobile}\n🏠 *Address:* ${address}${delivery ? `\n• City & Date: ${delivery}` : ''}${notes ? `\n• Notes: ${notes}` : ''}\n\n🛒 *Products:*\n${products.map(({ product, quantity, unit }, index) => `${index + 1}. ${product} - ${quantity} ${unit}`).join('\n')}\n\n📍 *Location:*\nLat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}\nhttps://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`,
      },
    },
    reviews: {
      heading: 'ग्राहकांचे अभिप्राय',
      subtitle: 'आमच्या ग्राहकांचे अनुभव आणि प्रेम.',
      customerReviews: {
        heading: 'ग्राहकांचे लिखित अभिप्राय',
        writeHeading: 'तुमचा अभिप्राय लिहा',
        closeLabel: 'अभिप्राय फॉर्म बंद करा',
        nameLabel: 'तुमचे नाव',
        cityLabel: 'शहर / गाव',
        productLabel: 'उत्पादने',
        productHint: 'लागू असलेली सर्व उत्पादने निवडा.',
        ratingLabel: 'तुमचे रेटिंग',
        ratingOptionLabel: (rating) => `५ पैकी ${rating} Star`,
        commentLabel: 'तुमचा अभिप्राय',
        commentPlaceholder: 'तुमचा अनुभव येथे लिहा',
        submitButton: 'अभिप्राय पाठवा',
        submittingLabel: 'पाठवत आहे...',
        successMessage: 'धन्यवाद! तुमचा अभिप्राय यशस्वीरीत्या पाठवला.',
        emptyMessage: 'अजून लिखित अभिप्राय आलेले नाहीत.',
        loadingMessage: 'अभिप्राय लोड होत आहेत...',
        loadErrorMessage: 'अभिप्राय लोड करता आले नाहीत. कृपया नंतर पुन्हा प्रयत्न करा.',
        submitErrorMessage: 'अभिप्राय पाठवता आला नाही. कृपया पुन्हा प्रयत्न करा.',
        validation: {
          nameRequired: 'कृपया किमान २ अक्षरांचे नाव लिहा.',
          cityRequired: 'कृपया किमान २ अक्षरांचे शहर किंवा गाव लिहा.',
          productRequired: 'कृपया उत्पादन निवडा.',
          ratingRequired: 'कृपया १ ते ५ star निवडा.',
          commentRequired: 'कृपया किमान ५ अक्षरांचा अभिप्राय लिहा.',
        },
      },
      labels: {
        playLabel: 'व्हिडिओ सुरू करा',
        pauseLabel: 'व्हिडिओ थांबवा',
        muteLabel: 'आवाज बंद करा',
        unmuteLabel: 'आवाज सुरू करा',
        expandLabel: 'मोठा व्हिडिओ पहा',
        closeLabel: 'बंद करा',
        prevLabel: 'मागील रील',
        nextLabel: 'पुढील रील',
        reelAriaPrefix: 'रील',
      },
      items: [
        {
          id: 'pure-dairy-products',
          videoSrc: '/videos/pure-dairy-products.mp4',
          posterSrc: '/videos/pure-dairy-product.png',
          ariaLabel: 'गावठी पेढा, पनीर आणि गावरान तुपाची उत्पादने',
          caption: 'पेढा, पनीर व गावरान तूप',
        },
        {
          id: 'customer-thank-you',
          videoSrc: '/videos/customer-thank-you.mp4',
          posterSrc: '/videos/customer-thankyou.png',
          ariaLabel: 'ग्राहकांचे आभार मानणारा व्हिडिओ',
          caption: 'मनःपूर्वक धन्यवाद',
        },
        {
          id: 'customer-review-gaurav-malode',
          videoSrc: '/videos/customer-review-gaurav-malode.mp4',
          posterSrc: '/videos/image-gauravdada.png',
          ariaLabel: 'गौरव दादा मालोदे यांचा ग्राहक अभिप्राय',
          caption: 'गौरव दादा मालोदे यांचे आभार',
        },
        {
          id: 'customer-review-pooja-tai',
          videoSrc: '/videos/customer-review-pooja-tai.mp4',
          posterSrc: '/videos/image-pooja.png',
          ariaLabel: 'पूजा ताई यांचा ग्राहक अभिप्राय',
          caption: 'पूजा ताईंचे आभार',
        },
      ],
    },
    contact: {
      heading: 'थेट संपर्क साधा',
      subtitle: 'ताज्या ऑर्डर किंवा नेवरगाव केंद्राशी WhatsApp वर संपर्क करा.',
      ownerLabel: 'संचालक',
      addressLabel: 'मुख्य केंद्र पत्ता',
      addressValue: 'JVWQ+7XV, नेवरगाव, महाराष्ट्र ४३१११०',
      mapTitle: 'JVWQ+7XV, नेवरगाव येथील गावठी पेढा नकाशा',
      navigateLabel: 'Google Maps मध्ये दिशा पहा',
      hoursLabel: 'वेळ',
      hoursValue: 'सकाळी ७:०० ते रात्री ९:३०',
      phoneLabel: 'फोन नंबर',
      whatsappLabel: 'WhatsApp ऑर्डर',
      whatsappValue: 'थेट WhatsApp वर ऑर्डर करा',
      whatsappButton: 'आता ऑर्डर करा',
      callButton: 'थेट कॉल करा',
      whatsappPrefill: 'नमस्कार, मला गावठी पेढा मधून ऑर्डर द्यायची आहे.',
    },
    footer: {
      tagline: '',
      copyright: '© 2026 Gavthi Pedha — Sainath Chothe. All rights reserved.',
      cities: '',
      whatsappLabel: 'WhatsApp वर संपर्क करा',
      designedBy: 'Designed By :',
    },
    mobileBar: {
      orderWhatsapp: 'आता ऑर्डर करा',
      call: 'कॉल करा',
    },
  },
  en: {
    lang: 'en',
    brand: {
      name: 'Gavthi Pedha',
      ownerName: 'Sainath Chothe',
      ownerLabel: 'Owner',
      locationShort: 'Nevargaon, Gangapur · Delivery across Maharashtra',
      logoAlt: 'Gavthi Pedhewala — Nevargaon',
      whatsappNumber: '919371459225',
      phoneDisplay: '+91 93714 59225',
      phoneHref: 'tel:+919371459225',
    },
    seo: {
      title: 'Gavthi Pedha in Nevargaon, Gangapur | Chhatrapati Sambhajinagar',
      description:
        'Order authentic Gavthi Pedha, Malai Paneer, Khava and cow ghee from Nevargaon, Gangapur, Chhatrapati Sambhajinagar. WhatsApp orders with delivery across Maharashtra.',
      ogLocale: 'en_IN',
      areaServed: ['Nevargaon', 'Gangapur', 'Chhatrapati Sambhajinagar', 'Maharashtra', 'Pune', 'Mumbai', 'Nashik'],
      addressLocality: 'Nevargaon',
      addressRegion: 'Maharashtra',
      streetAddress: 'JVWQ+7XV, Nevargaon',
      postalCode: '431110',
      openingHours: 'Mo-Su 07:00-21:30',
    },
    nav: {
      products: 'Products',
      whyUs: 'Why Us',
      bulkOrders: 'Bulk Orders',
      reviews: 'Review',
      contact: 'Contact',
      orderWhatsapp: 'Order Now',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      primaryNavLabel: 'Primary navigation',
    },
    hero: {
      headline: 'Authentic Taste — Godavari Udyog Samuh',
      subheading: 'Authentic Gavthi Pedha and pure dairy products made in Nevargaon, Gangapur, Chhatrapati Sambhajinagar district — delivered across Maharashtra.',
      primaryCta: 'Order Now',
      secondaryCta: 'View Products',
      whatsappPrefill:
        'Hello, I would like to place an order for today’s fresh batch from Gavthi Pedha.',
      villageBgAlt: '2D storybook illustration of a peaceful Maharashtra village with earthen homes and desi cow',
      prevSlideLabel: 'Previous slide',
      nextSlideLabel: 'Next slide',
      slideDotLabel: (index) => `View slide ${index}`,
      slides: [
        {
          src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
          alt: 'Gavthi Pedhewala gift box alongside authentic stamped Gavthi Pedha, Fresh Paneer, Danedar Khawa, and branded Cow Ghee jar',
          caption: 'Pedha, Paneer, Khawa & Cow Ghee',
        },
        {
          src: '/src/assets/images/real_hero_pedha_box_1796210043490.jpg',
          alt: 'Godavari Udyog Samuh Gavthi Pedhewala signature box with freshly stamped tray of Gavthi Pedhas',
          caption: 'Fresh Gavthi Pedha Box',
        },
        {
          src: '/src/assets/images/brand_hero_ghee_dairy_boxes_1796209703556.jpg',
          alt: 'Branded Cow Ghee jar, fresh Paneer on banana leaf, terracotta Danedar Khawa, and gift carton',
          caption: 'Pure Cow Ghee, Paneer & Khawa',
        },
      ],
      trustPoints: [
        '100% pure desi milk',
        'Zero preservatives',
        'All Maharashtra delivery',
      ],
    },
    products: {
      heading: 'Fresh Products & Daily Rates',
      subtitle: 'Pure village dairy essentials crafted fresh every morning.',
      pureBadge: 'Pure & Fresh',
      rateUnitLabel: 'per kg',
      prevPhotoLabel: 'Previous photo',
      nextPhotoLabel: 'Next photo',
      items: [
        {
          id: 'gavthi-pedha',
          category: 'sweet',
          name: 'Gavthi Pedha',
          pricePerKg: 800,
          rateLabel: '₹400 / 500g',
          rateAmountLabel: '₹800',
          ctaLabel: 'Order',
          images: [
            {
              src: '/src/assets/images/real_pedha_plate_sunlit_1796210042801.jpg',
              alt: 'Sunlit stoneware plate stacked with authentic stamped sunburst Gavthi Pedhas',
            },
            {
              src: '/src/assets/images/real_hero_pedha_box_1796210043490.jpg',
              alt: 'Branded Gavthi Pedhewala Nevargaonkar box beside open tray of freshly stamped Gavthi Pedhas',
            },
            {
              src: '/src/assets/images/real_pedha_batch_tray_1796210044212.jpg',
              alt: 'Freshly molded sunburst Gavthi Pedhas in stainless tray beside traditional red press and branded box',
            },
            {
              src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
              alt: 'Branded Gavthi Pedhewala Nevargaonkar four-product assortment with stamped Gavthi Pedha',
            },
          ],
        },
        {
          id: 'fresh-paneer',
          category: 'paneer',
          name: 'Malai Paneer',
          pricePerKg: 500,
          rateLabel: '₹250 / 500g',
          rateAmountLabel: '₹500',
          ctaLabel: 'Order',
          images: [
            {
              src: '/src/assets/images/studio_paneer_sunlit_1796209280703.jpg',
              alt: 'Sunlit studio shoot of fresh soft white paneer blocks on banana leaf with brass milk cup',
            },
            {
              src: '/images/product-paneer.webp',
              alt: 'Fresh cubes of pure desi cow paneer served on a banana leaf',
            },
            {
              src: '/src/assets/images/paneer_fresh_curds_1796207837737.jpg',
              alt: 'Fresh homemade paneer block and slices on rustic board with milk',
            },
            {
              src: '/src/assets/images/paneer_milk_pails_1796207838755.jpg',
              alt: 'Fresh desi paneer on green banana leaf beside traditional brass pot',
            },
          ],
        },
        {
          id: 'danedar-khawa',
          category: 'khawa',
          name: 'Khava',
          pricePerKg: 600,
          rateLabel: '₹300 / 500g',
          rateAmountLabel: '₹600',
          ctaLabel: 'Order',
          images: [
            {
              src: '/src/assets/images/studio_khawa_kulhad_1796209263454.jpg',
              alt: 'Sunlit studio bowl of fresh grainy Danedar Khawa beside green cardamom pods',
            },
            {
              src: '/images/product-khawa.webp',
              alt: 'Clay pot filled with fresh grainy Danedar Khawa',
            },
            {
              src: '/src/assets/images/khawa_kadhai_simmer_1796207839365.jpg',
              alt: 'Slow-cooked grainy Danedar Khawa simmered in traditional iron kadhai',
            },
            {
              src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
              alt: 'Fresh Danedar Khawa alongside authentic Gavthi Pedha and desi cow ghee',
            },
          ],
        },
        {
          id: 'pure-cow-ghee',
          category: 'ghee',
          name: 'Pure Cow Ghee',
          pricePerKg: 2000,
          rateLabel: '₹1,000 / 500g',
          rateAmountLabel: '₹2,000',
          ctaLabel: 'Order',
          images: [
            {
              src: '/src/assets/images/studio_ghee_apothecary_1796209263260.jpg',
              alt: 'Sunlit crystal glass jar of golden granular Desi Cow Ghee with brass spoon',
            },
            {
              src: '/src/assets/images/brand_hero_ghee_dairy_boxes_1796209703556.jpg',
              alt: 'Branded Gavthi Pedhewala cow ghee jar with burlap lid and fresh dairy assortment',
            },
            {
              src: '/src/assets/images/ghee_pouring_spoon_1796207838671.jpg',
              alt: 'Brass spoon pouring golden granular pure desi cow ghee into katori',
            },
            {
              src: '/src/assets/images/real_hero_four_products_1796210045730.jpg',
              alt: 'Pure Cow Ghee jar with Gavthi Pedhewala Nevargaonkar product range',
            },
          ],
        },
      ],
    },
    orderModal: {
      title: 'Order Details',
      closeLabel: 'Close order dialog',
      productLabel: 'Select Products',
      rateLabel: '500g Rate',
      weightLabel: 'Pack size',
      weights: [
        { grams: 250, label: '250g' },
        { grams: 500, label: '500g' },
        { grams: 1000, label: '1000g' },
        { grams: 1500, label: '1.5 kg' },
        { grams: 2000, label: '2 kg' },
      ],
      moreOptionsLabel: 'Optional preferences',
      sweetnessLabel: 'Sweetness Preference',
      sweetnessOptions: [
        { value: 'Regular Traditional Sweet', label: 'Regular Sweet' },
        { value: 'Low Sugar', label: 'Low Sugar' },
      ],
      packingLabel: 'Packing Preference',
      packingOptions: [
        { value: 'Standard Fresh Pack', label: 'Standard Pack' },
        { value: 'Festive Gift Box', label: 'Gift Box Pack' },
      ],
      estimatedTotalLabel: 'Estimated Total',
      nameLabel: 'Your Full Name',
      namePlaceholder: 'e.g. Amol Patil',
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: '10-digit mobile number',
      addressLabel: 'Address Line (House / Building / Street)',
      addressPlaceholder: 'House number, building, street or area',
      pincodeLabel: 'PIN Code',
      pincodePlaceholder: '6-digit PIN code',
      cityLabel: 'City / Town / Village',
      districtLabel: 'District',
      stateLabel: 'State',
      postalLookupLoading: 'Looking up PIN code…',
      postalLookupSuccess: 'Address details filled from the PIN code. Review and edit if needed.',
      postalLookupNotFound: 'No details found for this PIN code. Enter city, district and state manually.',
      postalLookupError: 'Could not look up this PIN code. Enter city, district and state manually.',
      submitButton: 'Order on WhatsApp',
      validation: {
        nameRequired: 'Please enter your name (at least 2 characters).',
        mobileInvalid: 'Please enter a valid 10-digit Indian mobile number.',
        addressRequired: 'Please enter your house, building or street address.',
        pincodeInvalid: 'Please enter a valid 6-digit PIN code.',
        pincodeLookupPending: 'Wait for the PIN code lookup to finish.',
        cityRequired: 'Please enter a city, town or village.',
        districtRequired: 'Please enter a district.',
        stateRequired: 'Please enter a state.',
        productsRequired: 'Please select at least one product.',
      },
      readyTitle: 'Order summary is ready',
      readyHint: 'Tap below if WhatsApp did not open automatically.',
      openWhatsappButton: 'Open WhatsApp',
      whatsappOrderTemplate: ({
        products,
        estimatedTotal,
        sweetness,
        packing,
        customerName,
        mobile,
        address,
      }) =>
        `Hello,\nI would like to place the following order:\n\n*Order details*\n${products.map(({ productName, weightGrams, estimatedTotal: itemTotal }, index) => `${index + 1}. ${productName} - ${weightGrams.toLocaleString('en-IN')}g (₹${itemTotal.toLocaleString('en-IN')}`).join('\n')}${sweetness ? `\n• Preference: ${sweetness}` : ''}\n• Packing: ${packing}\n\n*Total to Pay*\n₹${estimatedTotal.toLocaleString('en-IN')}\n\n*Customer details*\n• Name: ${customerName}\n• Mobile: ${mobile}\n• Address: ${address}`,
    },
    whyUs: {
      heading: 'Why Gavthi Pedha',
      subtitle: 'Fresh, pure dairy essentials crafted in Nevargaon and delivered across Maharashtra.',
      story:
        'Led by Sainath Chothe in Nevargaon, our dairy partners with trusted local cow farmers every morning to craft pure pedha, fresh paneer, grainy khawa, and desi ghee. Every batch is slow-cooked cleanly and packed fresh for homes across Maharashtra.',
      villageHorizonAlt: '2D cartoon panorama of Maharashtra village homes, trees, well, and grazing cows',
      stats: [
        { value: '100%', label: 'Pure Cow Milk' },
        { value: '25+', label: 'Local Farmers' },
        { value: 'All MH', label: 'Statewide Delivery' },
      ],
      features: [
        {
          id: 'milk',
          title: 'Pure Desi Milk',
          description: 'Unadulterated farm-sourced cow milk with zero milk powder.',
        },
        {
          id: 'khawa',
          title: 'Slow-Cooked Khawa',
          description: 'Simmered gently in heavy iron kadhais for rich aroma.',
        },
        {
          id: 'purity',
          title: 'Zero Preservatives',
          description: 'Only natural cardamom and saffron—never chemicals.',
        },
        {
          id: 'delivery',
          title: 'All Maharashtra Delivery',
          description: 'Freshly packed batches dispatched reliably across Maharashtra.',
        },
      ],
      craftReelsHeading: 'Gavthi Pedha & Dairy Products',
      craftReels: [
        {
          id: 'pedha-authentic-taste',
          videoSrc: '/videos/gavthi-pedha-authentic-taste.mp4',
          posterSrc: '/videos/gavathi-pedha-authetic.png',
          ariaLabel: 'The authentic taste of Gavthi Pedha',
          caption: 'Authentic Gavthi Pedha',
        },
        {
          id: 'pedha-brand-reel',
          videoSrc: '/videos/gavthi-pedha-brand-reel.mp4',
          posterSrc: '/videos/gavathi-pedha-brand.png',
          ariaLabel: 'Gavthi Pedhewala brand video',
          caption: 'Gavthi Pedhewala',
        },
        {
          id: 'pedha-order-promo',
          videoSrc: '/videos/pedha-order-promo.mp4',
          posterSrc: '/videos/pedha-order-promo.png',
          ariaLabel: 'An invitation to order Gavthi Pedha',
          caption: 'Place an Order',
        },
        {
          id: 'pedha-business-journey',
          videoSrc: '/videos/pedha-business-journey.mp4',
          posterSrc: '/videos/gavathi-pedha-jopurney.png',
          ariaLabel: 'Customer appreciation for the Gavthi Pedha journey',
          caption: 'How is Gavthi Pedha made?',
        },
      ],
    },
    bulkOrders: {
      heading: 'Bulk & Festival Orders',
      subtitle: 'Fresh wedding and festival batches delivered across Maharashtra.',
      benefits: [
        'Custom Nevargaonkar pedha boxes for weddings and ceremonies',
        'Festive gift hampers with clean traditional packaging',
        'Low-sugar pedha batches prepared on advance request',
      ],
      callPrompt: 'WhatsApp or call Sainath Chothe directly for urgent bookings:',
      form: {
        nameLabel: 'Full Name',
        namePlaceholder: 'e.g. Amol Patil',
        mobileLabel: 'Mobile Number',
        mobilePlaceholder: '10-digit mobile number',
        productLabel: 'Select Product',
        quantityLabel: 'Quantity',
        unitLabel: 'Unit',
        units: [
          { value: 'kg', label: 'kg' },
          { value: 'g', label: 'g' },
          { value: 'piece', label: 'piece' },
          { value: 'litre', label: 'litre' },
        ],
        deliveryLabel: 'City & Delivery Date',
        deliveryPlaceholder: 'e.g. Pune / Nashik / Mumbai — 15 December',
        addressLabel: 'Address Line (House / Building / Street)',
        addressPlaceholder: 'House number, building, street or area',
        pincodeLabel: 'PIN Code',
        pincodePlaceholder: '6-digit PIN code',
        cityLabel: 'City / Town / Village',
        districtLabel: 'District',
        stateLabel: 'State',
        postalLookupLoading: 'Looking up PIN code…',
        postalLookupSuccess: 'Address details filled from the PIN code. Review and edit if needed.',
        postalLookupNotFound: 'No details found for this PIN code. Enter city, district and state manually.',
        postalLookupError: 'Could not look up this PIN code. Enter city, district and state manually.',
        getLocationButton: '📍 Send Current Location',
        retryLocationButton: 'Retry',
        locatingMessage: 'Getting your location…',
        locationCapturedMessage: 'Current location will be sent with your order ✓',
        notesLabel: 'Notes (Optional)',
        notesPlaceholder: 'e.g. Need low-sugar pedha or festive gift boxes',
        submitButton: 'Send on WhatsApp',
        validation: {
          nameRequired: 'Please enter your full name (at least 2 characters).',
          mobileInvalid: 'Please enter a valid 10-digit Indian mobile number.',
          productsRequired: 'Please select at least one product.',
          addressRequired: 'Please enter your house, building or street address.',
          pincodeInvalid: 'Please enter a valid 6-digit PIN code.',
          pincodeLookupPending: 'Wait for the PIN code lookup to finish.',
          cityRequired: 'Please enter a city, town or village.',
          districtRequired: 'Please enter a district.',
          stateRequired: 'Please enter a state.',
          deliveryRequired: 'Please enter the delivery city and date.',
          locationRequired: 'Get your current location before sending the order.',
          locationPermissionDenied: 'Location permission was denied. Allow location access in your browser settings and try again.',
          locationPositionUnavailable: 'Your position is unavailable. Turn on location services and try again.',
          locationTimeout: 'Getting your location took too long. Please try again.',
          locationUnsupported: 'Location is not supported by this browser.',
          productQuantityInvalid: 'Enter a valid quantity of at least 1 in increments of 0.5.',
        },
        confirmationTitle: 'Your enquiry is ready',
        confirmationHint:
          'Tap the button below if WhatsApp did not open automatically.',
        openWhatsappButton: 'Open in WhatsApp',
        whatsappTemplate: ({ name, mobile, products, address, delivery, latitude, longitude, notes }) =>
          `📋 *New Order*\n\n👤 *Name:* ${name}\n📞 *Phone:* ${mobile}\n🏠 *Address:* ${address}${delivery ? `\n• City & Date: ${delivery}` : ''}${notes ? `\n• Notes: ${notes}` : ''}\n\n🛒 *Products:*\n${products.map(({ product, quantity, unit }, index) => `${index + 1}. ${product} - ${quantity} ${unit}`).join('\n')}\n\n📍 *Location:*\nLat: ${latitude.toFixed(6)}, Long: ${longitude.toFixed(6)}\nhttps://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`,
      },
    },
    reviews: {
      heading: 'Customer Reviews',
      subtitle: 'Experiences and appreciation from our customers.',
      customerReviews: {
        heading: 'Written Customer Reviews',
        writeHeading: 'Write a review',
        closeLabel: 'Close review form',
        nameLabel: 'Your name',
        cityLabel: 'City / town',
        productLabel: 'Products',
        productHint: 'Select all products that apply.',
        ratingLabel: 'Your rating',
        ratingOptionLabel: (rating) => `${rating} out of 5 stars`,
        commentLabel: 'Your review',
        commentPlaceholder: 'Share your experience',
        submitButton: 'Submit review',
        submittingLabel: 'Submitting...',
        successMessage: 'Thank you! Your review was submitted.',
        emptyMessage: 'No written reviews yet.',
        loadingMessage: 'Loading reviews...',
        loadErrorMessage: 'Could not load reviews. Please try again later.',
        submitErrorMessage: 'Could not submit your review. Please try again.',
        validation: {
          nameRequired: 'Enter a name with at least 2 characters.',
          cityRequired: 'Enter a city or town with at least 2 characters.',
          productRequired: 'Select a product.',
          ratingRequired: 'Choose a rating from 1 to 5 stars.',
          commentRequired: 'Write a review with at least 5 characters.',
        },
      },
      labels: {
        playLabel: 'Play video',
        pauseLabel: 'Pause video',
        muteLabel: 'Mute video',
        unmuteLabel: 'Unmute video',
        expandLabel: 'Open full view',
        closeLabel: 'Close video',
        prevLabel: 'Previous reel',
        nextLabel: 'Next reel',
        reelAriaPrefix: 'Reel',
      },
      items: [
        {
          id: 'pure-dairy-products',
          videoSrc: '/videos/pure-dairy-products.mp4',
          posterSrc: '/videos/pure-dairy-product.png',
          ariaLabel: 'Gavthi Pedha, paneer, and cow ghee products',
          caption: 'Pedha, Paneer & Cow Ghee',
        },
        {
          id: 'customer-thank-you',
          videoSrc: '/videos/customer-thank-you.mp4',
          posterSrc: '/videos/customer-thankyou.png',
          ariaLabel: 'A video thanking a customer',
          caption: 'Thank you',
        },
        {
          id: 'customer-review-gaurav-malode',
          videoSrc: '/videos/customer-review-gaurav-malode.mp4',
          posterSrc: '/videos/image-gauravdada.png',
          ariaLabel: 'Customer review from Gaurav Malode',
          caption: 'Thank you, Gaurav Malode',
        },
        {
          id: 'customer-review-pooja-tai',
          videoSrc: '/videos/customer-review-pooja-tai.mp4',
          posterSrc: '/videos/image-pooja.png',
          ariaLabel: 'Customer review from Pooja Tai',
          caption: 'Thank you, Pooja Tai',
        },
      ],
    },
    contact: {
      heading: 'Visit or Contact Us',
      subtitle: 'Connect on WhatsApp for daily orders across Maharashtra.',
      ownerLabel: 'Owner',
      addressLabel: 'Dairy Kitchen Address',
      addressValue: 'JVWQ+7XV, Nevargaon, Maharashtra 431110',
      mapTitle: 'Gavthi Pedha map at JVWQ+7XV, Nevargaon',
      navigateLabel: 'Get directions in Google Maps',
      hoursLabel: 'Hours',
      hoursValue: '7:00 AM to 9:30 PM Daily',
      phoneLabel: 'Phone',
      whatsappLabel: 'WhatsApp Ordering',
      whatsappValue: 'Direct WhatsApp Order Support',
      whatsappButton: 'Order Now',
      callButton: 'Call Now',
      whatsappPrefill: 'Hello, I would like to place an order with Gavthi Pedha.',
    },
    footer: {
      tagline: 'Pure desi cow milk pedha, paneer, khawa & cow ghee crafted in Nevargaon and delivered across Maharashtra.',
      copyright: '© 2026 Gavthi Pedha — Sainath Chothe. All rights reserved.',
      cities: 'Nevargaon, Chhatrapati Sambhajinagar · All Maharashtra',
      whatsappLabel: 'Chat on WhatsApp',
      designedBy: 'Designed by',
    },
    mobileBar: {
      orderWhatsapp: 'Order Now',
      call: 'Call',
    },
  },
};
