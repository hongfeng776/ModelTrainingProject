import { Food, FoodCategory, FOOD_CATEGORY_META, UnitConversion } from '@/types';

interface FoodTemplate {
  baseName: string;
  pinyin: string;
  category: FoodCategory;
  baseCalories: number;
  baseProtein: number;
  baseFat: number;
  baseCarbs: number;
  baseFiber?: number;
  baseCholesterol?: number;
  baseSodium?: number;
  basePotassium?: number;
  baseCalcium?: number;
  baseIron?: number;
  aliases?: string[];
  imagePrompt?: string;
  defaultUnit?: string;
  unitConversions?: UnitConversion[];
  baseWeightPerUnit?: number;
  minQuantity?: number;
  maxQuantity?: number;
  warningThreshold?: number;
}

const processingVariants = [
  { suffix: '', factor: 1.0, label: '新鲜' },
  { suffix: '（冻）', factor: 0.98, label: '冷冻' },
  { suffix: '（干）', factor: 3.5, label: '干货' },
  { suffix: '（熟）', factor: 1.1, label: '熟制' },
  { suffix: '（卤）', factor: 1.15, label: '卤制' },
  { suffix: '（酱）', factor: 1.2, label: '酱制' },
  { suffix: '（腌）', factor: 1.05, label: '腌制' },
  { suffix: '（熏）', factor: 1.3, label: '熏制' },
];

const brandPrefixes = [
  '', '有机', '无公害', '绿色', '野生', '散养', '农家', '进口',
  '优质', '精选', '特级', '一级', '普通',
];

const categoryDefaultUnits: Record<string, {
  defaultUnit: string;
  unitConversions: UnitConversion[];
  minQuantity: number;
  maxQuantity: number;
  warningThreshold: number;
}> = {
  '主食': {
    defaultUnit: 'g',
    unitConversions: [
      { unit: 'g', toGram: 1 },
      { unit: 'kg', toGram: 1000 },
      { unit: 'bowl', toGram: 200 },
      { unit: 'plate', toGram: 150 },
      { unit: 'piece', toGram: 100 },
    ],
    minQuantity: 10,
    maxQuantity: 1000,
    warningThreshold: 500,
  },
  '蔬菜': {
    defaultUnit: 'g',
    unitConversions: [
      { unit: 'g', toGram: 1 },
      { unit: 'kg', toGram: 1000 },
      { unit: 'piece', toGram: 150 },
      { unit: 'plate', toGram: 200 },
      { unit: 'bowl', toGram: 250 },
    ],
    minQuantity: 10,
    maxQuantity: 1500,
    warningThreshold: 800,
  },
  '肉类': {
    defaultUnit: 'g',
    unitConversions: [
      { unit: 'g', toGram: 1 },
      { unit: 'kg', toGram: 1000 },
      { unit: 'piece', toGram: 100 },
      { unit: 'slice', toGram: 30 },
      { unit: 'portion', toGram: 150 },
    ],
    minQuantity: 5,
    maxQuantity: 600,
    warningThreshold: 300,
  },
  '水产': {
    defaultUnit: 'g',
    unitConversions: [
      { unit: 'g', toGram: 1 },
      { unit: 'kg', toGram: 1000 },
      { unit: 'piece', toGram: 200 },
      { unit: 'portion', toGram: 150 },
    ],
    minQuantity: 10,
    maxQuantity: 800,
    warningThreshold: 400,
  },
  '水果': {
    defaultUnit: 'g',
    unitConversions: [
      { unit: 'g', toGram: 1 },
      { unit: 'kg', toGram: 1000 },
      { unit: 'piece', toGram: 150 },
      { unit: 'cup', toGram: 150 },
      { unit: 'portion', toGram: 100 },
    ],
    minQuantity: 10,
    maxQuantity: 1000,
    warningThreshold: 500,
  },
  '零食': {
    defaultUnit: 'g',
    unitConversions: [
      { unit: 'g', toGram: 1 },
      { unit: 'piece', toGram: 15 },
      { unit: 'portion', toGram: 30 },
      { unit: 'bag', toGram: 100 },
    ],
    minQuantity: 1,
    maxQuantity: 300,
    warningThreshold: 150,
  },
  '饮品': {
    defaultUnit: 'ml',
    unitConversions: [
      { unit: 'ml', toGram: 1 },
      { unit: 'l', toGram: 1000 },
      { unit: 'cup', toGram: 250 },
      { unit: 'bottle', toGram: 500 },
      { unit: 'spoon', toGram: 15 },
    ],
    minQuantity: 10,
    maxQuantity: 2000,
    warningThreshold: 1000,
  },
  '调味品': {
    defaultUnit: 'g',
    unitConversions: [
      { unit: 'g', toGram: 1 },
      { unit: 'spoon', toGram: 5 },
      { unit: 'ml', toGram: 1 },
    ],
    minQuantity: 1,
    maxQuantity: 100,
    warningThreshold: 50,
  },
};

const specialFoodUnits: Record<string, {
  defaultUnit: string;
  unitConversions: UnitConversion[];
  baseWeightPerUnit: number;
  minQuantity: number;
  maxQuantity: number;
  warningThreshold: number;
}> = {
  '鸡蛋': {
    defaultUnit: 'piece',
    unitConversions: [
      { unit: 'piece', toGram: 50 },
      { unit: 'g', toGram: 1 },
      { unit: 'kg', toGram: 1000 },
    ],
    baseWeightPerUnit: 50,
    minQuantity: 1,
    maxQuantity: 10,
    warningThreshold: 4,
  },
  '鸭蛋': {
    defaultUnit: 'piece',
    unitConversions: [
      { unit: 'piece', toGram: 70 },
      { unit: 'g', toGram: 1 },
    ],
    baseWeightPerUnit: 70,
    minQuantity: 1,
    maxQuantity: 10,
    warningThreshold: 3,
  },
  '苹果': {
    defaultUnit: 'piece',
    unitConversions: [
      { unit: 'piece', toGram: 180 },
      { unit: 'g', toGram: 1 },
      { unit: 'kg', toGram: 1000 },
    ],
    baseWeightPerUnit: 180,
    minQuantity: 1,
    maxQuantity: 10,
    warningThreshold: 5,
  },
  '香蕉': {
    defaultUnit: 'piece',
    unitConversions: [
      { unit: 'piece', toGram: 120 },
      { unit: 'g', toGram: 1 },
    ],
    baseWeightPerUnit: 120,
    minQuantity: 1,
    maxQuantity: 10,
    warningThreshold: 5,
  },
  '面包': {
    defaultUnit: 'slice',
    unitConversions: [
      { unit: 'slice', toGram: 35 },
      { unit: 'piece', toGram: 60 },
      { unit: 'g', toGram: 1 },
    ],
    baseWeightPerUnit: 35,
    minQuantity: 1,
    maxQuantity: 20,
    warningThreshold: 8,
  },
  '牛奶': {
    defaultUnit: 'ml',
    unitConversions: [
      { unit: 'ml', toGram: 1.03 },
      { unit: 'cup', toGram: 257 },
      { unit: 'bottle', toGram: 250 },
      { unit: 'l', toGram: 1030 },
    ],
    baseWeightPerUnit: 250,
    minQuantity: 50,
    maxQuantity: 1500,
    warningThreshold: 750,
  },
  '米饭': {
    defaultUnit: 'bowl',
    unitConversions: [
      { unit: 'bowl', toGram: 200 },
      { unit: 'g', toGram: 1 },
      { unit: 'plate', toGram: 150 },
    ],
    baseWeightPerUnit: 200,
    minQuantity: 50,
    maxQuantity: 800,
    warningThreshold: 500,
  },
  '馒头': {
    defaultUnit: 'piece',
    unitConversions: [
      { unit: 'piece', toGram: 100 },
      { unit: 'g', toGram: 1 },
    ],
    baseWeightPerUnit: 100,
    minQuantity: 1,
    maxQuantity: 10,
    warningThreshold: 4,
  },
  '饺子': {
    defaultUnit: 'piece',
    unitConversions: [
      { unit: 'piece', toGram: 25 },
      { unit: 'g', toGram: 1 },
      { unit: 'bowl', toGram: 300 },
      { unit: 'plate', toGram: 250 },
    ],
    baseWeightPerUnit: 25,
    minQuantity: 1,
    maxQuantity: 50,
    warningThreshold: 25,
  },
  '包子': {
    defaultUnit: 'piece',
    unitConversions: [
      { unit: 'piece', toGram: 100 },
      { unit: 'g', toGram: 1 },
    ],
    baseWeightPerUnit: 100,
    minQuantity: 1,
    maxQuantity: 15,
    warningThreshold: 6,
  },
};

