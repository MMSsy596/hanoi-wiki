import type { Entry } from "../domain/types";
export const categoryGroups = [
  {
    id: "food",
    name: "Ăn uống",
    emoji: "🍜",
    description: "Từ bữa ăn nhanh đến một bàn tụ họp cả hội.",
    color: "peach",
  },
  {
    id: "drinks",
    name: "Đồ uống & món ngọt",
    emoji: "🧋",
    description: "Cà phê, trà và một chút ngọt cho buổi hẹn.",
    color: "sand",
  },
  {
    id: "outing",
    name: "Đi chơi & mua sắm",
    emoji: "🌷",
    description: "Đi dạo, ngắm hoa, xem hàng và khám phá phố.",
    color: "sage",
  },
];
type Category = {
  id: string;
  name: string;
  group: string;
  emoji: string;
  description: string;
};
const rows: [string, string, string, string, string][] = [
  [
    "bida",
    "Bida / bi-a",
    "outing",
    "🎱",
    "Chơi pool hoặc carom; hỏi loại bàn, luật chơi và cách tính giờ.",
  ],
  [
    "music-box",
    "Music box / phòng hát mini",
    "outing",
    "🎤",
    "Hát cùng nhóm nhỏ; chọn phòng theo số người và hỏi cách tính giờ.",
  ],
  [
    "cau-long",
    "Cầu lông",
    "outing",
    "🏸",
    "Hẹn đánh đơn hoặc đôi; đặt sân và chuẩn bị vợt, giày phù hợp.",
  ],
  [
    "gaming",
    "Gaming / console",
    "outing",
    "🎮",
    "Chơi PC hoặc console cùng hội; hỏi máy, tựa game và chỗ ngồi liền nhau.",
  ],

  ["lau", "Lẩu", "food", "🍲", "Hẹn một bàn lẩu, hỏi rõ suất ăn và phụ phí."],
  [
    "nuong",
    "Nướng",
    "food",
    "🥩",
    "Nướng tại bàn, chọn món và số người trước khi đặt.",
  ],
  [
    "com",
    "Cơm & cơm niêu",
    "food",
    "🍚",
    "Bữa chính gọn gàng cho nhóm nhỏ hoặc đồng nghiệp.",
  ],
  [
    "bun",
    "Bún & bún chả",
    "food",
    "🥢",
    "Bún chả, bún đậu và những bữa ăn kiểu Hà Nội.",
  ],
  ["pho", "Phở", "food", "🍜", "Một bữa phở, thêm một đoạn dạo phố."],
  [
    "che",
    "Chè",
    "food",
    "🍧",
    "Tụ họp quanh một món chè, hỏi thành phần theo nhu cầu.",
  ],
  [
    "an-vat",
    "Ăn vặt",
    "food",
    "🥟",
    "Bánh, nem và những món ăn chơi cùng hội bạn.",
  ],
  [
    "nhat",
    "Đồ Nhật",
    "food",
    "🍣",
    "Sushi, udon và các lựa chọn phong cách Nhật.",
  ],
  ["han", "Đồ Hàn", "food", "🇰🇷", "Nướng Hàn, món Hàn và bữa ăn theo nhóm."],
  [
    "ca-phe",
    "Cà phê",
    "drinks",
    "☕",
    "Ngồi chuyện trò hoặc bắt đầu một buổi hẹn.",
  ],
  [
    "tra-sua",
    "Trà & trà sữa",
    "drinks",
    "🧋",
    "Chọn vị trà, lượng đường và điểm hẹn.",
  ],
  [
    "kem-trang-mieng",
    "Kem & tráng miệng",
    "drinks",
    "🍦",
    "Ghé ăn ngọt sau bữa chính hoặc buổi đi dạo.",
  ],
  [
    "ngam-hoa",
    "Ngắm hoa & cây cảnh",
    "outing",
    "🌼",
    "Không gian cây hoa; cảnh sắc phụ thuộc thời điểm.",
  ],
  [
    "cho-hoa",
    "Chợ hoa",
    "outing",
    "💐",
    "Đi ngắm và chọn hoa, xem lịch họp chợ trước.",
  ],
  [
    "view-dep",
    "View đẹp",
    "outing",
    "🌇",
    "Ngắm hồ, cảnh phố hoặc thành phố từ trên cao.",
  ],
  [
    "di-dao",
    "Đi dạo",
    "outing",
    "🚶",
    "Đi chậm, chọn lối đi bộ và thời tiết phù hợp.",
  ],
  [
    "khu-vui-choi",
    "Khu vui chơi",
    "outing",
    "🎡",
    "Thủy cung và tổ hợp giải trí cho nhóm bạn.",
  ],
  [
    "cho",
    "Chợ & phố hàng",
    "outing",
    "🧺",
    "Khám phá chợ, hàng quán và nhịp sống quanh phố.",
  ],
  [
    "sieu-thi",
    "Siêu thị",
    "outing",
    "🛒",
    "Ghé mua đồ và chuẩn bị cho kèo tại nhà.",
  ],
  [
    "mall",
    "Mall & Vincom",
    "outing",
    "🏬",
    "Ăn, chơi và mua sắm trong cùng khu vực.",
  ],
  [
    "ngam-hang",
    "Ngắm hàng & mua sắm",
    "outing",
    "🛍️",
    "Dạo xem đồ, thống nhất ngân sách trước khi mua.",
  ],
];
export const categories: Category[] = rows.map(
  ([id, name, group, emoji, description]) => ({
    id,
    name,
    group,
    emoji,
    description,
  }),
);
export function matchesCategory(entry: Entry, category: string) {
  return category === "all" || !!entry.categoryIds?.includes(category);
}
export function matchesTopic(entry: Entry, topic: string) {
  return (
    entry.topic === topic ||
    !!entry.categoryIds?.some((id) =>
      categories.some((c) => c.id === id && c.group === topic),
    )
  );
}
const legacy: Record<string, string[]> = {
  "royal-city": ["mall", "ngam-hang", "khu-vui-choi"],
  "times-city": ["mall", "ngam-hang", "khu-vui-choi"],
  "vincom-ba-trieu": ["mall", "ngam-hang"],
  "lotte-world-aquarium": ["khu-vui-choi"],
  "lotte-hanoi-sky": ["view-dep"],
};
export function legacyCategories(id: string, topic: string) {
  return legacy[id] ?? (topic === "chill" ? ["ca-phe"] : []);
}
