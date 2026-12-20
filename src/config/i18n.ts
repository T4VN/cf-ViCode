export type Locale = "vi" | "en";

export const LOCALE_COOKIE_NAME = "cfv_lang";

export interface I18nDictionary {
  readonly htmlLang: Locale;
  readonly nav: {
    readonly home: string;
    readonly privacy: string;
    readonly terms: string;
    readonly paymentPolicy: string;
    readonly shippingPolicy: string;
    readonly refundPolicy: string;
    readonly switchLangLabel: string;
    readonly switchLangTarget: Locale;
  };
  readonly footer: {
    readonly ownerHeading: string;
    readonly emailLabel: string;
    readonly phoneLabel: string;
    readonly addressLabel: string;
    readonly legalLinksHeading: string;
    readonly allRightsReserved: string;
  };
  readonly consent: {
    readonly checkboxPrefix: string;
    readonly andWord: string;
    readonly checkboxSuffix: string;
  };
  readonly personalData: {
    readonly heading: string;
    readonly description: string;
    readonly viewButton: string;
    readonly deleteButton: string;
    readonly confirmDelete: string;
    readonly loading: string;
    readonly emptyResult: string;
    readonly unauthenticated: string;
    readonly deleteSuccess: string;
    readonly errorPrefix: string;
  };
  readonly ai: {
    readonly contentBadge: string;
    readonly assistantBadge: string;
    readonly disclaimer: string;
  };
  readonly game: {
    readonly ageBadgePrefix: string;
    readonly healthWarning: string;
    readonly under18TimerLabel: string;
    readonly under18RemainingPrefix: string;
    readonly under18LimitReached: string;
  };
  readonly moit: {
    readonly badgeText: string;
    readonly verifiedAlt: string;
    readonly placeholderNote: string;
  };
  readonly privacyPage: {
    readonly title: string;
    readonly description: string;
    readonly h1: string;
    readonly intro: string;
    readonly sections: readonly { readonly heading: string; readonly body: string }[];
  };
  readonly termsPage: {
    readonly title: string;
    readonly description: string;
    readonly h1: string;
    readonly intro: string;
    readonly sections: readonly { readonly heading: string; readonly body: string }[];
  };
  readonly ecommercePages: {
    readonly payment: {
      readonly title: string;
      readonly description: string;
      readonly h1: string;
      readonly body: readonly string[];
    };
    readonly shipping: {
      readonly title: string;
      readonly description: string;
      readonly h1: string;
      readonly body: readonly string[];
    };
    readonly refund: {
      readonly title: string;
      readonly description: string;
      readonly h1: string;
      readonly body: readonly string[];
    };
  };
}