const stapleFoodTemplates: FoodTemplate[] = [
  { baseName: '大米', pinyin: 'dami', category: '主食', baseCalories: 346, baseProtein: 7.4, baseFat: 0.8, baseCarbs: 77.9, baseFiber: 0.7, baseCalcium: 13, baseIron: 2.3, aliases: ['白米', '粳米'] },
  { baseName: '小米', pinyin: 'xiaomi', category: '主食', baseCalories: 358, baseProtein: 9, baseFat: 3.1, baseCarbs: 73.5, baseFiber: 1.6, baseCalcium: 41, baseIron: 5.1, aliases: ['粟米', '黄小米'] },
  { baseName: '糯米', pinyin: 'nuomi', category: '主食', baseCalories: 348, baseProtein: 7.3, baseFat: 1, baseCarbs: 78.3, baseFiber: 0.8, baseCalcium: 26, baseIron: 1.4, aliases: ['江米'] },
  { baseName: '糙米', pinyin: 'caomi', category: '主食', baseCalories: 332, baseProtein: 7.7, baseFat: 2.7, baseCarbs: 75.9, baseFiber: 3.4, baseCalcium: 10, baseIron: 2.1, aliases: ['玄米'] },
  { baseName: '玉米', pinyin: 'yumi', category: '主食', baseCalories: 112, baseProtein: 3.4, baseFat: 0.4, baseCarbs: 22.8, baseFiber: 2.4, baseCalcium: 1, baseIron: 0.3, aliases: ['苞米', '玉蜀黍'] },
  { baseName: '高粱', pinyin: 'gaoliang', category: '主食', baseCalories: 351, baseProtein: 10.4, baseFat: 3.1, baseCarbs: 74.7, baseFiber: 4.3, baseCalcium: 22, baseIron: 6.3, aliases: ['蜀黍'] },
  { baseName: '燕麦', pinyin: 'yanmai', category: '主食', baseCalories: 389, baseProtein: 16.9, baseFat: 6.9, baseCarbs: 66.3, baseFiber: 10.6, baseCalcium: 54, baseIron: 7, aliases: ['皮燕麦'] },
  { baseName: '荞麦', pinyin: 'qiaomai', category: '主食', baseCalories: 324, baseProtein: 9.3, baseFat: 2.3, baseCarbs: 73, baseFiber: 6.5, baseCalcium: 47, baseIron: 6.2, aliases: ['甜荞'] },
  { baseName: '小麦', pinyin: 'xiaomai', category: '主食', baseCalories: 317, baseProtein: 11.9, baseFat: 1.3, baseCarbs: 75.2, baseFiber: 10.8, baseCalcium: 34, baseIron: 5.1, aliases: ['麦子'] },
  { baseName: '面粉', pinyin: 'mianfen', category: '主食', baseCalories: 354, baseProtein: 11.2, baseFat: 1.5, baseCarbs: 73.6, baseFiber: 2.1, baseCalcium: 31, baseIron: 3.5, aliases: ['白面', '小麦粉'] },
  { baseName: '全麦粉', pinyin: 'quanmaifen', category: '主食', baseCalories: 328, baseProtein: 12.7, baseFat: 2.5, baseCarbs: 70.1, baseFiber: 9.9, baseCalcium: 48, baseIron: 4.3, aliases: ['全麦面粉'] },
  { baseName: '馒头', pinyin: 'mantou', category: '主食', baseCalories: 221, baseProtein: 7, baseFat: 1.1, baseCarbs: 47, baseFiber: 1.3, baseCalcium: 38, baseIron: 1.8, aliases: ['馍', '饽饽'] },
  { baseName: '面条', pinyin: 'miantiao', category: '主食', baseCalories: 109, baseProtein: 3.9, baseFat: 0.4, baseCarbs: 22.3, baseFiber: 0.8, baseCalcium: 17, baseIron: 0.9, aliases: ['面'] },
  { baseName: '面包', pinyin: 'mianbao', category: '主食', baseCalories: 312, baseProtein: 8.3, baseFat: 5.1, baseCarbs: 58.6, baseFiber: 0.5, baseCalcium: 49, baseIron: 2, aliases: ['麵包'] },
  { baseName: '全麦面包', pinyin: 'quanmaimianbao', category: '主食', baseCalories: 247, baseProtein: 13, baseFat: 3.4, baseCarbs: 41, baseFiber: 7, baseCalcium: 65, baseIron: 3.2, aliases: ['全麦包'] },
  { baseName: '包子', pinyin: 'baozi', category: '主食', baseCalories: 162, baseProtein: 7.4, baseFat: 3.4, baseCarbs: 24.9, baseFiber: 0.9, baseCalcium: 28, baseIron: 1.9, aliases: ['肉包'] },
  { baseName: '饺子', pinyin: 'jiaozi', category: '主食', baseCalories: 253, baseProtein: 8.6, baseFat: 10.8, baseCarbs: 30.6, baseFiber: 1.2, baseCalcium: 27, baseIron: 1.7, aliases: ['水饺'] },
  { baseName: '馄饨', pinyin: 'hundun', category: '主食', baseCalories: 171, baseProtein: 7.3, baseFat: 5.7, baseCarbs: 21.4, baseFiber: 0.5, baseCalcium: 24, baseIron: 1.5, aliases: ['云吞'] },
  { baseName: '烧饼', pinyin: 'shaobing', category: '主食', baseCalories: 326, baseProtein: 9, baseFat: 3.6, baseCarbs: 62.7, baseFiber: 2.1, baseCalcium: 53, baseIron: 2.9, aliases: ['麻酱烧饼'] },
  { baseName: '油条', pinyin: 'youtiao', category: '主食', baseCalories: 386, baseProtein: 6.9, baseFat: 17.6, baseCarbs: 51, baseFiber: 0.9, baseCalcium: 16, baseIron: 0.9, aliases: ['油炸鬼'] },
  { baseName: '红薯', pinyin: 'hongshu', category: '主食', baseCalories: 86, baseProtein: 1.6, baseFat: 0.1, baseCarbs: 20.1, baseFiber: 1.6, baseCalcium: 23, baseIron: 0.5, aliases: ['番薯', '地瓜'] },
  { baseName: '紫薯', pinyin: 'zishu', category: '主食', baseCalories: 82, baseProtein: 1.5, baseFat: 0.2, baseCarbs: 18.7, baseFiber: 2.9, baseCalcium: 26, baseIron: 0.6, aliases: ['黑薯'] },
  { baseName: '土豆', pinyin: 'tudou', category: '主食', baseCalories: 77, baseProtein: 2, baseFat: 0.2, baseCarbs: 17.2, baseFiber: 0.7, baseCalcium: 8, baseIron: 0.8, aliases: ['马铃薯', '洋芋'] },
  { baseName: '山药', pinyin: 'shanyao', category: '主食', baseCalories: 57, baseProtein: 1.9, baseFat: 0.2, baseCarbs: 12.4, baseFiber: 0.8, baseCalcium: 16, baseIron: 0.3, aliases: ['淮山', '薯蓣'] },
  { baseName: '芋头', pinyin: 'yutou', category: '主食', baseCalories: 79, baseProtein: 2.2, baseFat: 0.2, baseCarbs: 18.1, baseFiber: 2.2, baseCalcium: 36, baseIron: 1, aliases: ['芋艿'] },
  { baseName: '莲藕', pinyin: 'lianou', category: '主食', baseCalories: 73, baseProtein: 1.9, baseFat: 0.2, baseCarbs: 16.4, baseFiber: 1.2, baseCalcium: 39, baseIron: 1.4, aliases: ['藕'] },
  { baseName: '年糕', pinyin: 'niangao', category: '主食', baseCalories: 154, baseProtein: 3.3, baseFat: 0.6, baseCarbs: 34.7, baseFiber: 0.8, baseCalcium: 31, baseIron: 0.9, aliases: ['糍粑'] },
  { baseName: '粽子', pinyin: 'zongzi', category: '主食', baseCalories: 195, baseProtein: 4, baseFat: 2.8, baseCarbs: 38.4, baseFiber: 1.2, baseCalcium: 12, baseIron: 0.7, aliases: ['角黍'] },
  { baseName: '月饼', pinyin: 'yuebing', category: '主食', baseCalories: 421, baseProtein: 6, baseFat: 18.8, baseCarbs: 60.6, baseFiber: 1.5, baseCalcium: 56, baseIron: 2.1, aliases: ['团圆饼'] },
  { baseName: '蛋糕', pinyin: 'dangao', category: '主食', baseCalories: 347, baseProtein: 8.6, baseFat: 5.1, baseCarbs: 67.8, baseFiber: 0.4, baseCalcium: 39, baseIron: 2.5, aliases: ['蛋糕'] },
  { baseName: '黑麦面包', pinyin: 'heimaimianbao', category: '主食', baseCalories: 262, baseProtein: 11.8, baseFat: 3.8, baseCarbs: 48.2, baseFiber: 8.5, baseCalcium: 58, baseIron: 3.5, aliases: ['黑麦包'] },
  { baseName: '苏打饼干', pinyin: 'sudabinggan', category: '主食', baseCalories: 408, baseProtein: 8.1, baseFat: 7.7, baseCarbs: 76.2, baseFiber: 0.5, baseCalcium: 42, baseIron: 1.7, aliases: ['梳打饼干'] },
  { baseName: '全麦饼干', pinyin: 'quanmaibinggan', category: '主食', baseCalories: 425, baseProtein: 10.2, baseFat: 12.3, baseCarbs: 68.5, baseFiber: 6.2, baseCalcium: 65, baseIron: 2.8, aliases: ['全麦饼'] },
  { baseName: '意大利面', pinyin: 'yidalimian', category: '主食', baseCalories: 352, baseProtein: 12.6, baseFat: 1.8, baseCarbs: 75.2, baseFiber: 2.5, baseCalcium: 24, baseIron: 2.6, aliases: ['意面', '意粉'] },
  { baseName: '通心粉', pinyin: 'tongxinfen', category: '主食', baseCalories: 350, baseProtein: 11.9, baseFat: 1.6, baseCarbs: 76.5, baseFiber: 2.2, baseCalcium: 22, baseIron: 2.4, aliases: ['通心面'] },
  { baseName: '方便面', pinyin: 'fangbianmian', category: '主食', baseCalories: 473, baseProtein: 9.5, baseFat: 21.1, baseCarbs: 61.6, baseFiber: 1.2, baseCalcium: 48, baseIron: 3.1, aliases: ['泡面', '速食面'] },
  { baseName: '米线', pinyin: 'mixian', category: '主食', baseCalories: 355, baseProtein: 7.8, baseFat: 0.5, baseCarbs: 80.2, baseFiber: 0.8, baseCalcium: 12, baseIron: 1.8, aliases: ['米粉'] },
  { baseName: '河粉', pinyin: 'hefen', category: '主食', baseCalories: 358, baseProtein: 7.2, baseFat: 0.3, baseCarbs: 81.5, baseFiber: 0.6, baseCalcium: 10, baseIron: 1.5, aliases: ['沙河粉'] },
  { baseName: '凉皮', pinyin: 'liangpi', category: '主食', baseCalories: 117, baseProtein: 3.8, baseFat: 0.5, baseCarbs: 25.6, baseFiber: 0.9, baseCalcium: 28, baseIron: 1.2, aliases: ['面皮'] },
  { baseName: '凉粉', pinyin: 'liangfen', category: '主食', baseCalories: 38, baseProtein: 0.2, baseFat: 0.1, baseCarbs: 9.4, baseFiber: 0.3, baseCalcium: 38, baseIron: 0.6, aliases: ['绿豆凉粉'] },
];

const vegetableTemplates: FoodTemplate[] = [
  { baseName: '白菜', pinyin: 'baicai', category: '蔬菜', baseCalories: 17, baseProtein: 1.5, baseFat: 0.1, baseCarbs: 3.2, baseFiber: 1, baseCalcium: 90, baseIron: 1.9, aliases: ['大白菜', '黄芽菜'] },
  { baseName: '小白菜', pinyin: 'xiaobaicai', category: '蔬菜', baseCalories: 15, baseProtein: 1.5, baseFat: 0.3, baseCarbs: 2.7, baseFiber: 1.1, baseCalcium: 117, baseIron: 1.3, aliases: ['青菜', '不结球白菜'] },
  { baseName: '油菜', pinyin: 'youcai', category: '蔬菜', baseCalories: 24, baseProtein: 1.8, baseFat: 0.5, baseCarbs: 3.8, baseFiber: 1.1, baseCalcium: 153, baseIron: 1.1, aliases: ['油白菜', '上海青'] },
  { baseName: '菠菜', pinyin: 'bocai', category: '蔬菜', baseCalories: 23, baseProtein: 2.9, baseFat: 0.4, baseCarbs: 3.6, baseFiber: 2.2, baseCalcium: 73, baseIron: 2.5, aliases: ['波斯菜'] },
  { baseName: '生菜', pinyin: 'shengcai', category: '蔬菜', baseCalories: 13, baseProtein: 1.3, baseFat: 0.3, baseCarbs: 2, baseFiber: 0.7, baseCalcium: 70, baseIron: 0.9, aliases: ['叶用莴苣'] },
  { baseName: '芹菜', pinyin: 'qincai', category: '蔬菜', baseCalories: 16, baseProtein: 0.8, baseFat: 0.1, baseCarbs: 3.9, baseFiber: 1.4, baseCalcium: 103, baseIron: 0.8, aliases: ['旱芹'] },
  { baseName: '西兰花', pinyin: 'xilanhuā', category: '蔬菜', baseCalories: 34, baseProtein: 2.8, baseFat: 0.4, baseCarbs: 6.6, baseFiber: 1.6, baseCalcium: 67, baseIron: 1.1, aliases: ['绿菜花', '青花菜'] },
  { baseName: '花椰菜', pinyin: 'huayecai', category: '蔬菜', baseCalories: 24, baseProtein: 2.1, baseFat: 0.2, baseCarbs: 4.6, baseFiber: 1.2, baseCalcium: 23, baseIron: 0.9, aliases: ['菜花', '椰菜花'] },
  { baseName: '韭菜', pinyin: 'jiucai', category: '蔬菜', baseCalories: 29, baseProtein: 2.4, baseFat: 0.4, baseCarbs: 4.6, baseFiber: 1.4, baseCalcium: 42, baseIron: 1.6, aliases: ['起阳草'] },
  { baseName: '葱', pinyin: 'cong', category: '蔬菜', baseCalories: 30, baseProtein: 2.4, baseFat: 0.3, baseCarbs: 6.5, baseFiber: 1.3, baseCalcium: 103, baseIron: 0.7, aliases: ['大葱'] },
  { baseName: '大蒜', pinyin: 'dasuan', category: '蔬菜', baseCalories: 126, baseProtein: 4.5, baseFat: 0.2, baseCarbs: 27.6, baseFiber: 1.1, baseCalcium: 39, baseIron: 1.2, aliases: ['蒜头'] },
  { baseName: '洋葱', pinyin: 'yangcong', category: '蔬菜', baseCalories: 39, baseProtein: 1.1, baseFat: 0.2, baseCarbs: 9, baseFiber: 0.9, baseCalcium: 26, baseIron: 0.4, aliases: ['圆葱', '洋葱头'] },
  { baseName: '番茄', pinyin: 'fanqie', category: '蔬菜', baseCalories: 20, baseProtein: 0.9, baseFat: 0.2, baseCarbs: 4, baseFiber: 0.5, baseCalcium: 10, baseIron: 0.4, aliases: ['西红柿', '洋柿子'] },
  { baseName: '茄子', pinyin: 'qiezi', category: '蔬菜', baseCalories: 24, baseProtein: 1.1, baseFat: 0.2, baseCarbs: 4.9, baseFiber: 1.3, baseCalcium: 24, baseIron: 0.5, aliases: ['落苏'] },
  { baseName: '辣椒', pinyin: 'lajiao', category: '蔬菜', baseCalories: 22, baseProtein: 1.4, baseFat: 0.3, baseCarbs: 5.1, baseFiber: 2.1, baseCalcium: 16, baseIron: 0.7, aliases: ['尖椒', '海椒'] },
  { baseName: '甜椒', pinyin: 'tianjiao', category: '蔬菜', baseCalories: 19, baseProtein: 1, baseFat: 0.2, baseCarbs: 4.6, baseFiber: 1.4, baseCalcium: 14, baseIron: 0.6, aliases: ['灯笼椒', '彩椒'] },
  { baseName: '黄瓜', pinyin: 'huanggua', category: '蔬菜', baseCalories: 16, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 2.9, baseFiber: 0.5, baseCalcium: 24, baseIron: 0.5, aliases: ['青瓜', '胡瓜'] },
  { baseName: '冬瓜', pinyin: 'donggua', category: '蔬菜', baseCalories: 11, baseProtein: 0.4, baseFat: 0.2, baseCarbs: 2.6, baseFiber: 0.7, baseCalcium: 12, baseIron: 0.2, aliases: ['白瓜', '东瓜'] },
  { baseName: '南瓜', pinyin: 'nangua', category: '蔬菜', baseCalories: 22, baseProtein: 0.7, baseFat: 0.1, baseCarbs: 5.3, baseFiber: 0.8, baseCalcium: 16, baseIron: 0.4, aliases: ['倭瓜', '番瓜'] },
  { baseName: '丝瓜', pinyin: 'sigua', category: '蔬菜', baseCalories: 21, baseProtein: 1, baseFat: 0.2, baseCarbs: 4.2, baseFiber: 0.6, baseCalcium: 69, baseIron: 0.3, aliases: ['胜瓜'] },
  { baseName: '苦瓜', pinyin: 'kugua', category: '蔬菜', baseCalories: 22, baseProtein: 1.4, baseFat: 0.1, baseCarbs: 5.7, baseFiber: 1.9, baseCalcium: 14, baseIron: 0.7, aliases: ['凉瓜'] },
  { baseName: '胡萝卜', pinyin: 'huluobo', category: '蔬菜', baseCalories: 37, baseProtein: 1, baseFat: 0.2, baseCarbs: 8.8, baseFiber: 1.1, baseCalcium: 32, baseIron: 0.5, aliases: ['红萝卜', '丁香萝卜'] },
  { baseName: '白萝卜', pinyin: 'bailuobo', category: '蔬菜', baseCalories: 23, baseProtein: 0.9, baseFat: 0.1, baseCarbs: 5, baseFiber: 1, baseCalcium: 47, baseIron: 0.3, aliases: ['萝卜', '莱菔'] },
  { baseName: '心里美萝卜', pinyin: 'xinlimeiluobo', category: '蔬菜', baseCalories: 21, baseProtein: 1.2, baseFat: 0.2, baseCarbs: 4.9, baseFiber: 0.8, baseCalcium: 43, baseIron: 0.5, aliases: ['红心萝卜'] },
  { baseName: '莴笋', pinyin: 'wosun', category: '蔬菜', baseCalories: 15, baseProtein: 1, baseFat: 0.1, baseCarbs: 2.8, baseFiber: 0.6, baseCalcium: 28, baseIron: 0.7, aliases: ['青笋', '莴苣笋'] },
  { baseName: '竹笋', pinyin: 'zhusun', category: '蔬菜', baseCalories: 23, baseProtein: 2.6, baseFat: 0.2, baseCarbs: 5.1, baseFiber: 1.9, baseCalcium: 64, baseIron: 0.8, aliases: ['笋子'] },
  { baseName: '芦笋', pinyin: 'lusun', category: '蔬菜', baseCalories: 19, baseProtein: 1.4, baseFat: 0.1, baseCarbs: 4.9, baseFiber: 1.9, baseCalcium: 10, baseIron: 0.7, aliases: ['石刁柏'] },
  { baseName: '茭白', pinyin: 'jiaobai', category: '蔬菜', baseCalories: 26, baseProtein: 1.2, baseFat: 0.2, baseCarbs: 5.9, baseFiber: 1.9, baseCalcium: 4, baseIron: 0.4, aliases: ['菰笋', '茭笋'] },
  { baseName: '木耳', pinyin: 'mu\'er', category: '蔬菜', baseCalories: 251, baseProtein: 12.1, baseFat: 1.5, baseCarbs: 65.5, baseFiber: 29.9, baseCalcium: 247, baseIron: 97.4, aliases: ['黑木耳', '云耳'] },
  { baseName: '银耳', pinyin: 'yin\'er', category: '蔬菜', baseCalories: 200, baseProtein: 10, baseFat: 1.4, baseCarbs: 67.3, baseFiber: 30.4, baseCalcium: 38, baseIron: 4.1, aliases: ['白木耳', '雪耳'] },
  { baseName: '香菇', pinyin: 'xianggu', category: '蔬菜', baseCalories: 211, baseProtein: 20, baseFat: 1.2, baseCarbs: 61.7, baseFiber: 31.6, baseCalcium: 83, baseIron: 10.5, aliases: ['冬菇', '香蕈'] },
  { baseName: '平菇', pinyin: 'pinggu', category: '蔬菜', baseCalories: 24, baseProtein: 3.1, baseFat: 0.3, baseCarbs: 5.6, baseFiber: 2.3, baseCalcium: 14, baseIron: 1.7, aliases: ['侧耳', '糙皮侧耳'] },
  { baseName: '金针菇', pinyin: 'jinzhengu', category: '蔬菜', baseCalories: 32, baseProtein: 2.7, baseFat: 0.4, baseCarbs: 5.1, baseFiber: 2.7, baseCalcium: 8, baseIron: 1.3, aliases: ['毛柄金钱菌'] },
  { baseName: '杏鲍菇', pinyin: 'xingbaogu', category: '蔬菜', baseCalories: 35, baseProtein: 3.7, baseFat: 0.2, baseCarbs: 8.3, baseFiber: 2.1, baseCalcium: 13, baseIron: 0.8, aliases: ['刺芹侧耳'] },
  { baseName: '茶树菇', pinyin: 'chashugu', category: '蔬菜', baseCalories: 279, baseProtein: 23.1, baseFat: 2.6, baseCarbs: 56.1, baseFiber: 15.4, baseCalcium: 4, baseIron: 9.3, aliases: ['杨树菇'] },
  { baseName: '草菇', pinyin: 'caogu', category: '蔬菜', baseCalories: 27, baseProtein: 2.7, baseFat: 0.2, baseCarbs: 6.6, baseFiber: 1.6, baseCalcium: 4, baseIron: 1.3, aliases: ['兰花菇'] },
  { baseName: '猴头菇', pinyin: 'houtougu', category: '蔬菜', baseCalories: 21, baseProtein: 2, baseFat: 0.2, baseCarbs: 4.9, baseFiber: 4.2, baseCalcium: 19, baseIron: 2.8, aliases: ['猴头菌'] },
  { baseName: '竹荪', pinyin: 'zhusun', category: '蔬菜', baseCalories: 288, baseProtein: 17.8, baseFat: 2.8, baseCarbs: 64.7, baseFiber: 35.1, baseCalcium: 35, baseIron: 1.1, aliases: ['竹笙'] },
  { baseName: '荠菜', pinyin: 'jicai', category: '蔬菜', baseCalories: 31, baseProtein: 2.9, baseFat: 0.4, baseCarbs: 4.7, baseFiber: 1.7, baseCalcium: 294, baseIron: 5.4, aliases: ['地菜', '菱角菜'] },
  { baseName: '苋菜', pinyin: 'xiancai', category: '蔬菜', baseCalories: 30, baseProtein: 2.8, baseFat: 0.4, baseCarbs: 4.7, baseFiber: 1.8, baseCalcium: 180, baseIron: 3.4, aliases: ['雁来红', '老少年'] },
  { baseName: '空心菜', pinyin: 'kongxincai', category: '蔬菜', baseCalories: 23, baseProtein: 2.2, baseFat: 0.3, baseCarbs: 3.6, baseFiber: 1.4, baseCalcium: 115, baseIron: 1.6, aliases: ['蕹菜', '通菜'] },
];

const meatTemplates: FoodTemplate[] = [
  { baseName: '猪肉', pinyin: 'zhurou', category: '肉类', baseCalories: 395, baseProtein: 13.2, baseFat: 37, baseCarbs: 2.4, baseFiber: 0, baseCholesterol: 80, baseCalcium: 6, baseIron: 1.6, aliases: ['大肉', '豚肉'] },
  { baseName: '猪里脊', pinyin: 'zhuliji', category: '肉类', baseCalories: 155, baseProtein: 20.2, baseFat: 7.9, baseCarbs: 0.7, baseFiber: 0, baseCholesterol: 55, baseCalcium: 6, baseIron: 1.5, aliases: ['猪柳'] },
  { baseName: '猪排骨', pinyin: 'zhupaigu', category: '肉类', baseCalories: 264, baseProtein: 18.3, baseFat: 20.4, baseCarbs: 1.7, baseFiber: 0, baseCholesterol: 165, baseCalcium: 12, baseIron: 0.8, aliases: ['猪肋排'] },
  { baseName: '猪五花肉', pinyin: 'zhuwuhuārou', category: '肉类', baseCalories: 508, baseProtein: 9.5, baseFat: 52.8, baseCarbs: 0.7, baseFiber: 0, baseCholesterol: 98, baseCalcium: 3, baseIron: 0.6, aliases: ['三层肉', '方肉'] },
  { baseName: '猪肝', pinyin: 'zhugan', category: '肉类', baseCalories: 129, baseProtein: 19.3, baseFat: 3.5, baseCarbs: 5, baseFiber: 0, baseCholesterol: 288, baseCalcium: 6, baseIron: 22.6, aliases: ['猪肝'] },
  { baseName: '猪心', pinyin: 'zhuxin', category: '肉类', baseCalories: 119, baseProtein: 16.6, baseFat: 5.3, baseCarbs: 1.1, baseFiber: 0, baseCholesterol: 151, baseCalcium: 12, baseIron: 4.3, aliases: ['猪心'] },
  { baseName: '猪大肠', pinyin: 'zhudachang', category: '肉类', baseCalories: 196, baseProtein: 6.9, baseFat: 18.7, baseCarbs: 0, baseFiber: 0, baseCholesterol: 137, baseCalcium: 10, baseIron: 0.8, aliases: ['肥肠'] },
  { baseName: '猪肚', pinyin: 'zhudu', category: '肉类', baseCalories: 110, baseProtein: 15.2, baseFat: 5.1, baseCarbs: 0.7, baseFiber: 0, baseCholesterol: 165, baseCalcium: 11, baseIron: 2.4, aliases: ['猪胃'] },
  { baseName: '猪蹄', pinyin: 'zhuti', category: '肉类', baseCalories: 260, baseProtein: 22.6, baseFat: 18.8, baseCarbs: 0, baseFiber: 0, baseCholesterol: 192, baseCalcium: 33, baseIron: 1.5, aliases: ['猪脚', '猪手'] },
  { baseName: '牛肉', pinyin: 'niurou', category: '肉类', baseCalories: 250, baseProtein: 26, baseFat: 15, baseCarbs: 0, baseFiber: 0, baseCholesterol: 84, baseCalcium: 9, baseIron: 2.8, aliases: ['黄牛肉'] },
  { baseName: '牛里脊', pinyin: 'niuliji', category: '肉类', baseCalories: 105, baseProtein: 22.2, baseFat: 1.6, baseCarbs: 0, baseFiber: 0, baseCholesterol: 63, baseCalcium: 3, baseIron: 2.8, aliases: ['牛柳', '菲利'] },
  { baseName: '牛腩', pinyin: 'niunan', category: '肉类', baseCalories: 283, baseProtein: 17.6, baseFat: 22.7, baseCarbs: 0, baseFiber: 0, baseCholesterol: 78, baseCalcium: 5, baseIron: 2.1, aliases: ['牛五花肉'] },
  { baseName: '牛腱子', pinyin: 'niujianzi', category: '肉类', baseCalories: 115, baseProtein: 24.6, baseFat: 1.9, baseCarbs: 0, baseFiber: 0, baseCholesterol: 71, baseCalcium: 5, baseIron: 3.2, aliases: ['牛展'] },
  { baseName: '牛排', pinyin: 'niupai', category: '肉类', baseCalories: 207, baseProtein: 23.3, baseFat: 12, baseCarbs: 0, baseFiber: 0, baseCholesterol: 65, baseCalcium: 8, baseIron: 2.4, aliases: ['牛扒'] },
  { baseName: '羊肉', pinyin: 'yangrou', category: '肉类', baseCalories: 203, baseProtein: 19, baseFat: 14.1, baseCarbs: 0, baseFiber: 0, baseCholesterol: 92, baseCalcium: 9, baseIron: 2.3, aliases: ['绵羊肉'] },
  { baseName: '羊腿肉', pinyin: 'yangtuirou', category: '肉类', baseCalories: 110, baseProtein: 22.2, baseFat: 2.4, baseCarbs: 0, baseFiber: 0, baseCholesterol: 81, baseCalcium: 6, baseIron: 2.3, aliases: ['羊腿'] },
  { baseName: '羊排', pinyin: 'yangpai', category: '肉类', baseCalories: 246, baseProtein: 18.8, baseFat: 19, baseCarbs: 0, baseFiber: 0, baseCholesterol: 85, baseCalcium: 8, baseIron: 2, aliases: ['羊肋排'] },
  { baseName: '鸡肉', pinyin: 'jirou', category: '肉类', baseCalories: 167, baseProtein: 19.3, baseFat: 9.4, baseCarbs: 1.3, baseFiber: 0, baseCholesterol: 106, baseCalcium: 9, baseIron: 1.4, aliases: ['家鸡肉'] },
  { baseName: '鸡胸肉', pinyin: 'jixiongrou', category: '肉类', baseCalories: 165, baseProtein: 31, baseFat: 3.6, baseCarbs: 0, baseFiber: 0, baseCholesterol: 85, baseCalcium: 11, baseIron: 0.9, aliases: ['鸡柳'] },
  { baseName: '鸡腿肉', pinyin: 'jituirou', category: '肉类', baseCalories: 181, baseProtein: 16.7, baseFat: 13, baseCarbs: 0, baseFiber: 0, baseCholesterol: 112, baseCalcium: 6, baseIron: 1.3, aliases: ['鸡大腿'] },
  { baseName: '鸡翅', pinyin: 'jichi', category: '肉类', baseCalories: 194, baseProtein: 17.1, baseFat: 11.8, baseCarbs: 4.6, baseFiber: 0, baseCholesterol: 98, baseCalcium: 8, baseIron: 1.3, aliases: ['鸡翅膀'] },
  { baseName: '鸡爪', pinyin: 'jizhua', category: '肉类', baseCalories: 254, baseProtein: 23.9, baseFat: 16.4, baseCarbs: 2.7, baseFiber: 0, baseCholesterol: 103, baseCalcium: 36, baseIron: 1.4, aliases: ['凤爪'] },
  { baseName: '鸡肝', pinyin: 'jigan', category: '肉类', baseCalories: 121, baseProtein: 16.6, baseFat: 4.8, baseCarbs: 2.8, baseFiber: 0, baseCholesterol: 476, baseCalcium: 7, baseIron: 12, aliases: ['鸡肝'] },
  { baseName: '鸭肉', pinyin: 'yarou', category: '肉类', baseCalories: 240, baseProtein: 15.5, baseFat: 19.7, baseCarbs: 0.2, baseFiber: 0, baseCholesterol: 94, baseCalcium: 6, baseIron: 2.2, aliases: ['鹜肉'] },
  { baseName: '鸭胸肉', pinyin: 'yaxiongrou', category: '肉类', baseCalories: 198, baseProtein: 19.6, baseFat: 15, baseCarbs: 0, baseFiber: 0, baseCholesterol: 89, baseCalcium: 6, baseIron: 2, aliases: ['鸭柳'] },
  { baseName: '鸭脖', pinyin: 'yabo', category: '肉类', baseCalories: 220, baseProtein: 19.3, baseFat: 15.3, baseCarbs: 0.3, baseFiber: 0, baseCholesterol: 112, baseCalcium: 7, baseIron: 2.1, aliases: ['鸭脖子'] },
  { baseName: '鹅肉', pinyin: 'erou', category: '肉类', baseCalories: 251, baseProtein: 17.9, baseFat: 19.9, baseCarbs: 0, baseFiber: 0, baseCholesterol: 74, baseCalcium: 4, baseIron: 3.8, aliases: ['家雁肉'] },
  { baseName: '兔肉', pinyin: 'turou', category: '肉类', baseCalories: 102, baseProtein: 19.7, baseFat: 2.2, baseCarbs: 0.2, baseFiber: 0, baseCholesterol: 59, baseCalcium: 12, baseIron: 2, aliases: ['菜兔肉'] },
  { baseName: '鸡蛋', pinyin: 'jidan', category: '肉类', baseCalories: 144, baseProtein: 12.8, baseFat: 9.9, baseCarbs: 1.5, baseFiber: 0, baseCholesterol: 585, baseCalcium: 44, baseIron: 2.3, aliases: ['鸡子', '鸡卵'] },
  { baseName: '鸡蛋黄', pinyin: 'jidanhuang', category: '肉类', baseCalories: 328, baseProtein: 15.2, baseFat: 28.2, baseCarbs: 3.4, baseFiber: 0, baseCholesterol: 1510, baseCalcium: 112, baseIron: 6.5, aliases: ['蛋黄'] },
  { baseName: '鸡蛋白', pinyin: 'jidanbai', category: '肉类', baseCalories: 60, baseProtein: 11.6, baseFat: 0.1, baseCarbs: 3.1, baseFiber: 0, baseCholesterol: 0, baseCalcium: 9, baseIron: 1.6, aliases: ['蛋清'] },
  { baseName: '鸭蛋', pinyin: 'yadan', category: '肉类', baseCalories: 185, baseProtein: 12.6, baseFat: 13, baseCarbs: 3.1, baseFiber: 0, baseCholesterol: 565, baseCalcium: 62, baseIron: 2.9, aliases: ['鸭子', '鸭卵'] },
  { baseName: '松花蛋', pinyin: 'songhuadan', category: '肉类', baseCalories: 171, baseProtein: 14.2, baseFat: 10.7, baseCarbs: 4.5, baseFiber: 0, baseCholesterol: 595, baseCalcium: 63, baseIron: 3.3, aliases: ['皮蛋', '变蛋'] },
  { baseName: '鹌鹑蛋', pinyin: 'anchundan', category: '肉类', baseCalories: 160, baseProtein: 12.8, baseFat: 11.1, baseCarbs: 2.1, baseFiber: 0, baseCholesterol: 515, baseCalcium: 47, baseIron: 3.2, aliases: ['鹑鸟蛋'] },
  { baseName: '鹅蛋', pinyin: 'edan', category: '肉类', baseCalories: 196, baseProtein: 11.1, baseFat: 15.6, baseCarbs: 2.8, baseFiber: 0, baseCholesterol: 704, baseCalcium: 34, baseIron: 4.1, aliases: ['鹅卵'] },
  { baseName: '咸蛋', pinyin: 'xiandan', category: '肉类', baseCalories: 177, baseProtein: 12.7, baseFat: 12.7, baseCarbs: 2.6, baseFiber: 0, baseCholesterol: 512, baseCalcium: 118, baseIron: 2.6, aliases: ['盐蛋', '腌蛋'] },
  { baseName: '培根', pinyin: 'peigen', category: '肉类', baseCalories: 181, baseProtein: 22.3, baseFat: 9, baseCarbs: 0.5, baseFiber: 0, baseCholesterol: 46, baseCalcium: 5, baseIron: 0.7, aliases: ['烟肉'] },
  { baseName: '火腿', pinyin: 'huotui', category: '肉类', baseCalories: 330, baseProtein: 16.4, baseFat: 27.4, baseCarbs: 0.6, baseFiber: 0, baseCholesterol: 72, baseCalcium: 3, baseIron: 1.1, aliases: ['兰熏'] },
  { baseName: '香肠', pinyin: 'xiangchang', category: '肉类', baseCalories: 508, baseProtein: 24.1, baseFat: 40.7, baseCarbs: 11.2, baseFiber: 0, baseCholesterol: 82, baseCalcium: 14, baseIron: 5.8, aliases: ['腊肠'] },
  { baseName: '腊肉', pinyin: 'larou', category: '肉类', baseCalories: 498, baseProtein: 11.8, baseFat: 48.8, baseCarbs: 1.8, baseFiber: 0, baseCholesterol: 123, baseCalcium: 29, baseIron: 7.5, aliases: ['腌腊肉'] },
];