export const I18N: Record<Locale, I18nDictionary> = {
  vi: {
    htmlLang: "vi",
    nav: {
      home: "Trang chủ",
      privacy: "Chính sách bảo mật",
      terms: "Điều khoản sử dụng",
      paymentPolicy: "Chính sách thanh toán",
      shippingPolicy: "Chính sách giao nhận",
      refundPolicy: "Chính sách đổi trả & hoàn tiền",
      switchLangLabel: "English",
      switchLangTarget: "en",
    },
    footer: {
      ownerHeading: "Thông tin chủ sở hữu",
      emailLabel: "Email",
      phoneLabel: "Điện thoại",
      addressLabel: "Địa chỉ",
      legalLinksHeading: "Pháp lý & Chính sách",
      allRightsReserved: "Đã đăng ký bản quyền.",
    },
    consent: {
      checkboxPrefix: "Tôi đã đọc và đồng ý với",
      andWord: "và",
      checkboxSuffix: "theo quy định bảo vệ dữ liệu cá nhân.",
    },
    personalData: {
      heading: "Quyền tự quản lý dữ liệu cá nhân (Luật 91/2025/QH15)",
      description:
        "Bạn có quyền xem hoặc yêu cầu xóa vĩnh viễn dữ liệu cá nhân đang lưu trữ trên hệ thống bất kỳ lúc nào.",
      viewButton: "Xem dữ liệu của tôi",
      deleteButton: "Xóa vĩnh viễn dữ liệu của tôi",
      confirmDelete:
        "Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản và toàn bộ dữ liệu cá nhân? Hành động này không thể hoàn tác.",
      loading: "Đang xử lý yêu cầu...",
      emptyResult: "Không có dữ liệu hoặc chưa đăng nhập.",
      unauthenticated: "Vui lòng đăng nhập để xem hoặc xóa dữ liệu cá nhân của bạn.",
      deleteSuccess: "Dữ liệu cá nhân của bạn đã được xóa vĩnh viễn và phiên đăng nhập đã đóng.",
      errorPrefix: "Lỗi:",
    },
    ai: {
      contentBadge: "Nội dung được tạo bởi AI",
      assistantBadge: "Trợ lý ảo AI",
      disclaimer:
        "Thông tin do AI tạo chỉ mang tính tham khảo, không thay thế tư vấn chuyên môn y tế, pháp lý hoặc tài chính.",
    },
    game: {
      ageBadgePrefix: "Độ tuổi",
      healthWarning: "Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe.",
      under18TimerLabel: "Thời gian chơi còn lại trong ngày (dưới 18 tuổi):",
      under18RemainingPrefix: "Còn lại",
      under18LimitReached: "Bạn đã đạt giới hạn 180 phút/ngày. Vui lòng nghỉ ngơi để bảo vệ sức khỏe.",
    },
    moit: {
      badgeText: "Khu vực gắn logo Thông báo / Đăng ký Bộ Công Thương (online.gov.vn)",
      verifiedAlt: "Đã thông báo Bộ Công Thương",
      placeholderNote: "Chưa gắn liên kết xác thực Bộ Công Thương. Chỉ hiển thị khi bật bán hàng trực tuyến.",
    },
    privacyPage: {
      title: "Chính sách bảo mật dữ liệu cá nhân | CF-ViCode",
      description:
        "Chính sách bảo vệ dữ liệu cá nhân tuân thủ Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP, hướng dẫn quyền xem và xóa dữ liệu.",
      h1: "Chính sách bảo mật dữ liệu cá nhân",
      intro:
        "Chính sách này giải thích cách chúng tôi thu thập, xử lý, lưu trữ và bảo vệ dữ liệu cá nhân của bạn theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.",
      sections: [
        {
          heading: "1. Dữ liệu thu thập và nguyên tắc tối thiểu",
          body: "Chúng tôi chỉ thu thập thông tin tối thiểu cần thiết để cung cấp dịch vụ (ví dụ: email, thông tin tài khoản). Chúng tôi không yêu cầu tải lên ảnh hoặc video giấy tờ tùy thân (CCCD/Hộ chiếu) cho xác thực tài khoản thông thường.",
        },
        {
          heading: "2. Chuyển dữ liệu ra nước ngoài & Hạ tầng Cloudflare",
          body: "Hệ thống vận hành trên hạ tầng biên toàn cầu của Cloudflare (Workers, D1, KV, R2). Nếu xử lý dữ liệu người dùng Việt Nam ở quy mô lớn hoặc chuyển dữ liệu ra nước ngoài, chủ sở hữu hệ thống có trách nhiệm lập và nộp Hồ sơ đánh giá tác động xử lý dữ liệu cá nhân qua Cổng thông tin quốc gia (Bộ Công an) trong vòng 60 ngày.",
        },
        {
          heading: "3. Quyền của chủ thể dữ liệu",
          body: "Bạn có quyền đồng ý hoặc rút lại sự đồng ý, xem lại dữ liệu cá nhân và yêu cầu xóa vĩnh viễn dữ liệu thông qua công cụ tự phục vụ ngay bên dưới hoặc liên hệ trực tiếp chủ sở hữu.",
        },
      ],
    },
    termsPage: {
      title: "Điều khoản sử dụng dịch vụ | CF-ViCode",
      description:
        "Điều khoản sử dụng website và dịch vụ trực tuyến, bao gồm quy định minh bạch về AI và vật phẩm ảo theo pháp luật Việt Nam.",
      h1: "Điều khoản sử dụng",
      intro:
        "Khi truy cập và sử dụng website này, bạn đồng ý tuân thủ các điều khoản dưới đây và các quy định pháp luật hiện hành của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.",
      sections: [
        {
          heading: "1. Quyền và trách nhiệm của người dùng",
          body: "Người dùng cam kết cung cấp thông tin trung thực, không sử dụng hệ thống vào mục đích vi phạm pháp luật, phát tán mã độc, lừa đảo hoặc xâm phạm quyền lợi hợp pháp của bên thứ ba.",
        },
        {
          heading: "2. Nội dung AI & Trách nhiệm sử dụng (Luật AI 134/2025/QH15)",
          body: "Mọi tính năng hoặc nội dung được tạo bởi AI đều được gắn nhãn nhận diện rõ ràng. AI không mạo danh chuyên gia y tế, pháp lý hoặc nhân vật có thật.",
        },
        {
          heading: "3. Quy định về điểm thưởng và vật phẩm ảo (Luật 134/2025 & Luật 71/2025)",
          body: "Mọi điểm thưởng, huy hiệu hoặc vật phẩm ảo (nếu có trong hệ thống) chỉ có giá trị sử dụng nội bộ trong phạm vi tính năng của website, tuyệt đối không có giá trị quy đổi thành tiền mặt, hiện vật hoặc tài sản mã hóa trái phép.",
        },
      ],
    },
    ecommercePages: {
      payment: {
        title: "Chính sách thanh toán minh bạch | CF-ViCode",
        description:
          "Quy định phương thức thanh toán, hiển thị giá VNĐ minh bạch và bảo mật giao dịch theo Luật Thương mại điện tử 122/2025/QH15.",
        h1: "Chính sách thanh toán",
        body: [
          "Toàn bộ giá sản phẩm và dịch vụ số được niêm yết công khai, minh bạch bằng đơn vị Đồng Việt Nam (VNĐ), đã bao gồm hoặc ghi rõ thuế/phí liên quan trước khi xác nhận đơn hàng.",
          "Hệ thống hỗ trợ các phương thức thanh toán hợp lệ do chủ sở hữu cấu hình. Giá trị đơn hàng luôn được đối soát và xác thực tại máy chủ (Server-side) để đảm bảo an toàn.",
        ],
      },
      shipping: {
        title: "Chính sách giao nhận & cấp quyền dịch vụ | CF-ViCode",
        description:
          "Thông tin thời gian giao hàng, cấp quyền truy cập dịch vụ số và phạm vi cung ứng theo Luật Thương mại điện tử 122/2025/QH15.",
        h1: "Chính sách giao nhận & cấp quyền dịch vụ số",
        body: [
          "Đối với dịch vụ số hoặc tài khoản phần mềm: quyền truy cập được kích hoạt tự động hoặc qua email xác nhận ngay sau khi thanh toán thành công.",
          "Đối với hàng hóa vật lý (nếu có): thời gian giao nhận dự kiến, phí vận chuyển và đơn vị vận chuyển được hiển thị rõ ràng trước khi khách hàng đặt hàng.",
        ],
      },
      refund: {
        title: "Chính sách đổi trả và hoàn tiền | CF-ViCode",
        description:
          "Điều kiện đổi trả, thời hạn hoàn tiền và quy trình tiếp nhận khiếu nại minh bạch theo Luật Thương mại điện tử 122/2025/QH15.",
        h1: "Chính sách đổi trả & hoàn tiền",
        body: [
          "Khách hàng có quyền yêu cầu kiểm tra, đổi trả hoặc hoàn tiền nếu sản phẩm/dịch vụ không đúng mô tả, phát sinh lỗi kỹ thuật từ hệ thống hoặc giao dịch bị trừ tiền lỗi.",
          "Yêu cầu hoàn tiền được tiếp nhận qua email hoặc số điện thoại chủ sở hữu tại chân trang và xử lý trong thời hạn cam kết.",
        ],
      },
    },
  },
  en: {
    htmlLang: "en",
    nav: {
      home: "Home",
      privacy: "Privacy Policy",
      terms: "Terms of Use",
      paymentPolicy: "Payment Policy",
      shippingPolicy: "Shipping & Delivery Policy",
      refundPolicy: "Refund Policy",
      switchLangLabel: "Tiếng Việt",
      switchLangTarget: "vi",
    },
    footer: {
      ownerHeading: "Owner Information",
      emailLabel: "Email",
      phoneLabel: "Phone",
      addressLabel: "Address",
      legalLinksHeading: "Legal & Policies",
      allRightsReserved: "All rights reserved.",
    },
    consent: {
      checkboxPrefix: "I have read and agree to the",
      andWord: "and",
      checkboxSuffix: "under personal data protection regulations.",
    },
    personalData: {
      heading: "Personal Data Self-Service (Law 91/2025/QH15)",
      description:
        "You have the right to inspect or permanently delete your personal data stored in this system at any time.",
      viewButton: "View my data",
      deleteButton: "Permanently delete my data",
      confirmDelete:
        "Are you sure you want to permanently delete your account and all personal data? This action cannot be undone.",
      loading: "Processing request...",
      emptyResult: "No data found or not signed in.",
      unauthenticated: "Please sign in to view or permanently delete your personal data.",
      deleteSuccess: "Your personal data has been permanently deleted and your session has been cleared.",
      errorPrefix: "Error:",
    },
    ai: {
      contentBadge: "AI-generated content",
      assistantBadge: "AI Virtual Assistant",
      disclaimer:
        "AI-generated output is for informational purposes only and does not replace professional medical, legal, or financial advice.",
    },
    game: {
      ageBadgePrefix: "Age Rating",
      healthWarning: "Playing more than 180 minutes a day will negatively affect your health.",
      under18TimerLabel: "Daily remaining play time (under 18):",
      under18RemainingPrefix: "Remaining",
      under18LimitReached: "You have reached the 180-minute daily limit. Please take a break.",
    },
    moit: {
      badgeText: "Ministry of Industry and Trade (online.gov.vn) Verification Badge Slot",
      verifiedAlt: "Notified to Vietnam MOIT",
      placeholderNote: "MOIT verification link not configured yet. Required only when online ordering/checkout is enabled.",
    },
    privacyPage: {
      title: "Personal Data Privacy Policy | CF-ViCode",
      description:
        "Personal data protection policy compliant with Vietnam Law 91/2025/QH15 and Decree 356/2025/ND-CP, including self-service access and deletion.",
      h1: "Personal Data Privacy Policy",
      intro:
        "This policy explains how we collect, process, store, and protect your personal data in accordance with Vietnam Personal Data Protection Law 91/2025/QH15 and Decree 356/2025/ND-CP.",
      sections: [
        {
          heading: "1. Data Minimization",
          body: "We collect only the minimum data necessary to operate the service (e.g. email and account credentials). We do not require uploading national ID or passport photos/videos for standard account verification.",
        },
        {
          heading: "2. Cross-Border Processing & Cloudflare Infrastructure",
          body: "This service runs on Cloudflare's global edge network (Workers, D1, KV, R2). Where large-scale Vietnamese user data or cross-border transfers apply, the owner must submit a Personal Data Processing Impact Assessment via the Ministry of Public Security portal within 60 days.",
        },
        {
          heading: "3. Data Subject Rights",
          body: "You may withdraw consent, view your stored personal data, or permanently delete your account using the self-service controls below or by contacting the owner.",
        },
      ],
    },
    termsPage: {
      title: "Terms of Use | CF-ViCode",
      description:
        "Website and online service terms of use, including AI transparency and virtual item clauses under Vietnam 2025-2026 laws.",
      h1: "Terms of Use",
      intro:
        "By accessing and using this website, you agree to comply with these terms and applicable laws of Vietnam.",
      sections: [
        {
          heading: "1. User Responsibilities",
          body: "Users agree to provide accurate information and not use this service for unlawful acts, malware distribution, phishing, or infringing third-party rights.",
        },
        {
          heading: "2. AI Transparency (AI Law 134/2025/QH15)",
          body: "All AI-generated content and virtual assistants are clearly labeled. AI features must never impersonate licensed medical or legal professionals or real individuals.",
        },
        {
          heading: "3. Virtual Points & Virtual Items (Law 134/2025 & Law 71/2025)",
          body: "Any reward points, badges, or virtual items (if present) are strictly for internal use within this service and cannot be exchanged for cash, physical goods, or unauthorized crypto assets.",
        },
      ],
    },
    ecommercePages: {
      payment: {
        title: "Payment Policy | CF-ViCode",
        description:
          "Transparent VND pricing, supported payment methods, and server-side order verification under Vietnam E-Commerce Law 122/2025/QH15.",
        h1: "Payment Policy",
        body: [
          "All product and digital service prices are displayed transparently in Vietnamese Dong (VND), with applicable taxes and fees clearly stated before checkout.",
          "Order totals and item prices are always resolved and verified server-side to prevent tampering.",
        ],
      },
      shipping: {
        title: "Shipping & Digital Delivery Policy | CF-ViCode",
        description:
          "Delivery timelines, digital service provisioning, and fulfillment scope under Vietnam E-Commerce Law 122/2025/QH15.",
        h1: "Shipping & Digital Delivery Policy",
        body: [
          "For digital services or software licenses, access is provisioned automatically or via confirmation email immediately after payment verification.",
          "For physical goods (if applicable), estimated delivery windows and shipping fees are disclosed prior to order confirmation.",
        ],
      },
      refund: {
        title: "Refund & Return Policy | CF-ViCode",
        description:
          "Return eligibility, refund timelines, and dispute contact channels under Vietnam E-Commerce Law 122/2025/QH15.",
        h1: "Refund & Return Policy",
        body: [
          "Customers may request a review, return, or refund if products or services do not match their description, experience system defects, or suffer duplicate/failed charges.",
          "Refund requests can be submitted via the owner's email or phone listed in the footer.",
        ],
      },
    },
  },
};

export function resolveLocale(request: Request): Locale {
  try {
    const url = new URL(request.url);
    const queryLang = url.searchParams.get("lang");
    if (queryLang === "vi" || queryLang === "en") {
      return queryLang;
    }
  } catch {
    // Ignore malformed URLs and fall back to cookie/default.
  }

  const cookieHeader = request.headers.get("Cookie");
  if (cookieHeader) {
    for (const part of cookieHeader.split(";")) {
      const [rawKey, ...rawValue] = part.trim().split("=");
      if (rawKey === LOCALE_COOKIE_NAME) {
        const value = rawValue.join("=").trim();
        if (value === "vi" || value === "en") {
          return value;
        }
      }
    }
  }

  return "vi";
}

export function createLocaleCookie(locale: Locale): string {
  return `${LOCALE_COOKIE_NAME}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function t(locale: Locale): I18nDictionary {
  return I18N[locale];
}