const seafoodTemplates: FoodTemplate[] = [
  { baseName: '草鱼', pinyin: 'caoyu', category: '水产', baseCalories: 112, baseProtein: 18.5, baseFat: 4.3, baseCarbs: 0, baseFiber: 0, baseCholesterol: 86, baseCalcium: 38, baseIron: 0.8, aliases: ['鲩鱼', '草鲩'] },
  { baseName: '鲤鱼', pinyin: 'liyu', category: '水产', baseCalories: 109, baseProtein: 17.6, baseFat: 4.1, baseCarbs: 0.2, baseFiber: 0, baseCholesterol: 84, baseCalcium: 50, baseIron: 1, aliases: ['鲤拐子', '河鲤'] },
  { baseName: '鲫鱼', pinyin: 'jiyu', category: '水产', baseCalories: 108, baseProtein: 17.1, baseFat: 2.7, baseCarbs: 3.8, baseFiber: 0, baseCholesterol: 93, baseCalcium: 79, baseIron: 1.3, aliases: ['鲫瓜子', '河鲫鱼'] },
  { baseName: '鲈鱼', pinyin: 'luyu', category: '水产', baseCalories: 105, baseProtein: 18.6, baseFat: 3.4, baseCarbs: 0, baseFiber: 0, baseCholesterol: 86, baseCalcium: 138, baseIron: 2, aliases: ['花鲈', '海鲈鱼'] },
  { baseName: '鲑鱼', pinyin: 'guiyu', category: '水产', baseCalories: 117, baseProtein: 19.9, baseFat: 4.2, baseCarbs: 0, baseFiber: 0, baseCholesterol: 124, baseCalcium: 63, baseIron: 1, aliases: ['鳜鱼', '桂鱼'] },
  { baseName: '带鱼', pinyin: 'daiyu', category: '水产', baseCalories: 127, baseProtein: 17.7, baseFat: 4.9, baseCarbs: 3.1, baseFiber: 0, baseCholesterol: 76, baseCalcium: 28, baseIron: 1.2, aliases: ['刀鱼', '牙带鱼'] },
  { baseName: '黄鱼', pinyin: 'huangyu', category: '水产', baseCalories: 97, baseProtein: 17.7, baseFat: 2.5, baseCarbs: 0.8, baseFiber: 0, baseCholesterol: 86, baseCalcium: 53, baseIron: 0.7, aliases: ['大黄花鱼'] },
  { baseName: '金枪鱼', pinyin: 'jinqiangyu', category: '水产', baseCalories: 144, baseProtein: 23.3, baseFat: 4.9, baseCarbs: 0, baseFiber: 0, baseCholesterol: 50, baseCalcium: 4, baseIron: 1.3, aliases: ['吞拿鱼'] },
  { baseName: '三文鱼', pinyin: 'sanwenyu', category: '水产', baseCalories: 208, baseProtein: 20, baseFat: 13, baseCarbs: 0, baseFiber: 0, baseCholesterol: 68, baseCalcium: 13, baseIron: 0.8, aliases: ['鲑鱼', '大马哈鱼'] },
  { baseName: '鳕鱼', pinyin: 'xueyu', category: '水产', baseCalories: 88, baseProtein: 20.4, baseFat: 0.5, baseCarbs: 0, baseFiber: 0, baseCholesterol: 71, baseCalcium: 42, baseIron: 0.5, aliases: ['鳕狭', '明太鱼'] },
  { baseName: '鲶鱼', pinyin: 'nianyu', category: '水产', baseCalories: 146, baseProtein: 15.4, baseFat: 9.3, baseCarbs: 0, baseFiber: 0, baseCholesterol: 163, baseCalcium: 22, baseIron: 0.6, aliases: ['塘虱', '胡子鲢'] },
  { baseName: '鳗鱼', pinyin: 'manyu', category: '水产', baseCalories: 181, baseProtein: 18.6, baseFat: 10.8, baseCarbs: 0, baseFiber: 0, baseCholesterol: 177, baseCalcium: 42, baseIron: 1.5, aliases: ['白鳝', '河鳗'] },
  { baseName: '鳝鱼', pinyin: 'shanyu', category: '水产', baseCalories: 89, baseProtein: 18, baseFat: 1.4, baseCarbs: 1.2, baseFiber: 0, baseCholesterol: 126, baseCalcium: 42, baseIron: 2.5, aliases: ['黄鳝', '长鱼'] },
  { baseName: '泥鳅', pinyin: 'niqiu', category: '水产', baseCalories: 96, baseProtein: 17.9, baseFat: 2, baseCarbs: 1.7, baseFiber: 0, baseCholesterol: 136, baseCalcium: 299, baseIron: 2.9, aliases: ['泥沟子'] },
  { baseName: '虾', pinyin: 'xia', category: '水产', baseCalories: 93, baseProtein: 18.6, baseFat: 0.8, baseCarbs: 2.6, baseFiber: 0, baseCholesterol: 193, baseCalcium: 62, baseIron: 1.5, aliases: ['河虾', '草虾'] },
  { baseName: '基围虾', pinyin: 'jiweixia', category: '水产', baseCalories: 101, baseProtein: 18.2, baseFat: 1.4, baseCarbs: 3.9, baseFiber: 0, baseCholesterol: 181, baseCalcium: 83, baseIron: 0.8, aliases: ['麻虾', '虎虾'] },
  { baseName: '龙虾', pinyin: 'longxia', category: '水产', baseCalories: 90, baseProtein: 18.9, baseFat: 1.1, baseCarbs: 0, baseFiber: 0, baseCholesterol: 121, baseCalcium: 21, baseIron: 1.3, aliases: ['大虾', '海虾'] },
  { baseName: '皮皮虾', pinyin: 'pipixia', category: '水产', baseCalories: 81, baseProtein: 16.1, baseFat: 1.7, baseCarbs: 0, baseFiber: 0, baseCholesterol: 177, baseCalcium: 55, baseIron: 1.3, aliases: ['虾蛄', '濑尿虾'] },
  { baseName: '虾仁', pinyin: 'xiaren', category: '水产', baseCalories: 198, baseProtein: 43.7, baseFat: 2.6, baseCarbs: 0, baseFiber: 0, baseCholesterol: 525, baseCalcium: 555, baseIron: 11, aliases: ['海米', '开洋'] },
  { baseName: '虾皮', pinyin: 'xiapi', category: '水产', baseCalories: 153, baseProtein: 30.7, baseFat: 2.2, baseCarbs: 2.5, baseFiber: 0, baseCholesterol: 428, baseCalcium: 991, baseIron: 6.7, aliases: ['毛虾皮'] },
  { baseName: '蟹', pinyin: 'xie', category: '水产', baseCalories: 103, baseProtein: 17.5, baseFat: 2.6, baseCarbs: 2.8, baseFiber: 0, baseCholesterol: 235, baseCalcium: 126, baseIron: 2.6, aliases: ['螃蟹', '河蟹'] },
  { baseName: '梭子蟹', pinyin: 'suozixie', category: '水产', baseCalories: 95, baseProtein: 15.9, baseFat: 3.1, baseCarbs: 0.8, baseFiber: 0, baseCholesterol: 280, baseCalcium: 208, baseIron: 1.6, aliases: ['枪蟹', '海蟹'] },
  { baseName: '大闸蟹', pinyin: 'dazhaxie', category: '水产', baseCalories: 103, baseProtein: 18.9, baseFat: 2.6, baseCarbs: 0.9, baseFiber: 0, baseCholesterol: 267, baseCalcium: 126, baseIron: 2.9, aliases: ['中华绒螯蟹'] },
  { baseName: '蟹黄', pinyin: 'xiehuang', category: '水产', baseCalories: 281, baseProtein: 15.9, baseFat: 23.1, baseCarbs: 2.3, baseFiber: 0, baseCholesterol: 466, baseCalcium: 165, baseIron: 1.8, aliases: ['蟹膏'] },
  { baseName: '蛤蜊', pinyin: 'geli', category: '水产', baseCalories: 62, baseProtein: 10.1, baseFat: 1.1, baseCarbs: 2.8, baseFiber: 0, baseCholesterol: 156, baseCalcium: 133, baseIron: 10.9, aliases: ['花蛤', '文蛤'] },
  { baseName: '扇贝', pinyin: 'shanbei', category: '水产', baseCalories: 60, baseProtein: 11.1, baseFat: 0.6, baseCarbs: 2.6, baseFiber: 0, baseCholesterol: 140, baseCalcium: 142, baseIron: 7.2, aliases: ['海扇'] },
  { baseName: '牡蛎', pinyin: 'muli', category: '水产', baseCalories: 57, baseProtein: 10.9, baseFat: 1.5, baseCarbs: 0, baseFiber: 0, baseCholesterol: 94, baseCalcium: 35, baseIron: 5.5, aliases: ['生蚝', '海蛎子'] },
  { baseName: '鲍鱼', pinyin: 'baoyu', category: '水产', baseCalories: 84, baseProtein: 12.6, baseFat: 0.8, baseCarbs: 6, baseFiber: 0, baseCholesterol: 242, baseCalcium: 266, baseIron: 22.6, aliases: ['鳆鱼', '镜面鱼'] },
  { baseName: '鱿鱼', pinyin: 'youyu', category: '水产', baseCalories: 84, baseProtein: 17, baseFat: 1.4, baseCarbs: 0, baseFiber: 0, baseCholesterol: 233, baseCalcium: 44, baseIron: 1.4, aliases: ['柔鱼', '枪乌贼'] },
  { baseName: '章鱼', pinyin: 'zhangyu', category: '水产', baseCalories: 52, baseProtein: 10.6, baseFat: 0.4, baseCarbs: 1.4, baseFiber: 0, baseCholesterol: 114, baseCalcium: 22, baseIron: 1.4, aliases: ['八爪鱼'] },
  { baseName: '墨鱼', pinyin: 'moyu', category: '水产', baseCalories: 83, baseProtein: 15.2, baseFat: 0.9, baseCarbs: 3.4, baseFiber: 0, baseCholesterol: 226, baseCalcium: 15, baseIron: 1, aliases: ['乌贼', '墨斗鱼'] },
  { baseName: '海蜇', pinyin: 'haizhe', category: '水产', baseCalories: 33, baseProtein: 3.7, baseFat: 0.3, baseCarbs: 3.8, baseFiber: 0, baseCholesterol: 8, baseCalcium: 120, baseIron: 5.1, aliases: ['水母'] },
  { baseName: '海参', pinyin: 'haishen', category: '水产', baseCalories: 78, baseProtein: 16.5, baseFat: 0.2, baseCarbs: 2.5, baseFiber: 0, baseCholesterol: 62, baseCalcium: 285, baseIron: 13.2, aliases: ['刺参', '海鼠'] },
  { baseName: '鱼翅', pinyin: 'yuchi', category: '水产', baseCalories: 345, baseProtein: 84.1, baseFat: 0.3, baseCarbs: 0, baseFiber: 0, baseCholesterol: 134, baseCalcium: 252, baseIron: 10.4, aliases: ['沙鱼翅'] },
  { baseName: '鱼肚', pinyin: 'yudu', category: '水产', baseCalories: 75, baseProtein: 17.9, baseFat: 0.2, baseCarbs: 0, baseFiber: 0, baseCholesterol: 72, baseCalcium: 30, baseIron: 1.9, aliases: ['花胶', '鱼胶'] },
  { baseName: '田螺', pinyin: 'tianluo', category: '水产', baseCalories: 60, baseProtein: 11, baseFat: 0.2, baseCarbs: 3.6, baseFiber: 0, baseCholesterol: 154, baseCalcium: 156, baseIron: 19.7, aliases: ['螺丝'] },
];

const fruitTemplates: FoodTemplate[] = [
  { baseName: '苹果', pinyin: 'pingguo', category: '水果', baseCalories: 54, baseProtein: 0.2, baseFat: 0.2, baseCarbs: 13.5, baseFiber: 1.2, baseCalcium: 4, baseIron: 0.6, aliases: ['平安果'] },
  { baseName: '香蕉', pinyin: 'xiangjiao', category: '水果', baseCalories: 93, baseProtein: 1.4, baseFat: 0.2, baseCarbs: 22, baseFiber: 1.2, baseCalcium: 7, baseIron: 0.4, aliases: ['甘蕉', '芭蕉'] },
  { baseName: '橙子', pinyin: 'chengzi', category: '水果', baseCalories: 48, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 11.1, baseFiber: 0.6, baseCalcium: 20, baseIron: 0.4, aliases: ['黄果', '金环'] },
  { baseName: '橘子', pinyin: 'juzi', category: '水果', baseCalories: 51, baseProtein: 0.7, baseFat: 0.2, baseCarbs: 11.9, baseFiber: 0.4, baseCalcium: 35, baseIron: 0.2, aliases: ['桔子'] },
  { baseName: '柠檬', pinyin: 'ningmeng', category: '水果', baseCalories: 37, baseProtein: 1.1, baseFat: 1.2, baseCarbs: 6.2, baseFiber: 1.3, baseCalcium: 101, baseIron: 0.8, aliases: ['柠果', '益母果'] },
  { baseName: '柚子', pinyin: 'youzi', category: '水果', baseCalories: 42, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 9.5, baseFiber: 0.4, baseCalcium: 4, baseIron: 0.3, aliases: ['文旦', '团圆果'] },
  { baseName: '葡萄', pinyin: 'putao', category: '水果', baseCalories: 44, baseProtein: 0.5, baseFat: 0.2, baseCarbs: 10.3, baseFiber: 0.4, baseCalcium: 5, baseIron: 0.4, aliases: ['蒲桃', '草龙珠'] },
  { baseName: '提子', pinyin: 'tizi', category: '水果', baseCalories: 52, baseProtein: 0.7, baseFat: 0.2, baseCarbs: 13.1, baseFiber: 0.9, baseCalcium: 8, baseIron: 0.1, aliases: ['美国葡萄'] },
  { baseName: '草莓', pinyin: 'caomei', category: '水果', baseCalories: 32, baseProtein: 1, baseFat: 0.2, baseCarbs: 7.1, baseFiber: 1.1, baseCalcium: 18, baseIron: 1.8, aliases: ['红莓', '洋莓'] },
  { baseName: '蓝莓', pinyin: 'lanmei', category: '水果', baseCalories: 57, baseProtein: 0.74, baseFat: 0.33, baseCarbs: 14.49, baseFiber: 2.4, baseCalcium: 6, baseIron: 0.28, aliases: ['笃斯', '越橘'] },
  { baseName: '树莓', pinyin: 'shumei', category: '水果', baseCalories: 54, baseProtein: 1.2, baseFat: 0.7, baseCarbs: 11.9, baseFiber: 6.5, baseCalcium: 36, baseIron: 1.4, aliases: ['覆盆子', '悬钩子'] },
  { baseName: '桑葚', pinyin: 'sangshen', category: '水果', baseCalories: 49, baseProtein: 1.6, baseFat: 0.4, baseCarbs: 13.8, baseFiber: 4.1, baseCalcium: 30, baseIron: 0.3, aliases: ['桑椹', '桑果'] },
  { baseName: '西瓜', pinyin: 'xigua', category: '水果', baseCalories: 26, baseProtein: 0.6, baseFat: 0.1, baseCarbs: 5.8, baseFiber: 0.3, baseCalcium: 8, baseIron: 0.3, aliases: ['夏瓜', '寒瓜'] },
  { baseName: '甜瓜', pinyin: 'tiangua', category: '水果', baseCalories: 27, baseProtein: 0.4, baseFat: 0.1, baseCarbs: 6.2, baseFiber: 0.4, baseCalcium: 14, baseIron: 0.7, aliases: ['香瓜', '甘瓜'] },
  { baseName: '哈密瓜', pinyin: 'hamigua', category: '水果', baseCalories: 34, baseProtein: 0.5, baseFat: 0.1, baseCarbs: 7.7, baseFiber: 0.2, baseCalcium: 4, baseIron: 0.3, aliases: ['甜瓜', '雪瓜'] },
  { baseName: '木瓜', pinyin: 'mugua', category: '水果', baseCalories: 29, baseProtein: 0.4, baseFat: 0.1, baseCarbs: 7, baseFiber: 0.8, baseCalcium: 17, baseIron: 0.2, aliases: ['番木瓜', '万寿果'] },
  { baseName: '菠萝', pinyin: 'boluo', category: '水果', baseCalories: 44, baseProtein: 0.5, baseFat: 0.1, baseCarbs: 10.8, baseFiber: 1.3, baseCalcium: 12, baseIron: 0.6, aliases: ['凤梨', '黄梨'] },
  { baseName: '猕猴桃', pinyin: 'mihoutao', category: '水果', baseCalories: 61, baseProtein: 0.8, baseFat: 0.6, baseCarbs: 14.5, baseFiber: 2.6, baseCalcium: 27, baseIron: 1.2, aliases: ['奇异果', '藤梨'] },
  { baseName: '芒果', pinyin: 'mangguo', category: '水果', baseCalories: 32, baseProtein: 0.6, baseFat: 0.2, baseCarbs: 8.3, baseFiber: 1.3, baseCalcium: 15, baseIron: 0.2, aliases: ['檬果', '蜜望'] },
  { baseName: '荔枝', pinyin: 'lizhi', category: '水果', baseCalories: 71, baseProtein: 0.9, baseFat: 0.2, baseCarbs: 16.6, baseFiber: 0.5, baseCalcium: 2, baseIron: 0.4, aliases: ['离枝', '丹荔'] },
  { baseName: '龙眼', pinyin: 'longyan', category: '水果', baseCalories: 72, baseProtein: 1.2, baseFat: 0.1, baseCarbs: 16.6, baseFiber: 0.4, baseCalcium: 6, baseIron: 0.2, aliases: ['桂圆', '益智'] },
  { baseName: '榴莲', pinyin: 'liulian', category: '水果', baseCalories: 150, baseProtein: 2.6, baseFat: 3.3, baseCarbs: 28.3, baseFiber: 1.7, baseCalcium: 4, baseIron: 0.3, aliases: ['韶子', '麝香猫果'] },
  { baseName: '山竹', pinyin: 'shanzhu', category: '水果', baseCalories: 69, baseProtein: 0.4, baseFat: 0.2, baseCarbs: 18, baseFiber: 1.5, baseCalcium: 11, baseIron: 0.3, aliases: ['莽吉柿', '山竺'] },
  { baseName: '椰子', pinyin: 'yezi', category: '水果', baseCalories: 241, baseProtein: 4, baseFat: 12.1, baseCarbs: 31.3, baseFiber: 4.7, baseCalcium: 2, baseIron: 1.8, aliases: ['胥余', '越王头'] },
  { baseName: '桃子', pinyin: 'taozi', category: '水果', baseCalories: 48, baseProtein: 0.9, baseFat: 0.1, baseCarbs: 12.2, baseFiber: 1.3, baseCalcium: 10, baseIron: 0.5, aliases: ['桃实', '桃子'] },
  { baseName: '李子', pinyin: 'lizi', category: '水果', baseCalories: 38, baseProtein: 0.7, baseFat: 0.2, baseCarbs: 8.7, baseFiber: 0.9, baseCalcium: 8, baseIron: 0.6, aliases: ['嘉庆子', '布霖'] },
  { baseName: '杏子', pinyin: 'xingzi', category: '水果', baseCalories: 38, baseProtein: 0.9, baseFat: 0.1, baseCarbs: 9.1, baseFiber: 1.3, baseCalcium: 14, baseIron: 0.6, aliases: ['杏', '甜梅'] },
  { baseName: '枣', pinyin: 'zao', category: '水果', baseCalories: 125, baseProtein: 1.1, baseFat: 0.3, baseCarbs: 30.5, baseFiber: 1.9, baseCalcium: 54, baseIron: 1.6, aliases: ['红枣', '大枣'] },
  { baseName: '山楂', pinyin: 'shanzha', category: '水果', baseCalories: 98, baseProtein: 0.5, baseFat: 0.6, baseCarbs: 25.1, baseFiber: 3.1, baseCalcium: 52, baseIron: 0.9, aliases: ['山里红', '酸楂'] },
  { baseName: '樱桃', pinyin: 'yingtao', category: '水果', baseCalories: 46, baseProtein: 1.1, baseFat: 0.2, baseCarbs: 10.2, baseFiber: 0.3, baseCalcium: 11, baseIron: 0.4, aliases: ['车厘子', '莺桃'] },
  { baseName: '柿子', pinyin: 'shizi', category: '水果', baseCalories: 74, baseProtein: 0.4, baseFat: 0.1, baseCarbs: 18.5, baseFiber: 1.4, baseCalcium: 9, baseIron: 0.2, aliases: ['米果', '猴枣'] },
  { baseName: '石榴', pinyin: 'shiliu', category: '水果', baseCalories: 73, baseProtein: 1.3, baseFat: 0.2, baseCarbs: 18.7, baseFiber: 4.8, baseCalcium: 9, baseIron: 0.5, aliases: ['安石榴', '金罂'] },
  { baseName: '无花果', pinyin: 'wuhuaguo', category: '水果', baseCalories: 65, baseProtein: 1.5, baseFat: 0.1, baseCarbs: 16, baseFiber: 3, baseCalcium: 67, baseIron: 0.1, aliases: ['映日果', '优昙钵'] },
  { baseName: '枇杷', pinyin: 'pipa', category: '水果', baseCalories: 41, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 9.3, baseFiber: 0.8, baseCalcium: 17, baseIron: 1.1, aliases: ['芦橘', '金丸'] },
  { baseName: '杨梅', pinyin: 'yangmei', category: '水果', baseCalories: 30, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 6.7, baseFiber: 1, baseCalcium: 14, baseIron: 1, aliases: ['龙睛', '朱红'] },
  { baseName: '杨桃', pinyin: 'yangtao', category: '水果', baseCalories: 31, baseProtein: 0.6, baseFat: 0.2, baseCarbs: 7.4, baseFiber: 1.2, baseCalcium: 4, baseIron: 0.4, aliases: ['洋桃', '五棱子'] },
  { baseName: '橄榄', pinyin: 'ganlan', category: '水果', baseCalories: 49, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 15.1, baseFiber: 4, baseCalcium: 49, baseIron: 0.2, aliases: ['青果', '忠果'] },
  { baseName: '百香果', pinyin: 'baixiangguo', category: '水果', baseCalories: 97, baseProtein: 2.2, baseFat: 0.7, baseCarbs: 23.4, baseFiber: 10.4, baseCalcium: 42, baseIron: 0.9, aliases: ['西番莲', '鸡蛋果'] },
  { baseName: '火龙果', pinyin: 'huolongguo', category: '水果', baseCalories: 55, baseProtein: 1.1, baseFat: 0.2, baseCarbs: 13.3, baseFiber: 2, baseCalcium: 10, baseIron: 0.6, aliases: ['红龙果', '龙珠果'] },
  { baseName: '牛油果', pinyin: 'niuyouguo', category: '水果', baseCalories: 171, baseProtein: 2, baseFat: 15.3, baseCarbs: 7.4, baseFiber: 6.8, baseCalcium: 12, baseIron: 0.6, aliases: ['鳄梨', '油梨'] },
  { baseName: '甘蔗', pinyin: 'ganzhe', category: '水果', baseCalories: 64, baseProtein: 0.4, baseFat: 0.1, baseCarbs: 16, baseFiber: 0.6, baseCalcium: 14, baseIron: 0.4, aliases: ['薯蔗', '糖蔗'] },
];

const snackTemplates: FoodTemplate[] = [
  { baseName: '薯片', pinyin: 'shupian', category: '零食', baseCalories: 552, baseProtein: 6.3, baseFat: 34.6, baseCarbs: 53, baseFiber: 4.2, baseCalcium: 82, baseIron: 1.8, aliases: ['土豆片', '洋芋片'] },
  { baseName: '薯条', pinyin: 'shutiao', category: '零食', baseCalories: 298, baseProtein: 4.3, baseFat: 15.5, baseCarbs: 35.8, baseFiber: 3.3, baseCalcium: 23, baseIron: 0.9, aliases: ['土豆条', '炸薯条'] },
  { baseName: '爆米花', pinyin: 'baomihua', category: '零食', baseCalories: 387, baseProtein: 12.9, baseFat: 4.5, baseCarbs: 77.8, baseFiber: 14.5, baseCalcium: 17, baseIron: 2.2, aliases: ['玉米花', '爆谷'] },
  { baseName: '巧克力', pinyin: 'qiaokeli', category: '零食', baseCalories: 586, baseProtein: 4.3, baseFat: 40.1, baseCarbs: 53.4, baseFiber: 10.9, baseCalcium: 111, baseIron: 3.1, aliases: ['朱古力'] },
  { baseName: '奶糖', pinyin: 'naitang', category: '零食', baseCalories: 407, baseProtein: 2.5, baseFat: 6.6, baseCarbs: 84.5, baseFiber: 0, baseCalcium: 98, baseIron: 1.3, aliases: ['牛奶糖'] },
  { baseName: '水果糖', pinyin: 'shuiguotang', category: '零食', baseCalories: 400, baseProtein: 0.1, baseFat: 0.2, baseCarbs: 98.7, baseFiber: 0, baseCalcium: 6, baseIron: 0.3, aliases: ['硬糖'] },
  { baseName: '棒棒糖', pinyin: 'bangbangtang', category: '零食', baseCalories: 403, baseProtein: 0, baseFat: 0.6, baseCarbs: 98.5, baseFiber: 0, baseCalcium: 2, baseIron: 0.3, aliases: ['棍棍糖'] },
  { baseName: '口香糖', pinyin: 'kouxiangtang', category: '零食', baseCalories: 368, baseProtein: 0.1, baseFat: 0.2, baseCarbs: 91.8, baseFiber: 0, baseCalcium: 4, baseIron: 0.1, aliases: ['香口胶'] },
  { baseName: '果冻', pinyin: 'guodong', category: '零食', baseCalories: 267, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 65.8, baseFiber: 0.6, baseCalcium: 37, baseIron: 0.2, aliases: ['啫喱'] },
  { baseName: '蛋糕', pinyin: 'dangao', category: '零食', baseCalories: 347, baseProtein: 8.6, baseFat: 5.1, baseCarbs: 67.8, baseFiber: 0.4, baseCalcium: 39, baseIron: 2.5, aliases: ['鸡蛋糕'] },
  { baseName: '饼干', pinyin: 'binggan', category: '零食', baseCalories: 433, baseProtein: 9, baseFat: 12.7, baseCarbs: 70.6, baseFiber: 1.1, baseCalcium: 74, baseIron: 1.9, aliases: ['克力架'] },
  { baseName: '威化饼', pinyin: 'weihuabing', category: '零食', baseCalories: 529, baseProtein: 5.1, baseFat: 31.2, baseCarbs: 57.3, baseFiber: 0.9, baseCalcium: 48, baseIron: 1.4, aliases: ['华夫饼'] },
  { baseName: '蛋卷', pinyin: 'danjuan', category: '零食', baseCalories: 533, baseProtein: 7.4, baseFat: 29.2, baseCarbs: 59.9, baseFiber: 0.7, baseCalcium: 82, baseIron: 1.7, aliases: ['鸡蛋卷'] },
  { baseName: '曲奇', pinyin: 'quqi', category: '零食', baseCalories: 546, baseProtein: 6.5, baseFat: 31.6, baseCarbs: 58.9, baseFiber: 1.2, baseCalcium: 67, baseIron: 1.5, aliases: ['曲奇饼'] },
  { baseName: '面包干', pinyin: 'mianbaogan', category: '零食', baseCalories: 390, baseProtein: 11, baseFat: 4.1, baseCarbs: 76.7, baseFiber: 1.3, baseCalcium: 83, baseIron: 2.3, aliases: ['面包干片'] },
  { baseName: '月饼', pinyin: 'yuebing', category: '零食', baseCalories: 421, baseProtein: 6, baseFat: 18.8, baseCarbs: 60.6, baseFiber: 1.5, baseCalcium: 56, baseIron: 2.1, aliases: ['团圆饼'] },
  { baseName: '年糕', pinyin: 'niangao', category: '零食', baseCalories: 154, baseProtein: 3.3, baseFat: 0.6, baseCarbs: 34.7, baseFiber: 0.8, baseCalcium: 31, baseIron: 0.9, aliases: ['糍粑'] },
  { baseName: '粽子', pinyin: 'zongzi', category: '零食', baseCalories: 195, baseProtein: 4, baseFat: 2.8, baseCarbs: 38.4, baseFiber: 1.2, baseCalcium: 12, baseIron: 0.7, aliases: ['角黍'] },
  { baseName: '麻薯', pinyin: 'mashu', category: '零食', baseCalories: 346, baseProtein: 3.5, baseFat: 1.6, baseCarbs: 81.2, baseFiber: 1.5, baseCalcium: 34, baseIron: 0.8, aliases: ['麻糬'] },
  { baseName: '花生', pinyin: 'huasheng', category: '零食', baseCalories: 585, baseProtein: 24.8, baseFat: 44.3, baseCarbs: 16.2, baseFiber: 5.5, baseCalcium: 39, baseIron: 2.1, aliases: ['落花生', '长生果'] },
  { baseName: '瓜子', pinyin: 'guazi', category: '零食', baseCalories: 606, baseProtein: 22.6, baseFat: 52.8, baseCarbs: 12.5, baseFiber: 4.5, baseCalcium: 121, baseIron: 6.4, aliases: ['葵花子'] },
  { baseName: '南瓜子', pinyin: 'nanguazi', category: '零食', baseCalories: 597, baseProtein: 33.2, baseFat: 46.1, baseCarbs: 4.9, baseFiber: 4.6, baseCalcium: 16, baseIron: 1.5, aliases: ['白瓜子'] },
  { baseName: '西瓜子', pinyin: 'xiguazi', category: '零食', baseCalories: 573, baseProtein: 32.4, baseFat: 44.8, baseCarbs: 3.2, baseFiber: 4.5, baseCalcium: 28, baseIron: 8.2, aliases: ['黑瓜子'] },
  { baseName: '杏仁', pinyin: 'xingren', category: '零食', baseCalories: 562, baseProtein: 22.5, baseFat: 45.4, baseCarbs: 15.9, baseFiber: 11.8, baseCalcium: 97, baseIron: 2.7, aliases: ['苦杏仁', '巴旦木'] },
  { baseName: '腰果', pinyin: 'yaoguo', category: '零食', baseCalories: 559, baseProtein: 17.3, baseFat: 36.7, baseCarbs: 38, baseFiber: 3.6, baseCalcium: 26, baseIron: 4.3, aliases: ['鸡腰果'] },
  { baseName: '核桃', pinyin: 'hetao', category: '零食', baseCalories: 646, baseProtein: 14.9, baseFat: 58.8, baseCarbs: 19.1, baseFiber: 9.5, baseCalcium: 56, baseIron: 2.7, aliases: ['胡桃', '羌桃'] },
  { baseName: '开心果', pinyin: 'kaixinguo', category: '零食', baseCalories: 618, baseProtein: 20.6, baseFat: 55, baseCarbs: 17.4, baseFiber: 10.6, baseCalcium: 120, baseIron: 3.9, aliases: ['阿月浑子'] },
  { baseName: '夏威夷果', pinyin: 'xiaweiyiguo', category: '零食', baseCalories: 718, baseProtein: 8.3, baseFat: 75.7, baseCarbs: 8.9, baseFiber: 7.9, baseCalcium: 47, baseIron: 1.5, aliases: ['澳洲坚果'] },
  { baseName: '碧根果', pinyin: 'bigenguo', category: '零食', baseCalories: 686, baseProtein: 9.3, baseFat: 72.4, baseCarbs: 13.1, baseFiber: 6.5, baseCalcium: 52, baseIron: 2.2, aliases: ['美国山核桃'] },
  { baseName: '松子', pinyin: 'songzi', category: '零食', baseCalories: 644, baseProtein: 13.9, baseFat: 64.6, baseCarbs: 8.6, baseFiber: 11.6, baseCalcium: 3, baseIron: 4.3, aliases: ['海松子'] },
  { baseName: '板栗', pinyin: 'banli', category: '零食', baseCalories: 214, baseProtein: 4.8, baseFat: 1.5, baseCarbs: 46.2, baseFiber: 1.7, baseCalcium: 15, baseIron: 1.7, aliases: ['栗子', '毛栗'] },
  { baseName: '山楂片', pinyin: 'shanzhipian', category: '零食', baseCalories: 358, baseProtein: 1, baseFat: 0.2, baseCarbs: 87.4, baseFiber: 1.3, baseCalcium: 71, baseIron: 1.3, aliases: ['山楂饼'] },
  { baseName: '话梅', pinyin: 'huamei', category: '零食', baseCalories: 360, baseProtein: 0.6, baseFat: 0.3, baseCarbs: 86.3, baseFiber: 1.8, baseCalcium: 147, baseIron: 3.4, aliases: ['黄梅'] },
  { baseName: '葡萄干', pinyin: 'putaogan', category: '零食', baseCalories: 299, baseProtein: 2.5, baseFat: 0.4, baseCarbs: 81.8, baseFiber: 1.6, baseCalcium: 52, baseIron: 9.1, aliases: ['乌珠木'] },
  { baseName: '芒果干', pinyin: 'mangguogan', category: '零食', baseCalories: 278, baseProtein: 2.4, baseFat: 1.2, baseCarbs: 70.2, baseFiber: 2.4, baseCalcium: 45, baseIron: 0.8, aliases: ['芒果片'] },
  { baseName: '草莓干', pinyin: 'caomeigan', category: '零食', baseCalories: 296, baseProtein: 3.2, baseFat: 1.4, baseCarbs: 73.3, baseFiber: 3.3, baseCalcium: 68, baseIron: 1.5, aliases: ['草莓片'] },
  { baseName: '香蕉片', pinyin: 'xiangjiaopian', category: '零食', baseCalories: 515, baseProtein: 2.3, baseFat: 27.7, baseCarbs: 63.2, baseFiber: 3.8, baseCalcium: 17, baseIron: 1.1, aliases: ['香蕉干'] },
  { baseName: '榴莲干', pinyin: 'liuliangan', category: '零食', baseCalories: 479, baseProtein: 5.9, baseFat: 18.9, baseCarbs: 69.3, baseFiber: 4.9, baseCalcium: 55, baseIron: 1.7, aliases: ['榴莲脆'] },
];

const beverageTemplates: FoodTemplate[] = [
  { baseName: '矿泉水', pinyin: 'kuangquanshui', category: '饮品', baseCalories: 0, baseProtein: 0, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 2, baseIron: 0, aliases: ['瓶装水', '饮用水'] },
  { baseName: '纯净水', pinyin: 'chunjingshui', category: '饮品', baseCalories: 0, baseProtein: 0, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 0, baseIron: 0, aliases: ['蒸馏水'] },
  { baseName: '白开水', pinyin: 'baikaishui', category: '饮品', baseCalories: 0, baseProtein: 0, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 0, baseIron: 0, aliases: ['开水', '热水'] },
  { baseName: '绿茶', pinyin: 'lucha', category: '饮品', baseCalories: 3, baseProtein: 0.2, baseFat: 0, baseCarbs: 0.5, baseFiber: 0, baseCalcium: 2, baseIron: 0.1, aliases: ['龙井茶', '碧螺春'] },
  { baseName: '红茶', pinyin: 'hongcha', category: '饮品', baseCalories: 4, baseProtein: 0.3, baseFat: 0, baseCarbs: 0.7, baseFiber: 0, baseCalcium: 3, baseIron: 0.1, aliases: ['祁门红茶', '正山小种'] },
  { baseName: '乌龙茶', pinyin: 'wulongcha', category: '饮品', baseCalories: 5, baseProtein: 0.3, baseFat: 0, baseCarbs: 0.9, baseFiber: 0, baseCalcium: 4, baseIron: 0.1, aliases: ['铁观音', '大红袍'] },
  { baseName: '普洱茶', pinyin: 'puercha', category: '饮品', baseCalories: 4, baseProtein: 0.3, baseFat: 0, baseCarbs: 0.8, baseFiber: 0, baseCalcium: 3, baseIron: 0.1, aliases: ['滇茶', '普洱'] },
  { baseName: '茉莉花茶', pinyin: 'molihuacha', category: '饮品', baseCalories: 3, baseProtein: 0.2, baseFat: 0, baseCarbs: 0.5, baseFiber: 0, baseCalcium: 2, baseIron: 0.1, aliases: ['茉莉香片'] },
  { baseName: '菊花茶', pinyin: 'juhuacha', category: '饮品', baseCalories: 2, baseProtein: 0.1, baseFat: 0, baseCarbs: 0.4, baseFiber: 0, baseCalcium: 1, baseIron: 0.1, aliases: ['杭菊茶'] },
  { baseName: '咖啡', pinyin: 'kafei', category: '饮品', baseCalories: 2, baseProtein: 0.3, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 2, baseIron: 0.1, aliases: ['黑咖啡'] },
  { baseName: '牛奶咖啡', pinyin: 'niunaikafei', category: '饮品', baseCalories: 102, baseProtein: 3.3, baseFat: 3.8, baseCarbs: 13.6, baseFiber: 0, baseCalcium: 95, baseIron: 0.2, aliases: ['拿铁', '欧蕾'] },
  { baseName: '卡布奇诺', pinyin: 'kabuqinuo', category: '饮品', baseCalories: 95, baseProtein: 3.5, baseFat: 4.1, baseCarbs: 10.2, baseFiber: 0, baseCalcium: 88, baseIron: 0.2, aliases: ['卡布基诺'] },
  { baseName: '可可', pinyin: 'keke', category: '饮品', baseCalories: 25, baseProtein: 1.3, baseFat: 0.6, baseCarbs: 3.5, baseFiber: 0.1, baseCalcium: 12, baseIron: 0.2, aliases: ['巧克力奶'] },
  { baseName: '牛奶', pinyin: 'niunai', category: '饮品', baseCalories: 54, baseProtein: 3, baseFat: 3.2, baseCarbs: 3.4, baseFiber: 0, baseCalcium: 104, baseIron: 0.3, aliases: ['纯牛奶', '牛乳'] },
  { baseName: '酸奶', pinyin: 'suannai', category: '饮品', baseCalories: 72, baseProtein: 2.5, baseFat: 2.7, baseCarbs: 9.3, baseFiber: 0, baseCalcium: 118, baseIron: 0.4, aliases: ['酸牛奶', '优酪乳'] },
  { baseName: '豆浆', pinyin: 'doujiang', category: '饮品', baseCalories: 31, baseProtein: 1.8, baseFat: 1.6, baseCarbs: 1.1, baseFiber: 0.2, baseCalcium: 10, baseIron: 0.5, aliases: ['黄豆浆'] },
  { baseName: '橙汁', pinyin: 'chengzhi', category: '饮品', baseCalories: 47, baseProtein: 0.8, baseFat: 0.2, baseCarbs: 11.1, baseFiber: 0.2, baseCalcium: 20, baseIron: 0.4, aliases: ['鲜橙汁', '橘子汁'] },
  { baseName: '苹果汁', pinyin: 'pingguozhi', category: '饮品', baseCalories: 47, baseProtein: 0.2, baseFat: 0.1, baseCarbs: 11.7, baseFiber: 0.1, baseCalcium: 5, baseIron: 0.4, aliases: ['苹果原汁'] },
  { baseName: '葡萄汁', pinyin: 'putaozhi', category: '饮品', baseCalories: 56, baseProtein: 0.4, baseFat: 0.1, baseCarbs: 14.2, baseFiber: 0.1, baseCalcium: 6, baseIron: 0.3, aliases: ['葡萄原汁'] },
  { baseName: '柠檬汁', pinyin: 'ningmengzhi', category: '饮品', baseCalories: 26, baseProtein: 0.9, baseFat: 0.2, baseCarbs: 5.4, baseFiber: 0.2, baseCalcium: 32, baseIron: 0.1, aliases: ['鲜柠檬汁'] },
  { baseName: '西瓜汁', pinyin: 'xiguazhi', category: '饮品', baseCalories: 26, baseProtein: 0.6, baseFat: 0.1, baseCarbs: 5.8, baseFiber: 0.1, baseCalcium: 8, baseIron: 0.3, aliases: ['鲜西瓜汁'] },
  { baseName: '番茄汁', pinyin: 'fanqiezhi', category: '饮品', baseCalories: 21, baseProtein: 0.9, baseFat: 0.2, baseCarbs: 4, baseFiber: 0.1, baseCalcium: 10, baseIron: 0.4, aliases: ['西红柿汁'] },
  { baseName: '胡萝卜汁', pinyin: 'huluobozhi', category: '饮品', baseCalories: 37, baseProtein: 1, baseFat: 0.2, baseCarbs: 8.8, baseFiber: 0.1, baseCalcium: 32, baseIron: 0.5, aliases: ['红萝卜汁'] },
  { baseName: '椰汁', pinyin: 'yezhi', category: '饮品', baseCalories: 241, baseProtein: 4, baseFat: 12.1, baseCarbs: 31.3, baseFiber: 0.1, baseCalcium: 2, baseIron: 1.8, aliases: ['椰子汁'] },
  { baseName: '杏仁露', pinyin: 'xingrenlu', category: '饮品', baseCalories: 48, baseProtein: 0.8, baseFat: 2.4, baseCarbs: 6.1, baseFiber: 0, baseCalcium: 27, baseIron: 0.2, aliases: ['杏仁乳'] },
  { baseName: '核桃露', pinyin: 'hetaolu', category: '饮品', baseCalories: 52, baseProtein: 1.2, baseFat: 2.6, baseCarbs: 6.3, baseFiber: 0, baseCalcium: 35, baseIron: 0.3, aliases: ['核桃乳'] },
  { baseName: '花生露', pinyin: 'huashenglu', category: '饮品', baseCalories: 45, baseProtein: 1.1, baseFat: 2.2, baseCarbs: 5.8, baseFiber: 0, baseCalcium: 22, baseIron: 0.2, aliases: ['花生乳'] },
  { baseName: '可乐', pinyin: 'kele', category: '饮品', baseCalories: 43, baseProtein: 0.1, baseFat: 0, baseCarbs: 10.6, baseFiber: 0, baseCalcium: 4, baseIron: 0.1, aliases: ['可口可乐', '百事可乐'] },
  { baseName: '雪碧', pinyin: 'xuebi', category: '饮品', baseCalories: 43, baseProtein: 0.1, baseFat: 0, baseCarbs: 10.6, baseFiber: 0, baseCalcium: 4, baseIron: 0.1, aliases: ['柠檬汽水'] },
  { baseName: '汽水', pinyin: 'qishui', category: '饮品', baseCalories: 40, baseProtein: 0, baseFat: 0, baseCarbs: 10, baseFiber: 0, baseCalcium: 3, baseIron: 0.1, aliases: ['碳酸饮料', '苏打水'] },
  { baseName: '气泡水', pinyin: 'qipaoshui', category: '饮品', baseCalories: 0, baseProtein: 0, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 3, baseIron: 0, aliases: ['碳酸水'] },
  { baseName: '运动饮料', pinyin: 'yundongyinliao', category: '饮品', baseCalories: 30, baseProtein: 0, baseFat: 0, baseCarbs: 7.5, baseFiber: 0, baseCalcium: 12, baseIron: 0.1, aliases: ['电解质饮料'] },
  { baseName: '功能饮料', pinyin: 'gongnengyinliao', category: '饮品', baseCalories: 45, baseProtein: 0.1, baseFat: 0, baseCarbs: 11, baseFiber: 0, baseCalcium: 5, baseIron: 0.1, aliases: ['能量饮料'] },
  { baseName: '奶茶', pinyin: 'naicha', category: '饮品', baseCalories: 98, baseProtein: 1.5, baseFat: 3.8, baseCarbs: 15.5, baseFiber: 0, baseCalcium: 65, baseIron: 0.2, aliases: ['珍珠奶茶'] },
  { baseName: '蜂蜜柚子茶', pinyin: 'fengmiyouzicha', category: '饮品', baseCalories: 85, baseProtein: 0.2, baseFat: 0.1, baseCarbs: 21, baseFiber: 0.1, baseCalcium: 8, baseIron: 0.2, aliases: ['柚子茶'] },
  { baseName: '蜂蜜柠檬茶', pinyin: 'fengminingmengcha', category: '饮品', baseCalories: 78, baseProtein: 0.3, baseFat: 0.1, baseCarbs: 19, baseFiber: 0.1, baseCalcium: 12, baseIron: 0.2, aliases: ['柠檬茶'] },
  { baseName: '红糖姜茶', pinyin: 'hongtangjiangcha', category: '饮品', baseCalories: 120, baseProtein: 0.5, baseFat: 0.2, baseCarbs: 29, baseFiber: 0.2, baseCalcium: 25, baseIron: 0.8, aliases: ['姜茶'] },
  { baseName: '酒类', pinyin: 'jiulei', category: '饮品', baseCalories: 280, baseProtein: 0, baseFat: 0, baseCarbs: 2, baseFiber: 0, baseCalcium: 2, baseIron: 0.1, aliases: ['白酒'] },
  { baseName: '啤酒', pinyin: 'pijiu', category: '饮品', baseCalories: 43, baseProtein: 0.4, baseFat: 0, baseCarbs: 3.6, baseFiber: 0, baseCalcium: 4, baseIron: 0.1, aliases: ['麦酒'] },
  { baseName: '红酒', pinyin: 'hongjiu', category: '饮品', baseCalories: 85, baseProtein: 0.1, baseFat: 0, baseCarbs: 2.6, baseFiber: 0, baseCalcium: 5, baseIron: 0.2, aliases: ['葡萄酒'] },
  { baseName: '黄酒', pinyin: 'huangjiu', category: '饮品', baseCalories: 66, baseProtein: 1.6, baseFat: 0, baseCarbs: 5.1, baseFiber: 0, baseCalcium: 18, baseIron: 0.4, aliases: ['绍兴酒'] },
];

const seasoningTemplates: FoodTemplate[] = [
  { baseName: '酱油', pinyin: 'jiangyou', category: '调味品', baseCalories: 63, baseProtein: 5.6, baseFat: 0.1, baseCarbs: 10.1, baseFiber: 0.2, baseCalcium: 66, baseIron: 8.6, aliases: ['生抽', '老抽'] },
  { baseName: '醋', pinyin: 'cu', category: '调味品', baseCalories: 31, baseProtein: 2.1, baseFat: 0.3, baseCarbs: 4.9, baseFiber: 0, baseCalcium: 17, baseIron: 6, aliases: ['食醋', '陈醋'] },
  { baseName: '料酒', pinyin: 'liaojiu', category: '调味品', baseCalories: 43, baseProtein: 0.6, baseFat: 0.1, baseCarbs: 3.3, baseFiber: 0, baseCalcium: 5, baseIron: 0.2, aliases: ['黄酒', '绍酒'] },
  { baseName: '蚝油', pinyin: 'haoyou', category: '调味品', baseCalories: 112, baseProtein: 4.7, baseFat: 2.3, baseCarbs: 19.1, baseFiber: 0, baseCalcium: 132, baseIron: 2.8, aliases: ['牡蛎油'] },
  { baseName: '生抽', pinyin: 'shengchou', category: '调味品', baseCalories: 20, baseProtein: 4.8, baseFat: 0.1, baseCarbs: 0, baseFiber: 0, baseCalcium: 48, baseIron: 1.2, aliases: ['鲜酱油'] },
  { baseName: '老抽', pinyin: 'laochou', category: '调味品', baseCalories: 51, baseProtein: 3.8, baseFat: 0.2, baseCarbs: 9.5, baseFiber: 0, baseCalcium: 52, baseIron: 3.5, aliases: ['浓酱油'] },
  { baseName: '陈醋', pinyin: 'chencu', category: '调味品', baseCalories: 45, baseProtein: 2.8, baseFat: 0.3, baseCarbs: 7.3, baseFiber: 0, baseCalcium: 38, baseIron: 5.2, aliases: ['老醋'] },
  { baseName: '白醋', pinyin: 'baicu', category: '调味品', baseCalories: 6, baseProtein: 0.1, baseFat: 0.1, baseCarbs: 1.3, baseFiber: 0, baseCalcium: 12, baseIron: 0.3, aliases: ['米醋'] },
  { baseName: '鸡精', pinyin: 'jijing', category: '调味品', baseCalories: 120, baseProtein: 11.5, baseFat: 2.3, baseCarbs: 12.6, baseFiber: 0, baseCalcium: 20, baseIron: 1.3, aliases: ['鸡精粉'] },
  { baseName: '味精', pinyin: 'weijing', category: '调味品', baseCalories: 268, baseProtein: 40.1, baseFat: 0.2, baseCarbs: 26.5, baseFiber: 0, baseCalcium: 54, baseIron: 0.8, aliases: ['谷氨酸钠'] },
  { baseName: '食盐', pinyin: 'shiyan', category: '调味品', baseCalories: 0, baseProtein: 0, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 22, baseIron: 0.6, baseSodium: 39311, aliases: ['盐', '氯化钠'] },
  { baseName: '白糖', pinyin: 'baitang', category: '调味品', baseCalories: 396, baseProtein: 0.1, baseFat: 0, baseCarbs: 98.9, baseFiber: 0, baseCalcium: 6, baseIron: 0.2, aliases: ['白砂糖', '蔗糖'] },
  { baseName: '红糖', pinyin: 'hongtang', category: '调味品', baseCalories: 389, baseProtein: 0.7, baseFat: 0, baseCarbs: 96.6, baseFiber: 0, baseCalcium: 157, baseIron: 2.2, aliases: ['赤砂糖', '黑糖'] },
  { baseName: '冰糖', pinyin: 'bingtang', category: '调味品', baseCalories: 397, baseProtein: 0, baseFat: 0, baseCarbs: 99.3, baseFiber: 0, baseCalcium: 9, baseIron: 0.4, aliases: ['冰砂糖'] },
  { baseName: '蜂蜜', pinyin: 'fengmi', category: '调味品', baseCalories: 321, baseProtein: 0.4, baseFat: 1.9, baseCarbs: 75.6, baseFiber: 0.2, baseCalcium: 4, baseIron: 0.5, aliases: ['蜂糖', '白蜜'] },
  { baseName: '芝麻酱', pinyin: 'zhimajiang', category: '调味品', baseCalories: 618, baseProtein: 19.2, baseFat: 52.7, baseCarbs: 16.8, baseFiber: 5.9, baseCalcium: 1170, baseIron: 50.3, aliases: ['麻酱'] },
  { baseName: '花生酱', pinyin: 'huashengjiang', category: '调味品', baseCalories: 594, baseProtein: 25, baseFat: 50.8, baseCarbs: 9.6, baseFiber: 2.8, baseCalcium: 67, baseIron: 4.4, aliases: ['花生膏'] },
  { baseName: '辣椒酱', pinyin: 'lajiaojiang', category: '调味品', baseCalories: 31, baseProtein: 1.5, baseFat: 2.8, baseCarbs: 1.1, baseFiber: 2.6, baseCalcium: 22, baseIron: 1.2, aliases: ['辣酱', '辣子酱'] },
  { baseName: '豆瓣酱', pinyin: 'doubanjiang', category: '调味品', baseCalories: 181, baseProtein: 10.7, baseFat: 8.2, baseCarbs: 15.6, baseFiber: 1.5, baseCalcium: 53, baseIron: 3.9, aliases: ['蚕豆酱', '郫县豆瓣'] },
  { baseName: '甜面酱', pinyin: 'tianmianjiang', category: '调味品', baseCalories: 136, baseProtein: 5.5, baseFat: 0.6, baseCarbs: 28.5, baseFiber: 0.3, baseCalcium: 22, baseIron: 2.3, aliases: ['面酱', '甜酱'] },
  { baseName: '番茄酱', pinyin: 'fanqiejiang', category: '调味品', baseCalories: 83, baseProtein: 1.9, baseFat: 0.2, baseCarbs: 19.5, baseFiber: 0.5, baseCalcium: 21, baseIron: 1.3, aliases: ['番茄膏', '茄汁'] },
  { baseName: '沙拉酱', pinyin: 'shalajiang', category: '调味品', baseCalories: 724, baseProtein: 2.8, baseFat: 78.8, baseCarbs: 6.3, baseFiber: 0, baseCalcium: 24, baseIron: 0.5, aliases: ['蛋黄酱', '美乃滋'] },
  { baseName: '千岛酱', pinyin: 'qiandaojiang', category: '调味品', baseCalories: 568, baseProtein: 1.4, baseFat: 58.9, baseCarbs: 8.8, baseFiber: 0.1, baseCalcium: 12, baseIron: 0.3, aliases: ['千岛汁'] },
  { baseName: '芥末', pinyin: 'jiemo', category: '调味品', baseCalories: 476, baseProtein: 26.6, baseFat: 20.8, baseCarbs: 39.1, baseFiber: 22.3, baseCalcium: 560, baseIron: 17.2, aliases: ['芥辣', '日本芥末'] },
  { baseName: '花椒', pinyin: 'huajiao', category: '调味品', baseCalories: 316, baseProtein: 6.7, baseFat: 8.9, baseCarbs: 66.5, baseFiber: 28.7, baseCalcium: 639, baseIron: 8.4, aliases: ['川椒', '大红袍'] },
  { baseName: '胡椒', pinyin: 'hujiao', category: '调味品', baseCalories: 318, baseProtein: 9.6, baseFat: 2.2, baseCarbs: 74.6, baseFiber: 2.3, baseCalcium: 2, baseIron: 9.1, aliases: ['黑胡椒', '白胡椒'] },
  { baseName: '八角', pinyin: 'bajiao', category: '调味品', baseCalories: 281, baseProtein: 1.8, baseFat: 5.6, baseCarbs: 75.4, baseFiber: 43, baseCalcium: 41, baseIron: 6.3, aliases: ['大料', '八角茴香'] },
  { baseName: '桂皮', pinyin: 'guipi', category: '调味品', baseCalories: 276, baseProtein: 0.5, baseFat: 2.7, baseCarbs: 71.5, baseFiber: 39.5, baseCalcium: 88, baseIron: 0.4, aliases: ['肉桂', '官桂'] },
  { baseName: '香叶', pinyin: 'xiangye', category: '调味品', baseCalories: 315, baseProtein: 5.7, baseFat: 8.3, baseCarbs: 69, baseFiber: 48.9, baseCalcium: 610, baseIron: 22.3, aliases: ['桂叶', '月桂叶'] },
  { baseName: '孜然', pinyin: 'ziran', category: '调味品', baseCalories: 375, baseProtein: 17.9, baseFat: 22.3, baseCarbs: 43.7, baseFiber: 10.5, baseCalcium: 168, baseIron: 4.1, aliases: ['枯茗', '阿拉伯茴香'] },
  { baseName: '辣椒粉', pinyin: 'lajiaofen', category: '调味品', baseCalories: 291, baseProtein: 14.5, baseFat: 12.9, baseCarbs: 49, baseFiber: 27.2, baseCalcium: 388, baseIron: 20.7, aliases: ['辣椒面'] },
  { baseName: '五香粉', pinyin: 'wuxiangfen', category: '调味品', baseCalories: 348, baseProtein: 1, baseFat: 8, baseCarbs: 73.3, baseFiber: 5.3, baseCalcium: 55, baseIron: 0.6, aliases: ['五香面'] },
  { baseName: '十三香', pinyin: 'shisanxiang', category: '调味品', baseCalories: 320, baseProtein: 3.5, baseFat: 6.8, baseCarbs: 64.7, baseFiber: 8.9, baseCalcium: 120, baseIron: 3.2, aliases: ['十全香'] },
  { baseName: '咖喱粉', pinyin: 'kalifen', category: '调味品', baseCalories: 321, baseProtein: 12.9, baseFat: 12.1, baseCarbs: 52.6, baseFiber: 32.8, baseCalcium: 155, baseIron: 22.5, aliases: ['咖喱'] },
  { baseName: '淀粉', pinyin: 'dianfen', category: '调味品', baseCalories: 346, baseProtein: 1.2, baseFat: 0.1, baseCarbs: 85, baseFiber: 0.1, baseCalcium: 33, baseIron: 1.6, aliases: ['生粉', '芡粉'] },
  { baseName: '嫩肉粉', pinyin: 'nenroufen', category: '调味品', baseCalories: 346, baseProtein: 1.2, baseFat: 0.1, baseCarbs: 85, baseFiber: 0, baseCalcium: 28, baseIron: 1.3, aliases: ['松肉粉'] },
  { baseName: '小苏打', pinyin: 'xiaosuda', category: '调味品', baseCalories: 0, baseProtein: 0, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 0, baseIron: 0, aliases: ['碳酸氢钠'] },
  { baseName: '发酵粉', pinyin: 'fajiaofen', category: '调味品', baseCalories: 0, baseProtein: 0, baseFat: 0, baseCarbs: 0, baseFiber: 0, baseCalcium: 0, baseIron: 0, aliases: ['泡打粉'] },
  { baseName: '酵母', pinyin: 'jiaomu', category: '调味品', baseCalories: 286, baseProtein: 47.6, baseFat: 1.7, baseCarbs: 37.6, baseFiber: 7.9, baseCalcium: 106, baseIron: 5.8, aliases: ['酵母菌'] },
];

const allTemplates = [
  ...stapleFoodTemplates,
  ...vegetableTemplates,
  ...meatTemplates,
  ...seafoodTemplates,
  ...fruitTemplates,
  ...snackTemplates,
  ...beverageTemplates,
  ...seasoningTemplates,
];

function generateId(): string {
  return `off_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 9)}`;
}

function roundTo(num: number, decimals: number = 1): number {
  return Number(num.toFixed(decimals));
}

function getFoodUnitConfig(baseName: string, category: FoodCategory) {
  if (specialFoodUnits[baseName]) {
    return specialFoodUnits[baseName];
  }
  return categoryDefaultUnits[category] || categoryDefaultUnits['主食'];
}

function generateOfficialFoods(): Food[] {
  const foods: Food[] = [];
  const imagePrompts: Record<string, string> = {
    '主食': 'cooked food staple dish',
    '蔬菜': 'fresh vegetable salad green',
    '肉类': 'fresh meat protein cut',
    '水产': 'seafood fish shrimp shellfish',
    '水果': 'fresh fruit colorful healthy',
    '零食': 'snack chips candy dessert',
    '饮品': 'beverage drink juice tea coffee',
    '调味品': 'seasoning spice sauce ingredient',
  };

  for (const template of allTemplates) {
    for (const brand of brandPrefixes) {
      for (const variant of processingVariants) {
        const displayName = brand + template.baseName + variant.suffix;
        if (displayName.trim().length === 0) continue;
        
        const id = `off_${template.pinyin}_${brand}${variant.suffix}`.replace(/[\s（）()]/g, '_').replace(/__+/g, '_').toLowerCase();
        
        const factor = variant.factor;
        const isDryVariant = variant.suffix === '（干）';
        
        let servingSize = 100;
        if (isDryVariant) {
          servingSize = 50;
        }
        
        const baseName = template.baseName;
        const imagePrompt = imagePrompts[template.category] || 'food';
        const encodedPrompt = encodeURIComponent(`${displayName} ${imagePrompt}`);
        const imageUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodedPrompt}&image_size=square`;

        const unitConfig = getFoodUnitConfig(baseName, template.category);
        const defaultUnit = unitConfig.defaultUnit;
        const baseUnitConversion = unitConfig.unitConversions.find(u => u.unit === defaultUnit);
        const baseWeightPerUnit = baseUnitConversion?.toGram || 1;

        const food: Food = {
          id,
          name: displayName,
          pinyin: template.pinyin,
          alias: template.aliases,
          category: template.category,
          calories: roundTo(template.baseCalories * factor),
          protein: roundTo(template.baseProtein * factor),
          fat: roundTo(template.baseFat * factor),
          carbs: roundTo(template.baseCarbs * factor),
          fiber: template.baseFiber !== undefined ? roundTo(template.baseFiber * factor) : undefined,
          cholesterol: template.baseCholesterol !== undefined ? roundTo(template.baseCholesterol * factor) : undefined,
          sodium: template.baseSodium !== undefined ? roundTo(template.baseSodium * factor) : undefined,
          potassium: template.basePotassium !== undefined ? roundTo(template.basePotassium * factor) : undefined,
          calcium: template.baseCalcium !== undefined ? roundTo(template.baseCalcium * factor) : undefined,
          iron: template.baseIron !== undefined ? roundTo(template.baseIron * factor) : undefined,
          servingSize,
          unit: 'g',
          defaultUnit,
          unitConversions: unitConfig.unitConversions,
          baseWeightPerUnit,
          minQuantity: unitConfig.minQuantity,
          maxQuantity: unitConfig.maxQuantity,
          warningThreshold: unitConfig.warningThreshold,
          image: imageUrl,
          isCustom: false,
          isOfficial: true,
          dataSource: '官方食材库 v1.0',
        };

        foods.push(food);
      }
    }
  }

  return foods;
}

export const officialFoods = generateOfficialFoods();
export const officialFoodTemplates = allTemplates;
export const getOfficialFoods = () => officialFoods;
export const getOfficialFoodCount = () => officialFoods.length;

export const getFoodsByCategory = (category: FoodCategory): Food[] => {
  return officialFoods.filter(f => f.category === category);
};

export const searchOfficialFoods = (keyword: string): Food[] => {
  const lowerKeyword = keyword.toLowerCase().trim();
  if (!lowerKeyword) return officialFoods;
  
  return officialFoods.filter(f => 
    f.name.toLowerCase().includes(lowerKeyword) ||
    f.pinyin?.toLowerCase().includes(lowerKeyword) ||
    f.alias?.some(a => a.toLowerCase().includes(lowerKeyword))
  );
};

export const getCategoryStats = () => {
  const stats: Record<string, number> = {};
  for (const food of officialFoods) {
    stats[food.category] = (stats[food.category] || 0) + 1;
  }
  return stats;
};


